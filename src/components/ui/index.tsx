/**
 * Kombin v2 - UI Components
 * Yeniden kullanılabilir UI bileşenleri
 */

import React from 'react';
import { View, Text, StyleSheet, ActivityIndicator, TouchableOpacity } from 'react-native';
import { COLORS, SIZES } from '../../constants';

// ==================== SKELETON LIST ====================

interface SkeletonListProps {
  count?: number;
  itemHeight?: number;
}

export const SkeletonList: React.FC<SkeletonListProps> = ({ 
  count = 3, 
  itemHeight = 100 
}) => {
  return (
    <View style={skeletonStyles.container}>
      {Array.from({ length: count }).map((_, index) => (
        <View 
          key={index} 
          style={[skeletonStyles.item, { height: itemHeight }]} 
        />
      ))}
    </View>
  );
};

const skeletonStyles = StyleSheet.create({
  container: {
    padding: SIZES.lg,
  },
  item: {
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.radiusMd,
    marginBottom: SIZES.md,
  },
});

// ==================== EMPTY STATE ====================

interface EmptyStateProps {
  icon?: string;
  title?: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon = '📭',
  title,
  message,
  actionLabel,
  onAction,
}) => {
  return (
    <View style={emptyStyles.container}>
      <Text style={emptyStyles.icon}>{icon}</Text>
      {title && <Text style={emptyStyles.title}>{title}</Text>}
      <Text style={emptyStyles.message}>{message}</Text>
      {actionLabel && onAction && (
        <TouchableOpacity style={emptyStyles.button} onPress={onAction}>
          <Text style={emptyStyles.buttonText}>{actionLabel}</Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

const emptyStyles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SIZES.xxxl,
  },
  icon: {
    fontSize: 64,
    marginBottom: SIZES.lg,
  },
  title: {
    fontSize: SIZES.fontXl,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SIZES.sm,
    textAlign: 'center',
  },
  message: {
    fontSize: SIZES.fontMd,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: SIZES.xl,
  },
  button: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: SIZES.xl,
    paddingVertical: SIZES.md,
    borderRadius: SIZES.radiusMd,
  },
  buttonText: {
    color: COLORS.text,
    fontSize: SIZES.fontMd,
    fontWeight: '600',
  },
});

// ==================== ERROR CARD ====================

interface ErrorCardProps {
  message: string;
  onRetry?: () => void;
}

export const ErrorCard: React.FC<ErrorCardProps> = ({ message, onRetry }) => {
  return (
    <View style={errorStyles.container}>
      <Text style={errorStyles.icon}>⚠️</Text>
      <Text style={errorStyles.message}>{message}</Text>
      {onRetry && (
        <TouchableOpacity style={errorStyles.button} onPress={onRetry}>
          <Text style={errorStyles.buttonText}>Tekrar Dene</Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

const errorStyles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.radiusMd,
    padding: SIZES.xl,
    margin: SIZES.lg,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.error,
  },
  icon: {
    fontSize: 32,
    marginBottom: SIZES.md,
  },
  message: {
    fontSize: SIZES.fontMd,
    color: COLORS.text,
    textAlign: 'center',
    marginBottom: SIZES.lg,
  },
  button: {
    backgroundColor: COLORS.error,
    paddingHorizontal: SIZES.lg,
    paddingVertical: SIZES.sm,
    borderRadius: SIZES.radiusSm,
  },
  buttonText: {
    color: COLORS.text,
    fontSize: SIZES.fontSm,
    fontWeight: '600',
  },
});

// ==================== LOADING OVERLAY ====================

interface LoadingOverlayProps {
  visible: boolean;
  message?: string;
}

export const LoadingOverlay: React.FC<LoadingOverlayProps> = ({ 
  visible, 
  message = 'Yükleniyor...' 
}) => {
  if (!visible) return null;

  return (
    <View style={loadingStyles.overlay}>
      <View style={loadingStyles.content}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={loadingStyles.message}>{message}</Text>
      </View>
    </View>
  );
};

const loadingStyles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: COLORS.overlay,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  content: {
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.radiusLg,
    padding: SIZES.xxl,
    alignItems: 'center',
    minWidth: 150,
  },
  message: {
    color: COLORS.text,
    fontSize: SIZES.fontMd,
    marginTop: SIZES.lg,
  },
});

// ==================== OFFLINE BANNER ====================

interface OfflineBannerProps {
  visible: boolean;
}

export const OfflineBanner: React.FC<OfflineBannerProps> = ({ visible }) => {
  if (!visible) return null;

  return (
    <View style={offlineStyles.banner}>
      <Text style={offlineStyles.icon}>📡</Text>
      <Text style={offlineStyles.text}>Çevrimdışı - İnternet bağlantısı yok</Text>
    </View>
  );
};

const offlineStyles = StyleSheet.create({
  banner: {
    backgroundColor: COLORS.warning,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SIZES.sm,
    paddingHorizontal: SIZES.lg,
  },
  icon: {
    fontSize: SIZES.fontLg,
    marginRight: SIZES.sm,
  },
  text: {
    color: COLORS.background,
    fontSize: SIZES.fontSm,
    fontWeight: '600',
  },
});

// ==================== BUTTON ====================

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'outline';
  disabled?: boolean;
  loading?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  disabled = false,
  loading = false,
}) => {
  const buttonStyle = [
    buttonStyles.base,
    variant === 'primary' && buttonStyles.primary,
    variant === 'secondary' && buttonStyles.secondary,
    variant === 'outline' && buttonStyles.outline,
    disabled && buttonStyles.disabled,
  ];

  const textStyle = [
    buttonStyles.text,
    variant === 'outline' && buttonStyles.outlineText,
    disabled && buttonStyles.disabledText,
  ];

  return (
    <TouchableOpacity
      style={buttonStyle}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.8}
    >
      {loading ? (
        <ActivityIndicator size="small" color={variant === 'outline' ? COLORS.primary : COLORS.text} />
      ) : (
        <Text style={textStyle}>{title}</Text>
      )}
    </TouchableOpacity>
  );
};

const buttonStyles = StyleSheet.create({
  base: {
    paddingVertical: SIZES.md,
    paddingHorizontal: SIZES.xl,
    borderRadius: SIZES.radiusMd,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
  },
  primary: {
    backgroundColor: COLORS.primary,
  },
  secondary: {
    backgroundColor: COLORS.surface,
  },
  outline: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  disabled: {
    opacity: 0.5,
  },
  text: {
    color: COLORS.text,
    fontSize: SIZES.fontLg,
    fontWeight: '600',
  },
  outlineText: {
    color: COLORS.primary,
  },
  disabledText: {
    color: COLORS.textMuted,
  },
});
