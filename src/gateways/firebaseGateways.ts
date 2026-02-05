/**
 * Kombin v2 - Firebase Gateways
 * Firebase servislerine düşük seviyeli erişim
 */

import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';
import storage from '@react-native-firebase/storage';
import { logDebug, logError, logWarning, logFirebase } from '../debug/logger';
import { QueryConstraint, PaginationOptions, PaginatedResult } from '../types';
import { isFirebaseUrl } from '../helpers';
import type { IAuthGateway, IFirestoreGateway, IStorageGateway, AuthResult, AuthUser } from './interfaces';

// ==================== AUTH GATEWAY ====================

export const AuthGateway: IAuthGateway = {
  async signIn(email: string, password: string): Promise<AuthResult> {
    logFirebase('signIn', 'auth', { email });
    const result = await auth().signInWithEmailAndPassword(email, password);
    return {
      user: {
        uid: result.user.uid,
        email: result.user.email,
        displayName: result.user.displayName,
        isAnonymous: result.user.isAnonymous,
      },
    };
  },

  async signUp(email: string, password: string): Promise<AuthResult> {
    logFirebase('signUp', 'auth', { email });
    const result = await auth().createUserWithEmailAndPassword(email, password);
    return {
      user: {
        uid: result.user.uid,
        email: result.user.email,
        displayName: result.user.displayName,
        isAnonymous: result.user.isAnonymous,
      },
    };
  },

  async signOut(): Promise<void> {
    logFirebase('signOut', 'auth');
    await auth().signOut();
  },

  async signInAnonymously(): Promise<AuthResult> {
    logFirebase('signInAnonymously', 'auth');
    const result = await auth().signInAnonymously();
    return {
      user: {
        uid: result.user.uid,
        email: result.user.email,
        displayName: result.user.displayName,
        isAnonymous: result.user.isAnonymous,
      },
    };
  },

  async resetPassword(email: string): Promise<void> {
    logFirebase('resetPassword', 'auth', { email });
    await auth().sendPasswordResetEmail(email);
  },

  async updatePassword(newPassword: string): Promise<void> {
    logFirebase('updatePassword', 'auth');
    const user = auth().currentUser;
    if (!user) throw new Error('No user logged in');
    await user.updatePassword(newPassword);
  },

  async updateDisplayName(displayName: string): Promise<void> {
    logFirebase('updateDisplayName', 'auth', { displayName });
    const user = auth().currentUser;
    if (!user) throw new Error('No user logged in');
    await user.updateProfile({ displayName });
  },

  async deleteAccount(): Promise<void> {
    logFirebase('deleteAccount', 'auth');
    const user = auth().currentUser;
    if (!user) throw new Error('No user logged in');
    await user.delete();
  },

  getCurrentUser(): AuthUser | null {
    const user = auth().currentUser;
    if (!user) return null;
    return {
      uid: user.uid,
      email: user.email,
      displayName: user.displayName,
      isAnonymous: user.isAnonymous,
    };
  },

  onAuthStateChanged(callback: (user: AuthUser | null) => void): () => void {
    return auth().onAuthStateChanged((firebaseUser) => {
      if (firebaseUser) {
        callback({
          uid: firebaseUser.uid,
          email: firebaseUser.email,
          displayName: firebaseUser.displayName,
          isAnonymous: firebaseUser.isAnonymous,
        });
      } else {
        callback(null);
      }
    });
  },
};

// ==================== FIRESTORE GATEWAY ====================

