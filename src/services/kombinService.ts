/**
 * Kombin v2 - Kombin Service
 * Kombin CRUD operasyonları
 */

import { FirestoreGateway } from '../gateways';
import { logDebug, logError, createTimer } from '../debug/logger';
import { generateId, toDate } from '../helpers';
import { AppError, createAppError, ErrorCodes } from '../errors';
import { FIREBASE_COLLECTIONS } from '../constants';
import type { Kombin, FirestoreKombin, QueryConstraint, PaginatedResult } from '../types';
import { APP_CONFIG } from '../config';

// ==================== TYPES ====================

interface CreateKombinParams {
  userId: string;
  name: string;
  clothIds: string[];
}

// ==================== CRUD OPERATIONS ====================

/**
 * Yeni kombin oluşturur
 */
export const createKombin = async (params: CreateKombinParams): Promise<Kombin> => {
  const endTimer = createTimer('createKombin');
  const { userId, name, clothIds } = params;
  
  try {
    logDebug('[KombinService] Creating kombin', { userId, name, clothCount: clothIds.length });
    
    const kombinId = generateId();
    
    const kombin: Omit<Kombin, 'createdAt'> & { createdAt: Date } = {
      id: kombinId,
      userId,
      name,
      clothIds,
      isFavorite: false,
      createdAt: new Date(),
    };
    
    await FirestoreGateway.setDocument(FIREBASE_COLLECTIONS.KOMBINS, kombinId, kombin);
    
    logDebug('[KombinService] Kombin created', { kombinId });
    endTimer();
    
    return kombin;
  } catch (error) {
    logError('[KombinService] Create failed', error);
    endTimer();
    throw createAppError(ErrorCodes.SERVICE_KOMBIN_CREATE_FAILED, undefined, error as Error);
  }
};

/**
 * Kullanıcının tüm kombinlerini getirir (maksimum 100 adet)
 * Daha fazla için getPaginatedKombins kullanın
 * @throws {AppError} Veri yüklenirken hata oluşursa
 */
export const getAllKombins = async (userId: string): Promise<Kombin[]> => {
  const endTimer = createTimer('getAllKombins');
  
  try {
    logDebug('[KombinService] Getting all kombins', { userId });
    
    const constraints: QueryConstraint[] = [
      { field: 'userId', operator: '==', value: userId },
    ];
    
    const firestoreKombins = await FirestoreGateway.getCollection<FirestoreKombin>(
      FIREBASE_COLLECTIONS.KOMBINS,
      constraints
    );
    
    // Timestamp'leri Date'e çevir
    const kombins: Kombin[] = firestoreKombins.map(fk => ({
      ...fk,
      createdAt: toDate(fk.createdAt),
    }));
    
    // Tarihe göre sırala (yeniden eskiye)
    kombins.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    
    logDebug('[KombinService] Got kombins', { count: kombins.length });
    endTimer();
    
    return kombins;
  } catch (error) {
    logError('[KombinService] Get all failed', error);
    endTimer();
    throw createAppError(
      ErrorCodes.FIRESTORE_READ_FAILED,
      'Kombinler yüklenirken bir hata oluştu',
      error as Error
    );
  }
};

/**
 * Kullanıcının kombinlerini sayfalı olarak getirir
 * @param userId - Kullanıcı ID
 * @param limit - Sayfa başına öğe sayısı (varsayılan: APP_CONFIG.PAGE_SIZE)
 * @param cursor - Önceki sayfanın son dökümanı (ilk sayfa için undefined)
 * @throws {AppError} Veri yüklenirken hata oluşursa
 */
export const getPaginatedKombins = async (
  userId: string,
  limit: number = APP_CONFIG.PAGE_SIZE,
  cursor?: any
): Promise<PaginatedResult<Kombin>> => {
  const endTimer = createTimer('getPaginatedKombins');
  
  try {
    logDebug('[KombinService] Getting paginated kombins', { userId, limit, hasCursor: !!cursor });
    
    const constraints: QueryConstraint[] = [
      { field: 'userId', operator: '==', value: userId },
    ];
    
    const result = await FirestoreGateway.getPaginatedCollection<FirestoreKombin>(
      FIREBASE_COLLECTIONS.KOMBINS,
      constraints,
      {
        limit,
        orderBy: { field: 'createdAt', direction: 'desc' },
        startAfter: cursor,
      }
    );
    
    // Timestamp'leri Date'e çevir
    const kombins: Kombin[] = result.data.map(fk => ({
      ...fk,
      createdAt: toDate(fk.createdAt),
    }));
    
    logDebug('[KombinService] Got paginated kombins', { 
      count: kombins.length, 
      hasMore: result.hasMore 
    });
    endTimer();
    
    return {
      data: kombins,
      hasMore: result.hasMore,
      lastDoc: result.lastDoc,
    };
  } catch (error) {
    logError('[KombinService] Get paginated failed', error);
    endTimer();
    throw createAppError(
      ErrorCodes.FIRESTORE_READ_FAILED,
      'Kombinler yüklenirken bir hata oluştu',
      error as Error
    );
  }
};

