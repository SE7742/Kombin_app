/**
 * Kombin v2 - Firebase Service
 * Firebase Auth wrapper (AuthGateway üzerinden)
 */

import { AuthGateway } from '../gateways';
import { logDebug, logError } from '../debug/logger';
import { handleError } from '../errors';
import type { AuthUser } from '../types';

// ==================== AUTH FUNCTIONS ====================

/**
 * Email ile giriş
 */
export const signInWithEmail = async (email: string, password: string): Promise<AuthUser> => {
  try {
    logDebug('[Firebase] Signing in with email', { email });
    const result = await AuthGateway.signIn(email, password);
    return {
      id: result.user.uid,
      email: result.user.email,
      displayName: result.user.displayName,
      isAnonymous: result.user.isAnonymous,
    };
  } catch (error) {
    logError('[Firebase] Sign in failed', error);
    throw handleError(error, 'signInWithEmail');
  }
};

/**
 * Email ile kayıt
 */
export const signUpWithEmail = async (
  email: string,
  password: string,
  displayName?: string
): Promise<AuthUser> => {
  try {
    logDebug('[Firebase] Signing up with email', { email, displayName });
    const result = await AuthGateway.signUp(email, password);
    
    // Display name güncelle
    if (displayName) {
      await AuthGateway.updateDisplayName(displayName);
    }
    
    return {
      id: result.user.uid,
      email: result.user.email,
      displayName: displayName || result.user.displayName,
      isAnonymous: result.user.isAnonymous,
    };
  } catch (error) {
    logError('[Firebase] Sign up failed', error);
    throw handleError(error, 'signUpWithEmail');
  }
};

/**
 * Anonim giriş (misafir)
 */
export const signInAnonymously = async (): Promise<AuthUser> => {
  try {
    logDebug('[Firebase] Signing in anonymously');
    const result = await AuthGateway.signInAnonymously();
    return {
      id: result.user.uid,
      email: null,
      displayName: 'Misafir',
      isAnonymous: true,
    };
  } catch (error) {
    logError('[Firebase] Anonymous sign in failed', error);
    throw handleError(error, 'signInAnonymously');
  }
};

/**
 * Çıkış yap
 */
export const signOut = async (): Promise<void> => {
  try {
    logDebug('[Firebase] Signing out');
    await AuthGateway.signOut();
  } catch (error) {
    logError('[Firebase] Sign out failed', error);
    throw handleError(error, 'signOut');
  }
};

/**
 * Şifre sıfırlama emaili gönder
 */
export const sendPasswordResetEmail = async (email: string): Promise<void> => {
  try {
    logDebug('[Firebase] Sending password reset email', { email });
    await AuthGateway.resetPassword(email);
  } catch (error) {
    logError('[Firebase] Password reset failed', error);
    throw handleError(error, 'sendPasswordResetEmail');
  }
};

/**
 * Şifre güncelle
 */
export const updatePassword = async (newPassword: string): Promise<void> => {
  try {
    logDebug('[Firebase] Updating password');
    await AuthGateway.updatePassword(newPassword);
  } catch (error) {
    logError('[Firebase] Password update failed', error);
    throw handleError(error, 'updatePassword');
  }
};

/**
 * Kullanıcı adı güncelle
 */
export const updateDisplayName = async (displayName: string): Promise<void> => {
  try {
    logDebug('[Firebase] Updating display name', { displayName });
    await AuthGateway.updateDisplayName(displayName);
  } catch (error) {
    logError('[Firebase] Display name update failed', error);
    throw handleError(error, 'updateDisplayName');
  }
};

/**
 * Hesabı sil
 */
export const deleteUserAccount = async (): Promise<void> => {
  try {
    logDebug('[Firebase] Deleting user account');
    await AuthGateway.deleteAccount();
  } catch (error) {
    logError('[Firebase] Account deletion failed', error);
    throw handleError(error, 'deleteUserAccount');
  }
};

/**
 * Auth state değişikliklerini dinle
 */
export const onAuthStateChanged = (
  callback: (user: AuthUser | null) => void
): (() => void) => {
  return AuthGateway.onAuthStateChanged((gatewayUser) => {
    if (gatewayUser) {
      callback({
        id: gatewayUser.uid,
        email: gatewayUser.email,
        displayName: gatewayUser.displayName,
        isAnonymous: gatewayUser.isAnonymous,
      });
    } else {
      callback(null);
    }
  });
};

/**
 * Mevcut kullanıcıyı getir
 */
export const getCurrentUser = (): AuthUser | null => {
  const gatewayUser = AuthGateway.getCurrentUser();
  if (!gatewayUser) return null;
  
  return {
    id: gatewayUser.uid,
    email: gatewayUser.email,
    displayName: gatewayUser.displayName,
    isAnonymous: gatewayUser.isAnonymous,
  };
};
