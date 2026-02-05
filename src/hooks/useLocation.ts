/**
 * Kombin v2 - useLocation Hook
 * Konum erişimi ve geocoding
 */

import { useState, useCallback, useEffect } from 'react';
import * as Location from 'expo-location';
import { Alert } from 'react-native';
import { logDebug, logError } from '../debug/logger';
import { API_ENDPOINTS } from '../constants';

interface LocationData {
  lat: number;
  lon: number;
}

interface UseLocationResult {
  location: LocationData | null;
  locationName: string | null;
  isLoading: boolean;
  error: string | null;
  getLocation: () => Promise<LocationData | null>;
  refreshLocation: () => Promise<void>;
}

export const useLocation = (): UseLocationResult => {
  const [location, setLocation] = useState<LocationData | null>(null);
  const [locationName, setLocationName] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // İzin iste
  const requestPermission = useCallback(async (): Promise<boolean> => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(
          'İzin Gerekli',
          'Hava durumu ve yakın mağazalar için konum izni gerekli.',
          [{ text: 'Tamam' }]
        );
        return false;
      }
      return true;
    } catch (err) {
      logError('[useLocation] Permission request failed', err);
      return false;
    }
  }, []);

  // Konum al
  const getLocation = useCallback(async (): Promise<LocationData | null> => {
    try {
      setIsLoading(true);
      setError(null);

      const hasPermission = await requestPermission();
      if (!hasPermission) {
        setError('Konum izni verilmedi');
        setIsLoading(false);
        return null;
      }

      logDebug('[useLocation] Getting location');

      const result = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      const locationData: LocationData = {
        lat: result.coords.latitude,
        lon: result.coords.longitude,
      };

      logDebug('[useLocation] Location received', locationData);
      setLocation(locationData);

      // Reverse geocoding (şehir adı al)
      await reverseGeocode(locationData.lat, locationData.lon);

      setIsLoading(false);
      return locationData;
    } catch (err) {
      logError('[useLocation] Get location failed', err);
      setError('Konum alınamadı');
      setIsLoading(false);
      return null;
    }
  }, [requestPermission]);

  // Reverse geocoding - koordinattan adres al
  const reverseGeocode = useCallback(async (lat: number, lon: number): Promise<void> => {
    try {
      const url = `${API_ENDPOINTS.NOMINATIM}?lat=${lat}&lon=${lon}&format=json`;
      
      const response = await fetch(url, {
        headers: {
          'User-Agent': 'KombinApp/2.0',
        },
      });
      
      if (!response.ok) {
        throw new Error('Geocoding failed');
      }
      
      const data = await response.json();
      
      // Şehir veya ilçe adını al
      const name = data.address?.city || 
                   data.address?.town || 
                   data.address?.district ||
                   data.address?.state ||
                   'Bilinmeyen Konum';
      
      logDebug('[useLocation] Location name', { name });
      setLocationName(name);
    } catch (err) {
      logError('[useLocation] Reverse geocode failed', err);
      setLocationName(null);
    }
  }, []);

  // Konum yenile
  const refreshLocation = useCallback(async (): Promise<void> => {
    await getLocation();
  }, [getLocation]);

  return {
    location,
    locationName,
    isLoading,
    error,
    getLocation,
    refreshLocation,
  };
};

export default useLocation;
