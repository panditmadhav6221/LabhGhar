import React, { useState, useEffect, useContext, useCallback } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  RefreshControl,
  Dimensions,
  ActivityIndicator,
  Linking,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { ThemeContext } from "../context/ThemeContext";
import { LanguageContext } from "../context/LanguageContext";
import { AuthContext } from "../context/AuthContext";
import { getSchemes, getGovtUpdates } from "../api/client";

const { width } = Dimensions.get("window");

const POPULAR_JOBS = [
  { id: "ssc", icon: "document-text", color: "#138808", titleHi: "SSC", titleEn: "SSC", descHi: "Staff Selection Commission", descEn: "Staff Selection Commission" },
  { id: "upsc", icon: "shield-checkmark", color: "#000080", titleHi: "UPSC", titleEn: "UPSC", descHi: "Union Public Service Commission", descEn: "Union Public Service Commission" },
  { id: "railway", icon: "train", color: "#E91E63", titleHi: "Railway", titleEn: "Railway", descHi: "RRB Recruitment", descEn: "RRB Recruitment" },
  { id: "banking", icon: "business", color: "#FF9933", titleHi: "Banking", titleEn: "Banking", descHi: "IBPS / SBI Recruitment", descEn: "IBPS / SBI Recruitment" },
];

const FALLBACK_SCHEMES = [
  { id: 1, title: "PM Kisan Samman Nidhi", title_hi: "पीएम किसान सम्मान निधि", benefit: "Rs 6000/year", benefit_hi: "₹6000 वार्षिक", department: "Agriculture", category: "Farmer", schemeType: "Subsidy" },
  { id: 2, title: "Ayushman Bharat PMJAY", title_hi: "आयुष्मान भारत पीएमजेएवाई", benefit: "Rs 5 Lakh Health Cover", benefit_hi: "₹5 लाख स्वास्थ्य कवर", department: "Health", category: "BPL", schemeType: "Insurance" },
  { id: 3, title: "PM Awas Yojana", title_hi: "पीएम आवास योजना", benefit: "Rs 2.67 Lakh Subsidy", benefit_hi: "₹2.67 लाख सब्सिडी", department: "Housing", category: "Urban Poor", schemeType: "Subsidy" },
  { id: 4, title: "Sukanya Samriddhi Yojana", title_hi: "सुकन्या समृद्धि योजना", benefit: "8.2% Interest Rate", benefit_hi: "8.2% ब्याज दर", department: "Finance", category: "Girl Child", schemeType: "Savings" },
  { id: 5, title: "PM Mudra Yojana", title_hi: "पीएम मुद्रा योजना", benefit: "Loan up to Rs 10 Lakh", benefit_hi: "₹10 लाख तक ऋण", department: "Finance", category: "Entrepreneur", schemeType: "Loan" },
];

const FALLBACK_UPDATES = [
  { id: 1, type: "result", title_hi: "SSC CGL 2025 Final Result", title_en: "SSC CGL 2025 Final Result", date: "2025-06-20", source: "SSC", link: "https://ssc.nic.in" },
  { id: 2, type: "admit", title_hi: "UPSC Civil Services Prelims Admit Card", title_en: "UPSC Civil Services Prelims Admit Card", date: "2025-06-22", source: "UPSC", link: "https://upsc.gov.in" },
  { id: 3, type: "answer", title_hi: "IBPS PO Mains Answer Key 2025", title_en: "IBPS PO Mains Answer Key 2025", date: "2025-06-19", source: "IBPS", link: "https://ibps.in" },
];

