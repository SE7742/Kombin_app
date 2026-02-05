/**
 * Kombin v2 - SafeScreen Component
 * SafeAreaView wrapper with common styling
 */

import React, { ReactNode } from 'react';
import { View, StyleSheet, StatusBar, ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS } from '../constants';

interface SafeScreenProps {
  children: ReactNode;
  style?: ViewStyle;
  gradient?: boolean;
  edges?: ('top' | 'bottom' | 'left' | 'right')[];
}

export const SafeScreen: React.FC<SafeScreenProps> = ({
  children,
  style,
  gradient = true,
  edges = ['top', 'bottom'],
}) => {
  return (
    <SafeAreaView style={[styles.container, style]} edges={edges}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.background} />
      {gradient && (
        <LinearGradient
          colors={[COLORS.gradientStart, COLORS.background]}
          style={styles.gradient}
        />
      )}
      <View style={styles.content}>
        {children}
      </View>
    </SafeAreaView>
  );
};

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
    height: '50%',
  },
  content: {
    flex: 1,
  },
});

export default SafeScreen;
