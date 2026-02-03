// Photo preview and confirmation screen
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ScrollView,
  SafeAreaView,
  Platform,
  Share,
  Alert,
} from 'react-native';
import { CapturedPhoto } from '../types';
import { formatTimestampForWatermark, formatGPSForWatermark } from '../utils/formatters';
import { getHashPreview } from '../utils/crypto';
import { exportManifestAsJSON } from '../utils/storage';

interface PhotoPreviewProps {
  photo: CapturedPhoto;
  onClose: () => void;
  onRetake: () => void;
  onSave: () => Promise<void>;
  isSaving: boolean;
}

export const PhotoPreview: React.FC<PhotoPreviewProps> = ({
  photo,
  onClose,
  onRetake,
  onSave,
  isSaving,
}) => {
  const handleShareManifest = async () => {
    try {
      const manifestJson = exportManifestAsJSON(photo.manifest);
      await Share.share({
        message: manifestJson,
        title: `Manifest - ${photo.manifest.manifestId}`,
      });
    } catch (error) {
      Alert.alert('Error', 'Failed to share manifest');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onClose} style={styles.closeButton}>
          <Text style={styles.closeText}>✕</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>📷 Photo Preview</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Photo Display */}
        <View style={styles.imageContainer}>
          <Image
            source={{ uri: photo.watermarkedUri || photo.uri }}
            style={styles.image}
            resizeMode="contain"
          />
          <View style={styles.imageBadge}>
            <Text style={styles.imageBadgeText}>
              {photo.watermarkedUri ? '✓ WATERMARKED' : 'ORIGINAL'}
            </Text>
          </View>
        </View>

        {/* Metadata Summary */}
        <View style={styles.metadataSection}>
          <Text style={styles.sectionTitle}>📋 Capture Metadata</Text>
          
          <View style={styles.metadataRow}>
            <Text style={styles.metadataLabel}>Timestamp</Text>
            <Text style={styles.metadataValue}>
              {formatTimestampForWatermark(photo.capturedAt)}
            </Text>
          </View>

          {photo.manifest.location && (
            <View style={styles.metadataRow}>
              <Text style={styles.metadataLabel}>Location</Text>
              <Text style={styles.metadataValue}>
                {formatGPSForWatermark(
                  photo.manifest.location.latitude,
                  photo.manifest.location.longitude,
                  photo.manifest.location.accuracy
                )}
              </Text>
            </View>
          )}

          {photo.manifest.caseNumber && (
            <View style={styles.metadataRow}>
              <Text style={styles.metadataLabel}>Case Number</Text>
              <Text style={styles.metadataValue}>{photo.manifest.caseNumber}</Text>
            </View>
          )}

          {photo.manifest.inspectorName && (
            <View style={styles.metadataRow}>
              <Text style={styles.metadataLabel}>Inspector</Text>
              <Text style={styles.metadataValue}>{photo.manifest.inspectorName}</Text>
            </View>
          )}
        </View>

        {/* Security Section */}
        <View style={styles.securitySection}>
          <Text style={styles.sectionTitle}>🔐 Cryptographic Verification</Text>
          
          <View style={styles.hashContainer}>
            <Text style={styles.hashLabel}>SHA-256 Hash (Original Image)</Text>
            <Text style={styles.hashValue}>{photo.manifest.originalImageHash}</Text>
            <Text style={styles.hashNote}>
              Hash computed BEFORE watermarking for forensic integrity
            </Text>
          </View>

          <View style={styles.metadataRow}>
            <Text style={styles.metadataLabel}>Photo ID</Text>
            <Text style={styles.metadataValueMono}>{photo.manifest.photoId}</Text>
          </View>

          <View style={styles.metadataRow}>
            <Text style={styles.metadataLabel}>Manifest ID</Text>
            <Text style={styles.metadataValueMono}>{photo.manifest.manifestId}</Text>
          </View>
        </View>

        {/* Actions */}
        <View style={styles.actionsSection}>
          <TouchableOpacity
            style={[styles.primaryButton, isSaving && styles.buttonDisabled]}
            onPress={onSave}
            disabled={isSaving}
          >
            <Text style={styles.primaryButtonText}>
              {isSaving ? '💾 Saving...' : '💾 Save to Gallery'}
            </Text>
          </TouchableOpacity>

          <View style={styles.secondaryActions}>
            <TouchableOpacity style={styles.secondaryButton} onPress={onRetake}>
              <Text style={styles.secondaryButtonText}>🔄 Retake</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.secondaryButton} onPress={handleShareManifest}>
              <Text style={styles.secondaryButtonText}>📤 Share Manifest</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.bottomPadding} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a2e',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  closeButton: {
    padding: 8,
  },
  closeText: {
    fontSize: 20,
    color: '#888',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  placeholder: {
    width: 36,
  },
  content: {
    flex: 1,
  },
  imageContainer: {
    margin: 16,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#000',
    position: 'relative',
  },
  image: {
    width: '100%',
    aspectRatio: 3 / 4,
  },
  imageBadge: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: 'rgba(0, 255, 0, 0.8)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  imageBadgeText: {
    color: '#000',
    fontSize: 10,
    fontWeight: '700',
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  },
  metadataSection: {
    backgroundColor: '#252547',
    marginHorizontal: 16,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 12,
  },
  metadataRow: {
    marginBottom: 12,
  },
  metadataLabel: {
    fontSize: 12,
    color: '#888',
    marginBottom: 2,
  },
  metadataValue: {
    fontSize: 14,
    color: '#FFFFFF',
    fontWeight: '500',
  },
  metadataValueMono: {
    fontSize: 11,
    color: '#4A90D9',
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  },
  securitySection: {
    backgroundColor: 'rgba(0, 255, 0, 0.08)',
    marginHorizontal: 16,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(0, 255, 0, 0.2)',
    marginBottom: 16,
  },
  hashContainer: {
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
  },
  hashLabel: {
    fontSize: 12,
    color: '#00CC00',
    marginBottom: 8,
  },
  hashValue: {
    fontSize: 10,
    color: '#00FF00',
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    lineHeight: 16,
  },
  hashNote: {
    fontSize: 10,
    color: '#00AA00',
    marginTop: 8,
    fontStyle: 'italic',
  },
  actionsSection: {
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  primaryButton: {
    backgroundColor: '#4A90D9',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 12,
  },
  buttonDisabled: {
    backgroundColor: '#333',
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
  },
  secondaryActions: {
    flexDirection: 'row',
    gap: 12,
  },
  secondaryButton: {
    flex: 1,
    backgroundColor: '#252547',
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  secondaryButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  bottomPadding: {
    height: 40,
  },
});

export default PhotoPreview;
