/**
 * Kombin v2 - useNetwork Hook
 * İnternet bağlantı durumu kontrolü
 */

import { useState, useCallback, useEffect } from 'react';
import { AppState, AppStateStatus } from 'react-native';
import { logDebug, logWarning } from '../debug/logger';

interface UseNetworkResult {
  isConnected: boolean;
  isChecking: boolean;
  checkConnection: () => Promise<boolean>;
}

// Test URL - Google DNS (hızlı yanıt verir)
const TEST_URL = 'https://dns.google/resolve?name=google.com&type=A';

export const useNetwork = (): UseNetworkResult => {
  const [isConnected, setIsConnected] = useState(true);
  const [isChecking, setIsChecking] = useState(false);

  // Bağlantı kontrolü
  const checkConnection = useCallback(async (): Promise<boolean> => {
    try {
      setIsChecking(true);
      
      logDebug('[useNetwork] Checking connection');
      
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000); // 5 saniye timeout
      
      const response = await fetch(TEST_URL, {
        method: 'HEAD',
        signal: controller.signal,
      });
      
      clearTimeout(timeoutId);
      
      const connected = response.ok;
      setIsConnected(connected);
      
      logDebug('[useNetwork] Connection status', { connected });
      setIsChecking(false);
      
      return connected;
    } catch (error) {
      logWarning('[useNetwork] Connection check failed - assuming offline');
      setIsConnected(false);
      setIsChecking(false);
      return false;
    }
  }, []);

  // App ön plana gelince kontrol et
  useEffect(() => {
    const handleAppStateChange = (nextState: AppStateStatus) => {
      if (nextState === 'active') {
        checkConnection();
      }
    };

    const subscription = AppState.addEventListener('change', handleAppStateChange);
    
    // İlk yüklemede kontrol et
    checkConnection();

    return () => {
      subscription.remove();
    };
  }, [checkConnection]);

  return {
    isConnected,
    isChecking,
    checkConnection,
  };
};

export default useNetwork;
