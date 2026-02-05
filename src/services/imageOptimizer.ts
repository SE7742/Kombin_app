/**
 * Kombin v2 - Image Optimizer
 * Görsel boyutlandırma ve sıkıştırma
 */

import * as ImageManipulator from 'expo-image-manipulator';
import { logDebug, logError, createTimer } from '../debug/logger';
import { APP_CONFIG } from '../config';

interface OptimizeOptions {
  maxWidth?: number;
  maxHeight?: number;
  quality?: number;
}

/**
 * Görseli optimize eder (boyut küçültme + JPEG sıkıştırma)
 */
export const optimizeImage = async (
  uri: string,
  options?: OptimizeOptions
): Promise<string> => {
  const endTimer = createTimer('optimizeImage');
  
  const {
    maxWidth = APP_CONFIG.IMAGE_MAX_WIDTH,
    maxHeight = APP_CONFIG.IMAGE_MAX_HEIGHT,
    quality = APP_CONFIG.IMAGE_QUALITY,
  } = options || {};
  
  try {
    logDebug('[ImageOptimizer] Optimizing image', { uri, maxWidth, maxHeight, quality });
    
    const result = await ImageManipulator.manipulateAsync(
      uri,
      [{ resize: { width: maxWidth, height: maxHeight } }],
      {
        compress: quality,
        format: ImageManipulator.SaveFormat.JPEG,
      }
    );
    
    logDebug('[ImageOptimizer] Optimization complete', { 
      originalUri: uri,
      optimizedUri: result.uri,
      width: result.width,
      height: result.height,
    });
    
    endTimer();
    return result.uri;
  } catch (error) {
    logError('[ImageOptimizer] Optimization failed', error);
    endTimer();
    // Hata durumunda orijinal URI'yi döndür
    return uri;
  }
};

/**
 * Görselin boyutlarını alır
 */
export const getImageDimensions = async (
  uri: string
): Promise<{ width: number; height: number } | null> => {
  try {
    const result = await ImageManipulator.manipulateAsync(uri, []);
    return { width: result.width, height: result.height };
  } catch (error) {
    logError('[ImageOptimizer] Failed to get dimensions', error);
    return null;
  }
};

/**
 * Görseli kırpar
 */
export const cropImage = async (
  uri: string,
  crop: { originX: number; originY: number; width: number; height: number }
): Promise<string> => {
  try {
    const result = await ImageManipulator.manipulateAsync(
      uri,
      [{ crop }],
      { format: ImageManipulator.SaveFormat.JPEG }
    );
    return result.uri;
  } catch (error) {
    logError('[ImageOptimizer] Crop failed', error);
    return uri;
  }
};
