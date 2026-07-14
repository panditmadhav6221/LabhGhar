import React, { useState, useContext, useCallback, useRef } from "react";
import { useFocusEffect } from "@react-navigation/native";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Pressable,
  StyleSheet,
  Alert,
  ActivityIndicator,
  RefreshControl,
  TextInput,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { ThemeContext } from "../context/ThemeContext";
import { LanguageContext } from "../context/LanguageContext";
import { AuthContext } from "../context/AuthContext";
import * as api from "../api/client";

const CATEGORIES = [
  { key: "All", labelHi: "सभी", labelEn: "All" },
  { key: "General", labelHi: "सामान्य", labelEn: "General" },
  { key: "SC/ST", labelHi: "एससी/एसटी", labelEn: "SC/ST" },
  { key: "Minority", labelHi: "अल्पसंख्यक", labelEn: "Minority" },
  { key: "Women", labelHi: "महिला", labelEn: "Women" },
  { key: "Technical", labelHi: "तकनीकी", labelEn: "Technical" },
];

const SORT_OPTIONS = [
  { key: "deadline", labelHi: "समय सीमा", labelEn: "Deadline" },
  { key: "amount_high", labelHi: "अधिक राशि", labelEn: "Amount High" },
  { key: "amount_low", labelHi: "कम राशि", labelEn: "Amount Low" },
  { key: "newest", labelHi: "नया", labelEn: "Newest" },
];