/**
 * Kombini siler
 * @param kombinId - Silinecek kombin ID'si
 * @param userId - İşlemi yapan kullanıcı ID'si (yetki kontrolü için)
 */
export const deleteKombin = async (kombinId: string, userId: string): Promise<void> => {
  const endTimer = createTimer('deleteKombin');
  
  try {
    logDebug('[KombinService] Deleting kombin', { kombinId, userId });
    
    // Yetki kontrolü: Kombinin sahibi mi?
    const kombin = await getKombinById(kombinId);
    if (!kombin) {
      throw createAppError(ErrorCodes.AUTH_RESOURCE_NOT_FOUND, 'Kombin bulunamadı');
    }
    if (kombin.userId !== userId) {
      logError('[KombinService] Unauthorized delete attempt', { kombinId, userId, ownerId: kombin.userId });
      throw createAppError(ErrorCodes.AUTH_UNAUTHORIZED, 'Bu kombini silme yetkiniz yok');
    }
    
    await FirestoreGateway.deleteDocument(FIREBASE_COLLECTIONS.KOMBINS, kombinId);
    
    logDebug('[KombinService] Kombin deleted', { kombinId });
    endTimer();
  } catch (error) {
    logError('[KombinService] Delete failed', error);
    endTimer();
    throw error instanceof AppError ? error : createAppError(ErrorCodes.SERVICE_KOMBIN_DELETE_FAILED, undefined, error as Error);
  }
};

/**
 * Kombin favori durumunu değiştirir
 * @param kombinId - Kombin ID'si
 * @param userId - İşlemi yapan kullanıcı ID'si (yetki kontrolü için)
 * @param currentStatus - Mevcut favori durumu
 */
export const toggleKombinFavorite = async (
  kombinId: string,
  userId: string,
  currentStatus: boolean
): Promise<void> => {
  try {
    logDebug('[KombinService] Toggling favorite', { kombinId, userId, currentStatus });
    
    // Yetki kontrolü: Kombinin sahibi mi?
    const kombin = await getKombinById(kombinId);
    if (!kombin) {
      throw createAppError(ErrorCodes.AUTH_RESOURCE_NOT_FOUND, 'Kombin bulunamadı');
    }
    if (kombin.userId !== userId) {
      logError('[KombinService] Unauthorized toggle attempt', { kombinId, userId, ownerId: kombin.userId });
      throw createAppError(ErrorCodes.AUTH_UNAUTHORIZED, 'Bu kombini değiştirme yetkiniz yok');
    }
    
    await FirestoreGateway.updateDocument(
      FIREBASE_COLLECTIONS.KOMBINS,
      kombinId,
      { isFavorite: !currentStatus }
    );
  } catch (error) {
    logError('[KombinService] Toggle favorite failed', error);
    throw error;
  }
};

/**
 * Tek kombin getirir
 * @returns Kombin veya null (bulunamadıysa)
 * @throws {AppError} Veri okunurken hata oluşursa
 */
export const getKombinById = async (kombinId: string): Promise<Kombin | null> => {
  try {
    const kombin = await FirestoreGateway.getDocument<FirestoreKombin>(
      FIREBASE_COLLECTIONS.KOMBINS,
      kombinId
    );
    
    if (!kombin) return null;
    
    return {
      ...kombin,
      createdAt: toDate(kombin.createdAt),
    };
  } catch (error) {
    logError('[KombinService] Get by id failed', error);
    throw createAppError(
      ErrorCodes.FIRESTORE_READ_FAILED,
      'Kombin bilgisi alınırken bir hata oluştu',
      error as Error
    );
  }
};

/**
 * Favori kombinleri getirir
 * @throws {AppError} Veri yüklenirken hata oluşursa
 */
export const getFavoriteKombins = async (userId: string): Promise<Kombin[]> => {
  try {
    const constraints: QueryConstraint[] = [
      { field: 'userId', operator: '==', value: userId },
      { field: 'isFavorite', operator: '==', value: true },
    ];
    
    const firestoreKombins = await FirestoreGateway.getCollection<FirestoreKombin>(
      FIREBASE_COLLECTIONS.KOMBINS,
      constraints
    );
    
    return firestoreKombins.map(fk => ({
      ...fk,
      createdAt: toDate(fk.createdAt),
    }));
  } catch (error) {
    logError('[KombinService] Get favorites failed', error);
    throw createAppError(
      ErrorCodes.FIRESTORE_READ_FAILED,
      'Favori kombinler yüklenirken bir hata oluştu',
      error as Error
    );
  }
};
