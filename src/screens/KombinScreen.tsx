/**
 * Kombin v2 - Kombin Screen
 * Kombin oluşturma ve yönetimi
 */

import React, { useState, useCallback, useEffect, useRef } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Image,
  StyleSheet,
  Alert,
  Modal,
  TextInput,
  ActivityIndicator,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { SafeScreen } from '../components/SafeScreen';
import { EmptyState, LoadingOverlay } from '../components/ui';
import { useKombin } from '../context/KombinContext';
import { useCloth } from '../context/ClothContext';
import { useFeedback } from '../context/FeedbackContext';
import { COLORS, SIZES } from '../constants';
import type { Kombin, Cloth } from '../types';

export const KombinScreen: React.FC = () => {
  const navigation = useNavigation();
  const { kombins, isLoading, isCreating, createKombin, deleteKombin, toggleFavorite, refreshKombins } = useKombin();
  const { clothes } = useCloth();
  const { showSuccess, showError } = useFeedback();

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [kombinName, setKombinName] = useState('');
  const [selectedClothIds, setSelectedClothIds] = useState<string[]>([]);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const deleteInProgressRef = useRef(false);

  useEffect(() => {
    refreshKombins();
  }, [refreshKombins]);

  // Kombin oluştur
  const handleCreateKombin = async () => {
    if (!kombinName.trim()) {
      showError('Kombin adı gerekli');
      return;
    }
    if (selectedClothIds.length < 2) {
      showError('En az 2 kıyafet seçin');
      return;
    }

    try {
      await createKombin(kombinName, selectedClothIds);
      showSuccess('Kombin oluşturuldu!');
      setShowCreateModal(false);
      setKombinName('');
      setSelectedClothIds([]);
    } catch {
      showError('Kombin oluşturulamadı');
    }
  };

  // Kombin sil (double-click prevention ile)
  const handleDeleteKombin = useCallback((kombin: Kombin) => {
    if (deleteInProgressRef.current || deletingId) return;
    
    Alert.alert(
      'Kombini Sil',
      `"${kombin.name}" kombinini silmek istediğinize emin misiniz?`,
      [
        { text: 'İptal', style: 'cancel' },
        {
          text: 'Sil',
          style: 'destructive',
          onPress: async () => {
            if (deleteInProgressRef.current) return;
            deleteInProgressRef.current = true;
            setDeletingId(kombin.id);
            
            try {
              await deleteKombin(kombin.id);
              showSuccess('Kombin silindi');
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
  }, [deleteKombin, showSuccess, showError, deletingId]);

  // Favori toggle (double-click prevention ile)
  const handleToggleFavorite = useCallback(async (kombinId: string) => {
    if (togglingId) return;
    
    setTogglingId(kombinId);
    try {
      await toggleFavorite(kombinId);
    } catch {
      showError('İşlem başarısız');
    } finally {
      setTogglingId(null);
    }
  }, [toggleFavorite, showError, togglingId]);

  // Kıyafet seç/bırak
  const toggleClothSelection = (clothId: string) => {
    setSelectedClothIds(prev =>
      prev.includes(clothId)
        ? prev.filter(id => id !== clothId)
        : [...prev, clothId]
    );
  };

  // Render kombin
  const renderKombin = useCallback(({ item }: { item: Kombin }) => {
    const kombinClothes = item.clothIds
      .map(id => clothes.find(c => c.id === id))
      .filter(Boolean) as Cloth[];
    const isDeleting = deletingId === item.id;
    const isToggling = togglingId === item.id;

    return (
      <TouchableOpacity
        style={[styles.kombinCard, isDeleting && styles.kombinCardDeleting]}
        onLongPress={() => handleDeleteKombin(item)}
        activeOpacity={0.8}
        disabled={isDeleting}
      >
        <View style={[styles.kombinImages, isDeleting && styles.kombinImagesDeleting]}>
          {kombinClothes.slice(0, 4).map((cloth) => (
            <Image
              key={cloth.id}
              source={{ uri: cloth.processedUrl || cloth.imageUrl }}
              style={styles.kombinThumb}
            />
          ))}
        </View>
        {isDeleting ? (
          <View style={styles.deletingOverlay}>
            <ActivityIndicator color={COLORS.primary} />
          </View>
        ) : (
          <>
            <View style={styles.kombinInfo}>
              <Text style={styles.kombinName} numberOfLines={1}>{item.name}</Text>
              <Text style={styles.kombinCount}>{item.clothIds.length} parça</Text>
            </View>
            <TouchableOpacity
              style={styles.favoriteButton}
              onPress={() => handleToggleFavorite(item.id)}
              disabled={isToggling}
            >
              {isToggling ? (
                <ActivityIndicator size="small" color={COLORS.primary} />
              ) : (
                <Text style={styles.favoriteIcon}>{item.isFavorite ? '❤️' : '🤍'}</Text>
              )}
            </TouchableOpacity>
          </>
        )}
      </TouchableOpacity>
    );
  }, [clothes, handleDeleteKombin, handleToggleFavorite, deletingId, togglingId]);

  return (
    <SafeScreen>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backButton}>← Geri</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Kombinler</Text>
        <TouchableOpacity onPress={() => setShowCreateModal(true)}>
          <Text style={styles.addButton}>+ Yeni</Text>
        </TouchableOpacity>
      </View>

      {/* Kombin List */}
      {kombins.length === 0 ? (
        <EmptyState
          icon="✨"
          title="Kombin Yok"
          message="Henüz kombin oluşturmadınız"
          actionLabel="Kombin Oluştur"
          onAction={() => setShowCreateModal(true)}
        />
      ) : (
        <FlatList
          data={kombins}
          renderItem={renderKombin}
          keyExtractor={(item) => item.id}
          numColumns={2}
          contentContainerStyle={styles.listContent}
          columnWrapperStyle={styles.row}
        />
      )}

      {/* Create Modal */}
      <Modal visible={showCreateModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Yeni Kombin</Text>
            
            <TextInput
              style={styles.input}
              placeholder="Kombin adı"
              placeholderTextColor={COLORS.textMuted}
              value={kombinName}
              onChangeText={setKombinName}
            />

            <Text style={styles.selectLabel}>
              Kıyafet Seç ({selectedClothIds.length} seçili)
            </Text>
            
            <FlatList
              data={clothes}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[
                    styles.selectCloth,
                    selectedClothIds.includes(item.id) && styles.selectClothActive,
                  ]}
                  onPress={() => toggleClothSelection(item.id)}
                >
                  <Image
                    source={{ uri: item.processedUrl || item.imageUrl }}
                    style={styles.selectClothImage}
                  />
                  {selectedClothIds.includes(item.id) && (
                    <View style={styles.checkmark}>
                      <Text>✓</Text>
                    </View>
                  )}
                </TouchableOpacity>
              )}
              keyExtractor={(item) => item.id}
              numColumns={4}
              style={styles.selectList}
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => {
                  setShowCreateModal(false);
                  setKombinName('');
                  setSelectedClothIds([]);
                }}
              >
                <Text style={styles.cancelText}>İptal</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.createButton}
                onPress={handleCreateKombin}
              >
                <Text style={styles.createText}>Oluştur</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <LoadingOverlay visible={isCreating} message="Kombin oluşturuluyor..." />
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
  addButton: { fontSize: SIZES.fontLg, color: COLORS.accent, fontWeight: '600' },
  listContent: { padding: SIZES.sm },
  row: { gap: SIZES.sm },
  kombinCard: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.radiusMd,
    overflow: 'hidden',
    maxWidth: '48%',
    marginBottom: SIZES.sm,
  },
  kombinImages: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    aspectRatio: 1,
  },
  kombinThumb: {
    width: '50%',
    height: '50%',
  },
  kombinInfo: {
    padding: SIZES.sm,
  },
  kombinName: { fontSize: SIZES.fontMd, fontWeight: '600', color: COLORS.text },
  kombinCount: { fontSize: SIZES.fontSm, color: COLORS.textSecondary },
  favoriteButton: {
    position: 'absolute',
    top: SIZES.xs,
    right: SIZES.xs,
  },
  favoriteIcon: { fontSize: 20 },
  modalOverlay: {
    flex: 1,
    backgroundColor: COLORS.overlay,
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: SIZES.radiusXl,
    borderTopRightRadius: SIZES.radiusXl,
    padding: SIZES.xl,
    maxHeight: '80%',
  },
  modalTitle: { fontSize: SIZES.fontXl, fontWeight: '700', color: COLORS.text, marginBottom: SIZES.lg },
  input: {
    backgroundColor: COLORS.background,
    borderRadius: SIZES.radiusMd,
    padding: SIZES.md,
    fontSize: SIZES.fontMd,
    color: COLORS.text,
    marginBottom: SIZES.lg,
  },
  selectLabel: { fontSize: SIZES.fontMd, color: COLORS.textSecondary, marginBottom: SIZES.sm },
  selectList: { maxHeight: 300 },
  selectCloth: {
    flex: 1,
    aspectRatio: 1,
    margin: 2,
    borderRadius: SIZES.radiusSm,
    overflow: 'hidden',
    maxWidth: '24%',
  },
  selectClothActive: { borderWidth: 2, borderColor: COLORS.primary },
  selectClothImage: { width: '100%', height: '100%' },
  checkmark: {
    position: 'absolute',
    top: 2,
    right: 2,
    backgroundColor: COLORS.primary,
    borderRadius: 10,
    width: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalButtons: { flexDirection: 'row', marginTop: SIZES.lg },
  cancelButton: { flex: 1, padding: SIZES.md, alignItems: 'center' },
  cancelText: { color: COLORS.textSecondary, fontSize: SIZES.fontMd },
  createButton: { flex: 1, backgroundColor: COLORS.primary, borderRadius: SIZES.radiusMd, padding: SIZES.md, alignItems: 'center' },
  createText: { color: COLORS.text, fontSize: SIZES.fontMd, fontWeight: '600' },
  kombinCardDeleting: {
    opacity: 0.7,
  },
  kombinImagesDeleting: {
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

export default KombinScreen;
