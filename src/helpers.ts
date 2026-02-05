/**
 * Kombin v2 - Helper Functions
 * Yardımcı fonksiyonlar
 */

import { FirebaseTimestamp } from './types';

// ==================== ID GENERATION ====================

/**
 * UUID yerine custom ID generator
 * React Native'de crypto.getRandomValues() desteklenmediği için
 */
export const generateId = (): string => {
  const timestamp = Date.now().toString(36);
  const randomPart = Math.random().toString(36).substring(2, 15);
  const randomPart2 = Math.random().toString(36).substring(2, 15);
  return `${timestamp}-${randomPart}-${randomPart2}`;
};

// ==================== DATE FORMATTING ====================

export const formatDate = (date: Date | FirebaseTimestamp): string => {
  const d = isFirebaseTimestamp(date) ? date.toDate() : date;
  return d.toLocaleDateString('tr-TR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
};

export const formatDateTime = (date: Date | FirebaseTimestamp): string => {
  const d = isFirebaseTimestamp(date) ? date.toDate() : date;
  return d.toLocaleString('tr-TR', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export const formatRelativeTime = (date: Date | FirebaseTimestamp): string => {
  const d = isFirebaseTimestamp(date) ? date.toDate() : date;
  const now = new Date();
  const diffMs = now.getTime() - d.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffMins < 1) return 'Az önce';
  if (diffMins < 60) return `${diffMins} dakika önce`;
  if (diffHours < 24) return `${diffHours} saat önce`;
  if (diffDays < 7) return `${diffDays} gün önce`;
  return formatDate(d);
};

// ==================== TYPE GUARDS ====================

export const isFirebaseTimestamp = (value: unknown): value is FirebaseTimestamp => {
  return (
    typeof value === 'object' &&
    value !== null &&
    'seconds' in value &&
    'nanoseconds' in value &&
    'toDate' in value &&
    typeof (value as FirebaseTimestamp).toDate === 'function'
  );
};

// ==================== FIREBASE HELPERS ====================

export const toDate = (timestamp: FirebaseTimestamp | Date): Date => {
  if (isFirebaseTimestamp(timestamp)) {
    return timestamp.toDate();
  }
  return timestamp;
};

// ==================== STRING HELPERS ====================

export const truncate = (str: string, maxLength: number): string => {
  if (str.length <= maxLength) return str;
  return str.substring(0, maxLength - 3) + '...';
};

export const capitalize = (str: string): string => {
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
};

// ==================== URL HELPERS ====================

export const isFirebaseUrl = (url: string): boolean => {
  return url.startsWith('https://firebasestorage.googleapis.com/');
};

export const isValidUrl = (url: string): boolean => {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
};

// ==================== ARRAY HELPERS ====================

export const chunk = <T>(array: T[], size: number): T[][] => {
  const chunks: T[][] = [];
  for (let i = 0; i < array.length; i += size) {
    chunks.push(array.slice(i, i + size));
  }
  return chunks;
};

export const shuffle = <T>(array: T[]): T[] => {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
};

// ==================== MATH HELPERS ====================

export const clamp = (value: number, min: number, max: number): number => {
  return Math.min(Math.max(value, min), max);
};

export const calculateDistance = (
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number => {
  // Haversine formula
  const R = 6371; // Earth's radius in km
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

const toRad = (deg: number): number => {
  return deg * (Math.PI / 180);
};

// ==================== ASYNC HELPERS ====================

export const sleep = (ms: number): Promise<void> => {
  return new Promise(resolve => setTimeout(resolve, ms));
};

export const retry = async <T>(
  fn: () => Promise<T>,
  maxAttempts: number = 3,
  delayMs: number = 1000
): Promise<T> => {
  let lastError: Error | undefined;
  
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error));
      if (attempt < maxAttempts) {
        await sleep(delayMs * attempt); // Exponential backoff
      }
    }
  }
  
  throw lastError;
};

// ==================== WEATHER HELPERS ====================

export const getClothingSuggestion = (temperature: number, weatherCode: number): string => {
  // Yağışlı hava
  if ([51, 53, 55, 61, 63, 65, 80, 81, 82, 95, 96, 99].includes(weatherCode)) {
    return '☔ Yağmurluk veya şemsiye almayı unutma!';
  }
  
  // Karlı hava
  if ([71, 73, 75].includes(weatherCode)) {
    return '❄️ Kalın mont ve bot giymeyi unutma!';
  }
  
  // Sıcaklığa göre öneri
  if (temperature >= 30) {
    return '🌞 Çok sıcak! Hafif ve açık renkli kıyafetler tercih et.';
  }
  if (temperature >= 20) {
    return '😎 Güzel hava! T-shirt ve şort/etek uygun olabilir.';
  }
  if (temperature >= 10) {
    return '🧥 Serin! Üzerine bir ceket veya hırka al.';
  }
  if (temperature >= 0) {
    return '🥶 Soğuk! Mont, atkı ve eldiven gerekebilir.';
  }
  
  return '🥶 Çok soğuk! Kalın giyinmeyi unutma!';
};
