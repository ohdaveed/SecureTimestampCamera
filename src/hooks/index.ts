// Custom hooks for camera, location, and permissions
import { useState, useEffect, useCallback, useRef } from 'react';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as Location from 'expo-location';
import * as MediaLibrary from 'expo-media-library';
import { GPSData, AppSettings, DEFAULT_SETTINGS } from '../types';
import { loadSettings, saveSettings } from '../utils/storage';

/**
 * Hook for managing all app permissions
 */
export function usePermissions() {
  const [cameraPermission, requestCameraPermission] = useCameraPermissions();
  const [locationPermission, setLocationPermission] = useState<Location.PermissionStatus | null>(null);
  const [mediaPermission, setMediaPermission] = useState<MediaLibrary.PermissionResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function checkPermissions() {
      try {
        const [locStatus, mediaStatus] = await Promise.all([
          Location.getForegroundPermissionsAsync(),
          MediaLibrary.getPermissionsAsync(),
        ]);
        
        setLocationPermission(locStatus.status);
        setMediaPermission(mediaStatus);
      } catch (error) {
        console.error('Error checking permissions:', error);
      } finally {
        setIsLoading(false);
      }
    }
    
    checkPermissions();
  }, []);

  const requestAllPermissions = useCallback(async () => {
    setIsLoading(true);
    try {
      const results = await Promise.all([
        requestCameraPermission(),
        Location.requestForegroundPermissionsAsync(),
        MediaLibrary.requestPermissionsAsync(),
      ]);
      
      setLocationPermission(results[1].status);
      setMediaPermission(results[2]);
      
      return {
        camera: results[0]?.granted ?? false,
        location: results[1].status === 'granted',
        media: results[2].granted,
      };
    } catch (error) {
      console.error('Error requesting permissions:', error);
      return { camera: false, location: false, media: false };
    } finally {
      setIsLoading(false);
    }
  }, [requestCameraPermission]);

  const allGranted = 
    cameraPermission?.granted && 
    locationPermission === 'granted' && 
    mediaPermission?.granted;

  return {
    isLoading,
    cameraGranted: cameraPermission?.granted ?? false,
    locationGranted: locationPermission === 'granted',
    mediaGranted: mediaPermission?.granted ?? false,
    allGranted,
    requestAllPermissions,
  };
}

/**
 * Hook for managing GPS location
 */
export function useLocation() {
  const [location, setLocation] = useState<GPSData | null>(null);
  const [isTracking, setIsTracking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const subscriptionRef = useRef<Location.LocationSubscription | null>(null);

  const startTracking = useCallback(async () => {
    try {
      setError(null);
      setIsTracking(true);
      
      // Get initial location
      const initialLocation = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });
      
      setLocation({
        latitude: initialLocation.coords.latitude,
        longitude: initialLocation.coords.longitude,
        altitude: initialLocation.coords.altitude,
        accuracy: initialLocation.coords.accuracy ?? 0,
        altitudeAccuracy: initialLocation.coords.altitudeAccuracy,
        heading: initialLocation.coords.heading,
        speed: initialLocation.coords.speed,
        timestamp: initialLocation.timestamp,
      });
      
      // Subscribe to location updates
      subscriptionRef.current = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.High,
          timeInterval: 5000, // Update every 5 seconds
          distanceInterval: 5, // Or when moved 5 meters
        },
        (newLocation) => {
          setLocation({
            latitude: newLocation.coords.latitude,
            longitude: newLocation.coords.longitude,
            altitude: newLocation.coords.altitude,
            accuracy: newLocation.coords.accuracy ?? 0,
            altitudeAccuracy: newLocation.coords.altitudeAccuracy,
            heading: newLocation.coords.heading,
            speed: newLocation.coords.speed,
            timestamp: newLocation.timestamp,
          });
        }
      );
    } catch (err) {
      console.error('Location error:', err);
      setError('Failed to get location');
      setIsTracking(false);
    }
  }, []);

  const stopTracking = useCallback(() => {
    if (subscriptionRef.current) {
      subscriptionRef.current.remove();
      subscriptionRef.current = null;
    }
    setIsTracking(false);
  }, []);

  const refreshLocation = useCallback(async () => {
    try {
      const newLocation = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });
      
      setLocation({
        latitude: newLocation.coords.latitude,
        longitude: newLocation.coords.longitude,
        altitude: newLocation.coords.altitude,
        accuracy: newLocation.coords.accuracy ?? 0,
        altitudeAccuracy: newLocation.coords.altitudeAccuracy,
        heading: newLocation.coords.heading,
        speed: newLocation.coords.speed,
        timestamp: newLocation.timestamp,
      });
    } catch (err) {
      console.error('Location refresh error:', err);
    }
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (subscriptionRef.current) {
        subscriptionRef.current.remove();
      }
    };
  }, []);

  return {
    location,
    isTracking,
    error,
    startTracking,
    stopTracking,
    refreshLocation,
  };
}

/**
 * Hook for managing app settings
 */
export function useSettings() {
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    async function load() {
      const loaded = await loadSettings();
      setSettings(loaded);
      setIsLoaded(true);
    }
    load();
  }, []);

  const updateSettings = useCallback(async (updates: Partial<AppSettings>) => {
    const newSettings = { ...settings, ...updates };
    setSettings(newSettings);
    await saveSettings(newSettings);
  }, [settings]);

  const resetSettings = useCallback(async () => {
    setSettings(DEFAULT_SETTINGS);
    await saveSettings(DEFAULT_SETTINGS);
  }, []);

  return {
    settings,
    isLoaded,
    updateSettings,
    resetSettings,
  };
}

/**
 * Hook for photo counter in session
 */
export function usePhotoCounter() {
  const [count, setCount] = useState(0);
  
  const increment = useCallback(() => {
    setCount(prev => prev + 1);
  }, []);
  
  const reset = useCallback(() => {
    setCount(0);
  }, []);
  
  return { count, increment, reset };
}