const ScholarshipListingScreen = ({ navigation }) => {
  const { colors } = useContext(ThemeContext);
  const { t, lang } = useContext(LanguageContext);
  const { token } = useContext(AuthContext);

  const [scholarships, setScholarships] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [sortBy, setSortBy] = useState("deadline");
  const [showSortPicker, setShowSortPicker] = useState(false);
  const searchTimer = useRef(null);

  const fetchScholarships = useCallback(async () => {
    try {
      const filters = {};
      if (activeCategory !== "All") filters.category = activeCategory;
      if (sortBy) filters.sort = sortBy;
      if (searchQuery) filters.search = searchQuery;

      const data = await api.getScholarshipsList(filters, token);
      setScholarships(Array.isArray(data) ? data : []);
    } catch (err) {
      console.log("Load scholarships error:", err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [activeCategory, sortBy, searchQuery, token]);

  useFocusEffect(
    useCallback(() => {
      fetchScholarships();
    }, [fetchScholarships])
  );

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchScholarships();
  }, [fetchScholarships]);

  const handleSearch = (text) => {
    setSearchQuery(text);
    if (searchTimer.current) clearTimeout(searchTimer.current);
    searchTimer.current = setTimeout(() => {
      fetchScholarships();
    }, 500);
  };

  const getDaysRemaining = (deadline) => {
    if (!deadline) return 999;
    const now = new Date();
    const dl = new Date(deadline);
    return Math.ceil((dl - now) / (1000 * 60 * 60 * 24));
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "Open": return colors.green;
      case "Closing Soon": return "#F44336";
      case "Opening Soon": return "#FF9800";
      case "Recently Opened": return colors.navyBlue;
      case "Closed": return "#9E9E9E";
      default: return colors.green;
    }
  };

  const getCategoryColor = (category) => {
    const map = {
      General: "#000080",
      "SC/ST": "#9C27B0",
      Minority: "#FF9800",
      Women: "#E91E63",
      Technical: "#009688",
    };
    return map[category] || "#607D8B";
  };

  const getTypeIcon = (type) => {
    switch (type) {
      case "Government": return "business";
      case "Private": return "briefcase";
      case "NGO": return "heart";
      case "University": return "school";
      default: return "document-text";
    }
  };

  const renderCard = ({ item }) => {
    const days = getDaysRemaining(item.deadline);
    const statusColor = getStatusColor(item.status);
    const catColor = getCategoryColor(item.category);

    return (
      <TouchableOpacity
        style={[styles.card, { backgroundColor: colors.card, borderColor: statusColor + "30" }]}
        onPress={() => navigation.navigate("ScholarshipDetail", { scholarship: item })}
        activeOpacity={0.7}
      >
        <View style={styles.cardTop}>
          <View style={[styles.typeBadge, { backgroundColor: colors.navyBlue + "15" }]}>
            <Ionicons name={getTypeIcon(item.scholarship_type)} size={12} color={colors.navyBlue} />
            <Text style={[styles.typeText, { color: colors.navyBlue }]}>{item.scholarship_type}</Text>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: statusColor + "18" }]}>
            <View style={[styles.statusDot, { backgroundColor: statusColor }]} />
            <Text style={[styles.statusText, { color: statusColor }]}>{item.status}</Text>
          </View>
        </View>

        <Text style={[styles.cardTitle, { color: colors.text }]} numberOfLines={2}>
          {lang === "hi" ? item.name_hi || item.name_en : item.name_en}
        </Text>

        <View style={styles.cardRow}>
          <Ionicons name="business-outline" size={13} color={colors.textMuted} />
          <Text style={[styles.cardProvider, { color: colors.textSecondary }]} numberOfLines={1}>
            {lang === "hi" ? item.provider_hi || item.provider_en : item.provider_en}
          </Text>
        </View>

        {item.amount ? (
          <View style={styles.cardRow}>
            <Ionicons name="cash-outline" size={14} color={colors.green} />
            <Text style={[styles.cardAmount, { color: colors.green }]}>{item.amount}</Text>
          </View>
        ) : null}

        <View style={[styles.datesRow, { borderTopColor: colors.border }]}>
          {item.application_start ? (
            <View style={styles.dateItem}>
              <Ionicons name="play-circle-outline" size={12} color="#4CAF50" />
              <Text style={[styles.dateText, { color: colors.textMuted }]}>
                {item.application_start}
              </Text>
            </View>
          ) : null}
          {item.deadline ? (
            <View style={styles.dateItem}>
              <Ionicons name="time-outline" size={12} color={statusColor} />
              <Text style={[styles.dateText, { color: statusColor }]}>
                {item.deadline}
              </Text>
            </View>
          ) : null}
        </View>

        {item.eligibility_en ? (
          <View style={[styles.eligibilityBox, { backgroundColor: colors.background, borderColor: colors.border }]}>
            <Ionicons name="information-circle-outline" size={13} color={colors.textMuted} />
            <Text style={[styles.eligibilityText, { color: colors.textSecondary }]} numberOfLines={2}>
              {lang === "hi" ? item.eligibility_hi || item.eligibility_en : item.eligibility_en}
            </Text>
          </View>
        ) : null}

        <View style={styles.cardFooter}>
          <View style={styles.footerLeft}>
            <View style={[styles.categoryBadge, { backgroundColor: catColor + "15" }]}>
              <Text style={[styles.categoryText, { color: catColor }]}>{item.category}</Text>
            </View>
            {item.state && item.state !== "All India" ? (
              <View style={[styles.stateBadge, { backgroundColor: colors.saffron + "15" }]}>
                <Ionicons name="location-outline" size={10} color={colors.saffron} />
                <Text style={[styles.stateText, { color: colors.saffron }]} numberOfLines={1}>{item.state}</Text>
              </View>
            ) : null}
          </View>

          <View style={styles.footerRight}>
            <TouchableOpacity
              onPress={() => navigation.navigate("ScholarshipDetail", { scholarship: item })}
              style={[styles.detailBtn, { backgroundColor: colors.navyBlue + "15" }]}
            >
              <Ionicons name="arrow-forward" size={14} color={colors.navyBlue} />
            </TouchableOpacity>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={colors.navyBlue} />
          <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
            {lang === "hi" ? "लोड हो रहा है..." : "Loading..."}
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView edges={["top"]} style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.tricolorStrip}>
        <View style={[styles.stripPart, { backgroundColor: colors.saffron }]} />
        <View style={[styles.stripPart, { backgroundColor: colors.white }]} />
        <View style={[styles.stripPart, { backgroundColor: colors.green }]} />
      </View>

      <LinearGradient colors={[colors.headerGradientStart, colors.headerGradientEnd]} style={styles.header}>
        <View style={styles.headerRow}>
          <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={22} color="#FFF" />
          </TouchableOpacity>
          <View style={styles.headerTitleWrap}>
            <Text style={styles.headerTitle}>
              {lang === "hi" ? "छात्रवृत्ति" : "Scholarships"}
            </Text>
            <Text style={styles.headerCount}>{scholarships.length} {lang === "hi" ? "उपलब्ध" : "available"}</Text>
          </View>
          <TouchableOpacity
            style={styles.headerAction}
            onPress={() => navigation.navigate("ScholarshipCalendar")}
          >
            <Ionicons name="calendar" size={20} color="#FFF" />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.headerAction}
            onPress={() => navigation.navigate("ScholarshipProgress")}
          >
            <Ionicons name="trending-up" size={20} color="#FFF" />
          </TouchableOpacity>
        </View>
      </LinearGradient>

      <View style={[styles.searchBar, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Ionicons name="search" size={18} color={colors.textMuted} />
        <TextInput
          style={[styles.searchInput, { color: colors.text }]}
          placeholder={lang === "hi" ? "छात्रवृत्ति खोजें..." : "Search scholarships..."}
          placeholderTextColor={colors.textMuted}
          value={searchQuery}
          onChangeText={handleSearch}
        />
        {searchQuery !== "" && (
          <TouchableOpacity onPress={() => setSearchQuery("")}>
            <Ionicons name="close-circle" size={18} color={colors.textMuted} />
          </TouchableOpacity>
        )}
        <TouchableOpacity
          style={[styles.sortBtn, { backgroundColor: colors.navyBlue + "15" }]}
          onPress={() => setShowSortPicker(!showSortPicker)}
        >
          <Ionicons name="swap-vertical" size={16} color={colors.navyBlue} />
        </TouchableOpacity>
      </View>

      {showSortPicker && (
        <View style={[styles.sortPanel, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.sortRow}>
            {SORT_OPTIONS.map((opt) => (
              <TouchableOpacity
                key={opt.key}
                style={[styles.sortChip, sortBy === opt.key && { backgroundColor: colors.navyBlue }, { borderColor: colors.navyBlue }]}
                onPress={() => { setSortBy(opt.key); setShowSortPicker(false); }}
              >
                <Text style={[styles.sortChipText, { color: sortBy === opt.key ? "#FFF" : colors.navyBlue }]}>
                  {lang === "hi" ? opt.labelHi : opt.labelEn}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}

      <FlatList
        data={scholarships.filter((s) => {
          if (activeCategory === "All") return true;
          return s.category === activeCategory;
        })}
        keyExtractor={(item) => String(item.id)}
        renderItem={renderCard}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[colors.navyBlue]} />
        }
        ListHeaderComponent={() => (
          <View style={styles.chipContainer}>
            {CATEGORIES.map((cat) => (
              <TouchableOpacity
                key={cat.key}
                style={[styles.chip, activeCategory === cat.key && { backgroundColor: colors.navyBlue }, { borderColor: colors.navyBlue }]}
                onPress={() => setActiveCategory(cat.key)}
              >
                <Text style={[styles.chipText, { color: activeCategory === cat.key ? "#FFF" : colors.navyBlue }]}>
                  {lang === "hi" ? cat.labelHi : cat.labelEn}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        )}
        ListEmptyComponent={() => (
          <View style={styles.emptyBox}>
            <Ionicons name="school-outline" size={60} color={colors.textMuted} />
            <Text style={[styles.emptyTitle, { color: colors.text }]}>
              {lang === "hi" ? "कोई छात्रवृत्ति नहीं मिली" : "No scholarships found"}
            </Text>
            <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>
              {lang === "hi" ? "अलग फ़िल्टर आज़माएं" : "Try different filters"}
            </Text>
          </View>
        )}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  tricolorStrip: { flexDirection: "row", height: 20 },
  stripPart: { flex: 1 },
  header: { paddingTop: 0, paddingBottom: 12 },
  backButton: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: "rgba(255,255,255,0.15)",
    alignItems: "center", justifyContent: "center",
  },
  headerRow: {
    flexDirection: "row", alignItems: "center",
    paddingHorizontal: 16, paddingTop: 8, gap: 10,
  },
  headerTitleWrap: { flex: 1 },
  headerTitle: { color: "#fff", fontSize: 18, fontWeight: "800" },
  headerCount: { color: "rgba(255,255,255,0.7)", fontSize: 11 },
  headerAction: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: "rgba(255,255,255,0.15)",
    alignItems: "center", justifyContent: "center",
  },
  centered: { flex: 1, justifyContent: "center", alignItems: "center", gap: 12 },
  loadingText: { fontSize: 13, fontWeight: "500" },
  searchBar: {
    flexDirection: "row", alignItems: "center", margin: 12, marginBottom: 4,
    borderRadius: 10, paddingHorizontal: 12, paddingVertical: 8, borderWidth: 1, gap: 8,
  },
  searchInput: { flex: 1, fontSize: 13 },
  sortBtn: { width: 32, height: 32, borderRadius: 8, alignItems: "center", justifyContent: "center" },
  sortPanel: {
    marginHorizontal: 12, marginBottom: 8, borderRadius: 10, borderWidth: 1, padding: 8,
  },
  sortRow: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  sortChip: {
    paddingHorizontal: 12, paddingVertical: 6, borderRadius: 14, borderWidth: 1,
  },
  sortChipText: { fontSize: 11, fontWeight: "600" },
  chipContainer: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 8 },
  chip: {
    paddingHorizontal: 14, paddingVertical: 7, borderRadius: 18, borderWidth: 1,
  },
  chipText: { fontSize: 12, fontWeight: "600" },
  listContent: { padding: 12, paddingBottom: 100 },
  card: {
    borderRadius: 14, padding: 14, marginBottom: 12, borderWidth: 1,
    elevation: 2, shadowColor: "#000", shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08, shadowRadius: 8,
  },
  cardTop: {
    flexDirection: "row", justifyContent: "space-between",
    alignItems: "center", marginBottom: 10,
  },
  typeBadge: {
    flexDirection: "row", alignItems: "center", gap: 4,
    paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8,
  },
  typeText: { fontSize: 10, fontWeight: "700" },
  statusBadge: {
    flexDirection: "row", alignItems: "center", gap: 4,
    paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8,
  },
  statusDot: { width: 6, height: 6, borderRadius: 3 },
  statusText: { fontSize: 10, fontWeight: "700" },
  cardTitle: { fontSize: 15, fontWeight: "700", marginBottom: 8, lineHeight: 20 },
  cardRow: { flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 4 },
  cardProvider: { fontSize: 12, flex: 1 },
  cardAmount: { fontSize: 14, fontWeight: "700" },
  datesRow: {
    flexDirection: "row", gap: 16, marginTop: 8, paddingTop: 8, borderTopWidth: 0.5,
  },
  dateItem: { flexDirection: "row", alignItems: "center", gap: 4 },
  dateText: { fontSize: 11, fontWeight: "500" },
  eligibilityBox: {
    flexDirection: "row", alignItems: "flex-start", gap: 6,
    marginTop: 10, padding: 10, borderRadius: 10, borderWidth: 0.5,
  },
  eligibilityText: { fontSize: 11, flex: 1, lineHeight: 16 },
  cardFooter: {
    flexDirection: "row", justifyContent: "space-between",
    alignItems: "center", marginTop: 10,
  },
  footerLeft: { flexDirection: "row", alignItems: "center", gap: 6, flex: 1 },
  footerRight: { flexDirection: "row", gap: 6 },
  categoryBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  categoryText: { fontSize: 10, fontWeight: "700" },
  stateBadge: {
    flexDirection: "row", alignItems: "center", gap: 3,
    paddingHorizontal: 6, paddingVertical: 3, borderRadius: 8,
  },
  stateText: { fontSize: 9, fontWeight: "600" },
  detailBtn: {
    width: 32, height: 32, borderRadius: 16,
    alignItems: "center", justifyContent: "center",
  },
  emptyBox: { alignItems: "center", paddingVertical: 60, gap: 12 },
  emptyTitle: { fontSize: 16, fontWeight: "700" },
  emptySubtitle: { fontSize: 13 },
});

export default ScholarshipListingScreen;
