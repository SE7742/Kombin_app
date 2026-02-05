/**
 * Kombin v2 - Style Quiz Screen
 * Stil kişiliği testi
 */

import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { SafeScreen } from '../components/SafeScreen';
import { COLORS, SIZES, STYLE_TYPES } from '../constants';

// Sorular
const QUESTIONS = [
  {
    id: 1,
    question: 'Bir etkinliğe giderken genellikle ne tercih edersin?',
    options: [
      { text: 'Şık ve zamansız parçalar', style: 'klasik' },
      { text: 'En son trend kıyafetler', style: 'modern' },
      { text: 'Rahat ve özgün kombinler', style: 'bohem' },
      { text: 'Sade ve minimal parçalar', style: 'minimalist' },
      { text: 'Konforlu ve spor giyim', style: 'sportif' },
    ],
  },
  {
    id: 2,
    question: 'Favori renk palentin hangisi?',
    options: [
      { text: 'Lacivert, bej, beyaz', style: 'klasik' },
      { text: 'Canlı ve dikkat çekici renkler', style: 'modern' },
      { text: 'Toprak tonları ve pastel', style: 'bohem' },
      { text: 'Siyah, beyaz, gri', style: 'minimalist' },
      { text: 'Neon ve spor renkleri', style: 'sportif' },
    ],
  },
  {
    id: 3,
    question: 'Alışverişte nelere dikkat edersin?',
    options: [
      { text: 'Kalite ve dayanıklılık', style: 'klasik' },
      { text: 'Trendlere uygunluk', style: 'modern' },
      { text: 'Özgünlük ve hikaye', style: 'bohem' },
      { text: 'Fonksiyonellik', style: 'minimalist' },
      { text: 'Konfor ve hareket özgürlüğü', style: 'sportif' },
    ],
  },
  {
    id: 4,
    question: 'Dolabında en çok ne var?',
    options: [
      { text: 'Gömlekler ve blazerlar', style: 'klasik' },
      { text: 'Statement parçalar', style: 'modern' },
      { text: 'Bol kesim ve desenli', style: 'bohem' },
      { text: 'Temel parçalar', style: 'minimalist' },
      { text: 'Eşofman ve sneaker', style: 'sportif' },
    ],
  },
  {
    id: 5,
    question: 'Hafta sonu nasıl giyinirsin?',
    options: [
      { text: 'Düzgün ama rahat', style: 'klasik' },
      { text: 'Hafta içinden farksız', style: 'modern' },
      { text: 'Tamamen özgür ve rahat', style: 'bohem' },
      { text: 'Sade ve pratik', style: 'minimalist' },
      { text: 'Spor kıyafetler', style: 'sportif' },
    ],
  },
];

type StyleType = keyof typeof STYLE_TYPES;

