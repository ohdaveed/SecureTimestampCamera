// Date, time, and GPS formatting utilities

/**
 * Formats date for watermark display
 * Format: YYYY-MM-DD HH:MM:SS UTC±HH:MM
 */
export function formatTimestampForWatermark(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const seconds = String(date.getSeconds()).padStart(2, '0');
  
  const tzOffset = -date.getTimezoneOffset();
  const tzHours = String(Math.floor(Math.abs(tzOffset) / 60)).padStart(2, '0');
  const tzMins = String(Math.abs(tzOffset) % 60).padStart(2, '0');
  const tzSign = tzOffset >= 0 ? '+' : '-';
  
  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds} UTC${tzSign}${tzHours}:${tzMins}`;
}

/**
 * Formats date in ISO 8601 format
 */
export function formatISO8601(date: Date): string {
  return date.toISOString();
}

/**
 * Formats GPS coordinates for watermark display
 * Format: 37.7749°N, 122.4194°W (±10m)
 */
export function formatGPSForWatermark(
  latitude: number,
  longitude: number,
  accuracy: number
): string {
  const latDir = latitude >= 0 ? 'N' : 'S';
  const lonDir = longitude >= 0 ? 'E' : 'W';
  
  const latStr = `${Math.abs(latitude).toFixed(6)}°${latDir}`;
  const lonStr = `${Math.abs(longitude).toFixed(6)}°${lonDir}`;
  
  return `${latStr}, ${lonStr} (±${Math.round(accuracy)}m)`;
}

/**
 * Formats GPS for manifest (detailed)
 */
export function formatGPSDetailed(
  latitude: number,
  longitude: number,
  altitude: number | null,
  accuracy: number
): string {
  let result = `Lat: ${latitude.toFixed(8)}, Lon: ${longitude.toFixed(8)}`;
  if (altitude !== null) {
    result += `, Alt: ${altitude.toFixed(2)}m`;
  }
  result += ` (Accuracy: ±${accuracy.toFixed(2)}m)`;
  return result;
}

/**
 * Gets timezone name
 */
export function getTimezoneName(): string {
  return Intl.DateTimeFormat().resolvedOptions().timeZone;
}

/**
 * Gets timezone offset in minutes
 */
export function getTimezoneOffset(): number {
  return new Date().getTimezoneOffset();
}

/**
 * Generates a short date string for filenames
 * Format: YYYYMMDD_HHMMSS
 */
export function getFilenameTimestamp(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const seconds = String(date.getSeconds()).padStart(2, '0');
  
  return `${year}${month}${day}_${hours}${minutes}${seconds}`;
}

/**
 * Formats a compact timestamp for display
 */
export function formatCompactTimestamp(date: Date): string {
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}
