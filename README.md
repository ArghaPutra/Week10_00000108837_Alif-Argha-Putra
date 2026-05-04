# IF670 - Module 10: Maps & Geolocation
## React Native Expo - OpenStreetMap Implementation

---

## 📋 Deskripsi

Implementasi Geolocation dan Map View menggunakan OpenStreetMap di React Native Expo.

### Fitur yang diimplementasikan:
**Guided (Modul):**
- ✅ Button "Get Geo Location" untuk meminta Location Permission
- ✅ Menampilkan Map dengan OpenStreetMap tile
- ✅ Menampilkan koordinat Latitude dan Longitude
- ✅ Button "Refresh Location" untuk update lokasi

**Tugas:**
- ✅ Marker dapat dipindah dengan **tap (onPress) pada peta**
- ✅ Marker dapat dipindah dengan **drag (draggable + onDragEnd)**
- ✅ Koordinat lat/long langsung diperbarui saat marker dipindah
- ✅ Tombol "Reset ke GPS" untuk kembali ke posisi awal

---

## 🚀 Setup & Instalasi

### Prerequisites
- Node.js >= 18
- Expo CLI
- Android Studio (untuk Android) / Xcode (untuk iOS)

### Langkah Instalasi

```bash
# 1. Install dependencies
npm install

# 2. Install expo dependencies
npx expo install expo-location react-native-maps

# 3. Jalankan aplikasi
npx expo start
```

### Menjalankan di device/emulator

```bash
# Android
npx expo start --android

# iOS
npx expo start --ios

# Expo Go (scan QR)
npx expo start
```

---

## 📱 Kompatibilitas SDK

Project ini menggunakan **Expo SDK 52** yang kompatibel dengan:
- Expo Go terbaru
- Android SDK 21+
- iOS 13+

### Jika ingin menggunakan SDK 54:
Ubah di `package.json`:
```json
"expo": "~54.0.0",
"expo-location": "~18.0.4",
"react-native": "0.76.5"
```
Lalu jalankan:
```bash
npx expo install --fix
```

---

## 📁 Struktur File

```
maps-geolocation/
├── App.tsx          ← Kode utama (guided + tugas)
├── app.json         ← Konfigurasi Expo
├── package.json     ← Dependencies
├── babel.config.js  ← Babel config
└── README.md        ← Dokumentasi ini
```

---

## 🗺️ Cara Penggunaan

1. Buka aplikasi → muncul tombol **"Get Geo Location"**
2. Tekan tombol → izinkan akses lokasi
3. Peta akan muncul dengan marker di posisi GPS kamu
4. **Tap** pada bagian peta manapun → marker pindah ke sana
5. **Drag** marker ke posisi yang diinginkan
6. Koordinat Latitude & Longitude otomatis terupdate
7. Tekan **"Reset ke GPS"** untuk kembali ke posisi awal
8. Tekan **"Refresh Location"** untuk update lokasi GPS

---

## 🔧 Penjelasan Kode Penting

### Guided - Get Location
```typescript
const getLocation = async (): Promise<void> => {
  const { status } = await Location.requestForegroundPermissionsAsync();
  if (status !== "granted") {
    alert("Permission denied!");
    return;
  }
  const loc = await Location.getCurrentPositionAsync({});
  setLocation({ latitude: loc.coords.latitude, longitude: loc.coords.longitude });
};
```

### Tugas - Tap untuk pindah marker
```typescript
const handleMapPress = (event: any) => {
  const { latitude, longitude } = event.nativeEvent.coordinate;
  setMarkerPosition({ latitude, longitude });
};
```

### Tugas - Drag marker
```typescript
const handleMarkerDragEnd = (event: any) => {
  const { latitude, longitude } = event.nativeEvent.coordinate;
  setMarkerPosition({ latitude, longitude });
};
```

### Tugas - Marker draggable di MapView
```tsx
<Marker
  coordinate={markerPosition}
  draggable={true}
  onDragEnd={handleMarkerDragEnd}
/>
```

---

## ⚠️ Catatan

- OpenStreetMap digunakan sebagai tile provider (gratis, tanpa API key)
- Untuk production, pertimbangkan menggunakan Google Maps dengan API key
- GPS permission wajib diberikan user agar aplikasi berfungsi
