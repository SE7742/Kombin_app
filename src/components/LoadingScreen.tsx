/**
 * Kombin v2 - Loading Screen
 * Uygulama başlangıcında ve yükleme durumlarında gösterilen ekran
 */

import React from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, TYPOGRAPHY, SPACING, BORDER_RADIUS, SHADOWS } from '../constants/theme';

interface LoadingScreenProps {
  message?: string;
}

export function LoadingScreen({ message }: LoadingScreenProps): React.JSX.Element {
  return (
    <View style={styles.container}>
      <LinearGradient
        colors={[COLORS.gradientStart, COLORS.background]}
        style={styles.gradient}
      />
      <View style={styles.content}>
        <LinearGradient
          colors={[COLORS.accent, COLORS.accentLight]}
          style={styles.logoContainer}
        >
          <Text style={styles.logoEmoji}>👗</Text>
        </LinearGradient>
        <Text style={styles.title}>Kombin</Text>
        {message && <Text style={styles.message}>{message}</Text>}
        <ActivityIndicator 
          size="small" 
          color={COLORS.accent} 
          style={styles.loader}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  gradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '60%',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoContainer: {
    width: 80,
    height: 80,
    borderRadius: BORDER_RADIUS.xxl,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.xl,
    ...SHADOWS.accent,
  },
  logoEmoji: {
    fontSize: 40,
  },
  title: {
    fontSize: TYPOGRAPHY.fontSize.title,
    fontWeight: TYPOGRAPHY.fontWeight.extrabold,
    color: COLORS.text,
    letterSpacing: -1,
    marginBottom: SPACING.xxl,
  },
  message: {
    fontSize: TYPOGRAPHY.fontSize.md,
    color: COLORS.textMuted,
    marginBottom: SPACING.lg,
  },
  loader: {
    marginTop: SPACING.sm,
  },
});

export default LoadingScreen;
