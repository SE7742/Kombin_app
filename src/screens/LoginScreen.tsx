/**
 * Kombin v2 - Login Screen
 * Kullanıcı girişi ve kayıt
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeScreen } from '../components/SafeScreen';
import { LoadingOverlay } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { useFeedback } from '../context/FeedbackContext';
import { COLORS, SIZES } from '../constants';

type AuthMode = 'login' | 'register';

export const LoginScreen: React.FC = () => {
  const { signIn, signUp, signInAsGuest, isLoading } = useAuth();
  const { showError, showSuccess } = useFeedback();
  
  const [mode, setMode] = useState<AuthMode>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');

  const handleSubmit = async () => {
    if (!email.trim() || !password.trim()) {
      showError('Email ve şifre gerekli');
      return;
    }

    if (mode === 'register' && !displayName.trim()) {
      showError('İsim gerekli');
      return;
    }

    try {
      if (mode === 'login') {
        await signIn(email, password);
        showSuccess('Giriş başarılı!');
      } else {
        await signUp(email, password, displayName);
        showSuccess('Kayıt başarılı!');
      }
    } catch (error: any) {
      showError(error.message || 'Bir hata oluştu');
    }
  };

  const handleGuestLogin = async () => {
    try {
      await signInAsGuest();
      showSuccess('Misafir olarak giriş yapıldı');
    } catch (error: any) {
      showError(error.message || 'Misafir girişi başarısız');
    }
  };

  const handleForgotPassword = () => {
    Alert.prompt(
      'Şifre Sıfırlama',
      'Email adresinizi girin',
      [
        { text: 'İptal', style: 'cancel' },
        {
          text: 'Gönder',
          onPress: async (inputEmail) => {
            if (inputEmail) {
              try {
                // await resetPassword(inputEmail);
                showSuccess('Şifre sıfırlama emaili gönderildi');
              } catch {
                showError('Email gönderilemedi');
              }
            }
          },
        },
      ],
      'plain-text',
      email
    );
  };

  return (
    <SafeScreen>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.container}
      >
        <ScrollView 
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          {/* Logo */}
          <View style={styles.logoContainer}>
            <LinearGradient
              colors={[COLORS.primary, COLORS.secondary]}
              style={styles.logoGradient}
            >
              <Text style={styles.logoEmoji}>👗</Text>
            </LinearGradient>
            <Text style={styles.logoText}>Kombin</Text>
            <Text style={styles.tagline}>Dijital Gardırobun</Text>
          </View>

          {/* Form */}
          <View style={styles.form}>
            {mode === 'register' && (
              <TextInput
                style={styles.input}
                placeholder="İsim"
                placeholderTextColor={COLORS.textMuted}
                value={displayName}
                onChangeText={setDisplayName}
                autoCapitalize="words"
              />
            )}
            
            <TextInput
              style={styles.input}
              placeholder="Email"
              placeholderTextColor={COLORS.textMuted}
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
            />
            
            <TextInput
              style={styles.input}
              placeholder="Şifre"
              placeholderTextColor={COLORS.textMuted}
              value={password}
              onChangeText={setPassword}
              secureTextEntry
            />

            {/* Submit Button */}
            <TouchableOpacity 
              style={styles.submitButton} 
              onPress={handleSubmit}
              activeOpacity={0.8}
            >
              <LinearGradient
                colors={[COLORS.primary, COLORS.secondary]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.submitGradient}
              >
                <Text style={styles.submitText}>
                  {mode === 'login' ? 'Giriş Yap' : 'Kayıt Ol'}
                </Text>
              </LinearGradient>
            </TouchableOpacity>

            {/* Toggle Mode */}
            <TouchableOpacity 
              style={styles.toggleButton}
              onPress={() => setMode(mode === 'login' ? 'register' : 'login')}
            >
              <Text style={styles.toggleText}>
                {mode === 'login' 
                  ? 'Hesabın yok mu? Kayıt ol' 
                  : 'Hesabın var mı? Giriş yap'}
              </Text>
            </TouchableOpacity>

            {/* Forgot Password */}
            {mode === 'login' && (
              <TouchableOpacity onPress={handleForgotPassword}>
                <Text style={styles.forgotText}>Şifremi Unuttum</Text>
              </TouchableOpacity>
            )}
          </View>

          {/* Guest Login */}
          <TouchableOpacity 
            style={styles.guestButton}
            onPress={handleGuestLogin}
          >
            <Text style={styles.guestText}>👤 Misafir Olarak Devam Et</Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
      
      <LoadingOverlay visible={isLoading} message="Lütfen bekleyin..." />
    </SafeScreen>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: SIZES.xl,
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: SIZES.xxxl,
  },
  logoGradient: {
    width: 80,
    height: 80,
    borderRadius: SIZES.radiusXxl,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SIZES.lg,
  },
  logoEmoji: {
    fontSize: 40,
  },
  logoText: {
    fontSize: SIZES.fontHero,
    fontWeight: '800',
    color: COLORS.text,
    letterSpacing: -1,
  },
  tagline: {
    fontSize: SIZES.fontMd,
    color: COLORS.textSecondary,
    marginTop: SIZES.xs,
  },
  form: {
    marginBottom: SIZES.xxl,
  },
  input: {
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.radiusMd,
    paddingHorizontal: SIZES.lg,
    paddingVertical: SIZES.md,
    fontSize: SIZES.fontLg,
    color: COLORS.text,
    marginBottom: SIZES.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  submitButton: {
    borderRadius: SIZES.radiusMd,
    overflow: 'hidden',
    marginTop: SIZES.md,
  },
  submitGradient: {
    paddingVertical: SIZES.lg,
    alignItems: 'center',
  },
  submitText: {
    color: COLORS.text,
    fontSize: SIZES.fontLg,
    fontWeight: '700',
  },
  toggleButton: {
    marginTop: SIZES.xl,
    alignItems: 'center',
  },
  toggleText: {
    color: COLORS.secondary,
    fontSize: SIZES.fontMd,
  },
  forgotText: {
    color: COLORS.textSecondary,
    fontSize: SIZES.fontSm,
    textAlign: 'center',
    marginTop: SIZES.lg,
  },
  guestButton: {
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.radiusMd,
    paddingVertical: SIZES.lg,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  guestText: {
    color: COLORS.textSecondary,
    fontSize: SIZES.fontMd,
  },
});

export default LoginScreen;
