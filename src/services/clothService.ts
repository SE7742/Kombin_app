/**
 * Kombin v2 - Cloth Service
 * Kıyafet CRUD operasyonları
 */

import { FirestoreGateway, StorageGateway } from '../gateways';
import { optimizeImage } from './imageOptimizer';
import { getProcessedUrlOrFallback } from './backgroundRemoval';
import { logDebug, logError, createTimer } from '../debug/logger';
import { generateId, toDate } from '../helpers';
import { AppError, createAppError, ErrorCodes } from '../errors';
import { FIREBASE_COLLECTIONS } from '../constants';
import type { Cloth, ClothCategory, Gender, FirestoreCloth, QueryConstraint, PaginatedResult } from '../types';
import { APP_CONFIG } from '../config';

// ==================== TYPES ====================

interface UploadClothParams {
  userId: string;
  imageUri: string;
  category: ClothCategory;
  gender: Gender;
}

// ==================== CRUD OPERATIONS ====================

/**
 * Yeni kıyafet yükler
 * 1. Görsel optimize et
 * 2. Firebase Storage'a yükle
 * 3. Arka plan kaldır
 * 4. Firestore'a kaydet
 */
export const uploadCloth = async (params: UploadClothParams): Promise<Cloth> => {
  const endTimer = createTimer('uploadCloth');
  const { userId, imageUri, category, gender } = params;
  
  try {
    logDebug('[ClothService] Uploading cloth', { userId, category, gender });
    
    // 1. Görsel optimize et
    const optimizedUri = await optimizeImage(imageUri);
    
    // 2. Firebase Storage'a yükle
    const clothId = generateId();
    const storagePath = `clothes/${userId}/${clothId}.jpg`;
    const imageUrl = await StorageGateway.uploadFile(storagePath, optimizedUri);
    
    logDebug('[ClothService] Image uploaded', { imageUrl });
    
    // 3. Arka plan kaldır (async, hata olsa bile devam et)
    const processedUrl = await getProcessedUrlOrFallback(imageUrl);
    
    // 4. Firestore'a kaydet
    const cloth: Omit<Cloth, 'createdAt'> & { createdAt: Date } = {
      id: clothId,
      userId,
      category,
      gender,
      imageUrl,
      processedUrl: processedUrl !== imageUrl ? processedUrl : undefined,
      createdAt: new Date(),
    };
    
    await FirestoreGateway.setDocument(FIREBASE_COLLECTIONS.CLOTHES, clothId, cloth);
    
    logDebug('[ClothService] Cloth saved', { clothId });
    endTimer();
    
    return cloth;
  } catch (error) {
    logError('[ClothService] Upload failed', error);
    endTimer();
    throw createAppError(ErrorCodes.SERVICE_CLOTH_UPLOAD_FAILED, undefined, error as Error);
  }
};

/**
 * Kullanıcının tüm kıyafetlerini getirir (maksimum 100 adet)
 * Daha fazla için getPaginatedClothes kullanın
 * @throws {AppError} Veri yüklenirken hata oluşursa
 */
export const getAllClothes = async (userId: string): Promise<Cloth[]> => {
  const endTimer = createTimer('getAllClothes');
  
  try {
    logDebug('[ClothService] Getting all clothes', { userId });
    
    const constraints: QueryConstraint[] = [
      { field: 'userId', operator: '==', value: userId },
    ];
    
    const firestoreClothes = await FirestoreGateway.getCollection<FirestoreCloth>(
      FIREBASE_COLLECTIONS.CLOTHES,
      constraints
    );
    
    // Timestamp'leri Date'e çevir
    const clothes: Cloth[] = firestoreClothes.map(fc => ({
      ...fc,
      createdAt: toDate(fc.createdAt),
    }));
    
    // Tarihe göre sırala (yeniden eskiye)
    clothes.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    
    logDebug('[ClothService] Got clothes', { count: clothes.length });
    endTimer();
    
    return clothes;
  } catch (error) {
    logError('[ClothService] Get all failed', error);
    endTimer();
    // Hata fırlat - çağıran kod bunu handle etmeli
    throw createAppError(
      ErrorCodes.FIRESTORE_READ_FAILED, 
      'Kıyafetler yüklenirken bir hata oluştu', 
      error as Error
    );
  }
};

/**
 * Kullanıcının kıyafetlerini sayfalı olarak getirir
 * @param userId - Kullanıcı ID
 * @param limit - Sayfa başına öğe sayısı (varsayılan: APP_CONFIG.PAGE_SIZE)
 * @param cursor - Önceki sayfanın son dökümanı (ilk sayfa için undefined)
 * @throws {AppError} Veri yüklenirken hata oluşursa
 */
