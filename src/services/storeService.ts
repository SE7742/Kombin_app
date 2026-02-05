/**
 * Kombin v2 - Store Service
 * Overpass API ile yakın mağaza arama
 */

import { httpPost, httpGet } from './api';
import { logDebug, logError, logWarning, createTimer } from '../debug/logger';
import { API_ENDPOINTS, TIMEOUTS } from '../constants';
import { calculateDistance, retry } from '../helpers';
import { APP_CONFIG } from '../config';
import type { Store } from '../types';

// ==================== CACHE ====================

interface StoreCache {
  data: Store[];
  timestamp: number;
  lat: number;
  lon: number;
}

let storeCache: StoreCache | null = null;
const CACHE_DURATION = APP_CONFIG.STORES_CACHE_DURATION;

// ==================== API ====================

/**
 * Yakın mağazaları bulur
 * @param lat Enlem
 * @param lon Boylam
 * @param radiusKm Arama yarıçapı (km)
 */
export const findNearbyStores = async (
  lat: number,
  lon: number,
  radiusKm: number = APP_CONFIG.STORES_SEARCH_RADIUS
): Promise<Store[]> => {
  const endTimer = createTimer('findNearbyStores');
  
  try {
    // Cache kontrol
    if (storeCache && isCacheValid(storeCache, lat, lon)) {
      logDebug('[StoreService] Using cached data');
      endTimer();
      return storeCache.data;
    }
    
    logDebug('[StoreService] Finding nearby stores', { lat, lon, radiusKm });
    
    const radiusMeters = radiusKm * 1000;
    
    // Overpass QL sorgusu
    const query = `
      [out:json][timeout:25];
      (
        node["shop"="clothes"](around:${radiusMeters},${lat},${lon});
        node["shop"="fashion"](around:${radiusMeters},${lat},${lon});
        node["shop"="boutique"](around:${radiusMeters},${lat},${lon});
        way["shop"="clothes"](around:${radiusMeters},${lat},${lon});
        way["shop"="fashion"](around:${radiusMeters},${lat},${lon});
      );
      out center;
    `;
    
    // Retry mekanizması ile sorgu
    const response = await retry(
      () => fetchOverpass(query),
      2, // 2 deneme
      5000 // 5 saniye bekle
    );
    
    // Sonuçları parse et
    const stores: Store[] = response.elements
      .map((element: any) => parseStoreElement(element, lat, lon))
      .filter((store: Store | null): store is Store => store !== null)
      .sort((a: Store, b: Store) => (a.distance || 0) - (b.distance || 0))
      .slice(0, 10); // İlk 10 mağaza
    
    // Cache güncelle
    storeCache = {
      data: stores,
      timestamp: Date.now(),
      lat,
      lon,
    };
    
    logDebug('[StoreService] Found stores', { count: stores.length });
    endTimer();
    
    return stores;
  } catch (error) {
    logError('[StoreService] Search failed', error);
    endTimer();
    return [];
  }
};

/**
 * Mağazayı haritada açar
 */
export const openInMaps = (store: Store): void => {
  const { Linking } = require('react-native');
  
  // Google Maps URL
  const url = `https://www.google.com/maps/search/?api=1&query=${store.lat},${store.lon}`;
  
  Linking.canOpenURL(url).then((supported: boolean) => {
    if (supported) {
      Linking.openURL(url);
    }
  });
};

// ==================== HELPERS ====================

const fetchOverpass = async (query: string): Promise<any> => {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), TIMEOUTS.OVERPASS);
  
  try {
    const response = await fetch(API_ENDPOINTS.OVERPASS, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: `data=${encodeURIComponent(query)}`,
      signal: controller.signal,
    });
    
    clearTimeout(timeoutId);
    
    if (!response.ok) {
      throw new Error(`Overpass error: ${response.status}`);
    }
    
    return await response.json();
  } catch (error) {
    clearTimeout(timeoutId);
    throw error;
  }
};

const parseStoreElement = (element: any, userLat: number, userLon: number): Store | null => {
  try {
    const lat = element.lat || element.center?.lat;
    const lon = element.lon || element.center?.lon;
    
    if (!lat || !lon) return null;
    
    const name = element.tags?.name || 'Giyim Mağazası';
    const distance = calculateDistance(userLat, userLon, lat, lon);
    
    return {
      id: String(element.id),
      name,
      lat,
      lon,
      distance: Math.round(distance * 100) / 100, // 2 decimal
      type: element.tags?.shop,
    };
  } catch {
    return null;
  }
};

const isCacheValid = (cache: StoreCache, lat: number, lon: number): boolean => {
  const isExpired = Date.now() - cache.timestamp > CACHE_DURATION;
  const isSameLocation = Math.abs(cache.lat - lat) < 0.01 && Math.abs(cache.lon - lon) < 0.01;
  return !isExpired && isSameLocation;
};

/**
 * Cache'i temizler
 */
export const clearStoreCache = (): void => {
  storeCache = null;
};