export const FirestoreGateway: IFirestoreGateway = {
  async getDocument<T>(collection: string, docId: string): Promise<T | null> {
    try {
      logFirebase('getDocument', `${collection}/${docId}`);
      const doc = await firestore().collection(collection).doc(docId).get();
      if (!doc.exists) return null;
      return { id: doc.id, ...doc.data() } as T;
    } catch (error) {
      logError(`[Firestore.getDocument] ${collection}/${docId}`, error);
      return null;
    }
  },

  async setDocument(collection: string, docId: string, data: object): Promise<void> {
    logFirebase('setDocument', `${collection}/${docId}`, data);
    await firestore().collection(collection).doc(docId).set(data);
  },

  async updateDocument(collection: string, docId: string, data: Partial<object>): Promise<void> {
    logFirebase('updateDocument', `${collection}/${docId}`, data);
    await firestore().collection(collection).doc(docId).update(data);
  },

  async deleteDocument(collection: string, docId: string): Promise<void> {
    logFirebase('deleteDocument', `${collection}/${docId}`);
    await firestore().collection(collection).doc(docId).delete();
  },

  async getCollection<T>(collection: string, constraints?: QueryConstraint[]): Promise<T[]> {
    try {
      logFirebase('getCollection', collection, { constraints });
      
      let query: FirebaseFirestoreTypes.Query = firestore().collection(collection);
      
      if (constraints && constraints.length > 0) {
        constraints.forEach(c => {
          query = query.where(c.field, c.operator, c.value);
        });
      }
      
      const snapshot = await query.get();
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as T));
    } catch (error) {
      logError(`[Firestore.getCollection] ${collection}`, error);
      return [];
    }
  },

  async queryCollection<T>(collection: string, constraints: QueryConstraint[]): Promise<T[]> {
    return this.getCollection<T>(collection, constraints);
  },

  async getPaginatedCollection<T>(
    collection: string,
    constraints?: QueryConstraint[],
    pagination?: PaginationOptions
  ): Promise<PaginatedResult<T>> {
    try {
      logFirebase('getPaginatedCollection', collection, { constraints, pagination });
      
      let query: FirebaseFirestoreTypes.Query = firestore().collection(collection);
      
      // Constraint'leri uygula
      if (constraints && constraints.length > 0) {
        constraints.forEach(c => {
          query = query.where(c.field, c.operator, c.value);
        });
      }
      
      // Sıralama
      if (pagination?.orderBy) {
        query = query.orderBy(pagination.orderBy.field, pagination.orderBy.direction);
      }
      
      // Cursor (sayfalama için)
      if (pagination?.startAfter) {
        query = query.startAfter(pagination.startAfter);
      }
      
      // Limit (+1 for checking hasMore)
      const limit = pagination?.limit || 20;
      query = query.limit(limit + 1);
      
      const snapshot = await query.get();
      const docs = snapshot.docs;
      
      // Daha fazla veri var mı kontrol et
      const hasMore = docs.length > limit;
      const actualDocs = hasMore ? docs.slice(0, limit) : docs;
      
      return {
        data: actualDocs.map(doc => ({ id: doc.id, ...doc.data() } as T)),
        hasMore,
        lastDoc: actualDocs.length > 0 ? actualDocs[actualDocs.length - 1] : undefined,
      };
    } catch (error) {
      logError(`[Firestore.getPaginatedCollection] ${collection}`, error);
      throw error;
    }
  },
};

// ==================== STORAGE GATEWAY ====================

export const StorageGateway: IStorageGateway = {
  async uploadFile(path: string, fileUri: string): Promise<string> {
    logFirebase('uploadFile', path);
    
    const reference = storage().ref(path);
    await reference.putFile(fileUri);
    const downloadUrl = await reference.getDownloadURL();
    
    logDebug(`[Storage.uploadFile] URL: ${downloadUrl}`);
    return downloadUrl;
  },

  async downloadUrl(path: string): Promise<string> {
    logFirebase('downloadUrl', path);
    const reference = storage().ref(path);
    return await reference.getDownloadURL();
  },

  async deleteFile(pathOrUrl: string): Promise<void> {
    // Sadece Firebase URL'lerini silmeye çalış
    if (!isFirebaseUrl(pathOrUrl)) {
      logWarning(`[Storage.delete] Harici URL silme atlandı: ${pathOrUrl}`);
      return;
    }
    
    try {
      logFirebase('deleteFile', pathOrUrl);
      const reference = storage().refFromURL(pathOrUrl);
      await reference.delete();
    } catch (error) {
      logError(`[Storage.delete] Dosya silinemedi: ${pathOrUrl}`, error);
      // Hata fırlatma - silme başarısız olsa bile devam et
    }
  },
};

// ==================== TYPE IMPORTS ====================

import type { FirebaseFirestoreTypes } from '@react-native-firebase/firestore';
