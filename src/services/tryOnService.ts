/**
 * Kombin v2 - Try-On Service
 * Özel model ve deneme sonuçları yönetimi
 */

import { FirestoreGateway, StorageGateway } from '../gateways';
import { optimizeImage } from './imageOptimizer';
import { logDebug, logError, createTimer } from '../debug/logger';
import { generateId, toDate } from '../helpers';
import { FIREBASE_COLLECTIONS } from '../constants';
import { AppError, createAppError, ErrorCodes } from '../errors';
import type { CustomModel, TryOnResult, Gender, QueryConstraint } from '../types';

// ==================== CUSTOM MODEL OPERATIONS ====================

interface AddCustomModelParams {
  userId: string;
  name: string;
  imageUri: string;
  gender: Gender;
}

/**
 * Özel model ekler
 */
export const addCustomModel = async (params: AddCustomModelParams): Promise<CustomModel> => {
  const endTimer = createTimer('addCustomModel');
  const { userId, name, imageUri, gender } = params;
  
  try {
    logDebug('[TryOnService] Adding custom model', { userId, name, gender });
    
    // Görsel optimize et
    const optimizedUri = await optimizeImage(imageUri);
    
    // Firebase Storage'a yükle
    const modelId = generateId();
    const storagePath = `models/${userId}/${modelId}.jpg`;
    const imageUrl = await StorageGateway.uploadFile(storagePath, optimizedUri);
    
    // Firestore'a kaydet
    const model: CustomModel = {
      id: modelId,
      userId,
      name,
      imageUrl,
      gender,
      createdAt: new Date(),
    };
    
    await FirestoreGateway.setDocument(FIREBASE_COLLECTIONS.CUSTOM_MODELS, modelId, model);
    
    logDebug('[TryOnService] Custom model added', { modelId });
    endTimer();
    
    return model;
  } catch (error) {
    logError('[TryOnService] Add model failed', error);
    endTimer();
    throw error;
  }
};

/**
 * Kullanıcının özel modellerini getirir
 * @throws {AppError} Veri yüklenirken hata oluşursa
 */
export const getCustomModels = async (userId: string): Promise<CustomModel[]> => {
  try {
    const constraints: QueryConstraint[] = [
      { field: 'userId', operator: '==', value: userId },
    ];
    
    const models = await FirestoreGateway.getCollection<CustomModel>(
      FIREBASE_COLLECTIONS.CUSTOM_MODELS,
      constraints
    );
    
    return models.map(m => ({
      ...m,
      createdAt: toDate(m.createdAt as any),
    }));
  } catch (error) {
    logError('[TryOnService] Get models failed', error);
    throw createAppError(
      ErrorCodes.FIRESTORE_READ_FAILED,
      'Modeller yüklenirken bir hata oluştu',
      error as Error
    );
  }
};

/**
 * Özel modeli siler
 * @param modelId - Silinecek model ID'si
 * @param userId - İşlemi yapan kullanıcı ID'si (yetki kontrolü için)
 * @param imageUrl - Silinecek görsel URL'i (opsiyonel)
 */
export const deleteCustomModel = async (
  modelId: string,
  userId: string,
  imageUrl?: string
): Promise<void> => {
  try {
    logDebug('[TryOnService] Deleting custom model', { modelId, userId });
    
    // Yetki kontrolü: Modelin sahibi mi?
    const model = await getCustomModelById(modelId);
    if (!model) {
      throw createAppError(ErrorCodes.AUTH_RESOURCE_NOT_FOUND, 'Model bulunamadı');
    }
    if (model.userId !== userId) {
      logError('[TryOnService] Unauthorized delete attempt', { modelId, userId, ownerId: model.userId });
      throw createAppError(ErrorCodes.AUTH_UNAUTHORIZED, 'Bu modeli silme yetkiniz yok');
    }
    
    const urlToDelete = imageUrl || model.imageUrl;
    if (urlToDelete) {
      await StorageGateway.deleteFile(urlToDelete);
    }
    
    await FirestoreGateway.deleteDocument(FIREBASE_COLLECTIONS.CUSTOM_MODELS, modelId);
  } catch (error) {
    logError('[TryOnService] Delete model failed', error);
    throw error;
  }
};

/**
 * Tek model getirir
 * @throws {AppError} Veri okunurken hata oluşursa
 */
const getCustomModelById = async (modelId: string): Promise<CustomModel | null> => {
  try {
    const model = await FirestoreGateway.getDocument<CustomModel>(
      FIREBASE_COLLECTIONS.CUSTOM_MODELS,
      modelId
    );
    if (!model) return null;
    return {
      ...model,
      createdAt: toDate(model.createdAt as any),
    };
  } catch (error) {
    logError('[TryOnService] Get model by id failed', error);
    throw createAppError(
      ErrorCodes.FIRESTORE_READ_FAILED,
      'Model bilgisi alınırken bir hata oluştu',
      error as Error
    );
  }
};

// ==================== TRY-ON RESULT OPERATIONS ====================

interface SaveTryOnResultParams {
  userId: string;
  modelUrl: string;
  clothId: string;
  resultUrl: string;
}

