import 'react-native-gesture-handler';
import React from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { AuthProvider, useAuth } from './src/context/AuthContext';
import { ClothProvider } from './src/context/ClothContext';
import { KombinProvider } from './src/context/KombinContext';
import { FeedbackProvider } from './src/context/FeedbackContext';
import LoginScreen from './src/screens/LoginScreen';
import HomeScreen from './src/screens/HomeScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import WardrobeScreen from './src/screens/WardrobeScreen';
import KombinScreen from './src/screens/KombinScreen';
import TryOnScreen from './src/screens/TryOnScreen';
import TryOnHistoryScreen from './src/screens/TryOnHistoryScreen';
import TrendsScreen from './src/screens/TrendsScreen';
import StatsScreen from './src/screens/StatsScreen';
import StyleQuizScreen from './src/screens/StyleQuizScreen';

// ==================== COLORS (inline to avoid circular deps) ====================

const THEME = {
  background: '#0A0A0A',
  surface: '#141414',
  accent: '#C9A227',
  accentLight: '#E8C547',
  error: '#EF4444',
  text: '#FFFFFF',
  textMuted: '#6B7280',
  gradientStart: '#1A1A2E',
  gradientEnd: '#0F3460',
};

// ==================== GLOBAL ERROR BOUNDARY ====================

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

class GlobalErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, errorMessage: error.message };
  }

  render() {
    if (this.state.hasError) {
  return (
        <View style={errorStyles.container}>
          <LinearGradient
            colors={[THEME.gradientStart, THEME.background]}
            style={errorStyles.gradient}
          />
          <View style={errorStyles.content}>
            <Text style={errorStyles.emoji}>ğŸ˜µ</Text>
            <Text style={errorStyles.title}>Bir Åeyler Ters Gitti</Text>
          <Text style={errorStyles.message}>{this.state.errorMessage}</Text>
            <Text style={errorStyles.hint}>UygulamayÄ± yeniden baÅŸlatÄ±n</Text>
          </View>
    </View>
  );
}

    return this.props.children;
  }
}

const errorStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: THEME.background,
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
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  emoji: {
    fontSize: 64,
    marginBottom: 24,
  },
  title: {
    color: THEME.error,
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 12,
  },
  message: {
    color: THEME.text,
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 24,
    opacity: 0.8,
  },
  hint: {
    color: THEME.textMuted,
    fontSize: 13,
  },
});

// ==================== LOADING SCREEN ====================

function LoadingScreen(): React.JSX.Element {
  return (
    <View style={loadingStyles.container}>
      <LinearGradient
        colors={[THEME.gradientStart, THEME.background]}
        style={loadingStyles.gradient}
      />
      <View style={loadingStyles.content}>
        <LinearGradient
          colors={[THEME.accent, THEME.accentLight]}
          style={loadingStyles.logoContainer}
        >
          <Text style={loadingStyles.logoEmoji}>ğŸ‘—</Text>
        </LinearGradient>
        <Text style={loadingStyles.title}>Kombin</Text>
        <ActivityIndicator 
          size="small" 
          color={THEME.accent} 
          style={loadingStyles.loader}
        />
      </View>
    </View>
  );
}

const loadingStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: THEME.background,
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
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    shadowColor: THEME.accent,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 12,
  },
  logoEmoji: {
    fontSize: 40,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: THEME.text,
    letterSpacing: -1,
    marginBottom: 24,
  },
  loader: {
    marginTop: 8,
  },
});

// ==================== NAVIGATION ====================

const Stack = createNativeStackNavigator();

function AuthNavigator(): React.JSX.Element {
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
        contentStyle: { backgroundColor: THEME.background },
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

// ==================== APP ====================

export default function App() {
  return (
    <GlobalErrorBoundary>
      <SafeAreaProvider>
        <FeedbackProvider>
      <AuthProvider>
        <ClothProvider>
          <KombinProvider>
            <NavigationContainer>
              <StatusBar style="light" />
              <AuthNavigator />
            </NavigationContainer>
          </KombinProvider>
        </ClothProvider>
      </AuthProvider>
        </FeedbackProvider>
      </SafeAreaProvider>
    </GlobalErrorBoundary>
  );
}
