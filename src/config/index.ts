/**
 * Kombin v2 - Configuration
 * API anahtarları ve uygulama yapılandırması
 * 
 * API key'ler .env dosyasından okunur (gitignore'da).
 * EXPO_PUBLIC_ prefix'i ile tanımlanan değişkenler Expo tarafından okunabilir.
 */

// ==================== API KEYS ====================

// Replicate AI - Sanal Deneme & Arka Plan Kaldırma
// .env dosyasında EXPO_PUBLIC_REPLICATE_API_KEY olarak tanımlanmalı
const getReplicateApiKey = (): string => {
  const key = process.env.EXPO_PUBLIC_REPLICATE_API_KEY;
  
  if (!key || key === 'r8_your_key_here') {
    if (__DEV__) {
      console.warn(
        '[Config] REPLICATE_API_KEY eksik veya geçersiz!\n' +
        '.env dosyasına EXPO_PUBLIC_REPLICATE_API_KEY=r8_xxx ekleyin.\n' +
        'Key almak için: https://replicate.com/account/api-tokens'
      );
    }
    return '';
  }
  
  return key;
};

export const REPLICATE_API_KEY = getReplicateApiKey();

// ==================== FEATURE FLAGS ====================

export const FEATURES = {
  // Sanal deneme özelliği aktif mi?
  VIRTUAL_TRYON_ENABLED: true,
  
  // Arka plan kaldırma aktif mi?
  BACKGROUND_REMOVAL_ENABLED: true,
  
  // Hava durumu widget'ı aktif mi?
  WEATHER_WIDGET_ENABLED: true,
  
  // Yakın mağazalar aktif mi?
  NEARBY_STORES_ENABLED: true,
  
  // Debug modu aktif mi?
  DEBUG_MODE: __DEV__,
  
  // Log seviyesi
  LOG_LEVEL: __DEV__ ? 'debug' : 'error',
} as const;

// ==================== APP CONFIG ====================

export const APP_CONFIG = {
  // App bilgileri
  APP_NAME: 'Kombin',
  APP_VERSION: '2.0.0',
  
  // Pagination
  PAGE_SIZE: 20,
  
  // Image settings
  IMAGE_MAX_WIDTH: 800,
  IMAGE_MAX_HEIGHT: 1200,
  IMAGE_QUALITY: 0.8,
  
  // Cache settings (ms)
  WEATHER_CACHE_DURATION: 30 * 60 * 1000, // 30 dakika
  STORES_CACHE_DURATION: 60 * 60 * 1000, // 1 saat
  
  // Search radius (km)
  STORES_SEARCH_RADIUS: 5,
} as const;

// ==================== REPLICATE MODELS ====================

export const VTON_CONFIG = {
  // Model versiyonu - Replicate'den güncel hash alınmalı
  MODEL_VERSION: '0513734a452173b8173e907e3a59d19a36266e55b48528559432bd21c7d7e985',
  
  // Default parametreler
  DEFAULT_PARAMS: {
    garment_des: 'a shirt or top garment',
    is_checked: true,
    is_checked_crop: true,
    denoise_steps: 30,
    seed: 42,
  },
  
  // Polling ayarları
  POLLING_INTERVAL: 3000, // 3 saniye
  MAX_POLLING_ATTEMPTS: 60, // max 3 dakika
} as const;

export const REMBG_CONFIG = {
  MODEL_VERSION: 'fb8af171cfa1616ddcf1242c851bf158eaaa82c320c1bf4c9c45a30cc0fb3442',
} as const;

// ==================== DEFAULT VALUES ====================

// Varsayılan model görselleri (Replicate örnekleri)
export const DEFAULT_MODELS = {
  female: [
    {
      id: 'default-female-1',
      name: 'Model 1',
      imageUrl: 'https://replicate.delivery/pbxt/KgwTlPBLRz1Dv6LbPMqSaKMgUEGJD5FMoX7JTMN9xHD5KZIA/model.png',
      gender: 'female' as const,
    },
  ],
  male: [
    {
      id: 'default-male-1',
      name: 'Model 1',
      imageUrl: 'https://replicate.delivery/pbxt/example-male-model.png',
      gender: 'male' as const,
    },
  ],
};

// ==================== TYPE DECLARATION ====================

declare const __DEV__: boolean;
