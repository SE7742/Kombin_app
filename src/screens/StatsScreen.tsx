/**
 * Kombin v2 - Stats Screen
 * Gardırop istatistikleri
 */

import React, { useMemo } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { SafeScreen } from '../components/SafeScreen';
import { useCloth } from '../context/ClothContext';
import { useKombin } from '../context/KombinContext';
import { COLORS, SIZES, CLOTH_CATEGORIES, CATEGORY_LABELS } from '../constants';

export const StatsScreen: React.FC = () => {
  const navigation = useNavigation();
  const { clothes } = useCloth();
  const { kombins } = useKombin();

  // Kategori dağılımı
  const categoryStats = useMemo(() => {
    const stats: Record<string, number> = {};
    CLOTH_CATEGORIES.forEach(cat => {
      stats[cat.id] = clothes.filter(c => c.category === cat.id).length;
    });
    return stats;
  }, [clothes]);

  // En çok kategori
  const topCategory = useMemo(() => {
    let max = 0;
    let category = '';
    Object.entries(categoryStats).forEach(([cat, count]) => {
      if (count > max) {
        max = count;
        category = cat;
      }
    });
    return { category, count: max };
  }, [categoryStats]);

  // Bar chart max değer
  const maxCount = Math.max(...Object.values(categoryStats), 1);

  return (
    <SafeScreen>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backButton}>← Geri</Text>
        </TouchableOpacity>
        <Text style={styles.title}>İstatistikler</Text>
        <View style={{ width: 50 }} />
      </View>

      <ScrollView style={styles.container}>
        {/* Summary Cards */}
        <View style={styles.summaryRow}>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryIcon}>👕</Text>
            <Text style={styles.summaryNumber}>{clothes.length}</Text>
            <Text style={styles.summaryLabel}>Toplam Kıyafet</Text>
          </View>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryIcon}>✨</Text>
            <Text style={styles.summaryNumber}>{kombins.length}</Text>
            <Text style={styles.summaryLabel}>Toplam Kombin</Text>
          </View>
        </View>

        <View style={styles.summaryRow}>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryIcon}>❤️</Text>
            <Text style={styles.summaryNumber}>{kombins.filter(k => k.isFavorite).length}</Text>
            <Text style={styles.summaryLabel}>Favori Kombin</Text>
          </View>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryIcon}>🏆</Text>
            <Text style={styles.summaryNumber}>
              {CLOTH_CATEGORIES.find(c => c.id === topCategory.category)?.icon || '-'}
            </Text>
            <Text style={styles.summaryLabel}>En Çok Kategori</Text>
          </View>
        </View>

        {/* Category Distribution */}
        <Text style={styles.sectionTitle}>Kategori Dağılımı</Text>
        <View style={styles.chartCard}>
          {CLOTH_CATEGORIES.map(cat => {
            const count = categoryStats[cat.id] || 0;
            const width = (count / maxCount) * 100;
            
            return (
              <View key={cat.id} style={styles.barRow}>
                <Text style={styles.barLabel}>{cat.icon}</Text>
                <View style={styles.barContainer}>
                  <View style={[styles.bar, { width: `${width}%` }]} />
                </View>
                <Text style={styles.barCount}>{count}</Text>
              </View>
            );
          })}
        </View>

        {/* Highlights */}
        <Text style={styles.sectionTitle}>Öne Çıkanlar</Text>
        <View style={styles.highlightCard}>
          <View style={styles.highlightItem}>
            <Text style={styles.highlightIcon}>👕</Text>
            <View>
              <Text style={styles.highlightTitle}>En Çok</Text>
              <Text style={styles.highlightValue}>
                {CATEGORY_LABELS[topCategory.category] || 'Yok'} ({topCategory.count})
              </Text>
            </View>
          </View>
          
          <View style={styles.highlightDivider} />
          
          <View style={styles.highlightItem}>
            <Text style={styles.highlightIcon}>📊</Text>
            <View>
              <Text style={styles.highlightTitle}>Ortalama</Text>
              <Text style={styles.highlightValue}>
                {(clothes.length / 5).toFixed(1)} parça/kategori
              </Text>
            </View>
          </View>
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
  summaryRow: { flexDirection: 'row', marginBottom: SIZES.md },
  summaryCard: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.radiusMd,
    padding: SIZES.lg,
    alignItems: 'center',
    marginHorizontal: SIZES.xs,
  },
  summaryIcon: { fontSize: 32, marginBottom: SIZES.sm },
  summaryNumber: { fontSize: SIZES.fontTitle, fontWeight: '700', color: COLORS.primary },
  summaryLabel: { fontSize: SIZES.fontSm, color: COLORS.textSecondary, marginTop: SIZES.xs },
  sectionTitle: {
    fontSize: SIZES.fontLg,
    fontWeight: '600',
    color: COLORS.text,
    marginTop: SIZES.xl,
    marginBottom: SIZES.md,
  },
  chartCard: {
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.radiusMd,
    padding: SIZES.lg,
  },
  barRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SIZES.md,
  },
  barLabel: { width: 30, fontSize: 18 },
  barContainer: {
    flex: 1,
    height: 24,
    backgroundColor: COLORS.background,
    borderRadius: SIZES.radiusSm,
    marginHorizontal: SIZES.sm,
    overflow: 'hidden',
  },
  bar: {
    height: '100%',
    backgroundColor: COLORS.primary,
    borderRadius: SIZES.radiusSm,
  },
  barCount: {
    width: 30,
    fontSize: SIZES.fontMd,
    color: COLORS.text,
    textAlign: 'right',
  },
  highlightCard: {
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.radiusMd,
    padding: SIZES.lg,
    marginBottom: SIZES.xxxl,
  },
  highlightItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  highlightIcon: { fontSize: 32, marginRight: SIZES.md },
  highlightTitle: { fontSize: SIZES.fontSm, color: COLORS.textSecondary },
  highlightValue: { fontSize: SIZES.fontMd, fontWeight: '600', color: COLORS.text },
  highlightDivider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: SIZES.md,
  },
});

export default StatsScreen;
