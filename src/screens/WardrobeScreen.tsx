/**
 * Kombin v2 - Wardrobe Screen
 * Dijital gardırop yönetimi
 */

import React, { useState, useCallback, useEffect, useMemo, useRef } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Image,
  StyleSheet,
  Alert,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { SafeScreen } from '../components/SafeScreen';
import { EmptyState, LoadingOverlay } from '../components/ui';
import { useCloth } from '../context/ClothContext';
import { useFeedback } from '../context/FeedbackContext';
import { useImagePicker } from '../hooks/useImagePicker';
import { COLORS, SIZES, CLOTH_CATEGORIES } from '../constants';
import type { Cloth, ClothCategory } from '../types';

type FilterCategory = ClothCategory | 'all';

export const WardrobeScreen: React.FC = () => {
  const navigation = useNavigation();
  const { clothes, isLoading, isAdding, addCloth, deleteCloth, refreshClothes } = useCloth();
  const { showSuccess, showError } = useFeedback();
  const { pickImage, takePhoto } = useImagePicker();

  const [selectedCategory, setSelectedCategory] = useState<FilterCategory>('all');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const deleteInProgressRef = useRef(false);

  // İlk yükleme
  useEffect(() => {
    refreshClothes();
  }, [refreshClothes]);

  // Filtrelenmiş kıyafetler
  const filteredClothes = useMemo(() => {
    if (selectedCategory === 'all') return clothes;
    return clothes.filter(c => c.category === selectedCategory);
  }, [clothes, selectedCategory]);

  // Yenile
  const onRefresh = useCallback(async () => {
    setIsRefreshing(true);
    await refreshClothes();
    setIsRefreshing(false);
  }, [refreshClothes]);

  // Kıyafet ekle
  const handleAddCloth = useCallback(() => {
    Alert.alert(
      'Kıyafet Ekle',
      'Görsel kaynağını seçin',
      [
        { text: 'İptal', style: 'cancel' },
        {
          text: '📷 Kamera',
          onPress: async () => {
            const uri = await takePhoto();
            if (uri) selectCategory(uri);
          },
        },
        {
          text: '🖼 Galeri',
          onPress: async () => {
            const uri = await pickImage();
            if (uri) selectCategory(uri);
          },
        },
      ]
    );
  }, [pickImage, takePhoto]);

  // Kategori seç
  const selectCategory = (imageUri: string) => {
    Alert.alert(
      'Kategori Seç',
      'Kıyafetin kategorisini seçin',
      CLOTH_CATEGORIES.map(cat => ({
        text: `${cat.icon} ${cat.label}`,
        onPress: async () => {
          try {
            await addCloth(imageUri, cat.id as ClothCategory);
            showSuccess('Kıyafet eklendi!');
          } catch {
            showError('Kıyafet eklenemedi');
          }
        },
      }))
    );
  };

  // Kıyafet sil (double-click prevention ile)
  const handleDeleteCloth = useCallback((cloth: Cloth) => {
    // Eğer zaten bir silme işlemi devam ediyorsa, yeni işlem başlatma
    if (deleteInProgressRef.current || deletingId) {
      return;
    }
    
    Alert.alert(
      'Kıyafeti Sil',
      'Bu kıyafeti silmek istediğinize emin misiniz?',
      [
        { text: 'İptal', style: 'cancel' },
        {
          text: 'Sil',
          style: 'destructive',
          onPress: async () => {
            // Double-click prevention
            if (deleteInProgressRef.current) return;
            deleteInProgressRef.current = true;
            setDeletingId(cloth.id);
            
            try {
              await deleteCloth(cloth.id);
              showSuccess('Kıyafet silindi');
            } catch {
              showError('Silinemedi');
            } finally {
              deleteInProgressRef.current = false;
              setDeletingId(null);
            }
          },
        },
      ]
    );
  }, [deleteCloth, showSuccess, showError, deletingId]);

  // Render item
  const renderItem = useCallback(({ item }: { item: Cloth }) => {
    const isDeleting = deletingId === item.id;
    
    return (
      <TouchableOpacity
        style={[styles.clothCard, isDeleting && styles.clothCardDeleting]}
        onLongPress={() => handleDeleteCloth(item)}
        activeOpacity={0.8}
        disabled={isDeleting}
      >
        <Image
          source={{ uri: item.processedUrl || item.imageUrl }}
          style={[styles.clothImage, isDeleting && styles.clothImageDeleting]}
          resizeMode="cover"
        />
        {isDeleting ? (
          <View style={styles.deletingOverlay}>
            <ActivityIndicator color={COLORS.primary} />
          </View>
        ) : (
          <View style={styles.categoryBadge}>
            <Text style={styles.categoryText}>
              {CLOTH_CATEGORIES.find(c => c.id === item.category)?.icon}
            </Text>
          </View>
        )}
      </TouchableOpacity>
    );
  }, [handleDeleteCloth, deletingId]);

  const keyExtractor = useCallback((item: Cloth) => item.id, []);

  return (
    <SafeScreen>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backButton}>← Geri</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Gardırop</Text>
        <TouchableOpacity onPress={handleAddCloth}>
          <Text style={styles.addButton}>+ Ekle</Text>
        </TouchableOpacity>
      </View>

      {/* Category Filter */}
      <View style={styles.filterContainer}>
        <TouchableOpacity
          style={[styles.filterChip, selectedCategory === 'all' && styles.filterChipActive]}
          onPress={() => setSelectedCategory('all')}
        >
          <Text style={[styles.filterText, selectedCategory === 'all' && styles.filterTextActive]}>
            Tümü ({clothes.length})
          </Text>
        </TouchableOpacity>
        {CLOTH_CATEGORIES.map(cat => (
          <TouchableOpacity
            key={cat.id}
            style={[styles.filterChip, selectedCategory === cat.id && styles.filterChipActive]}
            onPress={() => setSelectedCategory(cat.id as ClothCategory)}
          >
            <Text style={[styles.filterText, selectedCategory === cat.id && styles.filterTextActive]}>
              {cat.icon} {clothes.filter(c => c.category === cat.id).length}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Clothes Grid */}
      {filteredClothes.length === 0 ? (
        <EmptyState
          icon="👕"
          title="Gardırop Boş"
          message="Henüz kıyafet eklemediniz"
          actionLabel="Kıyafet Ekle"
          onAction={handleAddCloth}
        />
      ) : (
        <FlatList
          data={filteredClothes}
          renderItem={renderItem}
          keyExtractor={keyExtractor}
          numColumns={3}
          contentContainerStyle={styles.listContent}
          columnWrapperStyle={styles.row}
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={onRefresh}
              tintColor={COLORS.primary}
            />
          }
          removeClippedSubviews={true}
          maxToRenderPerBatch={9}
          windowSize={5}
        />
      )}

      <LoadingOverlay visible={isAdding} message="Kıyafet ekleniyor..." />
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
  backButton: {
    fontSize: SIZES.fontLg,
    color: COLORS.primary,
  },
  title: {
    fontSize: SIZES.fontXl,
    fontWeight: '700',
    color: COLORS.text,
  },
  addButton: {
    fontSize: SIZES.fontLg,
    color: COLORS.accent,
    fontWeight: '600',
  },
  filterContainer: {
    flexDirection: 'row',
    paddingHorizontal: SIZES.lg,
    marginBottom: SIZES.md,
    flexWrap: 'wrap',
  },
  filterChip: {
    backgroundColor: COLORS.surface,
    paddingHorizontal: SIZES.md,
    paddingVertical: SIZES.sm,
    borderRadius: SIZES.radiusFull,
    marginRight: SIZES.sm,
    marginBottom: SIZES.sm,
  },
  filterChipActive: {
    backgroundColor: COLORS.primary,
  },
  filterText: {
    fontSize: SIZES.fontSm,
    color: COLORS.textSecondary,
  },
  filterTextActive: {
    color: COLORS.text,
    fontWeight: '600',
  },
  listContent: {
    padding: SIZES.sm,
  },
  row: {
    gap: SIZES.sm,
  },
  clothCard: {
    flex: 1,
    aspectRatio: 1,
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.radiusMd,
    overflow: 'hidden',
    maxWidth: '32%',
  },
  clothImage: {
    width: '100%',
    height: '100%',
  },
  categoryBadge: {
    position: 'absolute',
    bottom: SIZES.xs,
    right: SIZES.xs,
    backgroundColor: COLORS.overlay,
    borderRadius: SIZES.radiusSm,
    padding: SIZES.xs,
  },
  categoryText: {
    fontSize: SIZES.fontSm,
  },
  clothCardDeleting: {
    opacity: 0.7,
  },
  clothImageDeleting: {
    opacity: 0.5,
  },
  deletingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.overlay,
  },
});

export default WardrobeScreen;
