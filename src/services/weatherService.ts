/**
 * Kombin v2 - Weather Service
 * Open-Meteo API ile hava durumu
 */

import { httpGet } from './api';
import { logDebug, logError, createTimer } from '../debug/logger';
import { API_ENDPOINTS, WEATHER_DESCRIPTIONS } from '../constants';
import { getClothingSuggestion } from '../helpers';
import type { Weather, WeatherAPIResponse } from '../types';

// ==================== CACHE ====================

interface WeatherCache {
  data: Weather;
  timestamp: number;
  lat: number;
  lon: number;
}

let weatherCache: WeatherCache | null = null;
const CACHE_DURATION = 30 * 60 * 1000; // 30 dakika

// ==================== API ====================

/**
 * Hava durumu bilgisini getirir
 * @param lat Enlem
 * @param lon Boylam
 */
export const getWeather = async (lat: number, lon: number): Promise<Weather | null> => {
  const endTimer = createTimer('getWeather');
  
  try {
    // Cache kontrol
    if (weatherCache && isCacheValid(weatherCache, lat, lon)) {
      logDebug('[WeatherService] Using cached data');
      endTimer();
      return weatherCache.data;
    }
    
    logDebug('[WeatherService] Fetching weather', { lat, lon });
    
    const url = `${API_ENDPOINTS.WEATHER}?latitude=${lat}&longitude=${lon}&current_weather=true`;
    
    const response = await httpGet<WeatherAPIResponse>(url);
    
    const weather: Weather = {
      temperature: Math.round(response.current_weather.temperature),
      weatherCode: response.current_weather.weathercode,
      description: WEATHER_DESCRIPTIONS[response.current_weather.weathercode] || 'Bilinmiyor',
    };
    
    // Cache güncelle
    weatherCache = {
      data: weather,
      timestamp: Date.now(),
      lat,
      lon,
    };
    
    logDebug('[WeatherService] Weather fetched', weather);
    endTimer();
    
    return weather;
  } catch (error) {
    logError('[WeatherService] Fetch failed', error);
    endTimer();
    return null;
  }
};

/**
 * Hava durumuna göre kıyafet önerisi
 */
export const getWeatherSuggestion = (weather: Weather): string => {
  return getClothingSuggestion(weather.temperature, weather.weatherCode);
};

/**
 * Hava durumu ikonu
 */
export const getWeatherIcon = (weatherCode: number): string => {
  // Açık
  if (weatherCode === 0) return '☀️';
  // Bulutlu
  if ([1, 2, 3].includes(weatherCode)) return '⛅';
  // Sisli
  if ([45, 48].includes(weatherCode)) return '🌫️';
  // Yağmurlu
  if ([51, 53, 55, 61, 63, 65, 80, 81, 82].includes(weatherCode)) return '🌧️';
  // Karlı
  if ([71, 73, 75].includes(weatherCode)) return '❄️';
  // Fırtınalı
  if ([95, 96, 99].includes(weatherCode)) return '⛈️';
  
  return '🌡️';
};

// ==================== HELPERS ====================

const isCacheValid = (cache: WeatherCache, lat: number, lon: number): boolean => {
  const isExpired = Date.now() - cache.timestamp > CACHE_DURATION;
  const isSameLocation = Math.abs(cache.lat - lat) < 0.01 && Math.abs(cache.lon - lon) < 0.01;
  return !isExpired && isSameLocation;
};

/**
 * Cache'i temizler
 */
export const clearWeatherCache = (): void => {
  weatherCache = null;
};
