// Permissions request screen
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView } from 'react-native';

interface PermissionsScreenProps {
  cameraGranted: boolean;
  locationGranted: boolean;
  mediaGranted: boolean;
  onRequestPermissions: () => void;
  isLoading: boolean;
}

export const PermissionsScreen: React.FC<PermissionsScreenProps> = ({
  cameraGranted,
  locationGranted,
  mediaGranted,
  onRequestPermissions,
  isLoading,
}) => {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>📷 Secure Timestamp Camera</Text>
        <Text style={styles.subtitle}>Forensic Photo Documentation</Text>
        
        <View style={styles.permissionsBox}>
          <Text style={styles.sectionTitle}>Required Permissions</Text>
          
          <View style={styles.permissionRow}>
            <Text style={styles.permissionIcon}>
              {cameraGranted ? '✅' : '⬜'}
            </Text>
            <View style={styles.permissionInfo}>
              <Text style={styles.permissionName}>Camera</Text>
              <Text style={styles.permissionDesc}>
                Capture timestamped inspection photos
              </Text>
            </View>
          </View>
          
          <View style={styles.permissionRow}>
            <Text style={styles.permissionIcon}>
              {locationGranted ? '✅' : '⬜'}
            </Text>
            <View style={styles.permissionInfo}>
              <Text style={styles.permissionName}>Location</Text>
              <Text style={styles.permissionDesc}>
                Embed GPS coordinates for legal evidence
              </Text>
            </View>
          </View>
          
          <View style={styles.permissionRow}>
            <Text style={styles.permissionIcon}>
              {mediaGranted ? '✅' : '⬜'}
            </Text>
            <View style={styles.permissionInfo}>
              <Text style={styles.permissionName}>Photo Library</Text>
              <Text style={styles.permissionDesc}>
                Save photos to your device gallery
              </Text>
            </View>
          </View>
        </View>
        
        <View style={styles.securityNote}>
          <Text style={styles.securityIcon}>🔐</Text>
          <Text style={styles.securityText}>
            All photos are processed locally on your device.{'\n'}
            No data is sent to external servers.
          </Text>
        </View>
        
        <TouchableOpacity
          style={[styles.button, isLoading && styles.buttonDisabled]}
          onPress={onRequestPermissions}
          disabled={isLoading}
        >
          <Text style={styles.buttonText}>
            {isLoading ? 'Requesting...' : 'Grant Permissions'}
          </Text>
        </TouchableOpacity>
        
        <Text style={styles.footerText}>
          SF DPH Environmental Health
        </Text>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a2e',
  },
  content: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#888',
    marginBottom: 40,
    textAlign: 'center',
  },
  permissionsBox: {
    backgroundColor: '#252547',
    borderRadius: 16,
    padding: 20,
    width: '100%',
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 16,
    textAlign: 'center',
  },
  permissionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  permissionIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  permissionInfo: {
    flex: 1,
  },
  permissionName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 2,
  },
  permissionDesc: {
    fontSize: 12,
    color: '#888',
  },
  securityNote: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 255, 0, 0.1)',
    borderRadius: 12,
    padding: 16,
    width: '100%',
    marginBottom: 32,
  },
  securityIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  securityText: {
    flex: 1,
    fontSize: 12,
    color: '#00FF00',
    lineHeight: 18,
  },
  button: {
    backgroundColor: '#4A90D9',
    paddingVertical: 16,
    paddingHorizontal: 48,
    borderRadius: 12,
    marginBottom: 24,
  },
  buttonDisabled: {
    backgroundColor: '#333',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
  },
  footerText: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
  },
});

export default PermissionsScreen;
