/**
 * Kombin v2 - App Navigator
 * Ana navigasyon yapısı ve stack tanımları
 */

import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAuth } from '../context/AuthContext';
import { LoadingScreen } from '../components/LoadingScreen';
import { COLORS } from '../constants/theme';
import type { RootStackParamList } from '../constants/types';

// Screens
import LoginScreen from '../screens/LoginScreen';
import HomeScreen from '../screens/HomeScreen';
import ProfileScreen from '../screens/ProfileScreen';
import WardrobeScreen from '../screens/WardrobeScreen';
import KombinScreen from '../screens/KombinScreen';
import TryOnScreen from '../screens/TryOnScreen';
import TryOnHistoryScreen from '../screens/TryOnHistoryScreen';
import TrendsScreen from '../screens/TrendsScreen';
import StatsScreen from '../screens/StatsScreen';
import StyleQuizScreen from '../screens/StyleQuizScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();

export function AppNavigator(): React.JSX.Element {
  const { isAuthenticated, isInitialized } = useAuth();

  if (!isInitialized) {
    return <LoadingScreen />;
  }

  return (
    <Stack.Navigator
      id="main"
      screenOptions={{
        headerShown: false,
        animation: 'fade',
        contentStyle: { backgroundColor: COLORS.background },
      }}
    >
      {isAuthenticated ? (
        <>
          <Stack.Screen name="Home" component={HomeScreen} />
          <Stack.Screen 
            name="Profile" 
            component={ProfileScreen}
            options={{ animation: 'slide_from_right' }}
          />
          <Stack.Screen 
            name="Wardrobe" 
            component={WardrobeScreen}
            options={{ animation: 'slide_from_right' }}
          />
          <Stack.Screen 
            name="Kombin" 
            component={KombinScreen}
            options={{ animation: 'slide_from_right' }}
          />
          <Stack.Screen 
            name="TryOn" 
            component={TryOnScreen}
            options={{ animation: 'slide_from_bottom' }}
          />
          <Stack.Screen 
            name="TryOnHistory" 
            component={TryOnHistoryScreen}
            options={{ animation: 'slide_from_right' }}
          />
          <Stack.Screen 
            name="Trends" 
            component={TrendsScreen}
            options={{ animation: 'slide_from_right' }}
          />
          <Stack.Screen 
            name="Stats" 
            component={StatsScreen}
            options={{ animation: 'slide_from_right' }}
          />
          <Stack.Screen 
            name="StyleQuiz" 
            component={StyleQuizScreen}
            options={{ animation: 'slide_from_bottom' }}
          />
        </>
      ) : (
        <Stack.Screen name="Login" component={LoginScreen} />
      )}
    </Stack.Navigator>
  );
}

export default AppNavigator;
