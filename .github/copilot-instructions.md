# Copilot Instructions: Secure Timestamp Camera

## Project Purpose

A forensically-sound React Native + Expo photo app for SF DPH Environmental Health inspectors. Captures photos with tamper-evident SHA-256 hashing, visible watermarks, and chain-of-custody JSON manifests. **Critical: Hash must be computed on ORIGINAL image BEFORE watermarking to maintain forensic integrity.**

## Architecture Overview

### Security Data Flow

```
ORIGINAL IMAGE (from camera)
  → SHA-256 hash computed (stored in manifest)
  → Watermark overlay applied (visible timestamp, GPS, case#, hash preview)
  → Both saved separately (photo + JSON manifest sidecar)
```

### Core Components

- **CameraScreen**: Main UI; handles capture, preview, save workflow
- **WatermarkOverlay**: React component rendering timestamp, GPS, case#, hash preview
- **Hooks** (`usePermissions`, `useLocation`, `useSettings`, `usePhotoCounter`): State management for permissions, GPS tracking, user settings
- **Utilities**: `crypto.ts` (SHA-256), `storage.ts` (AsyncStorage + FileSystem), `formatters.ts` (date/GPS formatting)
- **Types**: `ForensicManifest` (chain-of-custody JSON structure), `CapturedPhoto`, `AppSettings`

### Data Storage Patterns

- **App Settings**: AsyncStorage (key: `@SecureTimestampCamera:settings`, uses `DEFAULT_SETTINGS` as fallback)
- **Forensic Manifests**: FileSystem (`{documentDirectory}/manifests/`) as JSON files, loaded into memory as `ForensicManifest[]`
- **Photos**: Saved to MediaLibrary album (configurable, default: "SecureTimestamp")

## Key Patterns & Constraints

### Hash Computation (Security-Critical)

- **ALWAYS** compute hash via `computeImageHash()` on base64 BEFORE watermarking
- Hash stored in `manifest.originalImageHash` (SHA-256, uppercase HEX)
- Watermark displays preview via `getHashPreview()` (first 8 + last 8 chars)
- Used by `CameraScreen` line ~85 during capture flow

### Watermarking Workflow

- `ViewShot` ref captures overlay after state update (setTimeout 100ms delay; see `CameraScreen` lines ~115-125)
- Watermark shows: timestamp, GPS (if available), case#, hash preview, inspector name
- Position: configurable via `settings.watermarkPosition` (top/bottom + left/right)
- Opacity: `settings.watermarkOpacity` (0.5–1.0)

### Permissions Handling

- Three critical permissions: camera, location (foreground), media library
- Checked on app mount via `usePermissions()` hook
- PermissionsScreen shown if any missing; blocks access to CameraScreen until all granted
- Location tracking starts automatically on CameraScreen mount

### GPS Tracking

- `useLocation()` hook manages location state + subscriptions
- Formatting: `formatGPSForWatermark()` (display), `formatGPSDetailed()` (manifest)
- Accuracy included in metadata; altitude/heading optional
- Timezone captured via `getTimezoneName()` + `getTimezoneOffset()`

## Development Workflow

### Build & Run

```bash
npm install
npx expo start          # Local development
npx expo start --web    # Web preview (limited functionality)
npx expo run:ios        # iOS device/simulator
npx expo run:android    # Android device/emulator
```

### Testing Checklist

- Permissions flow (all three denied → request flow)
- GPS tracking (accuracy, nil values when unavailable)
- Hash computation (validate SHA-256 format via `isValidSHA256()`)
- Watermark capture timing (ensure `ViewShot` ref is ready after state update)
- Manifest JSON structure (matches `ForensicManifest` interface)
- Media library album creation (handles existing albums gracefully)

## Common Modifications

### Adding Settings

1. Update `AppSettings` interface + `DEFAULT_SETTINGS` in `src/types/index.ts`
2. Add UI in `SettingsScreen` component
3. Hook loads/saves via `useSettings()` (uses `loadSettings()` / `saveSettings()`)

### Changing Watermark Content

- Edit `WatermarkOverlay` component rendering logic
- Format functions in `formatters.ts` handle date/GPS output
- Ensure hash preview stays under 20 chars via `getHashPreview()`

### Modifying Manifest Structure

- Update `ForensicManifest` interface in `src/types/index.ts`
- Update creation logic in `CameraScreen` (lines ~75–105)
- Manifest filename template: `manifest_${timestamp}_${photoId.slice(0,8)}.json`

## Diagnostic Tips

- **Capture fails**: Check `photo.base64` exists; camera ref ready
- **Hash computation errors**: Validate base64 string isn't corrupted; ensure `expo-crypto` is installed
- **Watermark not appearing**: Verify `ViewShot` ref is attached to overlay; check setTimeout timing
- **Manifest not saved**: Ensure `FileSystem` directory created via `ensureManifestsDir()`
- **GPS not updating**: Validate location permission granted + foreground tracking started

## External Dependencies

- **expo-camera**: Photo capture (base64 + EXIF)
- **expo-crypto**: SHA-256 hashing
- **expo-location**: GPS with accuracy/altitude
- **expo-file-system**: Manifest storage
- **expo-media-library**: Gallery save + album management
- **react-native-view-shot**: Watermark overlay capture
- **uuid**: Unique IDs for photos/manifests
- **@react-native-async-storage/async-storage**: Settings persistence

## Legal & Context

- App designed for **evidence documentation** — hash proves forensic integrity
- Manifest stored separately from photo for proper chain-of-custody handling
- Used by SF DPH Environmental Health inspectors; complies with Federal Rules of Evidence
