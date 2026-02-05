/**
 * Kombin v2 - Type Definitions
 * Tüm TypeScript tip tanımlamaları
 */

// ==================== ENUMS & UNIONS ====================

export type ClothCategory = 'top' | 'bottom' | 'outer' | 'dress' | 'accessory';

export type Gender = 'male' | 'female' | 'unisex';

// ==================== USER ====================

export interface AuthUser {
  id: string;
  email: string | null;
  displayName: string | null;
  photoURL?: string | null;
  isAnonymous: boolean;
}

// ==================== CLOTH ====================

export interface Cloth {
  id: string;
  userId: string;
  category: ClothCategory;
  imageUrl: string;
  processedUrl?: string; // Arka planı kaldırılmış
  gender: Gender;
  createdAt: Date;
}

export interface FirestoreCloth {
  id: string;
  userId: string;
  category: ClothCategory;
  imageUrl: string;
  processedUrl?: string;
  gender: Gender;
  createdAt: FirebaseTimestamp;
}

// ==================== KOMBIN ====================

export interface Kombin {
  id: string;
  userId: string;
  name: string;
  clothIds: string[];
  isFavorite: boolean;
  createdAt: Date;
}

export interface FirestoreKombin {
  id: string;
  userId: string;
  name: string;
  clothIds: string[];
  isFavorite: boolean;
  createdAt: FirebaseTimestamp;
}

// ==================== CUSTOM MODEL ====================

export interface CustomModel {
  id: string;
  userId: string;
  name: string;
  imageUrl: string;
  gender: Gender;
  createdAt: Date;
}

// ==================== TRY-ON ====================

export interface TryOnResult {
  id: string;
  userId: string;
  modelUrl: string;
  clothId: string;
  resultUrl: string;
  isFavorite: boolean;
  createdAt: Date;
}

// ==================== WEATHER ====================

export interface Weather {
  temperature: number;
  weatherCode: number;
  description: string;
}

// ==================== STORE ====================

export interface Store {
  id: string;
  name: string;
  lat: number;
  lon: number;
  distance?: number;
  type?: string;
}

// ==================== FIREBASE ====================

export interface FirebaseTimestamp {
  seconds: number;
  nanoseconds: number;
  toDate(): Date;
}

// ==================== NAVIGATION ====================

export type RootStackParamList = {
  Login: undefined;
  Home: undefined;
  Profile: undefined;
  Wardrobe: undefined;
  Kombin: undefined;
  TryOn: undefined;
  TryOnHistory: undefined;
  Trends: undefined;
  Stats: undefined;
  StyleQuiz: undefined;
};

// ==================== QUERY ====================

export interface QueryConstraint {
  field: string;
  operator: FirebaseFirestoreTypes.WhereFilterOp;
  value: any;
}

// ==================== PAGINATION ====================

export interface PaginationOptions {
  limit?: number;
  orderBy?: {
    field: string;
    direction: 'asc' | 'desc';
  };
  startAfter?: any; // Cursor for pagination (last document snapshot)
}

export interface PaginatedResult<T> {
  data: T[];
  hasMore: boolean;
  lastDoc?: any; // Last document for cursor-based pagination
}

// Firebase Firestore types placeholder
export namespace FirebaseFirestoreTypes {
  export type WhereFilterOp = 
    | '<' | '<=' | '==' | '!=' | '>=' | '>' 
    | 'array-contains' | 'array-contains-any' | 'in' | 'not-in';
}

// ==================== API RESPONSES ====================

export interface ReplicatePrediction {
  id: string;
  status: 'starting' | 'processing' | 'succeeded' | 'failed' | 'canceled';
  output?: string | string[];
  error?: string;
}

export interface WeatherAPIResponse {
  current_weather: {
    temperature: number;
    weathercode: number;
  };
}