export default function DashboardScreen({ navigation }) {
  const { colors } = useContext(ThemeContext);
  const { lang } = useContext(LanguageContext);
  const { user, token } = useContext(AuthContext);

  const [trendingSchemes, setTrendingSchemes] = useState([]);
  const [popularJobs, setPopularJobs] = useState(POPULAR_JOBS);
  const [recentSearches, setRecentSearches] = useState([]);
  const [todayUpdates, setTodayUpdates] = useState([]);
  const [stats, setStats] = useState({ totalSchemes: 0, totalUpdates: 0 });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const isToday = (dateStr) => {
    if (!dateStr) return false;
    const today = new Date().toISOString().split("T")[0];
    return dateStr === today;
  };

  const fetchDashboardData = useCallback(async (showRefresh = false) => {
    if (showRefresh) setRefreshing(true);
    else setLoading(true);

    try {
      const [schemesRes, updatesRes, recentSearchesRaw] = await Promise.allSettled([
        getSchemes({}, token || ""),
        getGovtUpdates(),
        AsyncStorage.getItem("recentSearches"),
      ]);

      let schemes = [];
      if (schemesRes.status === "fulfilled") {
        const res = schemesRes.value;
        schemes = Array.isArray(res) ? res : res?.schemes || [];
      }
      if (schemes.length === 0) schemes = FALLBACK_SCHEMES;

      const trending = [...schemes]
        .sort((a, b) => (b.id || 0) - (a.id || 0))
        .slice(0, 5);

      let updates = [];
      let totalUpdates = 0;
      if (updatesRes.status === "fulfilled") {
        const res = updatesRes.value;
        const allUpdates = res?.updates || [];
        totalUpdates = allUpdates.length;
        updates = allUpdates.filter((u) => isToday(u.date));
      }
      if (updates.length === 0 && totalUpdates === 0) {
        updates = FALLBACK_UPDATES;
        totalUpdates = FALLBACK_UPDATES.length;
      }

      let searches = [];
      if (recentSearchesRaw.status === "fulfilled" && recentSearchesRaw.value) {
        try {
          searches = JSON.parse(recentSearchesRaw.value);
        } catch (e) {
          searches = [];
        }
      }

      setTrendingSchemes(trending);
      setTodayUpdates(updates.length > 0 ? updates : FALLBACK_UPDATES);
      setRecentSearches(Array.isArray(searches) ? searches.slice(0, 10) : []);
      setStats({ totalSchemes: schemes.length || FALLBACK_SCHEMES.length, totalUpdates });
    } catch (err) {
      setTrendingSchemes(FALLBACK_SCHEMES);
      setTodayUpdates(FALLBACK_UPDATES);
      setStats({ totalSchemes: FALLBACK_SCHEMES.length, totalUpdates: FALLBACK_UPDATES.length });
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [token]);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  const onRefresh = useCallback(() => {
    fetchDashboardData(true);
  }, [fetchDashboardData]);

  const removeRecentSearch = async (index) => {
    try {
      const updated = recentSearches.filter((_, i) => i !== index);
      setRecentSearches(updated);
      await AsyncStorage.setItem("recentSearches", JSON.stringify(updated));
    } catch (e) {}
  };

  const getUpdateTypeColor = (type) => {
    switch (type) {
      case "result": return "#138808";
      case "admit": return "#000080";
      case "answer": return "#FF9933";
      case "cutOff": return "#E91E63";
      case "exam": return "#9C27B0";
      case "interview": return "#E91E63";
      default: return colors.navyBlue;
    }
  };

  const getUpdateTypeIcon = (type) => {
    switch (type) {
      case "result": return "trophy";
      case "admit": return "document-text";
      case "answer": return "document";
      case "cutOff": return "stats-chart";
      case "exam": return "school";
      case "interview": return "people";
      default: return "newspaper";
    }
  };

  const renderTrendingCard = (item, index) => {
    const title = lang === "hi" ? (item.title_hi || item.title) : item.title;
    const benefit = lang === "hi" ? (item.benefit_hi || item.benefit) : item.benefit;

    return (
      <TouchableOpacity
        key={item.id || index}
        style={[styles.trendingCard, { backgroundColor: colors.card, borderColor: colors.border }]}
        activeOpacity={0.7}
        onPress={() => navigation.navigate("SchemeDetail", { scheme: item })}
      >
        <View style={[styles.trendingIndex, { backgroundColor: colors.saffron }]}>
          <Text style={styles.trendingIndexText}>{index + 1}</Text>
        </View>
        <View style={styles.trendingInfo}>
          <Text style={[styles.trendingTitle, { color: colors.text }]} numberOfLines={1}>{title}</Text>
          <Text style={[styles.trendingBenefit, { color: colors.green }]} numberOfLines={1}>{benefit}</Text>
          <View style={styles.trendingMeta}>
            <View style={[styles.trendingDeptBadge, { backgroundColor: colors.navyBlue + "15" }]}>
              <Text style={[styles.trendingDeptText, { color: colors.navyBlue }]}>{item.department}</Text>
            </View>
            <Text style={[styles.trendingCategory, { color: colors.textMuted }]}>{item.category}</Text>
          </View>
        </View>
        <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
      </TouchableOpacity>
    );
  };

  const renderJobCard = (item) => {
    return (
      <TouchableOpacity
        key={item.id}
        style={[styles.jobCard, { backgroundColor: colors.card, borderColor: colors.border }]}
        activeOpacity={0.7}
        onPress={() => navigation.navigate("Search", { searchType: item.id })}
      >
        <View style={[styles.jobIconWrap, { backgroundColor: item.color + "15" }]}>
          <Ionicons name={item.icon} size={24} color={item.color} />
        </View>
        <Text style={[styles.jobTitle, { color: colors.text }]}>
          {lang === "hi" ? item.titleHi : item.titleEn}
        </Text>
        <Text style={[styles.jobDesc, { color: colors.textMuted }]} numberOfLines={1}>
          {lang === "hi" ? item.descHi : item.descEn}
        </Text>
      </TouchableOpacity>
    );
  };

  const renderUpdateCard = (item) => {
    const title = lang === "hi" ? (item.title_hi || item.title) : (item.title_en || item.title);
    const typeColor = getUpdateTypeColor(item.type);
    const typeIcon = getUpdateTypeIcon(item.type);

    return (
      <TouchableOpacity
        key={item.id}
        style={[styles.updateCard, { backgroundColor: colors.card, borderColor: colors.border }]}
        activeOpacity={0.7}
        onPress={() => item.link && Linking.openURL(item.link)}
      >
        <View style={[styles.updateIconWrap, { backgroundColor: typeColor + "15" }]}>
          <Ionicons name={typeIcon} size={20} color={typeColor} />
        </View>
        <View style={styles.updateInfo}>
          <Text style={[styles.updateTitle, { color: colors.text }]} numberOfLines={2}>{title}</Text>
          <View style={styles.updateMeta}>
            <Text style={[styles.updateSource, { color: typeColor }]}>{item.source}</Text>
            <Text style={[styles.updateDate, { color: colors.textMuted }]}>{item.date}</Text>
          </View>
        </View>
        <Ionicons name="open-outline" size={16} color={colors.textMuted} />
      </TouchableOpacity>
    );
  };

  const renderSearchChip = (search, index) => {
    const label = typeof search === "string" ? search : search?.query || search?.text || "";
    if (!label) return null;

    return (
      <View key={index} style={[styles.searchChip, { backgroundColor: colors.navyBlue + "12", borderColor: colors.navyBlue + "25" }]}>
        <TouchableOpacity
          style={styles.searchChipContent}
          onPress={() => navigation.navigate("Search", { query: label })}
          activeOpacity={0.6}
        >
          <Ionicons name="time-outline" size={14} color={colors.navyBlue} />
          <Text style={[styles.searchChipText, { color: colors.navyBlue }]} numberOfLines={1}>{label}</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => removeRecentSearch(index)} style={styles.chipRemove}>
          <Ionicons name="close-circle" size={16} color={colors.textMuted} />
        </TouchableOpacity>
      </View>
    );
  };

  const SectionHeader = ({ title, onViewAll, viewAllLabel }) => (
    <View style={styles.sectionHeader}>
      <View style={styles.sectionTitleRow}>
        <View style={[styles.sectionDot, { backgroundColor: colors.saffron }]} />
        <Text style={[styles.sectionTitle, { color: colors.text }]}>{title}</Text>
      </View>
      {onViewAll && (
        <TouchableOpacity onPress={onViewAll} activeOpacity={0.6}>
          <Text style={[styles.viewAllText, { color: colors.navyBlue }]}>
            {viewAllLabel || (lang === "hi" ? "सभी देखें" : "View All")}
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );

  if (loading) {
    return (
      <SafeAreaView edges={["top"]} style={[styles.container, { backgroundColor: colors.background }]}>
        <StatusBar barStyle="light-content" backgroundColor={colors.navyBlue} />
        <View style={styles.tricolorStrip}>
          <View style={[styles.stripPart, { backgroundColor: colors.saffron }]} />
          <View style={[styles.stripPart, { backgroundColor: colors.white || "#FFFFFF" }]} />
          <View style={[styles.stripPart, { backgroundColor: colors.green }]} />
        </View>
        <LinearGradient colors={[colors.headerGradientStart, colors.headerGradientEnd]} style={styles.header}>
          <Text style={styles.headerTitle}>{lang === "hi" ? "डैशबोर्ड" : "Dashboard"}</Text>
        </LinearGradient>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.navyBlue} />
          <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
            {lang === "hi" ? "डेटा लोड हो रहा है..." : "Loading data..."}
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView edges={["top"]} style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar barStyle="light-content" backgroundColor={colors.navyBlue} />

      <View style={styles.tricolorStrip}>
        <View style={[styles.stripPart, { backgroundColor: colors.saffron }]} />
        <View style={[styles.stripPart, { backgroundColor: colors.white || "#FFFFFF" }]} />
        <View style={[styles.stripPart, { backgroundColor: colors.green }]} />
      </View>

      <LinearGradient colors={[colors.headerGradientStart, colors.headerGradientEnd]} style={styles.header}>
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.headerTitle}>{lang === "hi" ? "डैशबोर्ड" : "Dashboard"}</Text>
            <Text style={styles.headerSubtitle}>
              {lang === "hi" ? "सरकारी योजनाएं और अपडेट" : "Schemes & Updates"}
            </Text>
          </View>
          <TouchableOpacity
            style={styles.headerActionBtn}
            onPress={() => navigation.navigate("Notifications")}
            activeOpacity={0.7}
          >
            <Ionicons name="notifications" size={20} color="#FFF" />
          </TouchableOpacity>
        </View>
      </LinearGradient>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[colors.navyBlue]}
            tintColor={colors.navyBlue}
          />
        }
      >
        <View style={[styles.welcomeCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.welcomeRow}>
            <View style={[styles.welcomeIconWrap, { backgroundColor: colors.saffron + "20" }]}>
              <Ionicons name="hand-right" size={22} color={colors.saffron} />
            </View>
            <View style={styles.welcomeTextContainer}>
              <Text style={[styles.welcomeText, { color: colors.text }]}>
                {lang === "hi" ? "नमस्ते" : "Welcome"}, {user ? (user.name || "").split(" ")[0] : lang === "hi" ? "नागरिक" : "Citizen"}!
              </Text>
              <Text style={[styles.welcomeSub, { color: colors.textSecondary }]}>
                {lang === "hi" ? "आज का सारांश" : "Today's Summary"}
              </Text>
            </View>
          </View>

          <View style={styles.statsRow}>
            <View style={[styles.statBox, { backgroundColor: colors.navyBlue + "10", borderColor: colors.navyBlue + "20" }]}>
              <Ionicons name="folder-open" size={18} color={colors.navyBlue} />
              <Text style={[styles.statValue, { color: colors.navyBlue }]}>{stats.totalSchemes}</Text>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>{lang === "hi" ? "योजनाएं" : "Schemes"}</Text>
            </View>
            <View style={[styles.statBox, { backgroundColor: colors.green + "10", borderColor: colors.green + "20" }]}>
              <Ionicons name="newspaper" size={18} color={colors.green} />
              <Text style={[styles.statValue, { color: colors.green }]}>{stats.totalUpdates}</Text>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>{lang === "hi" ? "अपडेट" : "Updates"}</Text>
            </View>
            <View style={[styles.statBox, { backgroundColor: colors.saffron + "10", borderColor: colors.saffron + "20" }]}>
              <Ionicons name="bookmark" size={18} color={colors.saffron} />
              <Text style={[styles.statValue, { color: colors.saffron }]}>{recentSearches.length}</Text>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>{lang === "hi" ? "खोजें" : "Searches"}</Text>
            </View>
          </View>
        </View>

        <SectionHeader
          title={lang === "hi" ? "ट्रेंडिंग योजनाएं" : "Trending Schemes"}
          onViewAll={() => navigation.navigate("SchemeList")}
        />
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.trendingScroll}
        >
          {trendingSchemes.map((item, index) => renderTrendingCard(item, index))}
        </ScrollView>

        <SectionHeader
          title={lang === "hi" ? "लोकप्रिय भर्तियां" : "Popular Jobs"}
          onViewAll={() => navigation.navigate("Search")}
        />
        <View style={styles.jobsGrid}>
          {popularJobs.map((job) => renderJobCard(job))}
        </View>

        <SectionHeader
          title={lang === "hi" ? "आज के अपडेट" : "Today's Updates"}
          onViewAll={() => navigation.navigate("GovtUpdates")}
        />
        {todayUpdates.length > 0 ? (
          todayUpdates.slice(0, 5).map((item) => renderUpdateCard(item))
        ) : (
          <View style={[styles.emptySection, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Ionicons name="checkmark-circle" size={32} color={colors.green} />
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
              {lang === "hi" ? "आज कोई नया अपडेट नहीं" : "No new updates today"}
            </Text>
          </View>
        )}

        <SectionHeader
          title={lang === "hi" ? "हाल की खोजें" : "Recent Searches"}
          viewAllLabel=""
        />
        {recentSearches.length > 0 ? (
          <View style={styles.searchChipsContainer}>
            {recentSearches.map((search, index) => renderSearchChip(search, index))}
          </View>
        ) : (
          <View style={[styles.emptySection, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Ionicons name="search-outline" size={32} color={colors.textMuted} />
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
              {lang === "hi" ? "अभी तक कोई खोज नहीं" : "No searches yet"}
            </Text>
          </View>
        )}

        <View style={[styles.footerCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Ionicons name="shield-checkmark" size={16} color={colors.green} />
          <Text style={[styles.footerText, { color: colors.textMuted }]}>
            {lang === "hi" ? "भारत सरकार की योजनाएं - विश्वसनीय स्रोत" : "Government of India Schemes - Trusted Source"}
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },

  tricolorStrip: { flexDirection: "row", height: 24 },
  stripPart: { flex: 1 },

  header: { paddingTop: 4, paddingBottom: 16, paddingHorizontal: 20 },
  headerRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  headerTitle: { fontSize: 20, fontWeight: "800", color: "#FFFFFF", letterSpacing: 0.5 },
  headerSubtitle: { fontSize: 11, color: "rgba(255,255,255,0.7)", marginTop: 2 },
  headerActionBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.15)",
    alignItems: "center",
    justifyContent: "center",
  },

  loadingContainer: { flex: 1, alignItems: "center", justifyContent: "center", gap: 12 },
  loadingText: { fontSize: 14, fontWeight: "600" },

  scrollContent: { paddingHorizontal: 20, paddingBottom: 40 },

  welcomeCard: {
    borderRadius: 14,
    padding: 16,
    marginTop: 16,
    borderWidth: 1,
    elevation: 2,
  },
  welcomeRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  welcomeIconWrap: { width: 42, height: 42, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  welcomeTextContainer: { flex: 1 },
  welcomeText: { fontSize: 17, fontWeight: "700" },
  welcomeSub: { fontSize: 12, marginTop: 2 },

  statsRow: {
    flexDirection: "row",
    gap: 10,
    marginTop: 14,
  },
  statBox: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    gap: 4,
  },
  statValue: { fontSize: 18, fontWeight: "800" },
  statLabel: { fontSize: 10, fontWeight: "600" },

  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 24,
    marginBottom: 12,
  },
  sectionTitleRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  sectionDot: { width: 6, height: 6, borderRadius: 3 },
  sectionTitle: { fontSize: 16, fontWeight: "700" },
  viewAllText: { fontSize: 12, fontWeight: "600" },

  trendingScroll: { gap: 12, paddingBottom: 4 },
  trendingCard: {
    width: width * 0.65,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    elevation: 2,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  trendingIndex: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  trendingIndexText: { fontSize: 12, fontWeight: "800", color: "#FFF" },
  trendingInfo: { flex: 1 },
  trendingTitle: { fontSize: 13, fontWeight: "700", marginBottom: 2 },
  trendingBenefit: { fontSize: 11, fontWeight: "600", marginBottom: 6 },
  trendingMeta: { flexDirection: "row", alignItems: "center", gap: 6 },
  trendingDeptBadge: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 },
  trendingDeptText: { fontSize: 9, fontWeight: "700" },
  trendingCategory: { fontSize: 9 },

  jobsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  jobCard: {
    width: "48%",
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    elevation: 2,
    alignItems: "center",
  },
  jobIconWrap: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  jobTitle: { fontSize: 13, fontWeight: "700", marginBottom: 2 },
  jobDesc: { fontSize: 10, textAlign: "center" },

  updateCard: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    elevation: 2,
    gap: 12,
  },
  updateIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  updateInfo: { flex: 1 },
  updateTitle: { fontSize: 13, fontWeight: "700", marginBottom: 4 },
  updateMeta: { flexDirection: "row", alignItems: "center", gap: 8 },
  updateSource: { fontSize: 10, fontWeight: "700" },
  updateDate: { fontSize: 10 },

  searchChipsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  searchChip: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 20,
    borderWidth: 1,
    overflow: "hidden",
  },
  searchChipContent: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 8,
    gap: 6,
  },
  searchChipText: { fontSize: 12, fontWeight: "600", maxWidth: 140 },
  chipRemove: {
    paddingHorizontal: 8,
    paddingVertical: 8,
  },

  emptySection: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingVertical: 20,
    borderRadius: 14,
    borderWidth: 1,
  },
  emptyText: { fontSize: 13, fontWeight: "600" },

  footerCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginTop: 24,
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 1,
  },
  footerText: { fontSize: 11, fontWeight: "500" },
});