export const StyleQuizScreen: React.FC = () => {
  const navigation = useNavigation();
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<StyleType[]>([]);
  const [result, setResult] = useState<StyleType | null>(null);

  const handleAnswer = (style: string) => {
    const newAnswers = [...answers, style as StyleType];
    setAnswers(newAnswers);

    if (currentQuestion < QUESTIONS.length - 1) {
      setCurrentQuestion(prev => prev + 1);
    } else {
      // Sonucu hesapla
      const counts: Record<StyleType, number> = {
        klasik: 0,
        modern: 0,
        bohem: 0,
        minimalist: 0,
        sportif: 0,
      };
      
      newAnswers.forEach(style => {
        counts[style]++;
      });

      let maxStyle: StyleType = 'klasik';
      let maxCount = 0;
      (Object.keys(counts) as StyleType[]).forEach(style => {
        if (counts[style] > maxCount) {
          maxCount = counts[style];
          maxStyle = style;
        }
      });

      setResult(maxStyle);
    }
  };

  const resetQuiz = () => {
    setCurrentQuestion(0);
    setAnswers([]);
    setResult(null);
  };

  // Sonuç ekranı
  if (result) {
    const styleInfo = STYLE_TYPES[result];
    
    return (
      <SafeScreen>
        <ScrollView style={styles.container}>
          <View style={styles.resultContainer}>
            <Text style={styles.resultIcon}>{styleInfo.icon}</Text>
            <Text style={styles.resultTitle}>Stil Tipin:</Text>
            <Text style={styles.resultName}>{styleInfo.name}</Text>
            <Text style={styles.resultDesc}>{styleInfo.description}</Text>
            
            <TouchableOpacity style={styles.retryButton} onPress={resetQuiz}>
              <Text style={styles.retryText}>Tekrar Dene</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.backHomeButton} 
              onPress={() => navigation.goBack()}
            >
              <Text style={styles.backHomeText}>Ana Sayfaya Dön</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </SafeScreen>
    );
  }

  // Soru ekranı
  const question = QUESTIONS[currentQuestion];

  return (
    <SafeScreen>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backButton}>← Geri</Text>
        </TouchableOpacity>
        <Text style={styles.progress}>
          {currentQuestion + 1}/{QUESTIONS.length}
        </Text>
        <View style={{ width: 50 }} />
      </View>

      <View style={styles.progressBar}>
        <View 
          style={[
            styles.progressFill, 
            { width: `${((currentQuestion + 1) / QUESTIONS.length) * 100}%` }
          ]} 
        />
      </View>

      <ScrollView style={styles.container}>
        <Text style={styles.questionTitle}>🎯 Stil Testi</Text>
        <Text style={styles.questionText}>{question.question}</Text>

        {question.options.map((option, index) => (
          <TouchableOpacity
            key={index}
            style={styles.optionButton}
            onPress={() => handleAnswer(option.style)}
            activeOpacity={0.7}
          >
            <Text style={styles.optionText}>{option.text}</Text>
          </TouchableOpacity>
        ))}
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
  progress: { fontSize: SIZES.fontMd, color: COLORS.textSecondary },
  progressBar: {
    height: 4,
    backgroundColor: COLORS.surface,
    marginHorizontal: SIZES.lg,
    borderRadius: 2,
  },
  progressFill: {
    height: '100%',
    backgroundColor: COLORS.primary,
    borderRadius: 2,
  },
  container: { flex: 1, padding: SIZES.lg },
  questionTitle: {
    fontSize: SIZES.fontTitle,
    fontWeight: '700',
    color: COLORS.text,
    textAlign: 'center',
    marginBottom: SIZES.xl,
    marginTop: SIZES.xl,
  },
  questionText: {
    fontSize: SIZES.fontXl,
    color: COLORS.text,
    textAlign: 'center',
    marginBottom: SIZES.xxl,
    lineHeight: 28,
  },
  optionButton: {
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.radiusMd,
    padding: SIZES.lg,
    marginBottom: SIZES.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  optionText: {
    fontSize: SIZES.fontMd,
    color: COLORS.text,
    textAlign: 'center',
  },
  resultContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SIZES.xxxl,
  },
  resultIcon: { fontSize: 80, marginBottom: SIZES.lg },
  resultTitle: { fontSize: SIZES.fontLg, color: COLORS.textSecondary },
  resultName: {
    fontSize: SIZES.fontHero,
    fontWeight: '700',
    color: COLORS.primary,
    marginBottom: SIZES.md,
  },
  resultDesc: {
    fontSize: SIZES.fontMd,
    color: COLORS.textSecondary,
    textAlign: 'center',
    paddingHorizontal: SIZES.xl,
    marginBottom: SIZES.xxl,
  },
  retryButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: SIZES.xxl,
    paddingVertical: SIZES.md,
    borderRadius: SIZES.radiusMd,
    marginBottom: SIZES.md,
  },
  retryText: { color: COLORS.text, fontSize: SIZES.fontMd, fontWeight: '600' },
  backHomeButton: {
    paddingHorizontal: SIZES.xl,
    paddingVertical: SIZES.md,
  },
  backHomeText: { color: COLORS.textSecondary, fontSize: SIZES.fontMd },
});

export default StyleQuizScreen;