export const getPaginatedClothes = async (
  userId: string,
  limit: number = APP_CONFIG.PAGE_SIZE,
  cursor?: any
): Promise<PaginatedResult<Cloth>> => {
  const endTimer = createTimer('getPaginatedClothes');
  
  try {
    logDebug('[ClothService] Getting paginated clothes', { userId, limit, hasCursor: !!cursor });
    
    const constraints: QueryConstraint[] = [
      { field: 'userId', operator: '==', value: userId },
    ];
    
    const result = await FirestoreGateway.getPaginatedCollection<FirestoreCloth>(
      FIREBASE_COLLECTIONS.CLOTHES,
      constraints,
      {
        limit,
        orderBy: { field: 'createdAt', direction: 'desc' },
        startAfter: cursor,
      }
    );
    
    // Timestamp'leri Date'e çevir
    const clothes: Cloth[] = result.data.map(fc => ({
      ...fc,
      createdAt: toDate(fc.createdAt),
    }));
    
    logDebug('[ClothService] Got paginated clothes', { 
      count: clothes.length, 
      hasMore: result.hasMore 
    });
    endTimer();
    
    return {
      data: clothes,
      hasMore: result.hasMore,
      lastDoc: result.lastDoc,
    };
  } catch (error) {
    logError('[ClothService] Get paginated failed', error);
    endTimer();
    throw createAppError(
      ErrorCodes.FIRESTORE_READ_FAILED,
      'Kıyafetler yüklenirken bir hata oluştu',
      error as Error
    );
  }
};

/**
 * Kıyafeti siler
 * @param clothId - Silinecek kıyafet ID'si
 * @param userId - İşlemi yapan kullanıcı ID'si (yetki kontrolü için)
 * @param imageUrl - Silinecek görsel URL'i (opsiyonel)
 */
export const deleteCloth = async (
  clothId: string,
  userId: string,
  imageUrl?: string
): Promise<void> => {
  const endTimer = createTimer('deleteCloth');
  
  try {
    logDebug('[ClothService] Deleting cloth', { clothId, userId });
    
    // Yetki kontrolü: Kıyafetin sahibi mi?
    const cloth = await getClothById(clothId);
    if (!cloth) {
      throw createAppError(ErrorCodes.AUTH_RESOURCE_NOT_FOUND, 'Kıyafet bulunamadı');
    }
    if (cloth.userId !== userId) {
      logError('[ClothService] Unauthorized delete attempt', { clothId, userId, ownerId: cloth.userId });
      throw createAppError(ErrorCodes.AUTH_UNAUTHORIZED, 'Bu kıyafeti silme yetkiniz yok');
    }
    
    // Görseli sil (varsa)
    const urlToDelete = imageUrl || cloth.imageUrl;
    if (urlToDelete) {
      await StorageGateway.deleteFile(urlToDelete);
    }
    
    // Firestore'dan sil
    await FirestoreGateway.deleteDocument(FIREBASE_COLLECTIONS.CLOTHES, clothId);
    
    logDebug('[ClothService] Cloth deleted', { clothId });
    endTimer();
  } catch (error) {
    logError('[ClothService] Delete failed', error);
    endTimer();
    throw error instanceof AppError ? error : createAppError(ErrorCodes.SERVICE_CLOTH_DELETE_FAILED, undefined, error as Error);
  }
};

/**
 * Kıyafetleri kategoriye göre filtreler
 * @throws {AppError} Veri yüklenirken hata oluşursa
 */
export const getClothByCategory = async (
  userId: string,
  category: ClothCategory
): Promise<Cloth[]> => {
  try {
    const constraints: QueryConstraint[] = [
      { field: 'userId', operator: '==', value: userId },
      { field: 'category', operator: '==', value: category },
    ];
    
    const firestoreClothes = await FirestoreGateway.getCollection<FirestoreCloth>(
      FIREBASE_COLLECTIONS.CLOTHES,
      constraints
    );
    
    return firestoreClothes.map(fc => ({
      ...fc,
      createdAt: toDate(fc.createdAt),
    }));
  } catch (error) {
    logError('[ClothService] Get by category failed', error);
    throw createAppError(
      ErrorCodes.FIRESTORE_READ_FAILED,
      'Kıyafetler yüklenirken bir hata oluştu',
      error as Error
    );
  }
};

/**
 * Tek kıyafet getirir
 * @returns Kıyafet veya null (bulunamadıysa)
 * @throws {AppError} Veri okunurken hata oluşursa
 */
export const getClothById = async (clothId: string): Promise<Cloth | null> => {
  try {
    const cloth = await FirestoreGateway.getDocument<FirestoreCloth>(
      FIREBASE_COLLECTIONS.CLOTHES,
      clothId
    );
    
    if (!cloth) return null;
    
    return {
      ...cloth,
      createdAt: toDate(cloth.createdAt),
    };
  } catch (error) {
    logError('[ClothService] Get by id failed', error);
    throw createAppError(
      ErrorCodes.FIRESTORE_READ_FAILED,
      'Kıyafet bilgisi alınırken bir hata oluştu',
      error as Error
    );
  }
};
