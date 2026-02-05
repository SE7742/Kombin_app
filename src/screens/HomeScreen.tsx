/**
 * Kombin v2 - Home Screen
 * Ana dashboard ekranı
 */

import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
  AppState,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeScreen } from '../components/SafeScreen';
import { OfflineBanner, SkeletonList } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { useCloth } from '../context/ClothContext';
import { useKombin } from '../context/KombinContext';
import { useLocation } from '../hooks/useLocation';
import { useNetwork } from '../hooks/useNetwork';
import { getWeather, getWeatherIcon, getWeatherSuggestion } from '../services/weatherService';
import { findNearbyStores, openInMaps } from '../services/storeService';
import { COLORS, SIZES } from '../constants';
import type { Weather, Store, RootStackParamList } from '../types';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

type NavigationProp = NativeStackNavigationProp<RootStackParamList, 'Home'>;

// Hızlı işlemler
const QUICK_ACTIONS = [
  { id: 'wardrobe', title: 'Gardırop', icon: '👕', screen: 'Wardrobe' as const },
  { id: 'kombin', title: 'Kombin', icon: '✨', screen: 'Kombin' as const },
  { id: 'tryon', title: 'Dene', icon: '🪄', screen: 'TryOn' as const },
  { id: 'quiz', title: 'Stil Testi', icon: '🎯', screen: 'StyleQuiz' as const },
];

// Keşfet
const EXPLORE_ITEMS = [
  { id: 'history', title: 'Geçmiş', icon: '📜', screen: 'TryOnHistory' as const },
  { id: 'stats', title: 'İstatistik', icon: '📊', screen: 'Stats' as const },
  { id: 'trends', title: 'Trendler', icon: '🔥', screen: 'Trends' as const },
];

