/**
 * Kombin v2 - Theme Constants
 * Uygulama genelinde kullanılan renk, spacing ve typography tanımları
 */

// ==================== COLORS ====================

export const COLORS = {
  // Primary
  background: '#0A0A0A',
  surface: '#141414',
  surfaceLight: '#1E1E1E',
  
  // Accent
  accent: '#C9A227',
  accentLight: '#E8C547',
  accentDark: '#A68820',
  
  // Semantic
  error: '#EF4444',
  success: '#22C55E',
  warning: '#F59E0B',
  info: '#3B82F6',
  
  // Text
  text: '#FFFFFF',
  textSecondary: '#E5E5E5',
  textMuted: '#6B7280',
  textDisabled: '#4B5563',
  
  // Gradients
  gradientStart: '#1A1A2E',
  gradientEnd: '#0F3460',
  
  // Borders
  border: '#2D2D2D',
  borderLight: '#3D3D3D',
  
  // Overlay
  overlay: 'rgba(0, 0, 0, 0.5)',
  overlayLight: 'rgba(0, 0, 0, 0.3)',
} as const;

// ==================== SPACING ====================

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

// ==================== TYPOGRAPHY ====================

export const TYPOGRAPHY = {
  // Font sizes
  fontSize: {
    xs: 10,
    sm: 12,
    md: 14,
    lg: 16,
    xl: 18,
    xxl: 20,
    xxxl: 24,
    title: 28,
    hero: 32,
  },
  
  // Font weights
  fontWeight: {
    regular: '400' as const,
    medium: '500' as const,
    semibold: '600' as const,
    bold: '700' as const,
    extrabold: '800' as const,
  },
  
  // Line heights
  lineHeight: {
    tight: 1.2,
    normal: 1.5,
    relaxed: 1.75,
  },
} as const;

// ==================== BORDER RADIUS ====================

export const BORDER_RADIUS = {
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  xxl: 24,
  full: 9999,
} as const;

// ==================== SHADOWS ====================

export const SHADOWS = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 8,
  },
  accent: {
    shadowColor: COLORS.accent,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 12,
  },
} as const;

// ==================== LEGACY THEME (backward compatibility) ====================

export const THEME = {
  background: COLORS.background,
  surface: COLORS.surface,
  accent: COLORS.accent,
  accentLight: COLORS.accentLight,
  error: COLORS.error,
  text: COLORS.text,
  textMuted: COLORS.textMuted,
  gradientStart: COLORS.gradientStart,
  gradientEnd: COLORS.gradientEnd,
} as const;

export default THEME;
