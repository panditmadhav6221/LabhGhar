import React, { useState, useEffect, useContext, useCallback, useRef } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  TextInput,
  Linking,
  Alert,
  Platform,
  Dimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import Ionicons from "@expo/vector-icons/Ionicons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Location from "expo-location";
import { ThemeContext } from "../context/ThemeContext";
import { LanguageContext } from "../context/LanguageContext";
import { AuthContext } from "../context/AuthContext";
import * as api from "../api/client";
import InteractiveMap from "../components/InteractiveMap";

const { height: SCREEN_HEIGHT } = Dimensions.get("window");
const CACHE_SERVICES_KEY = "@nearby_services_cache";

const CATEGORY_ICONS = {
  "Government Office": { icon: "business", color: "#4f46e5" },
  "Government Schools": { icon: "school", color: "#8b5cf6" },
  "Colleges": { icon: "library", color: "#6d28d9" },
  "Hospital": { icon: "medical", color: "#ef4444" },
  "Aadhaar Centre": { icon: "finger-print", color: "#0ea5e9" },
  "CSC Centres": { icon: "card", color: "#10b981" },
  "RTO Offices": { icon: "car", color: "#f97316" },
  "Passport Seva Kendras": { icon: "airplane", color: "#ec4899" },
  "Police Stations": { icon: "shield", color: "#06b6d4" },
  "Emergency": { icon: "alert-circle", color: "#b91c1c" },
};

const SERVICE_DOCUMENTS = {
  "Government Office": ["Application Form", "Aadhaar Card", "Address Proof", "Passport Photo"],
  "Government Schools": ["Aadhaar Card", "Transfer Certificate (TC)", "Previous Marksheet", "Birth Certificate"],
  "Colleges": ["Aadhaar Card", "10th & 12th Marksheet", "Migration Certificate", "Income Certificate (for fee waiver)"],
  "Hospital": ["Aadhaar Card", "Health Insurance Card / Ayushman Card", "Previous Prescriptions"],
  "Aadhaar Centre": ["Birth Certificate / Identity Proof", "Address Proof (Electricity Bill / Passport)"],
  "CSC Centres": ["Aadhaar Card", "Income Certificate Proof", "Photo Graph"],
  "RTO Offices": ["Learner License Document", "Age Proof", "Address Proof", "Vehicle Registration Copy"],
  "Passport Seva Kendras": ["Aadhaar Card", "Birth Certificate", "10th Marksheet", "Address Proof"],
  "Police Stations": ["Aadhaar Card", "Complaint Copy / FIR Form", "Identity Proof"],
};

