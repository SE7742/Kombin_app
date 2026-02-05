/**
 * Kombin v2 - Background Removal Service
 * Replicate Rembg ile arka plan kaldırma
 */

import { replicatePost, replicateGet } from './api';
import { logDebug, logError, logWarning, createTimer } from '../debug/logger';
import { REPLICATE_API_KEY, REMBG_CONFIG } from '../config';
import { TIMEOUTS } from '../constants';
import { sleep } from '../helpers';
import type { ReplicatePrediction } from '../types';

/**
 * Görsel arka planını kaldırır
 * @param imageUrl - İşlenecek görsel URL'i
 * @returns İşlenmiş görsel URL'i veya null
 */
export const removeBackground = async (imageUrl: string): Promise<string | null> => {
  const endTimer = createTimer('removeBackground');
  
  // API key kontrolü - yoksa sessizce atla (orijinal URL kullanılacak)
  if (!REPLICATE_API_KEY) {
    logWarning('[BackgroundRemoval] API key eksik, atlanıyor');
    endTimer();
    return null;
  }
  
  try {
    logDebug('[BackgroundRemoval] Starting', { imageUrl });
    
    // Prediction oluştur
    const prediction = await replicatePost<ReplicatePrediction>(
      '/predictions',
      {
        version: REMBG_CONFIG.MODEL_VERSION,
        input: {
          image: imageUrl,
        },
      },
      REPLICATE_API_KEY
    );
    
    logDebug('[BackgroundRemoval] Prediction created', { id: prediction.id });
    
    // Sonucu bekle (polling)
    const result = await pollPrediction(prediction.id);
    
    if (result.status === 'succeeded' && result.output) {
      const outputUrl = Array.isArray(result.output) ? result.output[0] : result.output;
      logDebug('[BackgroundRemoval] Success', { outputUrl });
      endTimer();
      return outputUrl;
    }
    
    logWarning('[BackgroundRemoval] Failed', { status: result.status, error: result.error });
    endTimer();
    return null;
  } catch (error) {
    logError('[BackgroundRemoval] Error', error);
    endTimer();
    return null;
  }
};

/**
 * Arka plan kaldırma sonucunu döndürür, hata durumunda orijinal URL'i döndürür
 */
export const getProcessedUrlOrFallback = async (imageUrl: string): Promise<string> => {
  const processedUrl = await removeBackground(imageUrl);
  return processedUrl || imageUrl;
};

/**
 * Prediction sonucunu polling ile bekler
 */
const pollPrediction = async (predictionId: string): Promise<ReplicatePrediction> => {
  const maxAttempts = 30; // 30 * 2s = 60s max
  const pollInterval = 2000; // 2 saniye
  
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const prediction = await replicateGet<ReplicatePrediction>(
      `/predictions/${predictionId}`,
      REPLICATE_API_KEY
    );
    
    logDebug(`[BackgroundRemoval] Poll attempt ${attempt}`, { 
      status: prediction.status 
    });
    
    if (prediction.status === 'succeeded' || prediction.status === 'failed') {
      return prediction;
    }
    
    await sleep(pollInterval);
  }
  
  throw new Error('Background removal timed out');
};