export const HomeScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const { user } = useAuth();
  const { clothes, refreshClothes } = useCloth();
  const { kombins, refreshKombins } = useKombin();
  const { location, locationName, getLocation } = useLocation();
  const { isConnected, checkConnection } = useNetwork();

  const [weather, setWeather] = useState<Weather | null>(null);
  const [stores, setStores] = useState<Store[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Veri yükle
  const loadData = useCallback(async () => {
    try {
      await Promise.all([
        getLocation(),
        refreshClothes(),
        refreshKombins(),
      ]);
    } finally {
      setIsLoading(false);
    }
  }, [getLocation, refreshClothes, refreshKombins]);

  // İlk yükleme
  useEffect(() => {
    loadData();
  }, [loadData]);

  // Konum değişince hava durumu ve mağazaları al
  useEffect(() => {
    if (location) {
      getWeather(location.lat, location.lon).then(setWeather);
      findNearbyStores(location.lat, location.lon).then(setStores);
    }
  }, [location]);

  // App ön plana gelince bağlantı kontrol et
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        checkConnection();
      }
    });
    return () => subscription.remove();
  }, [checkConnection]);

  // Yenile
  const onRefresh = useCallback(async () => {
    setIsRefreshing(true);
    await loadData();
    if (location) {
      await getWeather(location.lat, location.lon).then(setWeather);
    }
    setIsRefreshing(false);
  }, [loadData, location]);

  // Selamlama
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Günaydın';
    if (hour < 18) return 'İyi günler';
    return 'İyi akşamlar';
  };

  if (isLoading) {
    return (
      <SafeScreen>
        <SkeletonList count={5} itemHeight={120} />
      </SafeScreen>
    );
  }

  return (
    <SafeScreen>
      <OfflineBanner visible={!isConnected} />
      
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={onRefresh}
            tintColor={COLORS.primary}
          />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>{getGreeting()},</Text>
            <Text style={styles.userName}>{user?.displayName || 'Kullanıcı'} 👋</Text>
          </View>
          <TouchableOpacity 
            style={styles.profileButton}
            onPress={() => navigation.navigate('Profile')}
          >
            <Text style={styles.profileEmoji}>👤</Text>
          </TouchableOpacity>
        </View>

        {/* Weather Card */}
        {weather && (
          <LinearGradient
            colors={[COLORS.surfaceLight, COLORS.surface]}
            style={styles.weatherCard}
          >
            <View style={styles.weatherLeft}>
              <Text style={styles.weatherIcon}>{getWeatherIcon(weather.weatherCode)}</Text>
              <View>
                <Text style={styles.temperature}>{weather.temperature}°C</Text>
                <Text style={styles.weatherDesc}>{weather.description}</Text>
                {locationName && (
                  <Text style={styles.locationName}>📍 {locationName}</Text>
                )}
              </View>
            </View>
            <Text style={styles.suggestion}>{getWeatherSuggestion(weather)}</Text>
          </LinearGradient>
        )}

        {/* Quick Actions */}
        <Text style={styles.sectionTitle}>Hızlı İşlemler</Text>
        <View style={styles.quickActions}>
          {QUICK_ACTIONS.map((action) => (
            <TouchableOpacity
              key={action.id}
              style={styles.actionCard}
              onPress={() => navigation.navigate(action.screen)}
              activeOpacity={0.7}
            >
              <LinearGradient
                colors={[COLORS.surface, COLORS.surfaceLight]}
                style={styles.actionGradient}
              >
                <Text style={styles.actionIcon}>{action.icon}</Text>
                <Text style={styles.actionTitle}>{action.title}</Text>
              </LinearGradient>
            </TouchableOpacity>
          ))}
        </View>

        {/* Stats Row */}
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{clothes.length}</Text>
            <Text style={styles.statLabel}>Kıyafet</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{kombins.length}</Text>
            <Text style={styles.statLabel}>Kombin</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{kombins.filter(k => k.isFavorite).length}</Text>
            <Text style={styles.statLabel}>Favori</Text>
          </View>
        </View>

        {/* Explore */}
        <Text style={styles.sectionTitle}>Keşfet</Text>
        <View style={styles.exploreRow}>
          {EXPLORE_ITEMS.map((item) => (
            <TouchableOpacity
              key={item.id}
              style={styles.exploreCard}
              onPress={() => navigation.navigate(item.screen)}
            >
              <Text style={styles.exploreIcon}>{item.icon}</Text>
              <Text style={styles.exploreTitle}>{item.title}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Nearby Stores */}
        {stores.length > 0 && (
          <>
            <Text style={styles.sectionTitle}>Yakın Mağazalar</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {stores.slice(0, 5).map((store) => (
                <TouchableOpacity
                  key={store.id}
                  style={styles.storeCard}
                  onPress={() => openInMaps(store)}
                >
                  <Text style={styles.storeIcon}>🏪</Text>
                  <Text style={styles.storeName} numberOfLines={1}>{store.name}</Text>
                  <Text style={styles.storeDistance}>{store.distance} km</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </>
        )}
      </ScrollView>
    </SafeScreen>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: SIZES.lg,
    paddingBottom: SIZES.xxxl,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SIZES.xl,
  },
  greeting: {
    fontSize: SIZES.fontMd,
    color: COLORS.textSecondary,
  },
  userName: {
    fontSize: SIZES.fontTitle,
    fontWeight: '700',
    color: COLORS.text,
  },
  profileButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.surface,
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileEmoji: {
    fontSize: 24,
  },
  weatherCard: {
    borderRadius: SIZES.radiusLg,
    padding: SIZES.lg,
    marginBottom: SIZES.xl,
  },
  weatherLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SIZES.md,
  },
  weatherIcon: {
    fontSize: 48,
    marginRight: SIZES.md,
  },
  temperature: {
    fontSize: SIZES.fontTitle,
    fontWeight: '700',
    color: COLORS.text,
  },
  weatherDesc: {
    fontSize: SIZES.fontMd,
    color: COLORS.textSecondary,
  },
  locationName: {
    fontSize: SIZES.fontSm,
    color: COLORS.textMuted,
    marginTop: SIZES.xs,
  },
  suggestion: {
    fontSize: SIZES.fontSm,
    color: COLORS.accent,
    fontStyle: 'italic',
  },
  sectionTitle: {
    fontSize: SIZES.fontXl,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SIZES.md,
  },
  quickActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -SIZES.xs,
    marginBottom: SIZES.xl,
  },
  actionCard: {
    width: '50%',
    padding: SIZES.xs,
  },
  actionGradient: {
    borderRadius: SIZES.radiusMd,
    padding: SIZES.lg,
    alignItems: 'center',
  },
  actionIcon: {
    fontSize: 32,
    marginBottom: SIZES.sm,
  },
  actionTitle: {
    fontSize: SIZES.fontMd,
    fontWeight: '600',
    color: COLORS.text,
  },
  statsRow: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.radiusMd,
    padding: SIZES.lg,
    marginBottom: SIZES.xl,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: SIZES.fontTitle,
    fontWeight: '700',
    color: COLORS.primary,
  },
  statLabel: {
    fontSize: SIZES.fontSm,
    color: COLORS.textSecondary,
  },
  exploreRow: {
    flexDirection: 'row',
    marginBottom: SIZES.xl,
  },
  exploreCard: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.radiusMd,
    padding: SIZES.lg,
    alignItems: 'center',
    marginHorizontal: SIZES.xs,
  },
  exploreIcon: {
    fontSize: 28,
    marginBottom: SIZES.xs,
  },
  exploreTitle: {
    fontSize: SIZES.fontSm,
    color: COLORS.text,
  },
  storeCard: {
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.radiusMd,
    padding: SIZES.md,
    marginRight: SIZES.md,
    width: 120,
    alignItems: 'center',
  },
  storeIcon: {
    fontSize: 24,
    marginBottom: SIZES.xs,
  },
  storeName: {
    fontSize: SIZES.fontSm,
    color: COLORS.text,
    textAlign: 'center',
  },
  storeDistance: {
    fontSize: SIZES.fontXs,
    color: COLORS.textMuted,
    marginTop: SIZES.xs,
  },
});

export default HomeScreen;
