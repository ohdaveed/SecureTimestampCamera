# 🔐 Secure Timestamp Camera - React Native (Expo)

A forensically-sound inspection photo app built with React Native and Expo. Captures photos with tamper-evident watermarks, cryptographic hashing, and chain of custody documentation.

## 🎯 Purpose

Designed for SF DPH Environmental Health inspectors who need legally defensible photo documentation with:

- **Tamper Evidence**: SHA-256 hash of original image proves authenticity
- **Chain of Custody**: Forensic manifest JSON documents capture metadata
- **Legal Defensibility**: Complies with Federal Rules of Evidence requirements

## 🏗️ Security Architecture

```
ORIGINAL IMAGE (untouched)
    ↓
1️⃣ SHA-256 HASH (computed BEFORE watermarking)
    ↓
2️⃣ VISIBLE WATERMARK (timestamp, GPS, case#, hash preview)
    ↓
3️⃣ FORENSIC MANIFEST (JSON sidecar with full metadata)
```

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Start development
npx expo start

# Scan QR code with Expo Go app on your device
```

## 📱 Features

- High-quality photo capture
- Real-time GPS tracking with accuracy
- SHA-256 cryptographic hashing
- Visible watermark with timestamp, location, case info
- JSON forensic manifest for chain of custody
- Offline-first (all processing on-device)
- iOS and Android support

## 📂 Project Structure

```
src/
├── components/     # UI components
├── hooks/          # Custom React hooks
├── types/          # TypeScript interfaces
└── utils/          # Crypto, formatting, storage
```

## 🔐 Security Notes

- Hash computed on ORIGINAL image BEFORE watermarking
- Hash proves WHEN/WHERE photo was taken
- Store manifests separately for proper evidence handling
- Consult legal counsel for jurisdiction requirements

## 📦 Key Dependencies

- expo-camera, expo-location, expo-media-library
- expo-crypto (SHA-256)
- react-native-view-shot (watermark capture)
- uuid (unique identifiers)

---
SF Department of Public Health - Environmental Health
