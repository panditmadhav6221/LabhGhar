import React, { useState, useEffect, useContext } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import Ionicons from "@expo/vector-icons";
import { ThemeContext } from "../context/ThemeContext";
import { LanguageContext } from "../context/LanguageContext";
import { AuthContext } from "../context/AuthContext";
import { getScholarships, toggleScholarshipApply } from "../api/client";

const TABS = ["All", "General", "SC/ST", "Minority", "Women", "Technical"];

const SORT_OPTIONS = ["deadline", "amount"];

export default function ScholarshipTrackerScreen({ navigation }) {
  const { colors } = useContext(ThemeContext);
  const { lang } = useContext(LanguageContext);
  const { token } = useContext(AuthContext);
  const [scholarships, setScholarships] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("All");
  const [sortBy, setSortBy] = useState("deadline");

  useEffect(() => {
    loadScholarships();
  }, [activeTab]);

  const loadScholarships = async () => {
    try {
      setLoading(true);
      const data = await getScholarships(activeTab, token);
      setScholarships(data);
    } catch (e) {
      console.log("Load scholarships error:", e);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleApply = async (id) => {
    try {
      await toggleScholarshipApply(id, token);
      loadScholarships();
    } catch (e) {
      console.log("Toggle apply error:", e);
    }
  };

  const getDaysRemaining = (deadline) => {
    const now = new Date();
    const dl = new Date(deadline);
    const diff = Math.ceil((dl - now) / (1000 * 60 * 60 * 24));
    return diff;
  };

  const parseAmount = (amount) => {
    const match = amount.match(/[\d,]+/);
    if (!match) return 0;
    return parseInt(match[0].replace(/,/g, ""), 10);
  };

  const getFilteredScholarships = () => {
    let list = [...scholarships];

    if (sortBy === "deadline") {
      list.sort((a, b) => new Date(a.deadline) - new Date(b.deadline));
    } else if (sortBy === "amount") {
      list.sort((a, b) => parseAmount(b.amount) - parseAmount(a.amount));
    }

    return list;
  };

  const getAppliedCount = () => {
    return scholarships.filter((s) => s.is_applied).length;
  };

  const getDeadlineColor = (days) => {
    if (days < 0) return "#B0BEC5";
    if (days < 7) return "#F44336";
    if (days < 30) return "#FF9800";
    return "#4CAF50";
  };

  const getDeadlineLabel = (days) => {
    if (days < 0) return lang === "hi" ? "समाप्त" : "Expired";
    if (days === 0) return lang === "hi" ? "आज" : "Today";
    return `${days} ${lang === "hi" ? "दिन शेष" : "days left"}`;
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

  const filtered = getFilteredScholarships();

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <StatusBar barStyle="light-content" backgroundColor={colors.navyBlue} />
      <View style={styles.tricolorStrip}>
        <View style={[styles.stripPart, { backgroundColor: colors.saffron }]} />
        <View style={[styles.stripPart, { backgroundColor: colors.white }]} />
        <View style={[styles.stripPart, { backgroundColor: colors.green }]} />
      </View>
      <LinearGradient
        colors={[colors.headerGradientStart, colors.headerGradientEnd]}
        style={styles.header}
      >
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color="#FFF" />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Ionicons name="school" size={32} color="#FFF" />
          <Text style={styles.headerTitle}>
            {lang === "hi" ? "छात्रवृत्ति ट्रैकर" : "Scholarship Tracker"}
          </Text>
          <Text style={styles.headerSub}>
            {getAppliedCount()} / {scholarships.length}{" "}
            {lang === "hi" ? "आवेदित" : "Applied"}
          </Text>
        </View>
      </LinearGradient>

      <View style={[styles.statsRow, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <View style={[styles.statItem, { borderRightColor: colors.border }]}>
          <Ionicons name="document-text" size={18} color={colors.navyBlue} />
          <Text style={[styles.statNum, { color: colors.navyBlue }]}>{scholarships.length}</Text>
          <Text style={[styles.statLabel, { color: colors.textMuted }]}>{lang === "hi" ? "कुल" : "Total"}</Text>
        </View>
        <View style={[styles.statItem, { borderRightColor: colors.border }]}>
          <Ionicons name="checkmark-circle" size={18} color="#4CAF50" />
          <Text style={[styles.statNum, { color: "#4CAF50" }]}>{getAppliedCount()}</Text>
          <Text style={[styles.statLabel, { color: colors.textMuted }]}>{lang === "hi" ? "आवेदित" : "Applied"}</Text>
        </View>
        <View style={[styles.statItem, { borderRightColor: colors.border }]}>
          <Ionicons name="hourglass" size={18} color="#FF9800" />
          <Text style={[styles.statNum, { color: "#FF9800" }]}>
            {scholarships.filter((s) => getDaysRemaining(s.deadline) < 7 && getDaysRemaining(s.deadline) >= 0).length}
          </Text>
          <Text style={[styles.statLabel, { color: colors.textMuted }]}>{lang === "hi" ? "शीघ्र" : "Urgent"}</Text>
        </View>
        <View style={styles.statItem}>
          <Ionicons name="swap-vertical" size={18} color={colors.navyBlue} />
          <Text style={[styles.statNum, { color: colors.navyBlue, fontSize: 12 }]}>
            {sortBy === "deadline" ? (lang === "hi" ? "तिथि" : "Date") : (lang === "hi" ? "राशि" : "Amount")}
          </Text>
          <Text style={[styles.statLabel, { color: colors.textMuted }]}>{lang === "hi" ? "क्रम" : "Sort"}</Text>
        </View>
      </View>

      <View style={styles.tabContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabScroll}>
          {TABS.map((tab) => {
            const isActive = activeTab === tab;
            return (
              <TouchableOpacity
                key={tab}
                style={[styles.tab, isActive && { backgroundColor: colors.navyBlue }]}
                onPress={() => setActiveTab(tab)}
                activeOpacity={0.7}
              >
                <Text style={[styles.tabText, isActive && { color: "#FFF" }, !isActive && { color: colors.textSecondary }]}>
                  {tab}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
        <TouchableOpacity
          style={styles.sortBtn}
          onPress={() => {
            const next = sortBy === "deadline" ? "amount" : "deadline";
            setSortBy(next);
          }}
        >
          <Ionicons name="swap-vertical" size={16} color={colors.navyBlue} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {loading ? (
          <View style={[styles.emptyBox, { backgroundColor: colors.card }]}>
            <Text style={{ color: colors.textMuted }}>{lang === "hi" ? "लोड हो रहा है..." : "Loading..."}</Text>
          </View>
        ) : filtered.length === 0 ? (
          <View style={[styles.emptyBox, { backgroundColor: colors.card }]}>
            <Ionicons name="search" size={50} color={colors.textMuted} />
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
              {lang === "hi"
                ? "इस श्रेणी में कोई छात्रवृत्ति नहीं मिली"
                : "No scholarships found in this category"}
            </Text>
          </View>
        ) : (
          filtered.map((scholarship) => {
            const days = getDaysRemaining(scholarship.deadline);
            const deadlineColor = getDeadlineColor(days);
            const isApplied = !!scholarship.is_applied;
            const catColor = getCategoryColor(scholarship.category);

            return (
              <View
                key={scholarship.id}
                style={[styles.card, { backgroundColor: colors.card, borderColor: deadlineColor + "30" }]}
              >
                <TouchableOpacity
                  style={{ flex: 1 }}
                  onPress={() => navigation.navigate("ScholarshipDetail", { scholarship })}
                  activeOpacity={0.7}
                >
                <View style={styles.cardTop}>
                  <View style={[styles.categoryBadge, { backgroundColor: catColor + "18" }]}>
                    <Text style={[styles.categoryText, { color: catColor }]}>{scholarship.category}</Text>
                  </View>
                  <View style={[styles.deadlineBadge, { backgroundColor: deadlineColor + "18" }]}>
                    <Ionicons name="time-outline" size={12} color={deadlineColor} />
                    <Text style={[styles.deadlineText, { color: deadlineColor }]}>
                      {getDeadlineLabel(days)}
                    </Text>
                  </View>
                </View>

                <Text style={[styles.cardTitle, { color: colors.text }]}>
                  {lang === "hi" ? scholarship.nameHi : scholarship.nameEn}
                </Text>

                <View style={styles.cardRow}>
                  <Ionicons name="business-outline" size={14} color={colors.textMuted} />
                  <Text style={[styles.cardProvider, { color: colors.textSecondary }]}>
                    {lang === "hi" ? scholarship.providerHi : scholarship.providerEn}
                  </Text>
                </View>

                <View style={styles.cardRow}>
                  <Ionicons name="cash-outline" size={14} color="#4CAF50" />
                  <Text style={[styles.cardAmount, { color: "#4CAF50" }]}>{scholarship.amount}</Text>
                </View>

                <View style={styles.cardRow}>
                  <Ionicons name="calendar-outline" size={14} color={deadlineColor} />
                  <Text style={[styles.cardDeadline, { color: deadlineColor }]}>
                    {lang === "hi" ? "समय सीमा" : "Deadline"}: {scholarship.deadline}
                  </Text>
                </View>

                <View style={[styles.eligibilityBox, { backgroundColor: colors.background, borderColor: colors.border }]}>
                  <Ionicons name="information-circle-outline" size={14} color={colors.textMuted} />
                  <Text style={[styles.eligibilityText, { color: colors.textSecondary }]}>
                    {lang === "hi" ? scholarship.eligibilityHi : scholarship.eligibilityEn}
                  </Text>
                </View>

                <View style={styles.cardBottom}>
                  <View style={[styles.statusBadge, { backgroundColor: scholarship.status === "Closing Soon" ? "#FF980020" : "#4CAF5020" }]}>
                    <View style={[styles.statusDot, { backgroundColor: scholarship.status === "Closing Soon" ? "#FF9800" : "#4CAF50" }]} />
                    <Text style={[styles.statusText, { color: scholarship.status === "Closing Soon" ? "#FF9800" : "#4CAF50" }]}>
                      {scholarship.status}
                    </Text>
                  </View>

                  <TouchableOpacity
                    style={[styles.applyBtn, isApplied && { backgroundColor: "#4CAF50" }]}
                    onPress={() => handleToggleApply(scholarship.id)}
                    activeOpacity={0.7}
                  >
                    <Ionicons
                      name={isApplied ? "checkmark-circle" : "checkmark-circle-outline"}
                      size={16}
                      color="#FFF"
                    />
                    <Text style={styles.applyBtnText}>
                      {isApplied
                        ? lang === "hi" ? "आवेदित" : "Applied"
                        : lang === "hi" ? "आवेदन करें" : "Apply"}
                    </Text>
                  </TouchableOpacity>
                </View>
                </TouchableOpacity>
              </View>
            );
          })
        )}

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  tricolorStrip: { flexDirection: "row", height: 24 },
  stripPart: { flex: 1 },
  header: { paddingTop: 4, paddingBottom: 20, paddingHorizontal: 20 },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },
  headerCenter: { alignItems: "center" },
  headerTitle: { fontSize: 24, fontWeight: "bold", color: "#FFF", marginTop: 4 },
  headerSub: { fontSize: 14, color: "rgba(255,255,255,0.7)", marginTop: 4 },
  statsRow: {
    flexDirection: "row",
    paddingVertical: 12,
    borderBottomWidth: 0.5,
  },
  statItem: {
    flex: 1,
    alignItems: "center",
    gap: 2,
    borderRightWidth: 0.5,
  },
  statNum: { fontSize: 18, fontWeight: "700" },
  statLabel: { fontSize: 10, fontWeight: "500" },
  tabContainer: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  tabScroll: { gap: 8, flex: 1 },
  tab: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: "rgba(0,0,0,0.05)",
  },
  tabText: { fontSize: 13, fontWeight: "600" },
  sortBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(0,0,128,0.08)",
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 8,
  },
  scrollContent: { padding: 16 },
  emptyBox: {
    borderRadius: 16,
    padding: 40,
    alignItems: "center",
    gap: 12,
    marginTop: 40,
  },
  emptyText: { fontSize: 14, textAlign: "center", lineHeight: 22 },
  card: {
    borderRadius: 14,
    padding: 16,
    marginBottom: 14,
    borderWidth: 0.5,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
  },
  cardTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  categoryBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  categoryText: { fontSize: 11, fontWeight: "700" },
  deadlineBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
  },
  deadlineText: { fontSize: 11, fontWeight: "600" },
  cardTitle: { fontSize: 16, fontWeight: "700", marginBottom: 8 },
  cardRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 4,
  },
  cardProvider: { fontSize: 13 },
  cardAmount: { fontSize: 14, fontWeight: "700" },
  cardDeadline: { fontSize: 13, fontWeight: "600" },
  eligibilityBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 10,
    marginBottom: 12,
    padding: 10,
    borderRadius: 10,
    borderWidth: 0.5,
  },
  eligibilityText: { fontSize: 12, flex: 1 },
  cardBottom: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
  },
  statusDot: { width: 6, height: 6, borderRadius: 3 },
  statusText: { fontSize: 11, fontWeight: "600" },
  applyBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#607D8B",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
  },
  applyBtnText: { color: "#FFF", fontSize: 13, fontWeight: "600" },
});
