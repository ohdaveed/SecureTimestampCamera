// Main camera screen component
import React, { useRef, useState, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  Platform,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { CameraView, CameraType } from 'expo-camera';
import * as MediaLibrary from 'expo-media-library';
import * as FileSystem from 'expo-file-system';
import ViewShot from 'react-native-view-shot';
import { v4 as uuidv4 } from 'uuid';

import { WatermarkOverlay } from './WatermarkOverlay';
import { PhotoPreview } from './PhotoPreview';
import { SettingsScreen } from './SettingsScreen';
import { useLocation, useSettings, usePhotoCounter } from '../hooks';
import { computeImageHash, getHashPreview } from '../utils/crypto';
import { formatTimestampForWatermark, formatGPSForWatermark, getFilenameTimestamp, formatISO8601, getTimezoneName, getTimezoneOffset } from '../utils/formatters';
import { saveManifest } from '../utils/storage';
import { CapturedPhoto, ForensicManifest, GPSData } from '../types';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

export const CameraScreen: React.FC = () => {
  // Refs
  const cameraRef = useRef<CameraView>(null);
  const viewShotRef = useRef<ViewShot>(null);

  // State
  const [isCapturing, setIsCapturing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [capturedPhoto, setCapturedPhoto] = useState<CapturedPhoto | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const [facing, setFacing] = useState<CameraType>('back');
  const [previewHash, setPreviewHash] = useState<string>('Computing...');
  const [isReady, setIsReady] = useState(false);

  // Hooks
  const { location, isTracking, startTracking, refreshLocation } = useLocation();
  const { settings, updateSettings } = useSettings();
  const { count: photoCount, increment: incrementPhotoCount, reset: resetPhotoCount } = usePhotoCounter();

  // Start location tracking on mount
  useEffect(() => {
    startTracking();
  }, [startTracking]);

  // Capture photo
  const handleCapture = useCallback(async () => {
    if (!cameraRef.current || isCapturing) return;

    setIsCapturing(true);
    try {
      // 1. Take the original photo
      const photo = await cameraRef.current.takePictureAsync({
        quality: 1,
        base64: true,
        exif: true,
        skipProcessing: false,
      });

      if (!photo || !photo.base64) {
        throw new Error('Failed to capture photo');
      }

      const captureDate = new Date();
      const photoId = uuidv4();
      const manifestId = uuidv4();

      // 2. Compute SHA-256 hash of ORIGINAL image BEFORE watermarking
      const originalHash = await computeImageHash(photo.base64);

      // 3. Get current location
      await refreshLocation();
      const currentLocation = location;

      // 4. Create forensic manifest
      const manifest: ForensicManifest = {
        manifestId,
        photoId,
        originalImageHash: originalHash,
        hashAlgorithm: 'SHA-256',
        hashComputedAt: formatISO8601(captureDate),
        capture: {
          captureDate: formatISO8601(captureDate),
          captureTimestamp: captureDate.getTime(),
          timezone: getTimezoneName(),
          timezoneOffset: getTimezoneOffset(),
        },
        location: currentLocation,
        locationAvailable: !!currentLocation,
        caseNumber: settings.caseNumber,
        inspectorName: settings.inspectorName,
        notes: '',
        device: {
          platform: Platform.OS as 'ios' | 'android',
          osVersion: Platform.Version.toString(),
          deviceModel: Platform.OS === 'ios' ? 'iOS Device' : 'Android Device',
        },
        appVersion: '1.0.0',
        appName: 'Secure Timestamp Camera',
        originalFileName: `original_${getFilenameTimestamp(captureDate)}_${photoId.slice(0, 8)}.jpg`,
        watermarkedFileName: `stamped_${getFilenameTimestamp(captureDate)}_${photoId.slice(0, 8)}.jpg`,
        manifestFileName: `manifest_${getFilenameTimestamp(captureDate)}_${photoId.slice(0, 8)}.json`,
        verified: true,
        verificationNote: 'Hash computed on original image before watermarking',
      };

      // 5. Create captured photo object
      const capturedPhotoObj: CapturedPhoto = {
        id: photoId,
        uri: photo.uri,
        watermarkedUri: null, // Will be set after watermarking
        base64: photo.base64,
        width: photo.width,
        height: photo.height,
        manifest,
        capturedAt: captureDate,
      };

      // 6. Generate watermarked image
      // We'll use ViewShot to capture the overlay
      setCapturedPhoto(capturedPhotoObj);
      setPreviewHash(originalHash);

      // Wait for state update, then capture watermarked version
      setTimeout(async () => {
        try {
          if (viewShotRef.current) {
            const watermarkedUri = await viewShotRef.current.capture?.();
            if (watermarkedUri) {
              setCapturedPhoto(prev => prev ? { ...prev, watermarkedUri } : null);
            }
          }
        } catch (err) {
          console.error('Error capturing watermark:', err);
        }
      }, 100);

      incrementPhotoCount();
    } catch (error) {
      console.error('Capture error:', error);
      Alert.alert('Capture Error', 'Failed to take photo. Please try again.');
    } finally {
      setIsCapturing(false);
    }
  }, [isCapturing, location, settings, refreshLocation, incrementPhotoCount]);

  // Save photo to gallery
  const handleSave = useCallback(async () => {
    if (!capturedPhoto) return;

    setIsSaving(true);
    try {
      // Save the watermarked photo (or original if watermarking failed)
      const photoUri = capturedPhoto.watermarkedUri || capturedPhoto.uri;

      // Create asset in media library
      const asset = await MediaLibrary.createAssetAsync(photoUri);

      // Try to add to album
      if (settings.albumName) {
        let album = await MediaLibrary.getAlbumAsync(settings.albumName);
        if (!album) {
          await MediaLibrary.createAlbumAsync(settings.albumName, asset, false);
        } else {
          await MediaLibrary.addAssetsToAlbumAsync([asset], album, false);
        }
      }

      // Save manifest
      await saveManifest(capturedPhoto.manifest);

      Alert.alert(
        '✅ Saved Successfully',
        `Photo saved to ${settings.albumName || 'Gallery'}\n\nManifest saved locally for chain of custody.`,
        [{ text: 'OK', onPress: () => setCapturedPhoto(null) }]
      );
    } catch (error) {
      console.error('Save error:', error);
      Alert.alert('Save Error', 'Failed to save photo. Please try again.');
    } finally {
      setIsSaving(false);
    }
  }, [capturedPhoto, settings.albumName]);

  // Close preview
  const handleClosePreview = useCallback(() => {
    setCapturedPhoto(null);
  }, []);

  // Retake photo
  const handleRetake = useCallback(() => {
    setCapturedPhoto(null);
  }, []);

  // Toggle camera facing
  const toggleFacing = useCallback(() => {
    setFacing(prev => (prev === 'back' ? 'front' : 'back'));
  }, []);

  // Render settings screen
  if (showSettings) {
    return (
      <SettingsScreen
        settings={settings}
        onUpdateSettings={updateSettings}
        onClose={() => setShowSettings(false)}
      />
    );
  }

  // Render photo preview
  if (capturedPhoto) {
    return (
      <ViewShot
        ref={viewShotRef}
        style={StyleSheet.absoluteFill}
        options={{ format: 'jpg', quality: 1 }}
      >
        <PhotoPreview
          photo={capturedPhoto}
          onClose={handleClosePreview}
          onRetake={handleRetake}
          onSave={handleSave}
          isSaving={isSaving}
        />
      </ViewShot>
    );
  }

  return (
    <View style={styles.container}>
      {/* Camera View */}
      <CameraView
        ref={cameraRef}
        style={styles.camera}
        facing={facing}
        onCameraReady={() => setIsReady(true)}
      >
        {/* Watermark Preview Overlay */}
        <WatermarkOverlay
          captureDate={new Date()}
          location={location}
          caseNumber={settings.caseNumber}
          inspectorName={settings.inspectorName}
          originalHash={previewHash}
          settings={settings}
          isPreview={true}
        />

        {/* Top Bar */}
        <View style={styles.topBar}>
          <TouchableOpacity
            style={styles.topButton}
            onPress={() => setShowSettings(true)}
          >
            <Text style={styles.topButtonText}>⚙️</Text>
          </TouchableOpacity>

          <View style={styles.statusBadges}>
            {/* GPS Status */}
            <View style={[styles.statusBadge, location ? styles.statusGood : styles.statusWarning]}>
              <Text style={styles.statusText}>
                {location ? '📍 GPS' : '📍 No GPS'}
              </Text>
            </View>

            {/* Photo Counter */}
            <View style={styles.counterBadge}>
              <Text style={styles.counterText}>📷 {photoCount}</Text>
            </View>
          </View>

          <TouchableOpacity style={styles.topButton} onPress={toggleFacing}>
            <Text style={styles.topButtonText}>🔄</Text>
          </TouchableOpacity>
        </View>

        {/* Bottom Controls */}
        <View style={styles.bottomControls}>
          {/* Case Info */}
          {settings.caseNumber ? (
            <View style={styles.caseInfoBadge}>
              <Text style={styles.caseInfoText}>📋 {settings.caseNumber}</Text>
            </View>
          ) : null}

          {/* Capture Button */}
          <TouchableOpacity
            style={[
              styles.captureButton,
              (isCapturing || !isReady) && styles.captureButtonDisabled,
            ]}
            onPress={handleCapture}
            disabled={isCapturing || !isReady}
          >
            {isCapturing ? (
              <ActivityIndicator color="#FFF" size="large" />
            ) : (
              <View style={styles.captureButtonInner} />
            )}
          </TouchableOpacity>

          {/* Inspector Name */}
          {settings.inspectorName ? (
            <View style={styles.inspectorBadge}>
              <Text style={styles.inspectorText}>👤 {settings.inspectorName}</Text>
            </View>
          ) : null}
        </View>
      </CameraView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  camera: {
    flex: 1,
  },
  topBar: {
    position: 'absolute',
    top: 50,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  topButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  topButtonText: {
    fontSize: 22,
  },
  statusBadges: {
    flexDirection: 'row',
    gap: 8,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 16,
  },
  statusGood: {
    backgroundColor: 'rgba(0, 200, 0, 0.7)',
  },
  statusWarning: {
    backgroundColor: 'rgba(255, 165, 0, 0.7)',
  },
  statusText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: '600',
  },
  counterBadge: {
    backgroundColor: 'rgba(74, 144, 217, 0.8)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 16,
  },
  counterText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: '600',
  },
  bottomControls: {
    position: 'absolute',
    bottom: 50,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  caseInfoBadge: {
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginBottom: 20,
  },
  caseInfoText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '600',
  },
  captureButton: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 4,
    borderColor: '#FFF',
  },
  captureButtonDisabled: {
    opacity: 0.5,
  },
  captureButtonInner: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#FFF',
  },
  inspectorBadge: {
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginTop: 20,
  },
  inspectorText: {
    color: '#87CEEB',
    fontSize: 14,
    fontWeight: '600',
  },
});

export default CameraScreen;
