/**
 * Kombin v2 - TryOn History Screen
 * Sanal deneme geçmişi
 */

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { View, Text, FlatList, TouchableOpacity, Image, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { SafeScreen } from '../components/SafeScreen';
import { EmptyState } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { useFeedback } from '../context/FeedbackContext';
import { getTryOnResults, toggleResultFavorite, deleteTryOnResult } from '../services/tryOnService';
import { formatRelativeTime } from '../helpers';
import { COLORS, SIZES } from '../constants';
import type { TryOnResult } from '../types';

export const TryOnHistoryScreen: React.FC = () => {
  const navigation = useNavigation();
  const { user } = useAuth();
  const { showSuccess, showError } = useFeedback();

  const [results, setResults] = useState<TryOnResult[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const actionInProgressRef = useRef(false);

  useEffect(() => {
    loadResults();
  }, []);

  const loadResults = async () => {
    if (!user) return;
    setIsLoading(true);
    const data = await getTryOnResults(user.id);
    setResults(data);
    setIsLoading(false);
  };

  const handleToggleFavorite = async (result: TryOnResult) => {
    if (!user || togglingId) return;
    
    setTogglingId(result.id);
    try {
      // userId'yi yetki kontrolü için gönder
      await toggleResultFavorite(result.id, user.id, result.isFavorite);
      setResults(prev =>
        prev.map(r => r.id === result.id ? { ...r, isFavorite: !r.isFavorite } : r)
      );
    } catch {
      showError('İşlem başarısız');
    } finally {
      setTogglingId(null);
    }
  };

  const handleDelete = useCallback((result: TryOnResult) => {
    if (!user || actionInProgressRef.current || deletingId) return;
    
    Alert.alert(
      'Sonucu Sil',
      'Bu deneme sonucunu silmek istediğinize emin misiniz?',
      [
        { text: 'İptal', style: 'cancel' },
        {
          text: 'Sil',
          style: 'destructive',
          onPress: async () => {
            if (actionInProgressRef.current) return;
            actionInProgressRef.current = true;
            setDeletingId(result.id);
            
            try {
              // userId'yi yetki kontrolü için gönder
              await deleteTryOnResult(result.id, user.id);
              setResults(prev => prev.filter(r => r.id !== result.id));
              showSuccess('Silindi');
            } catch {
              showError('Silinemedi');
            } finally {
              actionInProgressRef.current = false;
              setDeletingId(null);
            }
          },
        },
      ]
    );
  }, [showSuccess, showError, user, deletingId]);

  const renderItem = useCallback(({ item }: { item: TryOnResult }) => {
    const isDeleting = deletingId === item.id;
    const isToggling = togglingId === item.id;
    
    return (
      <TouchableOpacity
        style={[styles.card, isDeleting && styles.cardDeleting]}
        onLongPress={() => handleDelete(item)}
        activeOpacity={0.8}
        disabled={isDeleting}
      >
        <Image 
          source={{ uri: item.resultUrl }} 
          style={[styles.image, isDeleting && styles.imageDeleting]} 
        />
        {isDeleting ? (
          <View style={styles.deletingOverlay}>
            <ActivityIndicator color={COLORS.primary} />
          </View>
        ) : (
          <View style={styles.cardFooter}>
            <Text style={styles.date}>{formatRelativeTime(item.createdAt)}</Text>
            <TouchableOpacity 
              onPress={() => handleToggleFavorite(item)}
              disabled={isToggling}
            >
              {isToggling ? (
                <ActivityIndicator size="small" color={COLORS.primary} />
              ) : (
                <Text style={styles.favorite}>{item.isFavorite ? '❤️' : '🤍'}</Text>
              )}
            </TouchableOpacity>
          </View>
        )}
      </TouchableOpacity>
    );
  }, [handleDelete, deletingId, togglingId]);

  return (
    <SafeScreen>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backButton}>← Geri</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Deneme Geçmişi</Text>
        <View style={{ width: 50 }} />
      </View>

      {results.length === 0 ? (
        <EmptyState
          icon="📜"
          title="Geçmiş Boş"
          message="Henüz sanal deneme yapmadınız"
        />
      ) : (
        <FlatList
          data={results}
          renderItem={renderItem}
          keyExtractor={(item) => item.id}
          numColumns={2}
          contentContainerStyle={styles.list}
          columnWrapperStyle={styles.row}
        />
      )}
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
  list: { padding: SIZES.sm },
  row: { gap: SIZES.sm },
  card: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.radiusMd,
    overflow: 'hidden',
    maxWidth: '48%',
    marginBottom: SIZES.sm,
  },
  image: { width: '100%', aspectRatio: 0.7 },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: SIZES.sm,
  },
  date: { fontSize: SIZES.fontXs, color: COLORS.textSecondary },
  favorite: { fontSize: 18 },
  cardDeleting: {
    opacity: 0.7,
  },
  imageDeleting: {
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

export default TryOnHistoryScreen;
