// Main App Entry Point
import React, { useEffect, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, View, Text, ActivityIndicator } from 'react-native';

import { usePermissions } from './src/hooks';
import { PermissionsScreen, CameraScreen } from './src/components';

export default function App() {
  const {
    isLoading,
    cameraGranted,
    locationGranted,
    mediaGranted,
    allGranted,
    requestAllPermissions,
  } = usePermissions();

  // Show loading while checking permissions
  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#4A90D9" />
        <Text style={styles.loadingText}>Initializing...</Text>
        <StatusBar style="light" />
      </View>
    );
  }

  // Show permissions screen if not all granted
  if (!allGranted) {
    return (
      <>
        <PermissionsScreen
          cameraGranted={cameraGranted}
          locationGranted={locationGranted}
          mediaGranted={mediaGranted}
          onRequestPermissions={requestAllPermissions}
          isLoading={isLoading}
        />
        <StatusBar style="light" />
      </>
    );
  }

  // Main camera screen
  return (
    <>
      <CameraScreen />
      <StatusBar style="light" />
    </>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    backgroundColor: '#1a1a2e',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: '#888',
    fontSize: 16,
    marginTop: 16,
  },
});
