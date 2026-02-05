/**
 * Kombin v2 - Constants
 * Uygulama genelinde kullanılan sabitler
 */

// ==================== DARK LUXE TEMA ====================

export const COLORS = {
  // Ana renkler
  background: '#0a0a0f',
  surface: '#12121a',
  surfaceLight: '#1a1a2e',
  
  // Vurgu renkleri
  primary: '#e94560',
  secondary: '#00d9ff',
  accent: '#00ff88',
  warning: '#ffaa00',
  error: '#ff4757',
  
  // Metin renkleri
  text: '#ffffff',
  textSecondary: '#8a8a9a',
  textMuted: '#5a5a6a',
  
  // Border ve overlay
  border: '#2a2a3e',
  borderLight: '#3a3a4e',
  overlay: 'rgba(0, 0, 0, 0.7)',
  
  // Gradient renkleri
  gradientStart: '#1a1a2e',
  gradientEnd: '#0a0a0f',
} as const;

// ==================== SIZES ====================

export const SIZES = {
  // Padding / Margin
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  
  // Border radius
  radiusSm: 4,
  radiusMd: 8,
  radiusLg: 12,
  radiusXl: 16,
  radiusXxl: 24,
  radiusFull: 9999,
  
  // Font sizes
  fontXs: 10,
  fontSm: 12,
  fontMd: 14,
  fontLg: 16,
  fontXl: 18,
  fontXxl: 20,
  fontTitle: 24,
  fontHero: 32,
  
  // Icon sizes
  iconSm: 16,
  iconMd: 20,
  iconLg: 24,
  iconXl: 32,
} as const;

// ==================== CLOTH CATEGORIES ====================

export const CLOTH_CATEGORIES = [
  { id: 'top', label: 'Üst Giyim', icon: '👕' },
  { id: 'bottom', label: 'Alt Giyim', icon: '👖' },
  { id: 'outer', label: 'Dış Giyim', icon: '🧥' },
  { id: 'dress', label: 'Elbise', icon: '👗' },
  { id: 'accessory', label: 'Aksesuar', icon: '👜' },
] as const;

export const CATEGORY_LABELS: Record<string, string> = {
  top: 'Üst Giyim',
  bottom: 'Alt Giyim',
  outer: 'Dış Giyim',
  dress: 'Elbise',
  accessory: 'Aksesuar',
};

// ==================== FIREBASE COLLECTIONS ====================

export const FIREBASE_COLLECTIONS = {
  CLOTHES: 'clothes',
  KOMBINS: 'kombins',
  CUSTOM_MODELS: 'customModels',
  TRYON_RESULTS: 'tryOnResults',
} as const;

// ==================== WEATHER CODES ====================

export const WEATHER_DESCRIPTIONS: Record<number, string> = {
  0: 'Açık',
  1: 'Az Bulutlu',
  2: 'Parçalı Bulutlu',
  3: 'Kapalı',
  45: 'Sisli',
  48: 'Kırağılı Sis',
  51: 'Hafif Çisenti',
  53: 'Çisenti',
  55: 'Yoğun Çisenti',
  61: 'Hafif Yağmur',
  63: 'Yağmurlu',
  65: 'Şiddetli Yağmur',
  71: 'Hafif Kar',
  73: 'Karlı',
  75: 'Yoğun Kar',
  80: 'Sağanak',
  81: 'Sağanak Yağış',
  82: 'Şiddetli Sağanak',
  95: 'Gök Gürültülü',
  96: 'Dolu ile Fırtına',
  99: 'Şiddetli Fırtına',
};

// ==================== STYLE QUIZ ====================

export const STYLE_TYPES = {
  klasik: {
    name: 'Klasik',
    description: 'Zamansız ve şık parçaları tercih ediyorsun',
    icon: '🎩',
  },
  modern: {
    name: 'Modern',
    description: 'Güncel trendleri takip etmeyi seviyorsun',
    icon: '✨',
  },
  bohem: {
    name: 'Bohem',
    description: 'Özgür ve rahat bir tarz senin için ideal',
    icon: '🌸',
  },
  minimalist: {
    name: 'Minimalist',
    description: 'Az ama öz, sade ve şık',
    icon: '⬜',
  },
  sportif: {
    name: 'Sportif',
    description: 'Konfor ve hareket özgürlüğü önceliğin',
    icon: '🏃',
  },
} as const;

// ==================== API ENDPOINTS ====================

export const API_ENDPOINTS = {
  WEATHER: 'https://api.open-meteo.com/v1/forecast',
  OVERPASS: 'https://overpass-api.de/api/interpreter',
  NOMINATIM: 'https://nominatim.openstreetmap.org/reverse',
  REPLICATE: 'https://api.replicate.com/v1/predictions',
} as const;

// ==================== REPLICATE MODELS ====================

export const REPLICATE_MODELS = {
  VTON: {
    version: '0513734a452173b8173e907e3a59d19a36266e55b48528559432bd21c7d7e985',
    model: 'cuuupid/idm-vton',
  },
  REMBG: {
    version: 'fb8af171cfa1616ddcf1242c851bf158eaaa82c320c1bf4c9c45a30cc0fb3442',
    model: 'cjwbw/rembg',
  },
} as const;

// ==================== TIMEOUTS ====================

export const TIMEOUTS = {
  API_REQUEST: 30000, // 30 saniye
  VTON_POLLING: 3000, // 3 saniye
  VTON_MAX_ATTEMPTS: 60, // 60 deneme (3 dakika)
  OVERPASS: 25000, // 25 saniye
} as const;
