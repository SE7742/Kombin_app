/**
 * Kombin v2 - Trends Screen
 * Moda trendleri ve online mağazalar
 */

import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Linking } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { SafeScreen } from '../components/SafeScreen';
import { COLORS, SIZES } from '../constants';

// Online mağazalar
const ONLINE_STORES = [
  { id: 'trendyol', name: 'Trendyol', icon: '🛒', url: 'https://www.trendyol.com' },
  { id: 'zara', name: 'Zara', icon: '👗', url: 'https://www.zara.com/tr' },
  { id: 'hm', name: 'H&M', icon: '🧥', url: 'https://www2.hm.com/tr_tr' },
  { id: 'lcw', name: 'LC Waikiki', icon: '👕', url: 'https://www.lcwaikiki.com' },
  { id: 'koton', name: 'Koton', icon: '👖', url: 'https://www.koton.com' },
  { id: 'mango', name: 'Mango', icon: '💃', url: 'https://shop.mango.com/tr' },
];

// Sezon trendleri
const SEASON_TRENDS = [
  { id: '1', title: 'Oversize Kesimler', description: 'Rahat ve şık oversize montlar', icon: '🧥' },
  { id: '2', title: 'Vintage Denim', description: 'Retro kesim jean pantolon ve ceketler', icon: '👖' },
  { id: '3', title: 'Minimalist Beyaz', description: 'Sade ve şık beyaz parçalar', icon: '⬜' },
  { id: '4', title: 'Doğal Tonlar', description: 'Toprak, bej ve krem renkleri', icon: '🤎' },
];

// Trend renkler
const TREND_COLORS = [
  { name: 'Bordo', color: '#722F37' },
  { name: 'Karamel', color: '#C68E5D' },
  { name: 'Zümrüt', color: '#50C878' },
  { name: 'Lacivert', color: '#1B365D' },
  { name: 'Şeftali', color: '#FFCBA4' },
];

// Stil ipuçları
const STYLE_TIPS = [
  'Aksesuarlar kombini tamamlar - küçük detaylar fark yaratır',
  'Üst ve alt oranını dengeli tut - oversize üst + dar alt veya tersi',
  'Nötr renkler her zaman şık - siyah, beyaz, bej kombinleri dene',
  'Kaliteli temel parçalara yatırım yap - beyaz tişört, iyi kesim pantolon',
];

export const TrendsScreen: React.FC = () => {
  const navigation = useNavigation();

  const openStore = (url: string) => {
    Linking.openURL(url);
  };

  return (
    <SafeScreen>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backButton}>← Geri</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Trendler</Text>
        <View style={{ width: 50 }} />
      </View>

      <ScrollView style={styles.container}>
        {/* Online Stores */}
        <Text style={styles.sectionTitle}>🛍 Online Mağazalar</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {ONLINE_STORES.map(store => (
            <TouchableOpacity
              key={store.id}
              style={styles.storeCard}
              onPress={() => openStore(store.url)}
            >
              <Text style={styles.storeIcon}>{store.icon}</Text>
              <Text style={styles.storeName}>{store.name}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Season Trends */}
        <Text style={styles.sectionTitle}>✨ Sezon Trendleri</Text>
        {SEASON_TRENDS.map(trend => (
          <View key={trend.id} style={styles.trendCard}>
            <Text style={styles.trendIcon}>{trend.icon}</Text>
            <View style={styles.trendContent}>
              <Text style={styles.trendTitle}>{trend.title}</Text>
              <Text style={styles.trendDesc}>{trend.description}</Text>
            </View>
          </View>
        ))}

        {/* Trend Colors */}
        <Text style={styles.sectionTitle}>🎨 Trend Renkler</Text>
        <View style={styles.colorsRow}>
          {TREND_COLORS.map(item => (
            <View key={item.name} style={styles.colorItem}>
              <View style={[styles.colorCircle, { backgroundColor: item.color }]} />
              <Text style={styles.colorName}>{item.name}</Text>
            </View>
          ))}
        </View>

        {/* Style Tips */}
        <Text style={styles.sectionTitle}>💡 Stil İpuçları</Text>
        <View style={styles.tipsCard}>
          {STYLE_TIPS.map((tip, index) => (
            <View key={index} style={styles.tipItem}>
              <Text style={styles.tipNumber}>{index + 1}</Text>
              <Text style={styles.tipText}>{tip}</Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeScreen>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: SIZES.lg,
  },
  backButton: { fontSize: SIZES.fontLg, color: COLORS.primary },
  title: { fontSize: SIZES.fontXl, fontWeight: '700', color: COLORS.text },
  container: { flex: 1, padding: SIZES.lg },
  sectionTitle: {
    fontSize: SIZES.fontLg,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SIZES.md,
    marginTop: SIZES.lg,
  },
  storeCard: {
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.radiusMd,
    padding: SIZES.lg,
    marginRight: SIZES.md,
    alignItems: 'center',
    width: 90,
  },
  storeIcon: { fontSize: 28, marginBottom: SIZES.xs },
  storeName: { fontSize: SIZES.fontSm, color: COLORS.text },
  trendCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.radiusMd,
    padding: SIZES.md,
    marginBottom: SIZES.sm,
    alignItems: 'center',
  },
  trendIcon: { fontSize: 32, marginRight: SIZES.md },
  trendContent: { flex: 1 },
  trendTitle: { fontSize: SIZES.fontMd, fontWeight: '600', color: COLORS.text },
  trendDesc: { fontSize: SIZES.fontSm, color: COLORS.textSecondary },
  colorsRow: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.radiusMd,
    padding: SIZES.lg,
    justifyContent: 'space-around',
  },
  colorItem: { alignItems: 'center' },
  colorCircle: { width: 40, height: 40, borderRadius: 20, marginBottom: SIZES.xs },
  colorName: { fontSize: SIZES.fontXs, color: COLORS.textSecondary },
  tipsCard: {
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.radiusMd,
    padding: SIZES.lg,
    marginBottom: SIZES.xxxl,
  },
  tipItem: {
    flexDirection: 'row',
    marginBottom: SIZES.md,
  },
  tipNumber: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: COLORS.primary,
    color: COLORS.text,
    textAlign: 'center',
    lineHeight: 24,
    fontSize: SIZES.fontSm,
    fontWeight: '600',
    marginRight: SIZES.sm,
  },
  tipText: { flex: 1, fontSize: SIZES.fontSm, color: COLORS.textSecondary, lineHeight: 20 },
});

export default TrendsScreen;
