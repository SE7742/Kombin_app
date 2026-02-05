/**
 * Kombin v2 - Logger
 * Debug ve hata loglama sistemi
 */

import { FEATURES } from '../config';

type LogLevel = 'debug' | 'info' | 'warning' | 'error';

const LOG_COLORS = {
  debug: '\x1b[36m', // Cyan
  info: '\x1b[32m',  // Green
  warning: '\x1b[33m', // Yellow
  error: '\x1b[31m', // Red
  reset: '\x1b[0m',
};

const LOG_PREFIXES = {
  debug: '[DEBUG]',
  info: '[INFO]',
  warning: '[WARNING]',
  error: '[ERROR]',
};

const shouldLog = (level: LogLevel): boolean => {
  if (!FEATURES.DEBUG_MODE && level === 'debug') {
    return false;
  }
  
  const levels: LogLevel[] = ['debug', 'info', 'warning', 'error'];
  const configLevel = FEATURES.LOG_LEVEL as LogLevel;
  
  return levels.indexOf(level) >= levels.indexOf(configLevel);
};

const formatMessage = (level: LogLevel, message: string, data?: unknown): string => {
  const timestamp = new Date().toISOString();
  const prefix = LOG_PREFIXES[level];
  
  let formattedMessage = `${timestamp} ${prefix} ${message}`;
  
  if (data !== undefined) {
    try {
      const dataStr = typeof data === 'object' 
        ? JSON.stringify(data, null, 2) 
        : String(data);
      formattedMessage += `\n${dataStr}`;
    } catch {
      formattedMessage += `\n[Serialization Error]`;
    }
  }
  
  return formattedMessage;
};

// ==================== PUBLIC API ====================

export const logDebug = (message: string, data?: unknown): void => {
  if (shouldLog('debug')) {
    console.log(
      LOG_COLORS.debug + formatMessage('debug', message, data) + LOG_COLORS.reset
    );
  }
};

export const logInfo = (message: string, data?: unknown): void => {
  if (shouldLog('info')) {
    console.log(
      LOG_COLORS.info + formatMessage('info', message, data) + LOG_COLORS.reset
    );
  }
};

export const logWarning = (message: string, data?: unknown): void => {
  if (shouldLog('warning')) {
    console.warn(
      LOG_COLORS.warning + formatMessage('warning', message, data) + LOG_COLORS.reset
    );
  }
};

export const logError = (message: string, error?: unknown): void => {
  if (shouldLog('error')) {
    const errorData = error instanceof Error 
      ? { message: error.message, stack: error.stack }
      : error;
    
    console.error(
      LOG_COLORS.error + formatMessage('error', message, errorData) + LOG_COLORS.reset
    );
  }
};

// ==================== SPECIALIZED LOGGERS ====================

export const logApi = (endpoint: string, method: string, data?: unknown): void => {
  logDebug(`API ${method} ${endpoint}`, data);
};

export const logFirebase = (operation: string, collection: string, data?: unknown): void => {
  logDebug(`Firebase ${operation} → ${collection}`, data);
};

export const logNavigation = (from: string, to: string, params?: unknown): void => {
  logDebug(`Navigation: ${from} → ${to}`, params);
};

// ==================== PERFORMANCE LOGGING ====================

export const logPerformance = (label: string, startTime: number): void => {
  const duration = Date.now() - startTime;
  logDebug(`⏱ ${label}: ${duration}ms`);
};

export const createTimer = (label: string): () => void => {
  const startTime = Date.now();
  return () => logPerformance(label, startTime);
};

// ==================== ERROR BOUNDARY LOGGER ====================

export const logCrash = (error: Error, componentStack?: string): void => {
  logError('💥 App Crash', {
    error: error.message,
    stack: error.stack,
    componentStack,
  });
};
