import React, { useEffect, useRef, useState, useContext } from "react";
import { View, Platform, StyleSheet, Text, TouchableOpacity, ActivityIndicator } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { ThemeContext } from "../context/ThemeContext";

// Conditional loading of react-native-maps for native platforms
let NativeMap = null;
let NativeMarker = null;
let NativePolyline = null;
if (Platform.OS !== "web") {
  try {
    NativeMap = require("react-native-maps").default;
    NativeMarker = require("react-native-maps").Marker;
    NativePolyline = require("react-native-maps").Polyline;
  } catch (e) {
    console.log("Could not load react-native-maps", e);
  }
}

export default function InteractiveMap({
  userCoords,
  markers = [],
  centerCoords,
  routeCoordinates,
  selectedMarkerId,
}) {
  const { colors } = useContext(ThemeContext);
  const [mapMode, setMapMode] = useState("normal"); // normal, satellite

  // Web Map References
  const webMapContainerRef = useRef(null);
  const webLeafletMapRef = useRef(null);
  const webMarkersRef = useRef([]);
  const webRoutePolylineRef = useRef(null);
  const [webScriptsLoaded, setWebScriptsLoaded] = useState(false);

  // Native Map Reference
  const nativeMapRef = useRef(null);

  // 1. WEB MAP IMPLEMENTATION
  useEffect(() => {
    if (Platform.OS !== "web") return;

    // Load Leaflet CSS
    if (!document.getElementById("leaflet-css")) {
      const link = document.createElement("link");
      link.id = "leaflet-css";
      link.rel = "stylesheet";
      link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
      document.head.appendChild(link);
    }

    // Load Leaflet JS
    const initLeaflet = () => {
      setWebScriptsLoaded(true);
    };

    if (!window.L) {
      const script = document.createElement("script");
      script.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
      script.onload = initLeaflet;
      document.head.appendChild(script);
    } else {
      initLeaflet();
    }
  }, []);

  // Initialize Web Map Instance
  useEffect(() => {
    if (Platform.OS !== "web" || !webScriptsLoaded || !webMapContainerRef.current) return;

    const L = window.L;
    if (!L) return;

    if (webLeafletMapRef.current) {
      webLeafletMapRef.current.remove();
    }

    const initLat = centerCoords?.latitude || userCoords?.latitude || 26.8530;
    const initLng = centerCoords?.longitude || userCoords?.longitude || 80.9220;

    webLeafletMapRef.current = L.map(webMapContainerRef.current, {
      zoomControl: true,
      attributionControl: false
    }).setView([initLat, initLng], 14);

    const tileUrl = mapMode === "satellite"
      ? "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
      : "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png";

    L.tileLayer(tileUrl, {
      maxZoom: 19,
    }).addTo(webLeafletMapRef.current);

    // Update marker pins
    updateWebMarkers();
  }, [webScriptsLoaded, mapMode]);

  // Handle marker position changes on Web
  useEffect(() => {
    if (Platform.OS === "web" && webLeafletMapRef.current && window.L) {
      updateWebMarkers();
    }
  }, [markers, userCoords]);

  // Center web map when centerCoords changes
  useEffect(() => {
    if (Platform.OS === "web" && webLeafletMapRef.current && centerCoords) {
      webLeafletMapRef.current.setView([centerCoords.latitude, centerCoords.longitude], 15);
    }
  }, [centerCoords]);

  // Draw Route Polyline on Web
  useEffect(() => {
    if (Platform.OS !== "web" || !webLeafletMapRef.current || !window.L) return;
    const L = window.L;

    if (webRoutePolylineRef.current) {
      webLeafletMapRef.current.removeLayer(webRoutePolylineRef.current);
      webRoutePolylineRef.current = null;
    }

    if (routeCoordinates && routeCoordinates.length > 0) {
      const latlngs = routeCoordinates.map(c => [c.latitude, c.longitude]);
      webRoutePolylineRef.current = L.polyline(latlngs, {
        color: colors.primary || "#000080",
        weight: 6,
        opacity: 0.8
      }).addTo(webLeafletMapRef.current);

      try {
        webLeafletMapRef.current.fitBounds(webRoutePolylineRef.current.getBounds(), { padding: [50, 50] });
      } catch (e) {
        console.log("Polyline bounds error:", e);
      }
    }
  }, [routeCoordinates, webScriptsLoaded]);

  const updateWebMarkers = () => {
    const L = window.L;
    if (!L || !webLeafletMapRef.current) return;

    // Clear existing markers
    webMarkersRef.current.forEach(m => webLeafletMapRef.current.removeLayer(m));
    webMarkersRef.current = [];

    // Add user marker
    if (userCoords?.latitude && userCoords?.longitude) {
      const userMarker = L.marker([userCoords.latitude, userCoords.longitude], {
        icon: L.divIcon({
          className: "web-user-marker",
          html: `<div style="background-color: #3b82f6; width: 14px; height: 14px; border-radius: 7px; border: 2px solid white; box-shadow: 0 0 6px #3b82f6;"></div>`,
          iconSize: [14, 14],
          iconAnchor: [7, 7]
        })
      }).addTo(webLeafletMapRef.current)
        .bindTooltip("Aapki Location", { permanent: false, direction: "top" });
      webMarkersRef.current.push(userMarker);
    }

    // Add service markers
    markers.forEach(m => {
      if (!m.latitude || !m.longitude) return;
      const isSelected = selectedMarkerId === m.id;
      const pinColor = m.color || colors.primary || "#000080";
      const iconName = m.icon || "business";

      const markerHtml = `
        <div style="
          background-color: ${isSelected ? colors.saffron || "#FF9800" : pinColor};
          width: 30px;
          height: 30px;
          border-radius: 15px;
          border: 2px solid white;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          box-shadow: 0 3px 6px rgba(0,0,0,0.3);
          transform: scale(${isSelected ? 1.25 : 1.0});
          transition: transform 0.2s;
        ">
          <span style="font-size: 12px; font-weight: bold;">🏢</span>
        </div>
      `;

      const serviceMarker = L.marker([m.latitude, m.longitude], {
        icon: L.divIcon({
          className: `web-service-marker-${m.id}`,
          html: markerHtml,
          iconSize: [30, 30],
          iconAnchor: [15, 15]
        })
      }).addTo(webLeafletMapRef.current)
        .on("click", () => {
          if (m.onPress) m.onPress();
        });

      if (m.title) {
        serviceMarker.bindTooltip(m.title, { direction: "top", offset: [0, -10] });
      }

      webMarkersRef.current.push(serviceMarker);
    });
  };

  const handleMyLocationWeb = () => {
    if (Platform.OS === "web" && webLeafletMapRef.current && userCoords) {
      webLeafletMapRef.current.setView([userCoords.latitude, userCoords.longitude], 15);
    }
  };

  // 2. NATIVE MAP IMPLEMENTATION
  const handleMyLocationNative = () => {
    if (Platform.OS !== "web" && nativeMapRef.current && userCoords) {
      nativeMapRef.current.animateToRegion({
        latitude: userCoords.latitude,
        longitude: userCoords.longitude,
        latitudeDelta: 0.015,
        longitudeDelta: 0.015,
      }, 1000);
    }
  };

  useEffect(() => {
    if (Platform.OS !== "web" && nativeMapRef.current && centerCoords) {
      nativeMapRef.current.animateToRegion({
        latitude: centerCoords.latitude,
        longitude: centerCoords.longitude,
        latitudeDelta: 0.012,
        longitudeDelta: 0.012,
      }, 1000);
    }
  }, [centerCoords]);

  // RENDER SELECTION BY PLATFORM
  if (Platform.OS === "web") {
    return (
      <View style={styles.container}>
        {!webScriptsLoaded && (
          <View style={[styles.loadingOverlay, { backgroundColor: colors.background }]}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={{ marginTop: 10, color: colors.textSecondary }}>Map load ho raha hai...</Text>
          </View>
        )}
        <div
          ref={webMapContainerRef}
          style={{ width: "100%", height: "100%", outline: "none" }}
        />
        {/* Map Control Buttons */}
        <View style={styles.webControls}>
          <TouchableOpacity
            style={[styles.controlBtn, { backgroundColor: colors.card }]}
            onPress={handleMyLocationWeb}
          >
            <Ionicons name="locate" size={20} color={colors.primary} />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.controlBtn, { backgroundColor: colors.card, marginTop: 10 }]}
            onPress={() => setMapMode(mapMode === "normal" ? "satellite" : "normal")}
          >
            <Ionicons name={mapMode === "normal" ? "earth" : "map"} size={20} color={colors.primary} />
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  // Native map rendering using react-native-maps
  if (!NativeMap) {
    return (
      <View style={[styles.centered, { backgroundColor: colors.background }]}>
        <Text style={{ color: colors.text }}>Google Maps package load nahi ho paya.</Text>
      </View>
    );
  }

  const initialLat = centerCoords?.latitude || userCoords?.latitude || 26.8530;
  const initialLng = centerCoords?.longitude || userCoords?.longitude || 80.9220;

  return (
    <View style={styles.container}>
      <NativeMap
        ref={nativeMapRef}
        style={StyleSheet.absoluteFillObject}
        initialRegion={{
          latitude: initialLat,
          longitude: initialLng,
          latitudeDelta: 0.03,
          longitudeDelta: 0.03,
        }}
        mapType={mapMode === "satellite" ? "satellite" : "standard"}
        showsUserLocation={true}
        showsMyLocationButton={false}
        showsCompass={true}
      >
        {markers.map((m) => {
          const isSelected = selectedMarkerId === m.id;
          return (
            <NativeMarker
              key={m.id}
              coordinate={{ latitude: m.latitude, longitude: m.longitude }}
              title={m.title}
              description={m.description}
              pinColor={isSelected ? colors.saffron || "#FF9800" : m.color || colors.primary}
              onPress={m.onPress}
            />
          );
        })}

        {routeCoordinates && routeCoordinates.length > 0 && (
          <NativePolyline
            coordinates={routeCoordinates}
            strokeWidth={5}
            strokeColor={colors.primary || "#000080"}
          />
        )}
      </NativeMap>

      {/* Native Map Controls */}
      <View style={styles.nativeControls}>
        <TouchableOpacity
          style={[styles.controlBtn, { backgroundColor: colors.card }]}
          onPress={handleMyLocationNative}
        >
          <Ionicons name="locate" size={20} color={colors.primary} />
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.controlBtn, { backgroundColor: colors.card, marginTop: 10 }]}
          onPress={() => setMapMode(mapMode === "normal" ? "satellite" : "normal")}
        >
          <Ionicons name={mapMode === "normal" ? "earth" : "map"} size={20} color={colors.primary} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    position: "relative",
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: "center",
    alignItems: "center",
    zIndex: 10,
  },
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  webControls: {
    position: "absolute",
    right: 12,
    bottom: 20,
    zIndex: 1000,
  },
  nativeControls: {
    position: "absolute",
    right: 12,
    bottom: 20,
  },
  controlBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: "center",
    justifyContent: "center",
    elevation: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
});
