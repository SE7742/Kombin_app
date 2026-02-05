/**
 * Kombin v2 - TryOn Screen
 * Sanal kıyafet deneme
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  StyleSheet,
  ScrollView,
  Alert,
  FlatList,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { SafeScreen } from '../components/SafeScreen';
import { EmptyState, LoadingOverlay } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { useCloth } from '../context/ClothContext';
import { useFeedback } from '../context/FeedbackContext';
import { performVirtualTryOn } from '../services/virtualTryOn';
import { saveTryOnResult, getCustomModels, addCustomModel } from '../services/tryOnService';
import { useImagePicker } from '../hooks/useImagePicker';
import { COLORS, SIZES } from '../constants';
import { DEFAULT_MODELS } from '../config';
import type { Cloth, CustomModel } from '../types';

export const TryOnScreen: React.FC = () => {
  const navigation = useNavigation();
  const { user } = useAuth();
  const { clothes } = useCloth();
  const { showSuccess, showError, showWarning } = useFeedback();
  const { pickImage } = useImagePicker();

  const [customModels, setCustomModels] = useState<CustomModel[]>([]);
  const [selectedModel, setSelectedModel] = useState<{ url: string; name: string } | null>(null);
  const [selectedCloth, setSelectedCloth] = useState<Cloth | null>(null);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  // Üst giyim filtrele
  const topClothes = clothes.filter(c => c.category === 'top');

  // Custom modelleri yükle
  useEffect(() => {
    if (user) {
      getCustomModels(user.id).then(setCustomModels);
    }
  }, [user]);

  // Model ekle
  const handleAddModel = async () => {
    const uri = await pickImage();
    if (!uri || !user) return;

    Alert.prompt('Model Adı', 'Model için bir isim girin', async (name) => {
      if (name) {
        try {
          const model = await addCustomModel({
            userId: user.id,
            name,
            imageUri: uri,
            gender: 'female',
          });
          setCustomModels(prev => [...prev, model]);
          showSuccess('Model eklendi!');
        } catch {
          showError('Model eklenemedi');
        }
      }
    });
  };

  // Deneme yap
  const handleTryOn = async () => {
    if (!selectedModel || !selectedCloth) {
      showError('Model ve kıyafet seçin');
      return;
    }

    if (selectedCloth.category !== 'top') {
      showWarning('⚠️ IDM-VTON sadece üst giyim destekliyor!');
    }

    setIsProcessing(true);
    setResultUrl(null);

    try {
      const clothUrl = selectedCloth.processedUrl || selectedCloth.imageUrl;
      
      const result = await performVirtualTryOn({
        modelUrl: selectedModel.url,
        clothUrl,
        category: selectedCloth.category,
      });

      if (result.success && result.resultUrl) {
        setResultUrl(result.resultUrl);
        showSuccess('Deneme başarılı!');

        // Kaydet
        if (user) {
          await saveTryOnResult({
            userId: user.id,
            modelUrl: selectedModel.url,
            clothId: selectedCloth.id,
            resultUrl: result.resultUrl,
          });
        }
      } else {
        showError(result.error || 'Deneme başarısız');
      }
    } catch (error: any) {
      showError(error.message || 'Bir hata oluştu');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <SafeScreen>
      <ScrollView style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Text style={styles.backButton}>← Geri</Text>
          </TouchableOpacity>
          <Text style={styles.title}>Sanal Deneme</Text>
          <View style={{ width: 50 }} />
        </View>

        {/* Warning */}
        <View style={styles.warningCard}>
          <Text style={styles.warningIcon}>⚠️</Text>
          <Text style={styles.warningText}>
            Sadece üst giyim (t-shirt, gömlek, kazak vb.) desteklenmektedir.
          </Text>
        </View>

        {/* Model Selection */}
        <Text style={styles.sectionTitle}>1. Model Seç</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.modelList}>
          {/* Default models */}
          {DEFAULT_MODELS.female.map(model => (
            <TouchableOpacity
              key={model.id}
              style={[styles.modelCard, selectedModel?.url === model.imageUrl && styles.modelCardSelected]}
              onPress={() => setSelectedModel({ url: model.imageUrl, name: model.name })}
            >
              <Image source={{ uri: model.imageUrl }} style={styles.modelImage} />
              <Text style={styles.modelName}>{model.name}</Text>
            </TouchableOpacity>
          ))}
          
          {/* Custom models */}
          {customModels.map(model => (
            <TouchableOpacity
              key={model.id}
              style={[styles.modelCard, selectedModel?.url === model.imageUrl && styles.modelCardSelected]}
              onPress={() => setSelectedModel({ url: model.imageUrl, name: model.name })}
            >
              <Image source={{ uri: model.imageUrl }} style={styles.modelImage} />
              <Text style={styles.modelName}>{model.name}</Text>
            </TouchableOpacity>
          ))}
          
          {/* Add button */}
          <TouchableOpacity style={styles.addModelCard} onPress={handleAddModel}>
            <Text style={styles.addModelIcon}>+</Text>
            <Text style={styles.addModelText}>Model Ekle</Text>
          </TouchableOpacity>
        </ScrollView>

        {/* Cloth Selection */}
        <Text style={styles.sectionTitle}>2. Kıyafet Seç (Üst Giyim)</Text>
        {topClothes.length === 0 ? (
          <View style={styles.emptyClothes}>
            <Text style={styles.emptyText}>Üst giyim kıyafetiniz yok</Text>
          </View>
        ) : (
          <FlatList
            data={topClothes}
            horizontal
            renderItem={({ item }) => (
              <TouchableOpacity
                style={[styles.clothCard, selectedCloth?.id === item.id && styles.clothCardSelected]}
                onPress={() => setSelectedCloth(item)}
              >
                <Image
                  source={{ uri: item.processedUrl || item.imageUrl }}
                  style={styles.clothImage}
                />
              </TouchableOpacity>
            )}
            keyExtractor={(item) => item.id}
            showsHorizontalScrollIndicator={false}
          />
        )}

        {/* Try On Button */}
        <TouchableOpacity
          style={[styles.tryOnButton, (!selectedModel || !selectedCloth) && styles.tryOnButtonDisabled]}
          onPress={handleTryOn}
          disabled={!selectedModel || !selectedCloth || isProcessing}
        >
          <Text style={styles.tryOnText}>🪄 Dene</Text>
        </TouchableOpacity>

        {/* Result */}
        {resultUrl && (
          <View style={styles.resultSection}>
            <Text style={styles.sectionTitle}>Sonuç</Text>
            <Image source={{ uri: resultUrl }} style={styles.resultImage} />
          </View>
        )}
      </ScrollView>

      <LoadingOverlay 
        visible={isProcessing} 
        message="AI işleniyor... Bu 15-60 saniye sürebilir." 
      />
    </SafeScreen>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: SIZES.lg,
  },
  backButton: { fontSize: SIZES.fontLg, color: COLORS.primary },
  title: { fontSize: SIZES.fontXl, fontWeight: '700', color: COLORS.text },
  warningCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.radiusMd,
    padding: SIZES.md,
    marginHorizontal: SIZES.lg,
    marginBottom: SIZES.lg,
    borderLeftWidth: 3,
    borderLeftColor: COLORS.warning,
  },
  warningIcon: { fontSize: 20, marginRight: SIZES.sm },
  warningText: { flex: 1, fontSize: SIZES.fontSm, color: COLORS.textSecondary },
  sectionTitle: {
    fontSize: SIZES.fontLg,
    fontWeight: '600',
    color: COLORS.text,
    marginHorizontal: SIZES.lg,
    marginBottom: SIZES.md,
  },
  modelList: { paddingLeft: SIZES.lg, marginBottom: SIZES.xl },
  modelCard: {
    width: 100,
    marginRight: SIZES.md,
    borderRadius: SIZES.radiusMd,
    overflow: 'hidden',
    backgroundColor: COLORS.surface,
  },
  modelCardSelected: { borderWidth: 2, borderColor: COLORS.primary },
  modelImage: { width: '100%', height: 120 },
  modelName: { fontSize: SIZES.fontSm, color: COLORS.text, textAlign: 'center', padding: SIZES.xs },
  addModelCard: {
    width: 100,
    height: 150,
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.radiusMd,
    justifyContent: 'center',
    alignItems: 'center',
    borderStyle: 'dashed',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  addModelIcon: { fontSize: 32, color: COLORS.textMuted },
  addModelText: { fontSize: SIZES.fontSm, color: COLORS.textMuted },
  emptyClothes: {
    padding: SIZES.xl,
    alignItems: 'center',
  },
  emptyText: { color: COLORS.textMuted },
  clothCard: {
    width: 80,
    height: 80,
    marginLeft: SIZES.lg,
    borderRadius: SIZES.radiusMd,
    overflow: 'hidden',
    backgroundColor: COLORS.surface,
  },
  clothCardSelected: { borderWidth: 2, borderColor: COLORS.primary },
  clothImage: { width: '100%', height: '100%' },
  tryOnButton: {
    backgroundColor: COLORS.primary,
    marginHorizontal: SIZES.lg,
    marginTop: SIZES.xl,
    padding: SIZES.lg,
    borderRadius: SIZES.radiusMd,
    alignItems: 'center',
  },
  tryOnButtonDisabled: { opacity: 0.5 },
  tryOnText: { fontSize: SIZES.fontLg, fontWeight: '700', color: COLORS.text },
  resultSection: { marginTop: SIZES.xl, paddingBottom: SIZES.xxxl },
  resultImage: {
    width: '100%',
    height: 400,
    marginHorizontal: SIZES.lg,
    borderRadius: SIZES.radiusMd,
  },
});

export default TryOnScreen;
