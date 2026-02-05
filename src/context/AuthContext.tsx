/**
 * Kombin v2 - Auth Context
 * Kullanıcı oturum yönetimi
 */

import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import {
  signInWithEmail,
  signUpWithEmail,
  signInAnonymously,
  signOut as firebaseSignOut,
  sendPasswordResetEmail,
  updatePassword as firebaseUpdatePassword,
  updateDisplayName as firebaseUpdateDisplayName,
  deleteUserAccount,
  onAuthStateChanged,
} from '../services/firebase';
import { logDebug, logError } from '../debug/logger';
import type { AuthUser } from '../types';

// ==================== TYPES ====================

interface AuthContextType {
  user: AuthUser | null;
  isLoading: boolean;
  isInitialized: boolean;
  isAuthenticated: boolean;
  isGuest: boolean;
  
  // Actions
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, displayName?: string) => Promise<void>;
  signInAsGuest: () => Promise<void>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  updatePassword: (newPassword: string) => Promise<void>;
  updateDisplayName: (displayName: string) => Promise<void>;
  deleteAccount: () => Promise<void>;
}

// ==================== CONTEXT ====================

const AuthContext = createContext<AuthContextType | null>(null);

// ==================== PROVIDER ====================

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);

  // Auth state listener
  useEffect(() => {
    logDebug('[AuthContext] Setting up auth listener');
    
    const unsubscribe = onAuthStateChanged((firebaseUser) => {
      logDebug('[AuthContext] Auth state changed', { user: firebaseUser?.id });
      setUser(firebaseUser);
      setIsInitialized(true);
    });

    return () => {
      logDebug('[AuthContext] Cleaning up auth listener');
      unsubscribe();
    };
  }, []);

  // Sign in with email
  const signIn = useCallback(async (email: string, password: string): Promise<void> => {
    try {
      setIsLoading(true);
      logDebug('[AuthContext] Signing in', { email });
      await signInWithEmail(email, password);
    } catch (error) {
      logError('[AuthContext] Sign in failed', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Sign up with email
  const signUp = useCallback(async (
    email: string,
    password: string,
    displayName?: string
  ): Promise<void> => {
    try {
      setIsLoading(true);
      logDebug('[AuthContext] Signing up', { email, displayName });
      await signUpWithEmail(email, password, displayName);
    } catch (error) {
      logError('[AuthContext] Sign up failed', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Sign in as guest
  const signInAsGuest = useCallback(async (): Promise<void> => {
    try {
      setIsLoading(true);
      logDebug('[AuthContext] Signing in as guest');
      await signInAnonymously();
    } catch (error) {
      logError('[AuthContext] Guest sign in failed', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Sign out
  const signOut = useCallback(async (): Promise<void> => {
    try {
      setIsLoading(true);
      logDebug('[AuthContext] Signing out');
      await firebaseSignOut();
    } catch (error) {
      logError('[AuthContext] Sign out failed', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Reset password
  const resetPassword = useCallback(async (email: string): Promise<void> => {
    try {
      setIsLoading(true);
      logDebug('[AuthContext] Resetting password', { email });
      await sendPasswordResetEmail(email);
    } catch (error) {
      logError('[AuthContext] Password reset failed', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Update password
  const updatePassword = useCallback(async (newPassword: string): Promise<void> => {
    try {
      setIsLoading(true);
      logDebug('[AuthContext] Updating password');
      await firebaseUpdatePassword(newPassword);
    } catch (error) {
      logError('[AuthContext] Password update failed', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Update display name
  const updateDisplayName = useCallback(async (displayName: string): Promise<void> => {
    try {
      setIsLoading(true);
      logDebug('[AuthContext] Updating display name', { displayName });
      await firebaseUpdateDisplayName(displayName);
      
      // Local state güncelle
      if (user) {
        setUser({ ...user, displayName });
      }
    } catch (error) {
      logError('[AuthContext] Display name update failed', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  // Delete account
  const deleteAccount = useCallback(async (): Promise<void> => {
    try {
      setIsLoading(true);
      logDebug('[AuthContext] Deleting account');
      await deleteUserAccount();
    } catch (error) {
      logError('[AuthContext] Account deletion failed', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const value: AuthContextType = {
    user,
    isLoading,
    isInitialized,
    isAuthenticated: !!user,
    isGuest: user?.isAnonymous ?? false,
    signIn,
    signUp,
    signInAsGuest,
    signOut,
    resetPassword,
    updatePassword,
    updateDisplayName,
    deleteAccount,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

// ==================== HOOK ====================

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

export default AuthContext;
