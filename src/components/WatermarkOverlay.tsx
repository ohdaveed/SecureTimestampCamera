// Watermark overlay component
import React from 'react';
import { View, Text, StyleSheet, Platform } from 'react-native';
import { GPSData, AppSettings } from '../types';
import { formatTimestampForWatermark, formatGPSForWatermark } from '../utils/formatters';
import { getHashPreview } from '../utils/crypto';

interface WatermarkOverlayProps {
  captureDate: Date;
  location: GPSData | null;
  caseNumber: string;
  inspectorName: string;
  originalHash: string;
  settings: AppSettings;
  isPreview?: boolean;
}

export const WatermarkOverlay: React.FC<WatermarkOverlayProps> = ({
  captureDate,
  location,
  caseNumber,
  inspectorName,
  originalHash,
  settings,
  isPreview = false,
}) => {
  const positionStyle = getPositionStyle(settings.watermarkPosition);
  const opacity = settings.watermarkOpacity;

  return (
    <View style={[styles.container, positionStyle, { opacity }]} pointerEvents="none">
      <View style={styles.watermarkBox}>
        {/* Timestamp Line */}
        <Text style={styles.primaryText}>
          📅 {formatTimestampForWatermark(captureDate)}
        </Text>
        
        {/* GPS Line */}
        {settings.includeGPS && location && (
          <Text style={styles.secondaryText}>
            📍 {formatGPSForWatermark(location.latitude, location.longitude, location.accuracy)}
          </Text>
        )}
        
        {settings.includeGPS && !location && (
          <Text style={styles.warningText}>
            📍 GPS: Unavailable
          </Text>
        )}
        
        {/* Case Number */}
        {caseNumber ? (
          <Text style={styles.secondaryText}>
            📋 Case: {caseNumber}
          </Text>
        ) : null}
        
        {/* SHA-256 Hash Preview */}
        {settings.includeHash && originalHash ? (
          <Text style={styles.hashText}>
            🔐 SHA-256: {getHashPreview(originalHash)}
          </Text>
        ) : null}
        
        {/* Inspector Name */}
        {inspectorName ? (
          <Text style={styles.inspectorText}>
            👤 {inspectorName}
          </Text>
        ) : null}
        
        {/* Preview indicator */}
        {isPreview && (
          <Text style={styles.previewIndicator}>
            [PREVIEW]
          </Text>
        )}
      </View>
    </View>
  );
};

function getPositionStyle(position: AppSettings['watermarkPosition']) {
  switch (position) {
    case 'top-left':
      return { top: 20, left: 10 };
    case 'top-right':
      return { top: 20, right: 10 };
    case 'bottom-left':
      return { bottom: 20, left: 10 };
    case 'bottom-right':
      return { bottom: 20, right: 10 };
    default:
      return { bottom: 20, left: 10 };
  }
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    zIndex: 100,
    maxWidth: '85%',
  },
  watermarkBox: {
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: 'rgba(255, 165, 0, 0.5)',
  },
  primaryText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    marginBottom: 2,
  },
  secondaryText: {
    color: '#E0E0E0',
    fontSize: 12,
    fontWeight: '500',
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    marginBottom: 2,
  },
  warningText: {
    color: '#FFA500',
    fontSize: 12,
    fontWeight: '500',
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    marginBottom: 2,
  },
  hashText: {
    color: '#00FF00',
    fontSize: 10,
    fontWeight: '600',
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    marginBottom: 2,
  },
  inspectorText: {
    color: '#87CEEB',
    fontSize: 11,
    fontWeight: '500',
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  },
  previewIndicator: {
    color: '#FFA500',
    fontSize: 10,
    fontWeight: '700',
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    marginTop: 4,
    textAlign: 'center',
  },
});

export default WatermarkOverlay;
