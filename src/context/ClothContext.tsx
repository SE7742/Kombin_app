/**
 * Kombin v2 - Cloth Context
 * Kıyafet state yönetimi
 */

import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import {
  uploadCloth,
  getAllClothes,
  deleteCloth as deleteClothService,
} from '../services/clothService';
import { useAuth } from './AuthContext';
import { logDebug, logError } from '../debug/logger';
import { AppError } from '../errors';
import type { Cloth, ClothCategory, Gender } from '../types';

// ==================== TYPES ====================

interface ClothContextType {
  clothes: Cloth[];
  isLoading: boolean;
  isAdding: boolean;
  error: AppError | null;
  
  // Actions
  addCloth: (imageUri: string, category: ClothCategory, gender?: Gender) => Promise<Cloth | null>;
  deleteCloth: (clothId: string) => Promise<void>;
  refreshClothes: () => Promise<void>;
  clearError: () => void;
  getClothById: (clothId: string) => Cloth | undefined;
  getClothesByCategory: (category: ClothCategory) => Cloth[];
}

// ==================== CONTEXT ====================

const ClothContext = createContext<ClothContextType | null>(null);

// ==================== PROVIDER ====================

interface ClothProviderProps {
  children: ReactNode;
}

export const ClothProvider: React.FC<ClothProviderProps> = ({ children }) => {
  const { user } = useAuth();
  const [clothes, setClothes] = useState<Cloth[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const [error, setError] = useState<AppError | null>(null);

  // Kıyafet ekle
  const addCloth = useCallback(async (
    imageUri: string,
    category: ClothCategory,
    gender: Gender = 'unisex'
  ): Promise<Cloth | null> => {
    if (!user) {
      logError('[ClothContext] No user logged in');
      return null;
    }

    try {
      setIsAdding(true);
      setError(null);
      
      logDebug('[ClothContext] Adding cloth', { category, gender });
      
      const cloth = await uploadCloth({
        userId: user.id,
        imageUri,
        category,
        gender,
      });
      
      // State güncelle
      setClothes(prev => [cloth, ...prev]);
      
      logDebug('[ClothContext] Cloth added', { clothId: cloth.id });
      return cloth;
    } catch (err) {
      logError('[ClothContext] Add cloth failed', err);
      setError(err instanceof AppError ? err : null);
      return null;
    } finally {
      setIsAdding(false);
    }
  }, [user]);

  // Kıyafet sil
  const deleteCloth = useCallback(async (clothId: string): Promise<void> => {
    if (!user) {
      logError('[ClothContext] No user logged in');
      return;
    }
    
    try {
      logDebug('[ClothContext] Deleting cloth', { clothId });
      
      const cloth = clothes.find(c => c.id === clothId);
      
      // userId'yi yetki kontrolü için gönder
      await deleteClothService(clothId, user.id, cloth?.imageUrl);
      
      // State güncelle
      setClothes(prev => prev.filter(c => c.id !== clothId));
      
      logDebug('[ClothContext] Cloth deleted', { clothId });
    } catch (err) {
      logError('[ClothContext] Delete cloth failed', err);
      setError(err instanceof AppError ? err : null);
      throw err;
    }
  }, [clothes, user]);

  // Kıyafetleri yenile
  const refreshClothes = useCallback(async (): Promise<void> => {
    if (!user) {
      logDebug('[ClothContext] No user, skipping refresh');
      return;
    }

    try {
      setIsLoading(true);
      setError(null);
      
      logDebug('[ClothContext] Refreshing clothes');
      
      const fetchedClothes = await getAllClothes(user.id);
      setClothes(fetchedClothes);
      
      logDebug('[ClothContext] Clothes refreshed', { count: fetchedClothes.length });
    } catch (err) {
      logError('[ClothContext] Refresh failed', err);
      setError(err instanceof AppError ? err : null);
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  // Error temizle
  const clearError = useCallback((): void => {
    setError(null);
  }, []);

  // ID ile kıyafet bul
  const getClothById = useCallback((clothId: string): Cloth | undefined => {
    return clothes.find(c => c.id === clothId);
  }, [clothes]);

  // Kategoriye göre filtrele
  const getClothesByCategory = useCallback((category: ClothCategory): Cloth[] => {
    return clothes.filter(c => c.category === category);
  }, [clothes]);

  const value: ClothContextType = {
    clothes,
    isLoading,
    isAdding,
    error,
    addCloth,
    deleteCloth,
    refreshClothes,
    clearError,
    getClothById,
    getClothesByCategory,
  };

  return (
    <ClothContext.Provider value={value}>
      {children}
    </ClothContext.Provider>
  );
};

// ==================== HOOK ====================

export const useCloth = (): ClothContextType => {
  const context = useContext(ClothContext);
  if (!context) {
    throw new Error('useCloth must be used within ClothProvider');
  }
  return context;
};

export default ClothContext;
