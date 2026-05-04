import { StatusBar } from "expo-status-bar";
import * as Location from "expo-location";
import React, { useState, useRef } from "react";
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Animated,
  Platform,
} from "react-native";
import MapView, { Marker, Region, UrlTile } from "react-native-maps";

// =========================================================
// TYPE DEFINITIONS
// =========================================================
type Coordinates = {
  latitude: number;
  longitude: number;
};

// Get the device's screen dimensions
const { height: SCREEN_HEIGHT, width: SCREEN_WIDTH } = Dimensions.get("window");

// =========================================================
// MAIN APP COMPONENT
// =========================================================
export default function App() {
  // GUIDED: State untuk menyimpan lokasi GPS user
  const [location, setLocation] = useState<Coordinates | null>(null);

  // -------------------------------------------------------
  // TUGAS: State untuk marker yang bisa dipindah
  // markerPosition adalah single source of truth untuk
  // posisi marker DAN koordinat yang ditampilkan
  // -------------------------------------------------------
  const [markerPosition, setMarkerPosition] = useState<Coordinates | null>(
    null
  );

  // State untuk loading indicator saat mengambil lokasi
  const [loading, setLoading] = useState(false);

  // Animation ref for the bottom panel slide-up
  const panelAnim = useRef(new Animated.Value(0)).current;

  // -------------------------------------------------------
  // GUIDED: Fungsi async untuk mendapatkan lokasi GPS user
  // Step 2 - Request permission & get current position
  // -------------------------------------------------------
  const getLocation = async (): Promise<void> => {
    setLoading(true);

    // Request izin akses lokasi foreground
    const { status } = await Location.requestForegroundPermissionsAsync();

    if (status !== "granted") {
      Alert.alert(
        "Akses Ditolak",
        "Permission denied! Please allow location access.",
        [{ text: "OK" }]
      );
      setLoading(false);
      return;
    }

    // Ambil posisi GPS saat ini
    const loc = await Location.getCurrentPositionAsync({});
    const coords: Coordinates = {
      latitude: loc.coords.latitude,
      longitude: loc.coords.longitude,
    };

    // Simpan lokasi GPS
    setLocation(coords);

    // TUGAS: Set marker ke posisi awal (lokasi GPS user)
    setMarkerPosition(coords);
    setLoading(false);

    // Animate the bottom panel in
    Animated.spring(panelAnim, {
      toValue: 1,
      useNativeDriver: true,
      tension: 50,
      friction: 8,
    }).start();
  };

  // -------------------------------------------------------
  // GUIDED: Step 3 - Define region untuk MapView
  // -------------------------------------------------------
  const region: Region | undefined = location
    ? {
        latitude: location.latitude,
        longitude: location.longitude,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      }
    : undefined;

  // -------------------------------------------------------
  // TUGAS Feature 1: Handler ketika user tap pada peta
  // -------------------------------------------------------
  const handleMapPress = (event: any) => {
    const { latitude, longitude } = event.nativeEvent.coordinate;
    setMarkerPosition({ latitude, longitude });
  };

  // -------------------------------------------------------
  // TUGAS Feature 2: Handler ketika marker selesai di-drag
  // -------------------------------------------------------
  const handleMarkerDragEnd = (event: any) => {
    const { latitude, longitude } = event.nativeEvent.coordinate;
    setMarkerPosition({ latitude, longitude });
  };

  // Panel translate animation
  const panelTranslateY = panelAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [300, 0],
  });

  // =========================================================
  // RENDER — Before location is obtained
  // =========================================================
  if (!location) {
    return (
      <View style={styles.splashContainer}>
        <StatusBar style="light" />

        {/* Decorative gradient circles */}
        <View style={styles.decorCircle1} />
        <View style={styles.decorCircle2} />
        <View style={styles.decorCircle3} />

        {/* Icon */}
        <View style={styles.splashIconWrap}>
          <Text style={styles.splashIcon}>📍</Text>
        </View>

        <Text style={styles.splashTitle}>Maps & Geolocation</Text>
        <Text style={styles.splashSubtitle}>
          Discover your position on the map with real-time GPS tracking and
          interactive marker placement.
        </Text>

        {loading ? (
          <View style={styles.loadingWrap}>
            <ActivityIndicator size="large" color="#A78BFA" />
            <Text style={styles.loadingText}>Getting your location...</Text>
          </View>
        ) : (
          <TouchableOpacity
            style={styles.splashButton}
            onPress={getLocation}
            activeOpacity={0.8}
          >
            <Text style={styles.splashButtonText}>Get My Location</Text>
            <Text style={styles.splashButtonIcon}>→</Text>
          </TouchableOpacity>
        )}

        <Text style={styles.splashFooter}>
          IF670 • Module 10
        </Text>
      </View>
    );
  }

  // =========================================================
  // RENDER — After location is obtained (Map + Panel)
  // =========================================================
  return (
    <View style={styles.container}>
      <StatusBar style="light" />

      {/* ------------------------------------------------
          GUIDED Step 3: MapView with dark-themed tiles
          TUGAS Feature 1: onPress to tap-to-move marker
      ------------------------------------------------ */}
      <MapView
        style={[styles.map, { backgroundColor: "#0F0F14" }]}
        initialRegion={region}
        onPress={handleMapPress} // TUGAS: tap pada peta → pindah marker
        mapType="none"
      >
        {/* Dark-themed map tiles (CartoDB Dark — uses OpenStreetMap data, no API key) */}
        <UrlTile
          urlTemplate="https://basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
          maximumZ={19}
          flipY={false}
        />

        {/* ------------------------------------------------
            GUIDED: Marker at user position
            TUGAS Feature 2: Draggable marker
            - coordinate: uses markerPosition (single source of truth)
            - draggable={true}: user can drag marker
            - onDragEnd: update position when drag finishes
        ------------------------------------------------ */}
        {markerPosition && (
          <Marker
            coordinate={markerPosition}
            title="My Location"
            description={`${markerPosition.latitude.toFixed(6)}, ${markerPosition.longitude.toFixed(6)}`}
            pinColor="#A78BFA"
            draggable={true} // TUGAS: marker bisa di-drag
            onDragEnd={handleMarkerDragEnd} // TUGAS: update saat drag selesai
          />
        )}
      </MapView>

      {/* ------------------------------------------------
          GUIDED: Info panel — coordinates display
          TUGAS Feature 3: Real-time coordinate update
          Uses markerPosition as single source of truth
      ------------------------------------------------ */}
      <Animated.View
        style={[
          styles.panel,
          { transform: [{ translateY: panelTranslateY }] },
        ]}
      >
        {/* Drag handle indicator */}
        <View style={styles.panelHandle} />

        {/* Header row */}
        <View style={styles.panelHeader}>
          <View style={styles.panelTitleRow}>
            <View style={styles.panelDot} />
            <Text style={styles.panelTitle}>Marker Position</Text>
          </View>
          <Text style={styles.panelBadge}>LIVE</Text>
        </View>

        {/* Coordinate cards */}
        <View style={styles.coordRow}>
          {/* Latitude card */}
          <View style={styles.coordCard}>
            <Text style={styles.coordLabel}>Latitude</Text>
            <Text style={styles.coordValue}>
              {markerPosition
                ? markerPosition.latitude.toFixed(6)
                : location.latitude.toFixed(6)}
            </Text>
          </View>

          {/* Longitude card */}
          <View style={styles.coordCard}>
            <Text style={styles.coordLabel}>Longitude</Text>
            <Text style={styles.coordValue}>
              {markerPosition
                ? markerPosition.longitude.toFixed(6)
                : location.longitude.toFixed(6)}
            </Text>
          </View>
        </View>

        {/* Hint text */}
        <Text style={styles.hint}>
          💡 Tap on map or drag the marker to change position
        </Text>

        {/* TUGAS Feature 4 (bonus): Reset marker to GPS position */}
        <TouchableOpacity
          style={styles.btnPrimary}
          onPress={() => setMarkerPosition(location)}
          activeOpacity={0.7}
        >
          <Text style={styles.btnPrimaryText}>
            <Text style={styles.btnResetIcon}>⟳</Text>{" "}Reset GPS
          </Text>
        </TouchableOpacity>
      </Animated.View>
    </View>
  );
}

