/**
 * Kombin v2 - Error Management
 * Merkezi hata yönetimi sistemi
 */

// ==================== APP ERROR CLASS ====================

export class AppError extends Error {
  code: string;
  originalError?: Error;
  timestamp: Date;

  constructor(code: string, message: string, originalError?: Error) {
    super(message);
    this.name = 'AppError';
    this.code = code;
    this.originalError = originalError;
    this.timestamp = new Date();
  }

  toJSON() {
    return {
      name: this.name,
      code: this.code,
      message: this.message,
      timestamp: this.timestamp.toISOString(),
      originalError: this.originalError?.message,
    };
  }
}

// ==================== ERROR CODES ====================

export const ErrorCodes = {
  // Auth Errors (A1xx)
  AUTH_SIGN_IN_FAILED: 'A101',
  AUTH_SIGN_UP_FAILED: 'A102',
  AUTH_SIGN_OUT_FAILED: 'A103',
  AUTH_PASSWORD_RESET_FAILED: 'A104',
  AUTH_USER_NOT_FOUND: 'A105',
  AUTH_INVALID_CREDENTIALS: 'A106',
  AUTH_EMAIL_IN_USE: 'A107',
  AUTH_WEAK_PASSWORD: 'A108',
  
  // Firestore Errors (D1xx)
  FIRESTORE_READ_FAILED: 'D101',
  FIRESTORE_WRITE_FAILED: 'D102',
  FIRESTORE_DELETE_FAILED: 'D103',
  FIRESTORE_QUERY_FAILED: 'D104',
  
  // Storage Errors (S1xx)
  STORAGE_UPLOAD_FAILED: 'S101',
  STORAGE_DOWNLOAD_FAILED: 'S102',
  STORAGE_DELETE_FAILED: 'S103',
  STORAGE_URL_FAILED: 'S104',
  
  // Service Errors (E1xx)
  SERVICE_CLOTH_UPLOAD_FAILED: 'E101',
  SERVICE_CLOTH_DELETE_FAILED: 'E102',
  SERVICE_KOMBIN_CREATE_FAILED: 'E103',
  SERVICE_KOMBIN_DELETE_FAILED: 'E104',
  SERVICE_TRYON_FAILED: 'E105',
  SERVICE_WEATHER_FAILED: 'E106',
  SERVICE_STORE_FAILED: 'E107',
  SERVICE_BG_REMOVAL_FAILED: 'E108',
  SERVICE_IMAGE_OPTIMIZE_FAILED: 'E109',
  
  // API Errors (R1xx)
  API_REPLICATE_FAILED: 'R101',
  API_REPLICATE_TIMEOUT: 'R102',
  API_REPLICATE_INVALID_VERSION: 'R103',
  API_REPLICATE_INSUFFICIENT_CREDIT: 'R104',
  API_WEATHER_FAILED: 'R105',
  API_OVERPASS_FAILED: 'R106',
  API_OVERPASS_TIMEOUT: 'R107',
  
  // Network Errors (N1xx)
  NETWORK_OFFLINE: 'N101',
  NETWORK_TIMEOUT: 'N102',
  NETWORK_REQUEST_FAILED: 'N103',
  
  // Validation Errors (V1xx)
  VALIDATION_INVALID_INPUT: 'V101',
  VALIDATION_MISSING_FIELD: 'V102',
  VALIDATION_INVALID_FORMAT: 'V103',
  
  // Authorization Errors (Z1xx)
  AUTH_UNAUTHORIZED: 'Z101',
  AUTH_RESOURCE_NOT_FOUND: 'Z102',
  
  // Unknown
  UNKNOWN: 'U000',
} as const;

// ==================== ERROR MESSAGES ====================

