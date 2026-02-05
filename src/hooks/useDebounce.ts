/**
 * Kombin v2 - Debounce Hook
 * Hızlı tekrarlanan işlemleri önler
 */

import { useCallback, useRef, useState } from 'react';

/**
 * Debounce hook - belirli bir süre içinde tekrarlanan çağrıları önler
 * @param callback - Çağrılacak fonksiyon
 * @param delay - Bekleme süresi (ms)
 */
export const useDebounce = <T extends (...args: any[]) => any>(
  callback: T,
  delay: number = 300
): T => {
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  const debouncedCallback = useCallback(
    (...args: Parameters<T>) => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }

      timeoutRef.current = setTimeout(() => {
        callback(...args);
      }, delay);
    },
    [callback, delay]
  ) as T;

  return debouncedCallback;
};

/**
 * Throttle hook - belirli aralıklarla en fazla bir kez çağrılmasını sağlar
 * @param callback - Çağrılacak fonksiyon
 * @param delay - Minimum bekleme süresi (ms)
 */
export const useThrottle = <T extends (...args: any[]) => any>(
  callback: T,
  delay: number = 300
): T => {
  const lastCallRef = useRef<number>(0);

  const throttledCallback = useCallback(
    (...args: Parameters<T>) => {
      const now = Date.now();
      
      if (now - lastCallRef.current >= delay) {
        lastCallRef.current = now;
        callback(...args);
      }
    },
    [callback, delay]
  ) as T;

  return throttledCallback;
};

/**
 * Loading action hook - async işlemler için loading state yönetimi
 * Aynı anda tek bir işlem yapılmasını sağlar (double-click prevention)
 */
export const useLoadingAction = <T extends (...args: any[]) => Promise<any>>(
  action: T
): [(...args: Parameters<T>) => Promise<ReturnType<T> | undefined>, boolean] => {
  const [isLoading, setIsLoading] = useState(false);
  const isLoadingRef = useRef(false);

  const wrappedAction = useCallback(
    async (...args: Parameters<T>): Promise<ReturnType<T> | undefined> => {
      // Eğer zaten bir işlem devam ediyorsa, yeni işlem başlatma
      if (isLoadingRef.current) {
        return undefined;
      }

      try {
        isLoadingRef.current = true;
        setIsLoading(true);
        return await action(...args);
      } finally {
        isLoadingRef.current = false;
        setIsLoading(false);
      }
    },
    [action]
  );

  return [wrappedAction, isLoading];
};

/**
 * Debounced loading action - hem debounce hem de loading state
 */
export const useDebouncedLoadingAction = <T extends (...args: any[]) => Promise<any>>(
  action: T,
  delay: number = 300
): [(...args: Parameters<T>) => void, boolean] => {
  const [wrappedAction, isLoading] = useLoadingAction(action);
  const debouncedAction = useDebounce(wrappedAction, delay);
  
  return [debouncedAction, isLoading];
};
