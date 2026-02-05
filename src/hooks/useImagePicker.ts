/**
 * Kombin v2 - useImagePicker Hook
 * Galeri ve kamera erişimi
 */

import { useState, useCallback } from 'react';
import * as ImagePicker from 'expo-image-picker';
import { Alert, Platform } from 'react-native';
import { logDebug, logError } from '../debug/logger';

interface UseImagePickerResult {
  imageUri: string | null;
  isLoading: boolean;
  pickImage: () => Promise<string | null>;
  takePhoto: () => Promise<string | null>;
  clearImage: () => void;
}

export const useImagePicker = (): UseImagePickerResult => {
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // İzin iste
  const requestPermission = useCallback(async (type: 'camera' | 'gallery'): Promise<boolean> => {
    try {
      if (type === 'camera') {
        const { status } = await ImagePicker.requestCameraPermissionsAsync();
        if (status !== 'granted') {
          Alert.alert(
            'İzin Gerekli',
            'Fotoğraf çekmek için kamera izni gerekli.',
            [{ text: 'Tamam' }]
          );
          return false;
        }
      } else {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted') {
          Alert.alert(
            'İzin Gerekli',
            'Galeri erişimi için izin gerekli.',
            [{ text: 'Tamam' }]
          );
          return false;
        }
      }
      return true;
    } catch (error) {
      logError('[useImagePicker] Permission request failed', error);
      return false;
    }
  }, []);

  // Galeriden seç
  const pickImage = useCallback(async (): Promise<string | null> => {
    try {
      setIsLoading(true);
      
      const hasPermission = await requestPermission('gallery');
      if (!hasPermission) {
        setIsLoading(false);
        return null;
      }

      logDebug('[useImagePicker] Opening gallery');

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [3, 4],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        const uri = result.assets[0].uri;
        logDebug('[useImagePicker] Image selected', { uri });
        setImageUri(uri);
        setIsLoading(false);
        return uri;
      }

      setIsLoading(false);
      return null;
    } catch (error) {
      logError('[useImagePicker] Pick image failed', error);
      setIsLoading(false);
      return null;
    }
  }, [requestPermission]);

  // Kamera ile çek
  const takePhoto = useCallback(async (): Promise<string | null> => {
    try {
      setIsLoading(true);
      
      const hasPermission = await requestPermission('camera');
      if (!hasPermission) {
        setIsLoading(false);
        return null;
      }

      logDebug('[useImagePicker] Opening camera');

      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [3, 4],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        const uri = result.assets[0].uri;
        logDebug('[useImagePicker] Photo taken', { uri });
        setImageUri(uri);
        setIsLoading(false);
        return uri;
      }

      setIsLoading(false);
      return null;
    } catch (error) {
      logError('[useImagePicker] Take photo failed', error);
      setIsLoading(false);
      return null;
    }
  }, [requestPermission]);

  // Görsel temizle
  const clearImage = useCallback(() => {
    setImageUri(null);
  }, []);

  return {
    imageUri,
    isLoading,
    pickImage,
    takePhoto,
    clearImage,
  };
};

export default useImagePicker;
