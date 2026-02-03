// Forensic Manifest Types - Chain of Custody Documentation

export interface GPSData {
  latitude: number;
  longitude: number;
  altitude: number | null;
  accuracy: number;
  altitudeAccuracy: number | null;
  heading: number | null;
  speed: number | null;
  timestamp: number;
}

export interface DeviceInfo {
  platform: 'ios' | 'android' | 'web';
  osVersion: string;
  deviceModel: string;
}

export interface CaptureMetadata {
  captureDate: string; // ISO 8601
  captureTimestamp: number; // Unix timestamp
  timezone: string;
  timezoneOffset: number; // minutes from UTC
}

export interface ForensicManifest {
  // Unique identifiers
  manifestId: string; // UUID v4
  photoId: string; // UUID v4
  
  // Cryptographic verification
  originalImageHash: string; // SHA-256 of original image BEFORE watermarking
  hashAlgorithm: 'SHA-256';
  hashComputedAt: string; // ISO 8601
  
  // Capture metadata
  capture: CaptureMetadata;
  
  // Location data
  location: GPSData | null;
  locationAvailable: boolean;
  
  // Case information
  caseNumber: string;
  inspectorName: string;
  notes: string;
  
  // Device information
  device: DeviceInfo;
  
  // App information
  appVersion: string;
  appName: string;
  
  // File references
  originalFileName: string;
  watermarkedFileName: string;
  manifestFileName: string;
  
  // Verification status
  verified: boolean;
  verificationNote: string;
}

export interface CapturedPhoto {
  id: string;
  uri: string; // Original photo URI
  watermarkedUri: string | null; // Watermarked photo URI
  base64: string | null;
  width: number;
  height: number;
  manifest: ForensicManifest;
  capturedAt: Date;
}

export interface AppSettings {
  caseNumber: string;
  inspectorName: string;
  watermarkPosition: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
  watermarkOpacity: number; // 0.5 - 1.0
  includeGPS: boolean;
  includeHash: boolean;
  autoSaveToGallery: boolean;
  albumName: string;
}

export const DEFAULT_SETTINGS: AppSettings = {
  caseNumber: '',
  inspectorName: '',
  watermarkPosition: 'bottom-left',
  watermarkOpacity: 0.85,
  includeGPS: true,
  includeHash: true,
  autoSaveToGallery: true,
  albumName: 'SecureTimestamp',
};

export interface PhotoSession {
  sessionId: string;
  startedAt: Date;
  caseNumber: string;
  inspectorName: string;
  photos: CapturedPhoto[];
}
