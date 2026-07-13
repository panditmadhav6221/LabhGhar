import React, { useState, useEffect, useContext, useCallback } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { ThemeContext } from "../context/ThemeContext";
import { LanguageContext } from "../context/LanguageContext";
import { AuthContext } from "../context/AuthContext";
import { getSchemes } from "../api/client";

export default function EligibilityCheckerScreen({ navigation }) {
  const { colors } = useContext(ThemeContext);
  const { lang } = useContext(LanguageContext);
  const { user } = useContext(AuthContext);
  const [eligibleSchemes, setEligibleSchemes] = useState([]);
  const [allSchemes, setAllSchemes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const isProfileComplete = user && user.age && user.category && user.state && user.gender;

  const fetchSchemes = useCallback(
    async (showRefresh = false) => {
      if (showRefresh) setRefreshing(true);
      else setLoading(true);

      try {
        const res = await getSchemes({ category: user?.category || "", state: user?.state || "national", age: user?.age || 0, gender: user?.gender || "All" }, "");
        const data = Array.isArray(res) ? res : res?.schemes || [];
        setAllSchemes(data);

        if (!isProfileComplete) {
          setEligibleSchemes([]);
          return;
        }

        const filtered = data.filter((scheme) => {
          const categoryMatch = !scheme.category || scheme.category === "All" || scheme.category.includes(user.category);
          const genderMatch = !scheme.gender || scheme.gender === "All" || scheme.gender.includes(user.gender);
          const ageMatch = !scheme.max_age || user.age <= scheme.max_age;
          const stateMatch = !scheme.state || scheme.state === "All" || scheme.state === "national" || scheme.state === user.state;
          return categoryMatch && genderMatch && ageMatch && stateMatch;
        });

        setEligibleSchemes(filtered);
      } catch (err) {
        setEligibleSchemes([]);
        setAllSchemes([]);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [user, isProfileComplete]
  );

  useEffect(() => {
    fetchSchemes();
  }, [fetchSchemes]);

  const onRefresh = () => {
    fetchSchemes(true);
  };

  return (
    <SafeAreaView edges={["top"]} style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.tricolorStrip}>
        <View style={[styles.stripPart, { backgroundColor: colors.saffron }]} />
        <View style={[styles.stripPart, { backgroundColor: colors.white }]} />
        <View style={[styles.stripPart, { backgroundColor: colors.green }]} />
      </View>

      <LinearGradient colors={[colors.headerGradientStart, colors.headerGradientEnd]} style={styles.header}>
        <View style={styles.headerRow}>
          <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={24} color="#FFF" />
          </TouchableOpacity>
          <View style={styles.headerInfo}>
            <Text style={styles.headerTitle}>{lang === "hi" ? "पात्रता जांच" : "Eligibility Checker"}</Text>
            <Text style={styles.headerSub}>
              {lang === "hi" ? "आप किन योजनाओं के लिए पात्र हैं" : "Check which schemes you are eligible for"}
            </Text>
          </View>
          <TouchableOpacity onPress={onRefresh} style={styles.refreshBtn}>
            <Ionicons name="refresh" size={20} color="#FFF" />
          </TouchableOpacity>
        </View>
      </LinearGradient>

      {loading ? (
        <View style={styles.loadingBox}>
          <ActivityIndicator size="large" color={colors.navyBlue} />
          <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
            {lang === "hi" ? "योजनाएं लोड हो रही हैं..." : "Loading schemes..."}
          </Text>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.navyBlue} colors={[colors.navyBlue]} />}
        >
          {!isProfileComplete && (
            <View style={[styles.warningCard, { backgroundColor: "#FFF3E0", borderColor: "#FFB74D" }]}>
              <View style={styles.warningIconWrap}>
                <Ionicons name="alert-circle" size={28} color="#E65100" />
              </View>
              <View style={styles.warningContent}>
                <Text style={[styles.warningTitle, { color: "#E65100" }]}>
                  {lang === "hi" ? "प्रोफाइल अधूरी है" : "Profile Incomplete"}
                </Text>
                <Text style={[styles.warningText, { color: "#BF360C" }]}>
                  {lang === "hi"
                    ? "पात्रता जांच के लिए आपकी प्रोफाइल में आयु, श्रेणी, राज्य और लिंग भरा होना चाहिए।"
                    : "Please complete your profile with age, category, state and gender to check eligibility."}
                </Text>
                <TouchableOpacity
                  style={[styles.warningBtn, { backgroundColor: colors.navyBlue }]}
                  onPress={() => navigation.navigate("Profile")}
                  activeOpacity={0.8}
                >
                  <Ionicons name="create" size={16} color="#FFF" />
                  <Text style={styles.warningBtnText}>{lang === "hi" ? "प्रोफाइल पूरी करें" : "Complete Profile"}</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}

          {isProfileComplete && (
            <View style={[styles.statsBar, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <View style={styles.statItem}>
                <Text style={[styles.statNumber, { color: colors.navyBlue }]}>{eligibleSchemes.length}</Text>
                <Text style={[styles.statLabel, { color: colors.textMuted }]}>{lang === "hi" ? "पात्र" : "Eligible"}</Text>
              </View>
              <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
              <View style={styles.statItem}>
                <Text style={[styles.statNumber, { color: colors.text }]}>{allSchemes.length}</Text>
                <Text style={[styles.statLabel, { color: colors.textMuted }]}>{lang === "hi" ? "कुल योजनाएं" : "Total Schemes"}</Text>
              </View>
              <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
              <View style={styles.statItem}>
                <View style={[styles.percentBadge, { backgroundColor: "#E8F5E9" }]}>
                  <Text style={[styles.percentText, { color: "#2E7D32" }]}>
                    {allSchemes.length > 0 ? Math.round((eligibleSchemes.length / allSchemes.length) * 100) : 0}%
                  </Text>
                </View>
                <Text style={[styles.statLabel, { color: colors.textMuted }]}>{lang === "hi" ? "पात्रता" : "Match"}</Text>
              </View>
            </View>
          )}

          {isProfileComplete && eligibleSchemes.length === 0 && !loading && (
            <View style={styles.emptyBox}>
              <Ionicons name="shield-checkmark-outline" size={60} color={colors.textMuted} />
              <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                {lang === "hi" ? "कोई पात्र योजना नहीं मिली" : "No eligible schemes found"}
              </Text>
              <Text style={[styles.emptySubText, { color: colors.textMuted }]}>
                {lang === "hi"
                  ? "आपकी प्रोफाइल के अनुसार कोई योजना उपलब्ध नहीं है। बाद में दोबारा जांचें।"
                  : "No schemes available for your profile. Check again later."}
              </Text>
            </View>
          )}

          {isProfileComplete &&
            eligibleSchemes.map((scheme, index) => {
              const borderColors = ["#1565C0", "#2E7D32", "#E65100", "#6A1B9A", "#C62828", "#00838F"];
              const borderColor = borderColors[index % borderColors.length];

              return (
                <View
                  key={scheme.id || scheme.title + index}
                  style={[styles.schemeCard, { backgroundColor: colors.card, borderColor: colors.border, borderLeftColor: borderColor }]}
                >
                  <View style={styles.cardHeader}>
                    <View style={[styles.deptBadge, { backgroundColor: colors.navyBlue + "15" }]}>
                      <Ionicons name="business" size={12} color={colors.navyBlue} />
                      <Text style={[styles.deptText, { color: colors.navyBlue }]}>{scheme.department}</Text>
                    </View>
                    <View style={styles.eligibleBadge}>
                      <Ionicons name="checkmark-circle" size={12} color="#2E7D32" />
                      <Text style={styles.eligibleText}>{lang === "hi" ? "पात्र" : "Eligible"}</Text>
                    </View>
                  </View>

                  <Text style={[styles.schemeTitle, { color: colors.text }]}>
                    {lang === "hi" ? scheme.title_hi || scheme.title : scheme.title}
                  </Text>

                  {scheme.benefit && (
                    <View style={styles.benefitRow}>
                      <Ionicons name="gift" size={14} color={colors.green} />
                      <Text style={[styles.benefitText, { color: colors.green }]}>
                        {lang === "hi" ? scheme.benefit_hi || scheme.benefit : scheme.benefit}
                      </Text>
                    </View>
                  )}

                  <View style={styles.tagsRow}>
                    {scheme.max_age && (
                      <View style={[styles.tag, { backgroundColor: colors.saffron + "15" }]}>
                        <Ionicons name="people" size={11} color={colors.saffron} />
                        <Text style={[styles.tagText, { color: colors.saffron }]}>
                          {lang === "hi" ? "आयु" : "Age"}: {scheme.max_age}+
                        </Text>
                      </View>
                    )}
                    {scheme.category && (
                      <View style={[styles.tag, { backgroundColor: colors.navyBlue + "15" }]}>
                        <Ionicons name="ribbon" size={11} color={colors.navyBlue} />
                        <Text style={[styles.tagText, { color: colors.navyBlue }]}>{scheme.category}</Text>
                      </View>
                    )}
                    {scheme.gender && scheme.gender !== "All" && (
                      <View style={[styles.tag, { backgroundColor: colors.green + "15" }]}>
                        <Ionicons name="person" size={11} color={colors.green} />
                        <Text style={[styles.tagText, { color: colors.green }]}>{scheme.gender}</Text>
                      </View>
                    )}
                  </View>

                  <TouchableOpacity
                    style={[styles.applyBtn, { backgroundColor: borderColor }]}
                    onPress={() => navigation.navigate("SchemeDetail", { scheme })}
                    activeOpacity={0.8}
                  >
                    <Text style={styles.applyBtnText}>{lang === "hi" ? "अभी आवेदन करें" : "Apply Now"}</Text>
                    <Ionicons name="arrow-forward" size={16} color="#FFF" />
                  </TouchableOpacity>
                </View>
              );
            })}

          <View style={[styles.infoBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Ionicons name="information-circle" size={20} color={colors.navyBlue} />
            <Text style={[styles.infoText, { color: colors.textSecondary }]}>
              {lang === "hi"
                ? "यह पात्रता सामान्य मानदंडों पर आधारित है। आवेदन करने से पहले आधिकारिक दिशानिर्देश जरूर पढ़ें।"
                : "This eligibility is based on general criteria. Please read official guidelines before applying."}
            </Text>
          </View>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  tricolorStrip: { flexDirection: "row", height: 24 },
  stripPart: { flex: 1 },
  header: { paddingTop: 0, paddingBottom: 12 },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingTop: 8,
    gap: 12,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(255,255,255,0.15)",
    alignItems: "center",
    justifyContent: "center",
  },
  headerInfo: { flex: 1 },
  headerTitle: { fontSize: 20, fontWeight: "bold", color: "#FFF" },
  headerSub: { fontSize: 12, color: "rgba(255,255,255,0.7)", marginTop: 2 },
  refreshBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(255,255,255,0.15)",
    alignItems: "center",
    justifyContent: "center",
  },
  scrollContent: { padding: 16, paddingBottom: 40 },
  loadingBox: { flex: 1, justifyContent: "center", alignItems: "center", paddingTop: 100 },
  loadingText: { marginTop: 12, fontSize: 14 },

  warningCard: {
    flexDirection: "row",
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    marginBottom: 14,
    gap: 12,
  },
  warningIconWrap: { marginTop: 2 },
  warningContent: { flex: 1, gap: 6 },
  warningTitle: { fontSize: 15, fontWeight: "bold" },
  warningText: { fontSize: 12, lineHeight: 18 },
  warningBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 10,
    borderRadius: 8,
    gap: 6,
    marginTop: 4,
    alignSelf: "flex-start",
  },
  warningBtnText: { color: "#FFF", fontSize: 12, fontWeight: "700" },

  statsBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    marginBottom: 14,
  },
  statItem: { alignItems: "center", gap: 4 },
  statNumber: { fontSize: 22, fontWeight: "bold" },
  statLabel: { fontSize: 11, fontWeight: "600" },
  statDivider: { width: 1, height: 30 },
  percentBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  percentText: { fontSize: 16, fontWeight: "bold" },

  emptyBox: { alignItems: "center", paddingTop: 60 },
  emptyText: { marginTop: 14, fontSize: 16, fontWeight: "bold" },
  emptySubText: { marginTop: 6, fontSize: 12, textAlign: "center", lineHeight: 18, paddingHorizontal: 20 },

  schemeCard: {
    borderRadius: 14,
    borderWidth: 1,
    borderLeftWidth: 4,
    padding: 14,
    marginBottom: 10,
    gap: 10,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  deptBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    gap: 4,
  },
  deptText: { fontSize: 10, fontWeight: "bold" },
  eligibleBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#E8F5E9",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    gap: 4,
  },
  eligibleText: { fontSize: 10, fontWeight: "bold", color: "#2E7D32" },
  schemeTitle: { fontSize: 15, fontWeight: "bold" },
  benefitRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  benefitText: { fontSize: 12, fontWeight: "600", flex: 1 },
  tagsRow: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  tag: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    gap: 4,
  },
  tagText: { fontSize: 10, fontWeight: "600" },
  applyBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 10,
    borderRadius: 8,
    gap: 6,
    marginTop: 4,
  },
  applyBtnText: { color: "#FFF", fontSize: 13, fontWeight: "700" },

  infoBox: {
    flexDirection: "row",
    borderRadius: 10,
    padding: 12,
    gap: 10,
    alignItems: "flex-start",
    marginTop: 6,
    borderWidth: 1,
  },
  infoText: { flex: 1, fontSize: 11, lineHeight: 16 },
});
