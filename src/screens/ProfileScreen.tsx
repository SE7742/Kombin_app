/**
 * Kombin v2 - Profile Screen
 * Kullanıcı profili ve ayarlar
 */

import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert, ScrollView } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { SafeScreen } from '../components/SafeScreen';
import { useAuth } from '../context/AuthContext';
import { useCloth } from '../context/ClothContext';
import { useKombin } from '../context/KombinContext';
import { useFeedback } from '../context/FeedbackContext';
import { COLORS, SIZES } from '../constants';

export const ProfileScreen: React.FC = () => {
  const navigation = useNavigation();
  const { user, isGuest, signOut, deleteAccount } = useAuth();
  const { clothes } = useCloth();
  const { kombins } = useKombin();
  const { showSuccess, showError } = useFeedback();

  const handleSignOut = async () => {
    Alert.alert(
      'Çıkış Yap',
      'Çıkış yapmak istediğinize emin misiniz?',
      [
        { text: 'İptal', style: 'cancel' },
        {
          text: 'Çıkış Yap',
          style: 'destructive',
          onPress: async () => {
            try {
              await signOut();
              showSuccess('Çıkış yapıldı');
            } catch {
              showError('Çıkış yapılamadı');
            }
          },
        },
      ]
    );
  };

  const handleDeleteAccount = async () => {
    Alert.alert(
      'Hesabı Sil',
      'Bu işlem geri alınamaz! Tüm verileriniz silinecektir.',
      [
        { text: 'İptal', style: 'cancel' },
        {
          text: 'Hesabı Sil',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteAccount();
              showSuccess('Hesap silindi');
            } catch {
              showError('Hesap silinemedi');
            }
          },
        },
      ]
    );
  };

  return (
    <SafeScreen>
      <ScrollView style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Text style={styles.backButton}>← Geri</Text>
          </TouchableOpacity>
          <Text style={styles.title}>Profil</Text>
          <View style={{ width: 50 }} />
        </View>

        {/* Profile Card */}
        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarEmoji}>👤</Text>
          </View>
          <Text style={styles.name}>{user?.displayName || 'Kullanıcı'}</Text>
          <Text style={styles.email}>{user?.email || 'Misafir Hesap'}</Text>
          {isGuest && (
            <View style={styles.guestBadge}>
              <Text style={styles.guestText}>Misafir</Text>
            </View>
          )}
        </View>

        {/* Stats */}
        <View style={styles.statsCard}>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{clothes.length}</Text>
            <Text style={styles.statLabel}>Kıyafet</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{kombins.length}</Text>
            <Text style={styles.statLabel}>Kombin</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{kombins.filter(k => k.isFavorite).length}</Text>
            <Text style={styles.statLabel}>Favori</Text>
          </View>
        </View>

        {/* Menu Items */}
        <View style={styles.menu}>
          {isGuest && (
            <TouchableOpacity style={styles.menuItem}>
              <Text style={styles.menuIcon}>📝</Text>
              <Text style={styles.menuText}>Hesap Oluştur</Text>
              <Text style={styles.menuArrow}>→</Text>
            </TouchableOpacity>
          )}
          
          <TouchableOpacity style={styles.menuItem}>
            <Text style={styles.menuIcon}>🔒</Text>
            <Text style={styles.menuText}>Şifre Değiştir</Text>
            <Text style={styles.menuArrow}>→</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.menuItem}>
            <Text style={styles.menuIcon}>📱</Text>
            <Text style={styles.menuText}>Uygulama Hakkında</Text>
            <Text style={styles.menuArrow}>→</Text>
          </TouchableOpacity>
        </View>

        {/* Actions */}
        <TouchableOpacity style={styles.signOutButton} onPress={handleSignOut}>
          <Text style={styles.signOutText}>🚪 Çıkış Yap</Text>
        </TouchableOpacity>

        {!isGuest && (
          <TouchableOpacity style={styles.deleteButton} onPress={handleDeleteAccount}>
            <Text style={styles.deleteText}>Hesabı Sil</Text>
          </TouchableOpacity>
        )}
      </ScrollView>
    </SafeScreen>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: SIZES.lg,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SIZES.xl,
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
  profileCard: {
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.radiusLg,
    padding: SIZES.xxl,
    alignItems: 'center',
    marginBottom: SIZES.xl,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: COLORS.surfaceLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SIZES.md,
  },
  avatarEmoji: {
    fontSize: 40,
  },
  name: {
    fontSize: SIZES.fontXl,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: SIZES.xs,
  },
  email: {
    fontSize: SIZES.fontMd,
    color: COLORS.textSecondary,
  },
  guestBadge: {
    backgroundColor: COLORS.warning,
    paddingHorizontal: SIZES.md,
    paddingVertical: SIZES.xs,
    borderRadius: SIZES.radiusFull,
    marginTop: SIZES.md,
  },
  guestText: {
    fontSize: SIZES.fontSm,
    color: COLORS.background,
    fontWeight: '600',
  },
  statsCard: {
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
  statDivider: {
    width: 1,
    backgroundColor: COLORS.border,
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
  menu: {
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.radiusMd,
    marginBottom: SIZES.xl,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SIZES.lg,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  menuIcon: {
    fontSize: SIZES.fontXl,
    marginRight: SIZES.md,
  },
  menuText: {
    flex: 1,
    fontSize: SIZES.fontMd,
    color: COLORS.text,
  },
  menuArrow: {
    fontSize: SIZES.fontLg,
    color: COLORS.textMuted,
  },
  signOutButton: {
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.radiusMd,
    padding: SIZES.lg,
    alignItems: 'center',
    marginBottom: SIZES.md,
  },
  signOutText: {
    fontSize: SIZES.fontMd,
    color: COLORS.warning,
    fontWeight: '600',
  },
  deleteButton: {
    padding: SIZES.md,
    alignItems: 'center',
  },
  deleteText: {
    fontSize: SIZES.fontSm,
    color: COLORS.error,
  },
});

export default ProfileScreen;
