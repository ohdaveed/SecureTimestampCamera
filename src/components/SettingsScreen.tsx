// Settings screen component
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ScrollView,
  SafeAreaView,
  Switch,
  Platform,
} from 'react-native';
import { AppSettings } from '../types';

interface SettingsScreenProps {
  settings: AppSettings;
  onUpdateSettings: (updates: Partial<AppSettings>) => void;
  onClose: () => void;
}

type WatermarkPosition = 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';

export const SettingsScreen: React.FC<SettingsScreenProps> = ({
  settings,
  onUpdateSettings,
  onClose,
}) => {
  const [localSettings, setLocalSettings] = useState<AppSettings>(settings);

  const handleSave = () => {
    onUpdateSettings(localSettings);
    onClose();
  };

  const updateLocal = (key: keyof AppSettings, value: any) => {
    setLocalSettings(prev => ({ ...prev, [key]: value }));
  };

  const positionOptions: { value: WatermarkPosition; label: string }[] = [
    { value: 'top-left', label: '↖ Top Left' },
    { value: 'top-right', label: '↗ Top Right' },
    { value: 'bottom-left', label: '↙ Bottom Left' },
    { value: 'bottom-right', label: '↘ Bottom Right' },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onClose} style={styles.closeButton}>
          <Text style={styles.closeText}>✕</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>⚙️ Settings</Text>
        <TouchableOpacity onPress={handleSave} style={styles.saveButton}>
          <Text style={styles.saveText}>Save</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Inspector Information */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>👤 Inspector Information</Text>
          
          <Text style={styles.label}>Inspector Name</Text>
          <TextInput
            style={styles.input}
            value={localSettings.inspectorName}
            onChangeText={(text) => updateLocal('inspectorName', text)}
            placeholder="Enter your name"
            placeholderTextColor="#666"
          />
          
          <Text style={styles.label}>Case Number</Text>
          <TextInput
            style={styles.input}
            value={localSettings.caseNumber}
            onChangeText={(text) => updateLocal('caseNumber', text)}
            placeholder="Enter case number (optional)"
            placeholderTextColor="#666"
          />
        </View>

        {/* Watermark Settings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🏷️ Watermark Settings</Text>
          
          <Text style={styles.label}>Position</Text>
          <View style={styles.positionGrid}>
            {positionOptions.map((option) => (
              <TouchableOpacity
                key={option.value}
                style={[
                  styles.positionButton,
                  localSettings.watermarkPosition === option.value && styles.positionButtonActive,
                ]}
                onPress={() => updateLocal('watermarkPosition', option.value)}
              >
                <Text
                  style={[
                    styles.positionButtonText,
                    localSettings.watermarkPosition === option.value && styles.positionButtonTextActive,
                  ]}
                >
                  {option.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <View style={styles.toggleRow}>
            <View style={styles.toggleInfo}>
              <Text style={styles.toggleLabel}>Include GPS Coordinates</Text>
              <Text style={styles.toggleDesc}>Embed location in watermark</Text>
            </View>
            <Switch
              value={localSettings.includeGPS}
              onValueChange={(value) => updateLocal('includeGPS', value)}
              trackColor={{ false: '#333', true: '#4A90D9' }}
              thumbColor={localSettings.includeGPS ? '#FFFFFF' : '#888'}
            />
          </View>

          <View style={styles.toggleRow}>
            <View style={styles.toggleInfo}>
              <Text style={styles.toggleLabel}>Include SHA-256 Hash</Text>
              <Text style={styles.toggleDesc}>Show cryptographic hash preview</Text>
            </View>
            <Switch
              value={localSettings.includeHash}
              onValueChange={(value) => updateLocal('includeHash', value)}
              trackColor={{ false: '#333', true: '#4A90D9' }}
              thumbColor={localSettings.includeHash ? '#FFFFFF' : '#888'}
            />
          </View>
        </View>

        {/* Storage Settings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>💾 Storage Settings</Text>
          
          <View style={styles.toggleRow}>
            <View style={styles.toggleInfo}>
              <Text style={styles.toggleLabel}>Auto-save to Gallery</Text>
              <Text style={styles.toggleDesc}>Save photos immediately after capture</Text>
            </View>
            <Switch
              value={localSettings.autoSaveToGallery}
              onValueChange={(value) => updateLocal('autoSaveToGallery', value)}
              trackColor={{ false: '#333', true: '#4A90D9' }}
              thumbColor={localSettings.autoSaveToGallery ? '#FFFFFF' : '#888'}
            />
          </View>

          <Text style={styles.label}>Album Name</Text>
          <TextInput
            style={styles.input}
            value={localSettings.albumName}
            onChangeText={(text) => updateLocal('albumName', text)}
            placeholder="Album name for saved photos"
            placeholderTextColor="#666"
          />
        </View>

        {/* Security Info */}
        <View style={styles.securitySection}>
          <Text style={styles.securityTitle}>🔐 Security Information</Text>
          <Text style={styles.securityText}>
            • SHA-256 hash computed on ORIGINAL image{'\n'}
            • Hash calculated BEFORE watermarking{'\n'}
            • Manifest JSON stored locally for chain of custody{'\n'}
            • All processing done on-device{'\n'}
            • No network connections required
          </Text>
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
  saveButton: {
    backgroundColor: '#4A90D9',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  saveText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 14,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  section: {
    backgroundColor: '#252547',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: '#AAA',
    marginBottom: 8,
    marginTop: 8,
  },
  input: {
    backgroundColor: '#1a1a2e',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 16,
    color: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#333',
  },
  positionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 4,
  },
  positionButton: {
    backgroundColor: '#1a1a2e',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#333',
    minWidth: '45%',
    alignItems: 'center',
  },
  positionButtonActive: {
    backgroundColor: '#4A90D9',
    borderColor: '#4A90D9',
  },
  positionButtonText: {
    color: '#888',
    fontSize: 14,
    fontWeight: '500',
  },
  positionButtonTextActive: {
    color: '#FFFFFF',
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: '#333',
    marginTop: 8,
  },
  toggleInfo: {
    flex: 1,
    marginRight: 12,
  },
  toggleLabel: {
    fontSize: 15,
    fontWeight: '500',
    color: '#FFFFFF',
    marginBottom: 2,
  },
  toggleDesc: {
    fontSize: 12,
    color: '#888',
  },
  securitySection: {
    backgroundColor: 'rgba(0, 255, 0, 0.08)',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(0, 255, 0, 0.2)',
    marginBottom: 16,
  },
  securityTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#00FF00',
    marginBottom: 8,
  },
  securityText: {
    fontSize: 12,
    color: '#00CC00',
    lineHeight: 20,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  },
  bottomPadding: {
    height: 40,
  },
});

export default SettingsScreen;
