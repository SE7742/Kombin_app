/**
 * Kombin v2 - Virtual Try-On Service
 * Replicate IDM-VTON entegrasyonu
 */

import { replicatePost, replicateGet } from './api';
import { logDebug, logError, logWarning, createTimer } from '../debug/logger';
import { REPLICATE_API_KEY, VTON_CONFIG } from '../config';
import { TIMEOUTS } from '../constants';
import { sleep, isValidUrl } from '../helpers';
import { createAppError, ErrorCodes } from '../errors';
import type { ReplicatePrediction, ClothCategory } from '../types';

interface TryOnParams {
  modelUrl: string;      // Model fotoğrafı URL
  clothUrl: string;      // Kıyafet görseli URL
  category?: ClothCategory;
}

interface TryOnResult {
  success: boolean;
  resultUrl?: string;
  error?: string;
}

/**
 * Sanal kıyafet denemesi yapar
 * NOT: IDM-VTON sadece üst giyim (top) destekliyor!
 */
export const performVirtualTryOn = async (params: TryOnParams): Promise<TryOnResult> => {
  const endTimer = createTimer('virtualTryOn');
  const { modelUrl, clothUrl, category = 'top' } = params;
  
  try {
    // API key kontrolü
    if (!REPLICATE_API_KEY) {
      logError('[VirtualTryOn] API key eksik');
      return { 
        success: false, 
        error: 'Sanal deneme servisi yapılandırılmamış. Lütfen yöneticiyle iletişime geçin.' 
      };
    }
    
    // URL validasyonu
    if (!isValidUrl(modelUrl)) {
      throw createAppError(ErrorCodes.VALIDATION_INVALID_INPUT, 'Geçersiz model URL');
    }
    if (!isValidUrl(clothUrl)) {
      throw createAppError(ErrorCodes.VALIDATION_INVALID_INPUT, 'Geçersiz kıyafet URL');
    }
    
    // Kategori uyarısı
    if (category !== 'top') {
      logWarning('[VirtualTryOn] IDM-VTON sadece üst giyim destekliyor', { category });
    }
    
    logDebug('[VirtualTryOn] Starting', { modelUrl, clothUrl, category });
    
    // Prediction oluştur
    const prediction = await replicatePost<ReplicatePrediction>(
      '/predictions',
      {
        version: VTON_CONFIG.MODEL_VERSION,
        input: {
          human_img: modelUrl,
          garm_img: clothUrl,
          ...VTON_CONFIG.DEFAULT_PARAMS,
        },
      },
      REPLICATE_API_KEY
    );
    
    logDebug('[VirtualTryOn] Prediction created', { id: prediction.id, status: prediction.status });
    
    // Sonucu bekle (polling)
    const result = await pollTryOnPrediction(prediction.id);
    
    if (result.status === 'succeeded' && result.output) {
      const outputUrl = Array.isArray(result.output) ? result.output[0] : result.output;
      logDebug('[VirtualTryOn] Success', { outputUrl });
      endTimer();
      return { success: true, resultUrl: outputUrl };
    }
    
    if (result.status === 'failed') {
      logError('[VirtualTryOn] Failed', { error: result.error });
      endTimer();
      return { success: false, error: result.error || 'Sanal deneme başarısız' };
    }
    
    endTimer();
    return { success: false, error: 'Beklenmeyen durum' };
  } catch (error) {
    logError('[VirtualTryOn] Error', error);
    endTimer();
    
    // Özel hata mesajları
    if (error instanceof Error) {
      if (error.message.includes('402')) {
        return { success: false, error: 'Yetersiz kredi. Lütfen Replicate hesabınıza kredi yükleyin.' };
      }
      if (error.message.includes('422')) {
        return { success: false, error: 'Model versiyonu geçersiz. Lütfen güncelleyin.' };
      }
    }
    
    return { 
      success: false, 
      error: error instanceof Error ? error.message : 'Sanal deneme başarısız' 
    };
  }
};

/**
 * Try-on prediction sonucunu polling ile bekler
 */
const pollTryOnPrediction = async (predictionId: string): Promise<ReplicatePrediction> => {
  const maxAttempts = VTON_CONFIG.MAX_POLLING_ATTEMPTS;
  const pollInterval = VTON_CONFIG.POLLING_INTERVAL;
  
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const prediction = await replicateGet<ReplicatePrediction>(
        `/predictions/${predictionId}`,
        REPLICATE_API_KEY
      );
      
      logDebug(`[VirtualTryOn] Poll attempt ${attempt}/${maxAttempts}`, { 
        status: prediction.status 
      });
      
      if (prediction.status === 'succeeded' || prediction.status === 'failed' || prediction.status === 'canceled') {
        return prediction;
      }
      
      await sleep(pollInterval);
    } catch (error) {
      // Polling hatası - rate limit olabilir
      if (error instanceof Error && error.message.includes('429')) {
        logWarning('[VirtualTryOn] Rate limited, waiting longer');
        await sleep(5000); // 5 saniye bekle
      } else {
        throw error;
      }
    }
  }
  
  throw createAppError(ErrorCodes.API_REPLICATE_TIMEOUT, 'Sanal deneme zaman aşımı');
};