/**
 * Deneme sonucunu kaydeder
 */
export const saveTryOnResult = async (params: SaveTryOnResultParams): Promise<TryOnResult> => {
  const endTimer = createTimer('saveTryOnResult');
  const { userId, modelUrl, clothId, resultUrl } = params;
  
  try {
    logDebug('[TryOnService] Saving try-on result', { userId, clothId });
    
    const resultId = generateId();
    
    const result: TryOnResult = {
      id: resultId,
      userId,
      modelUrl,
      clothId,
      resultUrl,
      isFavorite: false,
      createdAt: new Date(),
    };
    
    await FirestoreGateway.setDocument(FIREBASE_COLLECTIONS.TRYON_RESULTS, resultId, result);
    
    logDebug('[TryOnService] Result saved', { resultId });
    endTimer();
    
    return result;
  } catch (error) {
    logError('[TryOnService] Save result failed', error);
    endTimer();
    throw error;
  }
};

/**
 * Kullanıcının deneme sonuçlarını getirir
 * @throws {AppError} Veri yüklenirken hata oluşursa
 */
export const getTryOnResults = async (userId: string): Promise<TryOnResult[]> => {
  try {
    const constraints: QueryConstraint[] = [
      { field: 'userId', operator: '==', value: userId },
    ];
    
    const results = await FirestoreGateway.getCollection<TryOnResult>(
      FIREBASE_COLLECTIONS.TRYON_RESULTS,
      constraints
    );
    
    // Tarihe göre sırala (yeniden eskiye)
    return results
      .map(r => ({
        ...r,
        createdAt: toDate(r.createdAt as any),
      }))
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  } catch (error) {
    logError('[TryOnService] Get results failed', error);
    throw createAppError(
      ErrorCodes.FIRESTORE_READ_FAILED,
      'Deneme sonuçları yüklenirken bir hata oluştu',
      error as Error
    );
  }
};

/**
 * Sonuç favori durumunu değiştirir
 * @param resultId - Sonuç ID'si
 * @param userId - İşlemi yapan kullanıcı ID'si (yetki kontrolü için)
 * @param currentStatus - Mevcut favori durumu
 */
export const toggleResultFavorite = async (
  resultId: string,
  userId: string,
  currentStatus: boolean
): Promise<void> => {
  try {
    logDebug('[TryOnService] Toggling result favorite', { resultId, userId });
    
    // Yetki kontrolü: Sonucun sahibi mi?
    const result = await getTryOnResultById(resultId);
    if (!result) {
      throw createAppError(ErrorCodes.AUTH_RESOURCE_NOT_FOUND, 'Sonuç bulunamadı');
    }
    if (result.userId !== userId) {
      logError('[TryOnService] Unauthorized toggle attempt', { resultId, userId, ownerId: result.userId });
      throw createAppError(ErrorCodes.AUTH_UNAUTHORIZED, 'Bu sonucu değiştirme yetkiniz yok');
    }
    
    await FirestoreGateway.updateDocument(
      FIREBASE_COLLECTIONS.TRYON_RESULTS,
      resultId,
      { isFavorite: !currentStatus }
    );
  } catch (error) {
    logError('[TryOnService] Toggle favorite failed', error);
    throw error;
  }
};

/**
 * Deneme sonucunu siler
 * @param resultId - Silinecek sonuç ID'si
 * @param userId - İşlemi yapan kullanıcı ID'si (yetki kontrolü için)
 */
export const deleteTryOnResult = async (resultId: string, userId: string): Promise<void> => {
  try {
    logDebug('[TryOnService] Deleting result', { resultId, userId });
    
    // Yetki kontrolü: Sonucun sahibi mi?
    const result = await getTryOnResultById(resultId);
    if (!result) {
      throw createAppError(ErrorCodes.AUTH_RESOURCE_NOT_FOUND, 'Sonuç bulunamadı');
    }
    if (result.userId !== userId) {
      logError('[TryOnService] Unauthorized delete attempt', { resultId, userId, ownerId: result.userId });
      throw createAppError(ErrorCodes.AUTH_UNAUTHORIZED, 'Bu sonucu silme yetkiniz yok');
    }
    
    await FirestoreGateway.deleteDocument(FIREBASE_COLLECTIONS.TRYON_RESULTS, resultId);
  } catch (error) {
    logError('[TryOnService] Delete result failed', error);
    throw error;
  }
};

/**
 * Tek sonuç getirir
 */
/**
 * Tek sonuç getirir
 * @throws {AppError} Veri okunurken hata oluşursa
 */
const getTryOnResultById = async (resultId: string): Promise<TryOnResult | null> => {
  try {
    const result = await FirestoreGateway.getDocument<TryOnResult>(
      FIREBASE_COLLECTIONS.TRYON_RESULTS,
      resultId
    );
    if (!result) return null;
    return {
      ...result,
      createdAt: toDate(result.createdAt as any),
    };
  } catch (error) {
    logError('[TryOnService] Get result by id failed', error);
    throw createAppError(
      ErrorCodes.FIRESTORE_READ_FAILED,
      'Sonuç bilgisi alınırken bir hata oluştu',
      error as Error
    );
  }
};
