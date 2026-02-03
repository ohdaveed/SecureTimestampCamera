// Storage utilities for app settings and forensic manifests
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as FileSystem from 'expo-file-system';
import { AppSettings, DEFAULT_SETTINGS, ForensicManifest } from '../types';

const SETTINGS_KEY = '@SecureTimestampCamera:settings';
const MANIFESTS_DIR = `${FileSystem.documentDirectory}manifests/`;

/**
 * Save app settings
 */
export async function saveSettings(settings: AppSettings): Promise<void> {
  try {
    await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch (error) {
    console.error('Error saving settings:', error);
    throw error;
  }
}

/**
 * Load app settings
 */
export async function loadSettings(): Promise<AppSettings> {
  try {
    const stored = await AsyncStorage.getItem(SETTINGS_KEY);
    if (stored) {
      return { ...DEFAULT_SETTINGS, ...JSON.parse(stored) };
    }
    return DEFAULT_SETTINGS;
  } catch (error) {
    console.error('Error loading settings:', error);
    return DEFAULT_SETTINGS;
  }
}

/**
 * Ensure manifests directory exists
 */
async function ensureManifestsDir(): Promise<void> {
  const dirInfo = await FileSystem.getInfoAsync(MANIFESTS_DIR);
  if (!dirInfo.exists) {
    await FileSystem.makeDirectoryAsync(MANIFESTS_DIR, { intermediates: true });
  }
}

/**
 * Save forensic manifest to file system
 */
export async function saveManifest(manifest: ForensicManifest): Promise<string> {
  try {
    await ensureManifestsDir();
    
    const filename = `${manifest.manifestFileName}`;
    const filepath = `${MANIFESTS_DIR}${filename}`;
    
    const manifestJson = JSON.stringify(manifest, null, 2);
    await FileSystem.writeAsStringAsync(filepath, manifestJson, {
      encoding: FileSystem.EncodingType.UTF8,
    });
    
    return filepath;
  } catch (error) {
    console.error('Error saving manifest:', error);
    throw error;
  }
}

/**
 * Load all manifests
 */
export async function loadManifests(): Promise<ForensicManifest[]> {
  try {
    await ensureManifestsDir();
    
    const files = await FileSystem.readDirectoryAsync(MANIFESTS_DIR);
    const manifests: ForensicManifest[] = [];
    
    for (const file of files) {
      if (file.endsWith('.json')) {
        const content = await FileSystem.readAsStringAsync(`${MANIFESTS_DIR}${file}`);
        manifests.push(JSON.parse(content));
      }
    }
    
    // Sort by capture date, newest first
    manifests.sort((a, b) => 
      new Date(b.capture.captureDate).getTime() - new Date(a.capture.captureDate).getTime()
    );
    
    return manifests;
  } catch (error) {
    console.error('Error loading manifests:', error);
    return [];
  }
}

/**
 * Load single manifest by ID
 */
export async function loadManifestById(manifestId: string): Promise<ForensicManifest | null> {
  try {
    await ensureManifestsDir();
    const files = await FileSystem.readDirectoryAsync(MANIFESTS_DIR);
    
    for (const file of files) {
      if (file.includes(manifestId)) {
        const content = await FileSystem.readAsStringAsync(`${MANIFESTS_DIR}${file}`);
        return JSON.parse(content);
      }
    }
    return null;
  } catch (error) {
    console.error('Error loading manifest:', error);
    return null;
  }
}

/**
 * Delete manifest
 */
export async function deleteManifest(manifestId: string): Promise<void> {
  try {
    await ensureManifestsDir();
    const files = await FileSystem.readDirectoryAsync(MANIFESTS_DIR);
    
    for (const file of files) {
      if (file.includes(manifestId)) {
        await FileSystem.deleteAsync(`${MANIFESTS_DIR}${file}`);
        return;
      }
    }
  } catch (error) {
    console.error('Error deleting manifest:', error);
    throw error;
  }
}

/**
 * Export manifest as shareable JSON string
 */
export function exportManifestAsJSON(manifest: ForensicManifest): string {
  return JSON.stringify(manifest, null, 2);
}

/**
 * Get manifests directory path
 */
export function getManifestsDirectory(): string {
  return MANIFESTS_DIR;
}
