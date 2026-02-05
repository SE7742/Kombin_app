/**
 * Kombin v2 - Kombin Context
 * Kombin state yönetimi
 */

import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import {
  createKombin as createKombinService,
  getAllKombins,
  deleteKombin as deleteKombinService,
  toggleKombinFavorite,
} from '../services/kombinService';
import { useAuth } from './AuthContext';
import { logDebug, logError } from '../debug/logger';
import { AppError } from '../errors';
import type { Kombin } from '../types';

// ==================== TYPES ====================

interface KombinContextType {
  kombins: Kombin[];
  isLoading: boolean;
  isCreating: boolean;
  error: AppError | null;
  
  // Actions
  createKombin: (name: string, clothIds: string[]) => Promise<Kombin | null>;
  deleteKombin: (kombinId: string) => Promise<void>;
  toggleFavorite: (kombinId: string) => Promise<void>;
  refreshKombins: () => Promise<void>;
  clearError: () => void;
  getKombinById: (kombinId: string) => Kombin | undefined;
  getFavoriteKombins: () => Kombin[];
}

// ==================== CONTEXT ====================

const KombinContext = createContext<KombinContextType | null>(null);

// ==================== PROVIDER ====================

interface KombinProviderProps {
  children: ReactNode;
}

export const KombinProvider: React.FC<KombinProviderProps> = ({ children }) => {
  const { user } = useAuth();
  const [kombins, setKombins] = useState<Kombin[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState<AppError | null>(null);

  // Kombin oluştur
  const createKombin = useCallback(async (
    name: string,
    clothIds: string[]
  ): Promise<Kombin | null> => {
    if (!user) {
      logError('[KombinContext] No user logged in');
      return null;
    }

    try {
      setIsCreating(true);
      setError(null);
      
      logDebug('[KombinContext] Creating kombin', { name, clothCount: clothIds.length });
      
      const kombin = await createKombinService({
        userId: user.id,
        name,
        clothIds,
      });
      
      // State güncelle
      setKombins(prev => [kombin, ...prev]);
      
      logDebug('[KombinContext] Kombin created', { kombinId: kombin.id });
      return kombin;
    } catch (err) {
      logError('[KombinContext] Create kombin failed', err);
      setError(err instanceof AppError ? err : null);
      return null;
    } finally {
      setIsCreating(false);
    }
  }, [user]);

  // Kombin sil
  const deleteKombin = useCallback(async (kombinId: string): Promise<void> => {
    if (!user) {
      logError('[KombinContext] No user logged in');
      return;
    }
    
    try {
      logDebug('[KombinContext] Deleting kombin', { kombinId });
      
      // userId'yi yetki kontrolü için gönder
      await deleteKombinService(kombinId, user.id);
      
      // State güncelle
      setKombins(prev => prev.filter(k => k.id !== kombinId));
      
      logDebug('[KombinContext] Kombin deleted', { kombinId });
    } catch (err) {
      logError('[KombinContext] Delete kombin failed', err);
      setError(err instanceof AppError ? err : null);
      throw err;
    }
  }, [user]);

  // Favori toggle
  const toggleFavorite = useCallback(async (kombinId: string): Promise<void> => {
    if (!user) {
      logError('[KombinContext] No user logged in');
      return;
    }
    
    try {
      const kombin = kombins.find(k => k.id === kombinId);
      if (!kombin) return;
      
      logDebug('[KombinContext] Toggling favorite', { kombinId, current: kombin.isFavorite });
      
      // userId'yi yetki kontrolü için gönder
      await toggleKombinFavorite(kombinId, user.id, kombin.isFavorite);
      
      // State güncelle
      setKombins(prev => prev.map(k => 
        k.id === kombinId ? { ...k, isFavorite: !k.isFavorite } : k
      ));
    } catch (err) {
      logError('[KombinContext] Toggle favorite failed', err);
      throw err;
    }
  }, [kombins, user]);

  // Kombinleri yenile
  const refreshKombins = useCallback(async (): Promise<void> => {
    if (!user) {
      logDebug('[KombinContext] No user, skipping refresh');
      return;
    }

    try {
      setIsLoading(true);
      setError(null);
      
      logDebug('[KombinContext] Refreshing kombins');
      
      const fetchedKombins = await getAllKombins(user.id);
      setKombins(fetchedKombins);
      
      logDebug('[KombinContext] Kombins refreshed', { count: fetchedKombins.length });
    } catch (err) {
      logError('[KombinContext] Refresh failed', err);
      setError(err instanceof AppError ? err : null);
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  // Error temizle
  const clearError = useCallback((): void => {
    setError(null);
  }, []);

  // ID ile kombin bul
  const getKombinById = useCallback((kombinId: string): Kombin | undefined => {
    return kombins.find(k => k.id === kombinId);
  }, [kombins]);

  // Favori kombinler
  const getFavoriteKombins = useCallback((): Kombin[] => {
    return kombins.filter(k => k.isFavorite);
  }, [kombins]);

  const value: KombinContextType = {
    kombins,
    isLoading,
    isCreating,
    error,
    createKombin,
    deleteKombin,
    toggleFavorite,
    refreshKombins,
    clearError,
    getKombinById,
    getFavoriteKombins,
  };

  return (
    <KombinContext.Provider value={value}>
      {children}
    </KombinContext.Provider>
  );
};

// ==================== HOOK ====================

export const useKombin = (): KombinContextType => {
  const context = useContext(KombinContext);
  if (!context) {
    throw new Error('useKombin must be used within KombinProvider');
  }
  return context;
};

export default KombinContext;