export const ErrorMessages: Record<string, string> = {
  // Auth
  [ErrorCodes.AUTH_SIGN_IN_FAILED]: 'Giriş yapılamadı',
  [ErrorCodes.AUTH_SIGN_UP_FAILED]: 'Kayıt oluşturulamadı',
  [ErrorCodes.AUTH_SIGN_OUT_FAILED]: 'Çıkış yapılamadı',
  [ErrorCodes.AUTH_PASSWORD_RESET_FAILED]: 'Şifre sıfırlama başarısız',
  [ErrorCodes.AUTH_USER_NOT_FOUND]: 'Kullanıcı bulunamadı',
  [ErrorCodes.AUTH_INVALID_CREDENTIALS]: 'Geçersiz email veya şifre',
  [ErrorCodes.AUTH_EMAIL_IN_USE]: 'Bu email zaten kullanımda',
  [ErrorCodes.AUTH_WEAK_PASSWORD]: 'Şifre çok zayıf',
  
  // Firestore
  [ErrorCodes.FIRESTORE_READ_FAILED]: 'Veri okunamadı',
  [ErrorCodes.FIRESTORE_WRITE_FAILED]: 'Veri kaydedilemedi',
  [ErrorCodes.FIRESTORE_DELETE_FAILED]: 'Veri silinemedi',
  [ErrorCodes.FIRESTORE_QUERY_FAILED]: 'Sorgu başarısız',
  
  // Storage
  [ErrorCodes.STORAGE_UPLOAD_FAILED]: 'Dosya yüklenemedi',
  [ErrorCodes.STORAGE_DOWNLOAD_FAILED]: 'Dosya indirilemedi',
  [ErrorCodes.STORAGE_DELETE_FAILED]: 'Dosya silinemedi',
  
  // Service
  [ErrorCodes.SERVICE_CLOTH_UPLOAD_FAILED]: 'Kıyafet eklenemedi',
  [ErrorCodes.SERVICE_CLOTH_DELETE_FAILED]: 'Kıyafet silinemedi',
  [ErrorCodes.SERVICE_KOMBIN_CREATE_FAILED]: 'Kombin oluşturulamadı',
  [ErrorCodes.SERVICE_TRYON_FAILED]: 'Sanal deneme başarısız',
  [ErrorCodes.SERVICE_WEATHER_FAILED]: 'Hava durumu alınamadı',
  [ErrorCodes.SERVICE_STORE_FAILED]: 'Mağazalar bulunamadı',
  
  // API
  [ErrorCodes.API_REPLICATE_FAILED]: 'AI servisi başarısız',
  [ErrorCodes.API_REPLICATE_TIMEOUT]: 'AI servisi zaman aşımı',
  [ErrorCodes.API_REPLICATE_INSUFFICIENT_CREDIT]: 'Yetersiz kredi',
  
  // Network
  [ErrorCodes.NETWORK_OFFLINE]: 'İnternet bağlantısı yok',
  [ErrorCodes.NETWORK_TIMEOUT]: 'Bağlantı zaman aşımı',
  
  // Authorization
  [ErrorCodes.AUTH_UNAUTHORIZED]: 'Bu işlem için yetkiniz yok',
  [ErrorCodes.AUTH_RESOURCE_NOT_FOUND]: 'Kaynak bulunamadı',
  
  // Unknown
  [ErrorCodes.UNKNOWN]: 'Beklenmeyen bir hata oluştu',
};

// ==================== ERROR FACTORY ====================

export const createAppError = (
  code: string,
  customMessage?: string,
  originalError?: Error
): AppError => {
  const message = customMessage || ErrorMessages[code] || ErrorMessages[ErrorCodes.UNKNOWN];
  return new AppError(code, message, originalError);
};

// ==================== ERROR HANDLER ====================

export const handleError = (error: unknown, context?: string): AppError => {
  if (error instanceof AppError) {
    return error;
  }

  if (error instanceof Error) {
    // Firebase Auth errors
    if (error.message.includes('auth/user-not-found')) {
      return createAppError(ErrorCodes.AUTH_USER_NOT_FOUND, undefined, error);
    }
    if (error.message.includes('auth/wrong-password')) {
      return createAppError(ErrorCodes.AUTH_INVALID_CREDENTIALS, undefined, error);
    }
    if (error.message.includes('auth/email-already-in-use')) {
      return createAppError(ErrorCodes.AUTH_EMAIL_IN_USE, undefined, error);
    }
    if (error.message.includes('auth/weak-password')) {
      return createAppError(ErrorCodes.AUTH_WEAK_PASSWORD, undefined, error);
    }
    
    // Network errors
    if (error.message.includes('network') || error.message.includes('Network')) {
      return createAppError(ErrorCodes.NETWORK_OFFLINE, undefined, error);
    }
    
    // Replicate errors
    if (error.message.includes('402') || error.message.includes('Insufficient')) {
      return createAppError(ErrorCodes.API_REPLICATE_INSUFFICIENT_CREDIT, undefined, error);
    }
    if (error.message.includes('422') || error.message.includes('Invalid version')) {
      return createAppError(ErrorCodes.API_REPLICATE_INVALID_VERSION, undefined, error);
    }

    return createAppError(ErrorCodes.UNKNOWN, `${context ? `[${context}] ` : ''}${error.message}`, error);
  }

  return createAppError(ErrorCodes.UNKNOWN, context);
};