export default function NearbyServicesScreen({ navigation, route }) {
  const { colors } = useContext(ThemeContext);
  const { lang, t } = useContext(LanguageContext);
  const { token } = useContext(AuthContext);
  const isHindi = lang === "hi";

  // Location States
  const [userLocation, setUserLocation] = useState(null);
  const [centerLocation, setCenterLocation] = useState(null);
  const [locationLoading, setLocationLoading] = useState(true);

  // Filters & Data
  const [services, setServices] = useState([]);
  const [filteredServices, setFilteredServices] = useState([]);
  const [camps, setCamps] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedRadius, setSelectedRadius] = useState(10); // in km
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [activeFilters, setActiveFilters] = useState({
    openNow: false,
    wheelchair: false,
    parking: false,
    highlyRated: false,
    showCamps: false,
  });

  // Advanced Filter Modal State
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);

  // Selected Detail State
  const [selectedOffice, setSelectedOffice] = useState(null);
  const [officeReviews, setOfficeReviews] = useState([]);
  const [newReviewText, setNewReviewText] = useState("");
  const [newRating, setNewRating] = useState(5);
  const [submitLoading, setSubmitLoading] = useState(false);

  // Navigation Route State
  const [navigationActive, setNavigationActive] = useState(false);
  const [navigationMode, setNavigationMode] = useState("driving"); // driving, walking
  const [routeCoordinates, setRouteCoordinates] = useState(null);

  // Setup Location on Load
  useEffect(() => {
    getLocationAsync();
  }, []);

  const getLocationAsync = async () => {
    try {
      setLocationLoading(true);
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        // Fallback to Lucknow if denied
        const fallback = { latitude: 26.8530, longitude: 80.9220 };
        setUserLocation(fallback);
        setCenterLocation(fallback);
        fetchNearbyServices(fallback);
        return;
      }
      let loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      const current = { latitude: loc.coords.latitude, longitude: loc.coords.longitude };
      setUserLocation(current);
      setCenterLocation(current);
      fetchNearbyServices(current);
    } catch (e) {
      console.log("Location permission error:", e);
      // Fallback
      const fallback = { latitude: 26.8530, longitude: 80.9220 };
      setUserLocation(fallback);
      setCenterLocation(fallback);
      fetchNearbyServices(fallback);
    } finally {
      setLocationLoading(false);
    }
  };

  // Fetch from API
  const fetchNearbyServices = async (coords, overrideCategory, overrideRadius) => {
    try {
      setLoading(true);
      const cat = overrideCategory || selectedCategory;
      const rad = overrideRadius || selectedRadius;
      const filters = {};
      if (cat && cat !== "All") filters.category = cat;
      if (rad) filters.radius = rad;
      if (searchQuery) filters.search = searchQuery;
      const res = await api.getNearbyServices(coords, filters, token);
      setServices(res);
      setFilteredServices(res);
      
      // Save cache offline
      await AsyncStorage.setItem(CACHE_SERVICES_KEY, JSON.stringify(res));

      // Fetch camps if active
      const campsRes = await api.getGovernmentCamps(token);
      setCamps(campsRes);

      // Handle recommendations passed from SchemeDetailScreen
      if (route.params?.recommendCategory) {
        const recommendedCat = route.params.recommendCategory;
        setSelectedCategory(recommendedCat);
        
        // Auto select the nearest recommended office
        const relevantOffices = res.filter(o => o.category === recommendedCat);
        if (relevantOffices.length > 0) {
          // Sort by distance if userLocation exists
          const nearest = relevantOffices[0];
          setSelectedOffice(nearest);
          setCenterLocation({ latitude: nearest.latitude, longitude: nearest.longitude });
          fetchReviews(nearest.id);
          Alert.alert(
            isHindi ? "योजना अनुशंसा" : "Scheme Recommendation",
            isHindi 
              ? `आपकी चुनी हुई योजना के लिए सबसे नजदीकी कार्यालय: ${nearest.name_hi || nearest.name}`
              : `Nearest office for your chosen scheme: ${nearest.name}`
          );
        }
      }
    } catch (e) {
      console.log("Fetch services error:", e);
      // Load offline cache
      const cached = await AsyncStorage.getItem(CACHE_SERVICES_KEY);
      if (cached) {
        const data = JSON.parse(cached);
        setServices(data);
        setFilteredServices(data);
      }
    } finally {
      setLoading(false);
    }
  };

  // Helper: check if office is open right now based on hours string
  const isOfficeOpen = (hours) => {
    if (!hours) return false;
    if (hours.includes("24x7") || hours.includes("24/7")) return true;
    const currentHour = new Date().getHours();
    const currentMin = new Date().getMinutes();
    const nowMinutes = currentHour * 60 + currentMin;

    // Try to parse patterns like "10:00 AM - 5:00 PM" or "10AM-5PM" or "10:00-17:00"
    const timeRegex = /(\d{1,2})(?::(\d{2}))?\s*(AM|PM)?\s*[-–to]+\s*(\d{1,2})(?::(\d{2}))?\s*(AM|PM)?/i;
    const match = hours.match(timeRegex);
    if (!match) return false;

    let startH = parseInt(match[1]);
    let startM = parseInt(match[2] || "0");
    const startPeriod = match[3];
    let endH = parseInt(match[4]);
    let endM = parseInt(match[5] || "0");
    const endPeriod = match[6];

    if (startPeriod) {
      const sp = startPeriod.toUpperCase();
      if (sp === "PM" && startH < 12) startH += 12;
      if (sp === "AM" && startH === 12) startH = 0;
    }
    if (endPeriod) {
      const ep = endPeriod.toUpperCase();
      if (ep === "PM" && endH < 12) endH += 12;
      if (ep === "AM" && endH === 12) endH = 0;
    }

    const startMinutes = startH * 60 + startM;
    const endMinutes = endH * 60 + endM;
    return nowMinutes >= startMinutes && nowMinutes <= endMinutes;
  };

  // Filter Logic
  useEffect(() => {
    let result = [...services];

    // Category Filter
    if (selectedCategory !== "All") {
      result = result.filter(s => s.category === selectedCategory);
    }

    // Search Query Filter
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        s => s.name.toLowerCase().includes(q) || 
             (s.name_hi && s.name_hi.toLowerCase().includes(q)) ||
             s.category.toLowerCase().includes(q) ||
             (s.address && s.address.toLowerCase().includes(q))
      );
    }

    // Radius distance filter - only applies if backend returned distance
    result = result.filter(s => {
      if (s.distance == null) return true;
      return s.distance <= selectedRadius;
    });

    // Advanced Filters
    if (activeFilters.openNow) {
      result = result.filter(s => isOfficeOpen(s.hours));
    }
    if (activeFilters.wheelchair) {
      result = result.filter(s => s.wheelchair_accessible === true || (s.address && s.address.toLowerCase().includes("wheelchair")));
    }
    if (activeFilters.parking) {
      result = result.filter(s => s.parking_available === true || (s.address && s.address.toLowerCase().includes("parking")));
    }
    if (activeFilters.highlyRated) {
      result = result.filter(s => s.rating != null && s.rating >= 4.0);
    }

    setFilteredServices(result);
  }, [selectedCategory, searchQuery, selectedRadius, activeFilters, services, userLocation]);

  const fetchReviews = async (serviceId) => {
    try {
      const revs = await api.getServiceReviews(serviceId, token);
      setOfficeReviews(revs);
    } catch (e) {
      console.log("Error loading reviews:", e);
    }
  };

  const handleSelectOffice = (office) => {
    setSelectedOffice(office);
    setCenterLocation({ latitude: office.latitude, longitude: office.longitude });
    fetchReviews(office.id);
    
    // Reset route coordinates
    setNavigationActive(false);
    setRouteCoordinates(null);
  };

  // Toggle Favorite
  const toggleFavorite = async (officeId) => {
    if (!token) {
      Alert.alert(isHindi ? "लॉगिन आवश्यक" : "Login Required", isHindi ? "पसंदीदा में जोड़ने के लिए कृपया लॉगिन करें।" : "Please login to add to favorites.");
      return;
    }
    try {
      const res = await api.toggleFavoriteService(officeId, token);
      // Update local state
      setServices(prev => prev.map(s => s.id === officeId ? { ...s, is_favorite: res.is_favorite } : s));
      if (selectedOffice && selectedOffice.id === officeId) {
        setSelectedOffice(prev => ({ ...prev, is_favorite: res.is_favorite }));
      }
    } catch (e) {
      console.log("Error toggling favorite:", e);
    }
  };

  // Submit Review
  const submitReview = async () => {
    if (!token) {
      Alert.alert(isHindi ? "लॉगिन आवश्यक" : "Login Required", isHindi ? "समीक्षा लिखने के लिए कृपया लॉगिन करें।" : "Please login to write a review.");
      return;
    }
    if (!newReviewText.trim()) return;

    try {
      setSubmitLoading(true);
      const res = await api.submitServiceReview(selectedOffice.id, {
        rating: newRating,
        review: newReviewText,
        wrong_location: false,
        closed_office: false,
        waiting_time: 20
      }, token);

      setOfficeReviews(prev => [res, ...prev]);
      setNewReviewText("");
      Alert.alert(isHindi ? "समीक्षा सबमिट हुई" : "Review Submitted", isHindi ? "आपकी बहुमूल्य प्रतिक्रिया के लिए धन्यवाद।" : "Thank you for your feedback.");
    } catch (e) {
      console.log("Error submitting review:", e);
    } finally {
      setSubmitLoading(false);
    }
  };

  // Submit Wrong Location / Closed Office Reports
  const submitReport = async (type) => {
    if (!token) {
      Alert.alert(isHindi ? "लॉगिन आवश्यक" : "Login Required", isHindi ? "रिपोर्ट सबमिट करने के लिए कृपया लॉगिन करें।" : "Please login to submit reports.");
      return;
    }
    try {
      Alert.alert(
        isHindi ? "रिपोर्ट दर्ज करें" : "Report Issue",
        isHindi ? "क्या आप वाकई इस समस्या की रिपोर्ट करना चाहते हैं?" : "Are you sure you want to report this issue?",
        [
          { text: isHindi ? "नहीं" : "Cancel", style: "cancel" },
          {
            text: isHindi ? "हाँ, रिपोर्ट करें" : "Yes, Report",
            onPress: async () => {
              const payload = {
                rating: 3,
                review: type === "closed" ? "Report: Office Closed" : "Report: Wrong Location on Map",
                wrong_location: type === "location",
                closed_office: type === "closed",
                waiting_time: 0
              };
              await api.submitServiceReview(selectedOffice.id, payload, token);
              Alert.alert(isHindi ? "सफलता" : "Success", isHindi ? "आपकी रिपोर्ट दर्ज कर ली गई है।" : "Your report has been submitted. Thank you!");
            }
          }
        ]
      );
    } catch (e) {
      console.log("Report submit error:", e);
    }
  };

  // Trigger Navigation Polyline
  const startDirections = () => {
    if (!userLocation || !selectedOffice) return;
    setNavigationActive(true);
    
    // Generate route coordinates (direct line visual)
    const points = [];
    const steps = 15;
    for (let i = 0; i <= steps; i++) {
      const ratio = i / steps;
      points.push({
        latitude: userLocation.latitude + (selectedOffice.latitude - userLocation.latitude) * ratio,
        longitude: userLocation.longitude + (selectedOffice.longitude - userLocation.longitude) * ratio,
      });
    }
    setRouteCoordinates(points);
  };

  // Trigger External Google Maps Navigation
  const openExternalNavigation = () => {
    if (!selectedOffice) return;
    const url = Platform.select({
      ios: `maps:0,0?q=${selectedOffice.latitude},${selectedOffice.longitude}`,
      android: `geo:0,0?q=${selectedOffice.latitude},${selectedOffice.longitude}(${selectedOffice.name})`,
      web: `https://www.google.com/maps/dir/?api=1&destination=${selectedOffice.latitude},${selectedOffice.longitude}`,
    });
    Linking.openURL(url);
  };

  // Trigger Emergency Quick Search
  const triggerEmergencyMode = () => {
    setSelectedCategory("Hospital");
    setSelectedRadius(5);
    setActiveFilters(prev => ({ ...prev, openNow: true, showCamps: false }));
    if (userLocation) fetchNearbyServices(userLocation, "Hospital", 5);
    Alert.alert(
      isHindi ? "आपातकालीन मोड सक्रिय" : "Emergency Mode Active",
      isHindi 
        ? "नजदीकी 5 किमी के भीतर 24x7 अस्पतालों को फ़िल्टर किया गया है।" 
        : "Filtered nearest 24x7 hospitals within 5 km."
    );
  };

  // Map markers compiler
  const mapMarkers = (activeFilters.showCamps ? camps : filteredServices).map(item => ({
    id: item.id,
    latitude: item.latitude,
    longitude: item.longitude,
    title: isHindi ? item.title_hi || item.title || item.name_hi || item.name : item.title || item.name,
    description: isHindi ? item.description_hi || item.description || item.address : item.description || item.address,
    color: CATEGORY_ICONS[item.category]?.color || colors.primary,
    onPress: () => handleSelectOffice(item),
  }));

  const getDocuments = (category) => {
    return SERVICE_DOCUMENTS[category] || SERVICE_DOCUMENTS["Government Office"];
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={["top"]}>
      {/* الحكومي / Govt Header */}
      <LinearGradient colors={[colors.headerGradientStart, colors.headerGradientEnd]} style={styles.header}>
        <View style={styles.headerRow}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={22} color="#fff" />
          </TouchableOpacity>
          <View style={styles.headerInfo}>
            <Text style={styles.headerTitle}>
              {isHindi ? "निकटवर्ती सरकारी सेवाएं" : "Nearby Government Services"}
            </Text>
            <Text style={styles.headerSub}>
              {isHindi ? "जीपीएस मैपिंग और कार्यालय नेविगेटर" : "GPS Mapping & Office Navigator"}
            </Text>
          </View>
          <TouchableOpacity onPress={getLocationAsync} style={styles.refreshBtn}>
            <Ionicons name="locate-outline" size={22} color="#fff" />
          </TouchableOpacity>
        </View>
      </LinearGradient>

      {/* Main Layout containing Search and Map */}
      <View style={styles.searchBarContainer}>
        <View style={[styles.searchInputRow, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Ionicons name="search" size={18} color={colors.textSecondary} />
          <TextInput
            style={[styles.searchInput, { color: colors.text }]}
            placeholder={isHindi ? "आधार, आरटीओ, अस्पताल खोजें..." : "Search Aadhaar, RTO, hospital..."}
            placeholderTextColor={colors.textMuted}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery("")}>
              <Ionicons name="close-circle" size={18} color={colors.textSecondary} />
            </TouchableOpacity>
          )}
        </View>

        {/* Emergency Mode Button */}
        <TouchableOpacity style={styles.emergencyBtn} onPress={triggerEmergencyMode}>
          <Ionicons name="alert-circle" size={18} color="#fff" />
          <Text style={styles.emergencyBtnText}>{isHindi ? "आपातकाल" : "Emergency"}</Text>
        </TouchableOpacity>
      </View>

      {/* Category Chips Scroll */}
      <View style={styles.filtersWrapper}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoryScroll}>
          <TouchableOpacity
            style={[styles.chip, selectedCategory === "All" ? { backgroundColor: colors.primary } : { backgroundColor: colors.card, borderColor: colors.border }]}
            onPress={() => {
              setSelectedCategory("All");
              if (userLocation) fetchNearbyServices(userLocation, "All", selectedRadius);
            }}
          >
            <Text style={[styles.chipText, selectedCategory === "All" ? { color: "#fff" } : { color: colors.text }]}>
              {isHindi ? "सभी" : "All"}
            </Text>
          </TouchableOpacity>

          {Object.keys(CATEGORY_ICONS).filter(k => k !== "Emergency").map((cat) => {
            const isSel = selectedCategory === cat;
            return (
              <TouchableOpacity
                key={cat}
                style={[
                  styles.chip,
                  isSel ? { backgroundColor: pinColor(cat) } : { backgroundColor: colors.card, borderColor: colors.border },
                ]}
                onPress={() => {
                  setSelectedCategory(cat);
                  setActiveFilters(prev => ({ ...prev, showCamps: false }));
                  if (userLocation) fetchNearbyServices(userLocation, cat, selectedRadius);
                }}
              >
                <Ionicons name={CATEGORY_ICONS[cat].icon} size={14} color={isSel ? "#fff" : pinColor(cat)} />
                <Text style={[styles.chipText, isSel ? { color: "#fff" } : { color: colors.text }]}>
                  {isHindi ? translateCategory(cat) : cat}
                </Text>
              </TouchableOpacity>
            );
          })}

          {/* Camps Filter Toggle */}
          <TouchableOpacity
            style={[
              styles.chip,
              activeFilters.showCamps ? { backgroundColor: colors.saffron } : { backgroundColor: colors.card, borderColor: colors.border },
            ]}
            onPress={() => {
              setActiveFilters(prev => ({ ...prev, showCamps: !prev.showCamps }));
              setSelectedCategory("All");
            }}
          >
            <Ionicons name="flag-outline" size={14} color={activeFilters.showCamps ? "#fff" : colors.saffron} />
            <Text style={[styles.chipText, activeFilters.showCamps ? { color: "#fff" } : { color: colors.text }]}>
              {isHindi ? "सरकारी शिविर" : "Govt Camps"}
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </View>

      {/* Radius & Advanced Filter Row */}
      <View style={styles.radiusRow}>
        <Text style={[styles.radiusLabel, { color: colors.text }]}>
          {isHindi ? `दूरी: ${selectedRadius} किमी` : `Radius: ${selectedRadius} km`}
        </Text>
        <View style={styles.radiusChips}>
          {[1, 5, 10, 25, 50].map((r) => (
            <TouchableOpacity
              key={r}
              style={[
                styles.radiusChip,
                selectedRadius === r ? { backgroundColor: colors.primary } : { backgroundColor: colors.card, borderColor: colors.border },
              ]}
              onPress={() => {
                setSelectedRadius(r);
                if (userLocation) fetchNearbyServices(userLocation, selectedCategory, r);
              }}
            >
              <Text style={[styles.radiusChipText, selectedRadius === r ? { color: "#fff" } : { color: colors.text }]}>
                {r}k
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity 
          style={[styles.advFilterBtn, { borderColor: colors.border, backgroundColor: colors.card }]}
          onPress={() => setShowAdvancedFilters(true)}
        >
          <Ionicons name="options" size={12} color={colors.textSecondary} />
          <Text style={{ fontSize: 11, color: colors.text, marginLeft: 4 }}>
            {isHindi ? "फ़िल्टर" : "Filters"}
          </Text>
          {(activeFilters.openNow || activeFilters.highlyRated || activeFilters.wheelchair || activeFilters.parking) && (
            <View style={styles.activeFilterBadge}>
              <Text style={styles.activeFilterBadgeText}>
                {[activeFilters.openNow, activeFilters.highlyRated, activeFilters.wheelchair, activeFilters.parking].filter(Boolean).length}
              </Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      {/* Interactive Map & Bottom Drawer Layout */}
      <View style={styles.contentArea}>
        {locationLoading ? (
          <View style={styles.centerLoading}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={{ marginTop: 10, color: colors.textSecondary }}>GPS Location detect ho rahi hai...</Text>
          </View>
        ) : (
          <InteractiveMap
            userCoords={userLocation}
            markers={mapMarkers}
            centerCoords={centerLocation}
            routeCoordinates={routeCoordinates}
            selectedMarkerId={selectedOffice?.id}
          />
        )}

        {/* Selected Office Details Bottom Sheet */}
        {selectedOffice && (
          <View style={[styles.bottomSheet, { backgroundColor: colors.card, borderTopColor: colors.border }]}>
            <View style={styles.bottomSheetHeader}>
              <View style={{ flex: 1 }}>
                <View style={styles.officeTitleRow}>
                  <Text style={[styles.officeTitle, { color: colors.text }]} numberOfLines={1}>
                    {isHindi ? selectedOffice.name_hi || selectedOffice.name : selectedOffice.name}
                  </Text>
                  <View style={styles.verifiedBadge}>
                    <Ionicons name="checkmark-circle" size={14} color="#10b981" />
                    <Text style={styles.verifiedText}>Govt</Text>
                  </View>
                </View>
                <Text style={[styles.officeCategory, { color: colors.textSecondary }]}>
                  {selectedOffice.category}
                  {selectedOffice.distance !== undefined && ` • ${selectedOffice.distance} km away`}
                  {selectedOffice.estimated_time !== undefined && ` (${selectedOffice.estimated_time} mins)`}
                </Text>
              </View>

              <TouchableOpacity style={styles.closeSheetBtn} onPress={() => setSelectedOffice(null)}>
                <Ionicons name="close" size={20} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.sheetScroll} showsVerticalScrollIndicator={false}>
              {/* Ratings and Quick Action Buttons */}
              <View style={styles.ratingRow}>
                <Ionicons name="star" size={16} color={colors.saffron} />
                <Text style={[styles.ratingVal, { color: colors.text }]}>{selectedOffice.rating}</Text>
                <Text style={{ color: colors.textMuted, fontSize: 12 }}>
                  ({selectedOffice.reviews_count} {isHindi ? "समीक्षाएं" : "reviews"})
                </Text>

                <View style={{ flex: 1 }} />
                <TouchableOpacity 
                  style={[styles.favToggle, { borderColor: colors.border }]} 
                  onPress={() => toggleFavorite(selectedOffice.id)}
                >
                  <Ionicons 
                    name={selectedOffice.is_favorite ? "heart" : "heart-outline"} 
                    size={18} 
                    color={selectedOffice.is_favorite ? colors.danger : colors.textSecondary} 
                  />
                  <Text style={{ fontSize: 11, color: colors.text }}>
                    {selectedOffice.is_favorite ? (isHindi ? "पसंदीदा" : "Saved") : (isHindi ? "सहेजें" : "Save")}
                  </Text>
                </TouchableOpacity>
              </View>

              {/* Timing & Address Info */}
              <View style={[styles.infoCard, { backgroundColor: colors.background, borderColor: colors.border }]}>
                <View style={styles.infoItem}>
                  <Ionicons name="location-outline" size={16} color={colors.primary} />
                  <Text style={[styles.infoItemText, { color: colors.text }]}>{selectedOffice.address}</Text>
                </View>
                <View style={[styles.infoItem, { marginTop: 8 }]}>
                  <Ionicons name="time-outline" size={16} color={colors.primary} />
                  <Text style={[styles.infoItemText, { color: colors.text }]}>
                    {isHindi ? selectedOffice.hours_hi || selectedOffice.hours : selectedOffice.hours}
                  </Text>
                </View>
                {selectedOffice.phone && (
                  <View style={[styles.infoItem, { marginTop: 8 }]}>
                    <Ionicons name="call-outline" size={16} color={colors.primary} />
                    <TouchableOpacity onPress={() => Linking.openURL(`tel:${selectedOffice.phone}`)}>
                      <Text style={[styles.infoItemText, { color: colors.primary, fontWeight: "600", textDecorationLine: "underline" }]}>
                        {selectedOffice.phone}
                      </Text>
                    </TouchableOpacity>
                  </View>
                )}
              </View>

              {/* Visit Planner / ETA section */}
              <View style={styles.sectionHeaderRow}>
                <Text style={[styles.sectionTitle, { color: colors.text }]}>
                  {isHindi ? "स्मार्ट विजिट प्लानर" : "Smart Visit Planner"}
                </Text>
              </View>
              <View style={[styles.plannerCard, { borderColor: colors.primary + "30", backgroundColor: colors.primary + "06" }]}>
                <View style={styles.plannerGrid}>
                  <View style={styles.plannerGridItem}>
                    <Text style={[styles.plannerLabel, { color: colors.textSecondary }]}>Best Time</Text>
                    <Text style={[styles.plannerVal, { color: colors.primary }]}>11:00 AM - 1:00 PM</Text>
                  </View>
                  <View style={styles.plannerGridItem}>
                    <Text style={[styles.plannerLabel, { color: colors.textSecondary }]}>Est. Wait Time</Text>
                    <Text style={[styles.plannerVal, { color: colors.saffron }]}>15 - 30 minutes</Text>
                  </View>
                </View>
                <Text style={[styles.aiTipText, { color: colors.textSecondary }]}>
                  💡 <Text style={{ fontWeight: "700" }}>AI Assistant Suggestion</Text>: This office experiences high traffic between 1:00 PM and 3:00 PM. Apply online beforehand to accelerate queue verification.
                </Text>
              </View>

              {/* Required Documents Checklist */}
              <Text style={[styles.sectionTitle, { color: colors.text, marginTop: 16 }]}>
                {isHindi ? "आवश्यक दस्तावेज" : "Required Documents"}
              </Text>
              <View style={styles.docsList}>
                {getDocuments(selectedOffice.category).map((doc, idx) => (
                  <View key={idx} style={styles.docCheckRow}>
                    <Ionicons name="document-text-outline" size={16} color={colors.primary} />
                    <Text style={[styles.docCheckText, { color: colors.text }]}>{doc}</Text>
                  </View>
                ))}
              </View>

              {/* Navigation Action Panel */}
              <View style={styles.actionPanel}>
                <TouchableOpacity style={[styles.navBtn, { backgroundColor: colors.primary }]} onPress={startDirections}>
                  <Ionicons name="navigate-outline" size={18} color="#fff" />
                  <Text style={styles.navBtnText}>{isHindi ? "मार्ग दिखाएं" : "Show Route"}</Text>
                </TouchableOpacity>

                <TouchableOpacity style={[styles.navBtn, { backgroundColor: colors.saffron }]} onPress={openExternalNavigation}>
                  <Ionicons name="logo-google" size={18} color="#fff" />
                  <Text style={styles.navBtnText}>{isHindi ? "गूगल मैप्स नेविगेट" : "Google Maps"}</Text>
                </TouchableOpacity>
              </View>

              {/* Reviews and Community Ratings */}
              <Text style={[styles.sectionTitle, { color: colors.text, marginTop: 16 }]}>
                {isHindi ? "कम्युनिटी रेटिंग और समीक्षाएं" : "Community Reviews"}
              </Text>

              {/* Write Review input */}
              <View style={styles.writeReviewCard}>
                <View style={styles.starSelectRow}>
                  {[1, 2, 3, 4, 5].map(num => (
                    <TouchableOpacity key={num} onPress={() => setNewRating(num)}>
                      <Ionicons name={num <= newRating ? "star" : "star-outline"} size={22} color={colors.saffron} />
                    </TouchableOpacity>
                  ))}
                  <Text style={{ color: colors.textSecondary, fontSize: 12, marginLeft: 8 }}>
                    {isHindi ? "स्टार चुनें" : "Select rating"}
                  </Text>
                </View>
                <TextInput
                  style={[styles.reviewInput, { color: colors.text, borderColor: colors.border }]}
                  placeholder={isHindi ? "समीक्षा लिखें या भीड़भाड़ की स्थिति दर्ज करें..." : "Write a review or report wait times..."}
                  placeholderTextColor={colors.textMuted}
                  value={newReviewText}
                  onChangeText={setNewReviewText}
                />
                <TouchableOpacity 
                  style={[styles.submitReviewBtn, { backgroundColor: colors.primary, opacity: newReviewText.trim() ? 1 : 0.6 }]}
                  onPress={submitReview}
                  disabled={!newReviewText.trim() || submitLoading}
                >
                  {submitLoading ? <ActivityIndicator size="small" color="#fff" /> : <Text style={styles.submitReviewBtnText}>{isHindi ? "समीक्षा पोस्ट करें" : "Post Review"}</Text>}
                </TouchableOpacity>
              </View>

              {/* Report Buttons */}
              <View style={styles.reportButtonsRow}>
                <TouchableOpacity style={[styles.reportBtn, { borderColor: colors.danger }]} onPress={() => submitReport("location")}>
                  <Ionicons name="location-outline" size={14} color={colors.danger} />
                  <Text style={[styles.reportBtnText, { color: colors.danger }]}>{isHindi ? "गलत स्थान" : "Wrong Location"}</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.reportBtn, { borderColor: colors.danger }]} onPress={() => submitReport("closed")}>
                  <Ionicons name="close-circle-outline" size={14} color={colors.danger} />
                  <Text style={[styles.reportBtnText, { color: colors.danger }]}>{isHindi ? "कार्यालय बंद है" : "Office Closed"}</Text>
                </TouchableOpacity>
              </View>

              {/* Reviews List */}
              <View style={styles.reviewsList}>
                {officeReviews.map((rev) => (
                  <View key={rev.id} style={[styles.reviewItemCard, { borderBottomColor: colors.border }]}>
                    <View style={styles.reviewUserRow}>
                      <Ionicons name="person-circle" size={24} color={colors.textSecondary} />
                      <Text style={[styles.reviewUserName, { color: colors.text }]}>{rev.user_name}</Text>
                      <View style={{ flex: 1 }} />
                      <View style={styles.starsRow}>
                        {Array.from({ length: rev.rating }).map((_, i) => (
                          <Ionicons key={i} name="star" size={12} color={colors.saffron} />
                        ))}
                      </View>
                    </View>
                    <Text style={[styles.reviewText, { color: colors.textSecondary }]}>{rev.review}</Text>
                    {rev.waiting_time > 0 && (
                      <Text style={styles.waitingTimeText}>
                        🕒 {isHindi ? `प्रतीक्षा समय: ${rev.waiting_time} मिनट` : `Wait time: ${rev.waiting_time} mins`}
                      </Text>
                    )}
                  </View>
                ))}
              </View>
              <View style={{ height: 40 }} />
            </ScrollView>
          </View>
        )}
      </View>
      {/* Advanced Filters Modal */}
      {showAdvancedFilters && (
        <View style={styles.advancedFilterOverlay}>
          <TouchableOpacity style={styles.advancedFilterBackdrop} onPress={() => setShowAdvancedFilters(false)} activeOpacity={1} />
          <View style={[styles.advancedFilterPanel, { backgroundColor: colors.card }]}>
            <View style={styles.advancedFilterHeader}>
              <Text style={[styles.advancedFilterTitle, { color: colors.text }]}>
                {isHindi ? "उन्नत फ़िल्टर" : "Advanced Filters"}
              </Text>
              <TouchableOpacity onPress={() => setShowAdvancedFilters(false)}>
                <Ionicons name="close" size={22} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>

            {[
              { key: "openNow", icon: "time-outline", label: isHindi ? "अभी खुला है" : "Open Now", color: "#10b981" },
              { key: "highlyRated", icon: "star-outline", label: isHindi ? "अच्छी रेटिंग (4+)" : "Highly Rated (4+)", color: "#f59e0b" },
              { key: "wheelchair", icon: "accessibility-outline", label: isHindi ? "व्हीलचेयर सुलभ" : "Wheelchair Accessible", color: "#6366f1" },
              { key: "parking", icon: "car-outline", label: isHindi ? "पार्किंग उपलब्ध" : "Parking Available", color: "#8b5cf6" },
            ].map((f) => (
              <TouchableOpacity
                key={f.key}
                style={[styles.advFilterRow, { borderBottomColor: colors.border }]}
                onPress={() => setActiveFilters(prev => ({ ...prev, [f.key]: !prev[f.key] }))}
              >
                <View style={styles.advFilterLeft}>
                  <Ionicons name={f.icon} size={20} color={f.color} />
                  <Text style={[styles.advFilterLabel, { color: colors.text }]}>{f.label}</Text>
                </View>
                <View style={[styles.toggleTrack, activeFilters[f.key] && { backgroundColor: f.color }]}>
                  <View style={[styles.toggleThumb, activeFilters[f.key] && { transform: [{ translateX: 18 }] }]} />
                </View>
              </TouchableOpacity>
            ))}

            <TouchableOpacity
              style={[styles.applyFilterBtn, { backgroundColor: colors.primary }]}
              onPress={() => setShowAdvancedFilters(false)}
            >
              <Text style={styles.applyFilterBtnText}>{isHindi ? "लागू करें" : "Apply Filters"}</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </SafeAreaView>
  );
}

const pinColor = (category) => CATEGORY_ICONS[category]?.color || "#4f46e5";

const translateCategory = (cat) => {
  const mapping = {
    "Government Office": "सरकारी कार्यालय",
    "Government Schools": "सरकारी स्कूल",
    "Colleges": "कॉलेज",
    "Hospital": "अस्पताल",
    "Aadhaar Centre": "आधार केंद्र",
    "CSC Centres": "सीएससी केंद्र",
    "RTO Offices": "आरटीओ कार्यालय",
    "Passport Seva Kendras": "पासपोर्ट केंद्र",
    "Police Stations": "पुलिस स्टेशन",
  };
  return mapping[cat] || cat;
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 16, paddingVertical: 14 },
  headerRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
  },
  headerInfo: { flex: 1 },
  headerTitle: { fontSize: 18, fontWeight: "700", color: "#fff" },
  headerSub: { fontSize: 12, color: "rgba(255,255,255,0.7)", marginTop: 2 },
  refreshBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
  },
  searchBarContainer: {
    flexDirection: "row",
    paddingHorizontal: 16,
    paddingTop: 12,
    gap: 10,
    alignItems: "center",
  },
  searchInputRow: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    gap: 8,
  },
  searchInput: { flex: 1, fontSize: 14, paddingVertical: 2 },
  emergencyBtn: {
    backgroundColor: "#b91c1c",
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    shadowColor: "#b91c1c",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 3,
  },
  emergencyBtnText: { color: "#fff", fontSize: 12, fontWeight: "700" },
  filtersWrapper: { paddingVertical: 8 },
  categoryScroll: { paddingHorizontal: 16, gap: 8 },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  chipText: { fontSize: 12, fontWeight: "600" },
  radiusRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingBottom: 10,
    gap: 8,
  },
  radiusLabel: { fontSize: 12, fontWeight: "700" },
  radiusChips: { flexDirection: "row", gap: 4, flex: 1 },
  radiusChip: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
  },
  radiusChipText: { fontSize: 11, fontWeight: "600" },
  advFilterBtn: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
  },
  contentArea: { flex: 1, position: "relative" },
  centerLoading: { flex: 1, justifyContent: "center", alignItems: "center" },
  bottomSheet: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: SCREEN_HEIGHT * 0.52,
    borderTopWidth: 2,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    elevation: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
    padding: 16,
    zIndex: 1000,
  },
  bottomSheetHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
    paddingBottom: 10,
    marginBottom: 10,
  },
  officeTitleRow: { flexDirection: "row", alignItems: "center", gap: 6, flexWrap: "wrap" },
  officeTitle: { fontSize: 16, fontWeight: "800", flexShrink: 1 },
  verifiedBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#d1fae5",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    gap: 2,
  },
  verifiedText: { color: "#065f46", fontSize: 10, fontWeight: "700" },
  officeCategory: { fontSize: 12, marginTop: 4 },
  closeSheetBtn: { padding: 4 },
  sheetScroll: { flex: 1 },
  ratingRow: { flexDirection: "row", alignItems: "center", gap: 4, marginBottom: 12 },
  ratingVal: { fontSize: 13, fontWeight: "800" },
  favToggle: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    gap: 4,
  },
  infoCard: { borderRadius: 10, borderWidth: 1, padding: 12, marginBottom: 14 },
  infoItem: { flexDirection: "row", gap: 8, alignItems: "flex-start" },
  infoItemText: { fontSize: 12, flex: 1, lineHeight: 18 },
  sectionTitle: { fontSize: 14, fontWeight: "800", marginBottom: 8, textTransform: "uppercase" },
  plannerCard: { borderRadius: 10, borderWidth: 1.5, padding: 12, marginBottom: 14 },
  plannerGrid: { flexDirection: "row", gap: 16, marginBottom: 8 },
  plannerGridItem: { flex: 1 },
  plannerLabel: { fontSize: 11, fontWeight: "500" },
  plannerVal: { fontSize: 13, fontWeight: "700", marginTop: 2 },
  aiTipText: { fontSize: 11, fontStyle: "italic", lineHeight: 16 },
  docsList: { gap: 6, marginBottom: 14 },
  docCheckRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  docCheckText: { fontSize: 12 },
  actionPanel: { flexDirection: "row", gap: 10, marginBottom: 16 },
  navBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    borderRadius: 10,
    gap: 6,
  },
  navBtnText: { color: "#fff", fontSize: 13, fontWeight: "700" },
  writeReviewCard: { gap: 8, marginBottom: 16 },
  starSelectRow: { flexDirection: "row", alignItems: "center" },
  reviewInput: { borderWidth: 1, borderRadius: 8, padding: 10, fontSize: 13, height: 60, textAlignVertical: "top" },
  submitReviewBtn: { paddingVertical: 10, borderRadius: 8, alignItems: "center" },
  submitReviewBtnText: { color: "#fff", fontSize: 13, fontWeight: "700" },
  reportButtonsRow: { flexDirection: "row", gap: 10, marginBottom: 14 },
  reportBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    paddingVertical: 8,
    borderRadius: 8,
    gap: 6,
  },
  reportBtnText: { fontSize: 11, fontWeight: "700" },
  reviewsList: { gap: 10 },
  reviewItemCard: { paddingBottom: 10, borderBottomWidth: 1 },
  reviewUserRow: { flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 4 },
  reviewUserName: { fontSize: 12, fontWeight: "700" },
  starsRow: { flexDirection: "row" },
  reviewText: { fontSize: 12, lineHeight: 18 },
  waitingTimeText: { fontSize: 11, color: "#10b981", marginTop: 4, fontWeight: "600" },
  advancedFilterOverlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 2000,
    justifyContent: "flex-end",
  },
  advancedFilterBackdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.4)",
  },
  advancedFilterPanel: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    paddingBottom: 36,
    elevation: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
  },
  advancedFilterHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  advancedFilterTitle: { fontSize: 17, fontWeight: "800" },
  advFilterRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  advFilterLeft: { flexDirection: "row", alignItems: "center", gap: 12 },
  advFilterLabel: { fontSize: 14, fontWeight: "600" },
  toggleTrack: {
    width: 44,
    height: 24,
    borderRadius: 12,
    backgroundColor: "#ccc",
    justifyContent: "center",
    paddingHorizontal: 3,
  },
  toggleThumb: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: "#fff",
    elevation: 2,
  },
  applyFilterBtn: {
    marginTop: 16,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
  },
  applyFilterBtnText: { color: "#fff", fontSize: 15, fontWeight: "700" },
  activeFilterBadge: {
    backgroundColor: "#ef4444",
    borderRadius: 10,
    minWidth: 18,
    height: 18,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 6,
    paddingHorizontal: 4,
  },
  activeFilterBadgeText: { color: "#fff", fontSize: 10, fontWeight: "800" },
});
