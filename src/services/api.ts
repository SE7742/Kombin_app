/**
 * Kombin v2 - API Helpers
 * HTTP istek yardımcıları
 */

import { logApi, logError } from '../debug/logger';
import { TIMEOUTS } from '../constants';

// ==================== HTTP METHODS ====================

export const httpGet = async <T>(
  url: string,
  options?: RequestInit
): Promise<T> => {
  logApi(url, 'GET');
  
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), TIMEOUTS.API_REQUEST);
  
  try {
    const response = await fetch(url, {
      method: 'GET',
      ...options,
      signal: controller.signal,
    });
    
    clearTimeout(timeoutId);
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    
    return await response.json();
  } catch (error) {
    clearTimeout(timeoutId);
    logError(`[API.GET] ${url}`, error);
    throw error;
  }
};

export const httpPost = async <T>(
  url: string,
  body: object,
  options?: RequestInit
): Promise<T> => {
  logApi(url, 'POST', body);
  
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), TIMEOUTS.API_REQUEST);
  
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...options?.headers,
      },
      body: JSON.stringify(body),
      ...options,
      signal: controller.signal,
    });
    
    clearTimeout(timeoutId);
    
    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`HTTP ${response.status}: ${errorText}`);
    }
    
    return await response.json();
  } catch (error) {
    clearTimeout(timeoutId);
    logError(`[API.POST] ${url}`, error);
    throw error;
  }
};

// ==================== REPLICATE API ====================

export const replicatePost = async <T>(
  endpoint: string,
  body: object,
  apiKey: string
): Promise<T> => {
  const url = `https://api.replicate.com/v1${endpoint}`;
  
  return httpPost<T>(url, body, {
    headers: {
      'Authorization': `Token ${apiKey}`,
      'Content-Type': 'application/json',
    },
  });
};

export const replicateGet = async <T>(
  endpoint: string,
  apiKey: string
): Promise<T> => {
  const url = `https://api.replicate.com/v1${endpoint}`;
  
  return httpGet<T>(url, {
    headers: {
      'Authorization': `Token ${apiKey}`,
    },
  });
};