// =========================================================
// STYLES — Dark, modern, glassmorphism aesthetic
// =========================================================
const DARK = "#0F0F14";
const SURFACE = "#1A1A24";
const CARD = "#22222E";
const ACCENT = "#A78BFA"; // Purple accent
const ACCENT2 = "#818CF8"; // Indigo secondary
const TEXT = "#F1F1F6";
const TEXT_DIM = "#7A7A8E";
const BORDER = "#2A2A3A";

const styles = StyleSheet.create({
  // ---- Splash / Initial Screen ----
  splashContainer: {
    flex: 1,
    backgroundColor: DARK,
    justifyContent: "center",
    alignItems: "center",
    padding: 32,
  },
  decorCircle1: {
    position: "absolute",
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: "rgba(167, 139, 250, 0.08)",
    top: -60,
    right: -80,
  },
  decorCircle2: {
    position: "absolute",
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: "rgba(129, 140, 248, 0.06)",
    bottom: 100,
    left: -60,
  },
  decorCircle3: {
    position: "absolute",
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: "rgba(167, 139, 250, 0.05)",
    bottom: -20,
    right: 40,
  },
  splashIconWrap: {
    width: 80,
    height: 80,
    borderRadius: 24,
    backgroundColor: CARD,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 24,
    borderWidth: 1,
    borderColor: BORDER,
  },
  splashIcon: {
    fontSize: 36,
  },
  splashTitle: {
    fontSize: 28,
    fontWeight: "800",
    color: TEXT,
    marginBottom: 12,
    letterSpacing: -0.5,
  },
  splashSubtitle: {
    fontSize: 15,
    color: TEXT_DIM,
    textAlign: "center",
    lineHeight: 22,
    marginBottom: 40,
    paddingHorizontal: 8,
  },
  loadingWrap: {
    alignItems: "center",
    gap: 12,
  },
  loadingText: {
    color: TEXT_DIM,
    fontSize: 13,
    marginTop: 8,
  },
  splashButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: ACCENT,
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 16,
    gap: 10,
    shadowColor: ACCENT,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35,
    shadowRadius: 16,
    elevation: 8,
  },
  splashButtonText: {
    color: "#0F0F14",
    fontSize: 16,
    fontWeight: "700",
  },
  splashButtonIcon: {
    color: "#0F0F14",
    fontSize: 18,
    fontWeight: "700",
  },
  splashFooter: {
    position: "absolute",
    bottom: 40,
    color: TEXT_DIM,
    fontSize: 12,
    opacity: 0.5,
  },

  // ---- Map Screen ----
  container: {
    flex: 1,
    backgroundColor: DARK,
  },
  map: {
    flex: 1,
    width: "100%",
  },

  // ---- Bottom Panel (glassmorphism-style) ----
  panel: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "rgba(15, 15, 20, 0.92)",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingBottom: Platform.OS === "ios" ? 36 : 24,
    paddingTop: 12,
    borderTopWidth: 1,
    borderColor: BORDER,
    // Shadow
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -8 },
    shadowOpacity: 0.4,
    shadowRadius: 24,
    elevation: 20,
  },
  panelHandle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: BORDER,
    alignSelf: "center",
    marginBottom: 16,
  },
  panelHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  panelTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  panelDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#34D399", // green dot = live
  },
  panelTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: TEXT,
    letterSpacing: -0.3,
  },
  panelBadge: {
    fontSize: 10,
    fontWeight: "800",
    color: "#34D399",
    backgroundColor: "rgba(52, 211, 153, 0.12)",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    overflow: "hidden",
    letterSpacing: 1,
  },

  // ---- Coordinate Cards ----
  coordRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 12,
  },
  coordCard: {
    flex: 1,
    backgroundColor: CARD,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: BORDER,
  },
  coordLabel: {
    fontSize: 11,
    fontWeight: "600",
    color: TEXT_DIM,
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: 6,
  },
  coordValue: {
    fontSize: 16,
    fontWeight: "700",
    color: ACCENT,
    fontFamily: Platform.OS === "ios" ? "Menlo" : "monospace",
    letterSpacing: -0.3,
  },

  // ---- Hint ----
  hint: {
    fontSize: 12,
    color: TEXT_DIM,
    marginBottom: 16,
    textAlign: "center",
    opacity: 0.7,
  },

  // ---- Buttons ----
  buttonRow: {
    flexDirection: "row",
    gap: 10,
  },
  btnSecondary: {
    flex: 1,
    backgroundColor: CARD,
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: "center",
    borderWidth: 1,
    borderColor: BORDER,
  },
  btnSecondaryText: {
    color: TEXT_DIM,
    fontSize: 14,
    fontWeight: "600",
  },
  btnPrimary: {
    flex: 1,
    backgroundColor: ACCENT,
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: "center",
    shadowColor: ACCENT,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  btnPrimaryText: {
    color: DARK,
    fontSize: 15,
    fontWeight: "700",
  },
  btnResetIcon: {
    fontSize: 20,
    fontWeight: "700",
  },

  // ---- Custom Purple Marker ----
  customMarker: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: ACCENT,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 3,
    borderColor: "#fff",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.4,
    shadowRadius: 4,
    elevation: 6,
  },
  customMarkerDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: "#fff",
  },
  customMarkerArrow: {
    width: 0,
    height: 0,
    borderLeftWidth: 8,
    borderRightWidth: 8,
    borderTopWidth: 10,
    borderLeftColor: "transparent",
    borderRightColor: "transparent",
    borderTopColor: ACCENT,
    alignSelf: "center",
    marginTop: -2,
  },
});
