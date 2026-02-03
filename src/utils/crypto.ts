// Cryptographic utilities for forensic photo verification
import * as Crypto from 'expo-crypto';
import * as FileSystem from 'expo-file-system';

/**
 * Computes SHA-256 hash of image data
 * This is the core security feature - hash is computed on ORIGINAL image
 * BEFORE any watermarking to ensure forensic integrity
 */
export async function computeImageHash(base64Data: string): Promise<string> {
  try {
    // Remove data URI prefix if present
    const cleanBase64 = base64Data.replace(/^data:image\/\w+;base64,/, '');
    
    // Compute SHA-256 hash of the base64 image data
    const hash = await Crypto.digestStringAsync(
      Crypto.CryptoDigestAlgorithm.SHA256,
      cleanBase64,
      { encoding: Crypto.CryptoEncoding.HEX }
    );
    
    return hash.toUpperCase();
  } catch (error) {
    console.error('Error computing image hash:', error);
    throw new Error('Failed to compute cryptographic hash');
  }
}

/**
 * Computes SHA-256 hash from file URI
 */
export async function computeFileHash(fileUri: string): Promise<string> {
  try {
    // Read file as base64
    const base64 = await FileSystem.readAsStringAsync(fileUri, {
      encoding: FileSystem.EncodingType.Base64,
    });
    
    return computeImageHash(base64);
  } catch (error) {
    console.error('Error computing file hash:', error);
    throw new Error('Failed to compute file hash');
  }
}

/**
 * Generates a shortened hash preview for watermark display
 * Format: First 8 chars...Last 8 chars
 */
export function getHashPreview(fullHash: string): string {
  if (fullHash.length < 16) return fullHash;
  return `${fullHash.slice(0, 8)}...${fullHash.slice(-8)}`;
}

/**
 * Validates a SHA-256 hash format
 */
export function isValidSHA256(hash: string): boolean {
  return /^[A-Fa-f0-9]{64}$/.test(hash);
}

/**
 * Computes hash of manifest for additional verification
 */
export async function computeManifestHash(manifestJson: string): Promise<string> {
  const hash = await Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    manifestJson,
    { encoding: Crypto.CryptoEncoding.HEX }
  );
  return hash.toUpperCase();
}
