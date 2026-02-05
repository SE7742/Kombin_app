/**
 * Kombin v2 - Type Definitions
 * Navigation ve ortak tip tanımları
 */

import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RouteProp } from '@react-navigation/native';

// ==================== NAVIGATION TYPES ====================

export type RootStackParamList = {
  Login: undefined;
  Home: undefined;
  Profile: undefined;
  Wardrobe: undefined;
  Kombin: { kombindId?: string } | undefined;
  TryOn: { clothIds?: string[] } | undefined;
  TryOnHistory: undefined;
  Trends: undefined;
  Stats: undefined;
  StyleQuiz: undefined;
};

export type ScreenNavigationProp<T extends keyof RootStackParamList> = 
  NativeStackNavigationProp<RootStackParamList, T>;

export type ScreenRouteProp<T extends keyof RootStackParamList> = 
  RouteProp<RootStackParamList, T>;

// ==================== USER TYPES ====================

export interface User {
  id: string;
  email: string;
  displayName: string | null;
  photoURL: string | null;
  createdAt: Date;
  styleProfile?: StyleProfile;
}

export interface StyleProfile {
  favoriteColors: string[];
  preferredStyles: string[];
  bodyType?: string;
  quizCompleted: boolean;
}

// ==================== CLOTH TYPES ====================

export type ClothCategory = 
  | 'tops'      // Üst giyim
  | 'bottoms'   // Alt giyim
  | 'dresses'   // Elbiseler
  | 'outerwear' // Dış giyim
  | 'shoes'     // Ayakkabılar
  | 'accessories'; // Aksesuarlar

export type ClothColor = 
  | 'black' | 'white' | 'gray' | 'navy' 
  | 'blue' | 'red' | 'green' | 'yellow' 
  | 'orange' | 'pink' | 'purple' | 'brown' 
  | 'beige' | 'multicolor';

export type ClothSeason = 'spring' | 'summer' | 'fall' | 'winter' | 'all';

export interface Cloth {
  id: string;
  userId: string;
  name: string;
  category: ClothCategory;
  color: ClothColor;
  season: ClothSeason[];
  imageUrl: string;
  thumbnailUrl?: string;
  brand?: string;
  notes?: string;
  favorite: boolean;
  wearCount: number;
  lastWorn?: Date;
  createdAt: Date;
  updatedAt: Date;
}

// ==================== KOMBIN TYPES ====================

export interface Kombin {
  id: string;
  userId: string;
  name: string;
  clothIds: string[];
  occasion?: string;
  season: ClothSeason[];
  rating?: number;
  notes?: string;
  imageUrl?: string;
  favorite: boolean;
  wearCount: number;
  lastWorn?: Date;
  createdAt: Date;
  updatedAt: Date;
}

// ==================== TRY-ON TYPES ====================

export interface TryOnResult {
  id: string;
  userId: string;
  kombindId?: string;
  clothIds: string[];
  resultImageUrl: string;
  createdAt: Date;
}

// ==================== WEATHER TYPES ====================

export interface WeatherData {
  temperature: number;
  condition: string;
  icon: string;
  humidity: number;
  windSpeed: number;
  location: string;
}

// ==================== STATS TYPES ====================

export interface WardrobeStats {
  totalClothes: number;
  byCategory: Record<ClothCategory, number>;
  byColor: Record<string, number>;
  bySeason: Record<ClothSeason, number>;
  mostWorn: Cloth[];
  leastWorn: Cloth[];
  favorites: number;
}

export interface KombinStats {
  totalKombins: number;
  totalWears: number;
  favoriteKombins: number;
  averageRating: number;
  mostUsedClothes: Cloth[];
}

// ==================== COMMON PROPS ====================

export interface BaseScreenProps {
  navigation: ScreenNavigationProp<keyof RootStackParamList>;
}
