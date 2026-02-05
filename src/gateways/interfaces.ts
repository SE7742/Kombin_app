/**
 * Kombin v2 - Gateway Interfaces
 * Data layer interface tanımları
 */

import { QueryConstraint, PaginationOptions, PaginatedResult } from '../types';

// ==================== AUTH GATEWAY ====================

export interface IAuthGateway {
  signIn(email: string, password: string): Promise<AuthResult>;
  signUp(email: string, password: string): Promise<AuthResult>;
  signOut(): Promise<void>;
  signInAnonymously(): Promise<AuthResult>;
  resetPassword(email: string): Promise<void>;
  updatePassword(newPassword: string): Promise<void>;
  updateDisplayName(displayName: string): Promise<void>;
  deleteAccount(): Promise<void>;
  getCurrentUser(): AuthUser | null;
  onAuthStateChanged(callback: (user: AuthUser | null) => void): () => void;
}

export interface AuthResult {
  user: AuthUser;
}

export interface AuthUser {
  uid: string;
  email: string | null;
  displayName: string | null;
  isAnonymous: boolean;
}

// ==================== FIRESTORE GATEWAY ====================

export interface IFirestoreGateway {
  getDocument<T>(collection: string, docId: string): Promise<T | null>;
  setDocument(collection: string, docId: string, data: object): Promise<void>;
  updateDocument(collection: string, docId: string, data: Partial<object>): Promise<void>;
  deleteDocument(collection: string, docId: string): Promise<void>;
  getCollection<T>(collection: string, constraints?: QueryConstraint[]): Promise<T[]>;
  queryCollection<T>(collection: string, constraints: QueryConstraint[]): Promise<T[]>;
  getPaginatedCollection<T>(
    collection: string,
    constraints?: QueryConstraint[],
    pagination?: PaginationOptions
  ): Promise<PaginatedResult<T>>;
}

// ==================== STORAGE GATEWAY ====================

export interface IStorageGateway {
  uploadFile(path: string, fileUri: string): Promise<string>;
  downloadUrl(path: string): Promise<string>;
  deleteFile(pathOrUrl: string): Promise<void>;
}

// ==================== COMBINED GATEWAY ====================

export interface IGateway {
  auth: IAuthGateway;
  firestore: IFirestoreGateway;
  storage: IStorageGateway;
}
