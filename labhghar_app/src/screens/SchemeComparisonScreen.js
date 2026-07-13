import React, { useState, useEffect, useContext } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { ThemeContext } from "../context/ThemeContext";
import { LanguageContext } from "../context/LanguageContext";
import { getSchemes } from "../api/client";

const SAMPLE_SCHEMES = [
  {
    id: 1,
    titleHi: "PM-KISAN",
    titleEn: "PM-KISAN",
    benefitHi: "₹6,000/वर्ष",
    benefitEn: "₹6,000/year",
    eligibilityHi: "18+ वर्ष के किसान",
    eligibilityEn: "Farmers above 18 years",
    docsHi: ["आधार कार्ड", "बैंक खाता", "भूमि रिकॉर्ड"],
    docsEn: ["Aadhaar Card", "Bank Account", "Land Records"],
    status: "Active",
    category: "Agriculture",
  },
  {
    id: 2,
    titleHi: "PM-AYUSHMAN BHARAT",
    titleEn: "PM-Ayushman Bharat",
    benefitHi: "₹5,00,000/वर्ष स्वास्थ्य बीमा",
    benefitEn: "₹5,00,000/year health insurance",
    eligibilityHi: "BPL परिवार",
    eligibilityEn: "BPL families",
    docsHi: ["राशन कार्ड", "आधार कार्ड", "आय प्रमाणपत्र"],
    docsEn: ["Ration Card", "Aadhaar Card", "Income Certificate"],
    status: "Active",
    category: "Health",
  },
  {
    id: 3,
    titleHi: "PM-वय वंदना",
    titleEn: "PM-Vaya Vandana",
    benefitHi: "₹1,000/माह पेंशन",
    benefitEn: "₹1,000/month pension",
    eligibilityHi: "60+ वर्ष",
    eligibilityEn: "Above 60 years",
    docsHi: ["आधार कार्ड", "बैंक खाता", "आयु प्रमाणपत्र"],
    docsEn: ["Aadhaar Card", "Bank Account", "Age Proof"],
    status: "Active",
    category: "Social Security",
  },
];

const COMPARISON_ROWS = ["benefit", "eligibility", "docs", "status", "category"];

export default function SchemeComparisonScreen({ navigation }) {
  const { colors } = useContext(ThemeContext);
  const { lang } = useContext(LanguageContext);
  const [allSchemes, setAllSchemes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState([]);

  useEffect(() => { loadSchemes(); }, []);

  const loadSchemes = async () => {
    try {
      setLoading(true);
      const data = await getSchemes();
      setAllSchemes(data.slice(0, 10).map((s) => ({
        id: s.id,
        titleHi: s.title_hi || s.title,
        titleEn: s.title,
        benefitHi: s.benefit_hi || s.benefit,
        benefitEn: s.benefit,
        eligibilityHi: s.description_hi || "Check scheme details",
        eligibilityEn: s.description || "Check scheme details",
        docsHi: ["Check scheme details"],
        docsEn: ["Check scheme details"],
        status: s.is_active ? "Active" : "Inactive",
        category: s.category || "General",
      })));
    } catch (e) {
      console.log("Load schemes error:", e);
      setAllSchemes(SAMPLE_SCHEMES);
    } finally {
      setLoading(false);
    }
  };

  const toggleSelect = (id) => {
    setSelected((prev) => {
      if (prev.includes(id)) return prev.filter((s) => s !== id);
      if (prev.length >= 3) return prev;
      return [...prev, id];
    });
  };

  const clearSelection = () => setSelected([]);

  const getSchemeTitle = (s) => (lang === "hi" ? s.titleHi : s.titleEn);
  const getSchemeBenefit = (s) => (lang === "hi" ? s.benefitHi : s.benefitEn);
  const getSchemeEligibility = (s) =>
    lang === "hi" ? s.eligibilityHi : s.eligibilityEn;
  const getSchemeDocs = (s) => (lang === "hi" ? s.docsHi : s.docsEn);

  const getRowLabel = (key) => {
    const labels = {
      benefit: lang === "hi" ? "लाभ" : "Benefit",
      eligibility: lang === "hi" ? "पात्रता" : "Eligibility",
      docs: lang === "hi" ? "आवश्यक दस्तावेज" : "Documents Required",
      status: lang === "hi" ? "स्थिति" : "Status",
      category: lang === "hi" ? "श्रेणी" : "Category",
    };
    return labels[key];
  };

  const getCellValue = (scheme, key) => {
    switch (key) {
      case "benefit":
        return getSchemeBenefit(scheme);
      case "eligibility":
        return getSchemeEligibility(scheme);
      case "docs":
        return getSchemeDocs(scheme).join(", ");
      case "status":
        return scheme.status;
      case "category":
        return scheme.category;
      default:
        return "";
    }
  };

  const allSame = (key) => {
    const vals = selected.map((id) => {
      const s = allSchemes.find((sc) => sc.id === id);
      return getCellValue(s, key);
    });
    return vals.every((v) => v === vals[0]);
  };

  const selectedSchemes = selected.map((id) =>
    allSchemes.find((s) => s.id === id)
  );

  return (
    <SafeAreaView edges={["top"]} style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar barStyle="light-content" />
      <View style={styles.tricolorStrip}>
        <View style={[styles.stripPart, { backgroundColor: colors.saffron }]} />
        <View style={[styles.stripPart, { backgroundColor: colors.white }]} />
        <View style={[styles.stripPart, { backgroundColor: colors.green }]} />
      </View>

      <LinearGradient
        colors={[colors.headerGradientStart, colors.headerGradientEnd]}
        style={styles.header}
      >
        <View style={styles.headerTop}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.backBtn}
          >
            <Ionicons name="arrow-back" size={24} color="#FFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>
            {lang === "hi" ? "योजनाओं की तुलना" : "Compare Schemes"}
          </Text>
          <View style={{ width: 36 }} />
        </View>
      </LinearGradient>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {loading ? (
          <View style={{ paddingVertical: 40, alignItems: "center" }}>
            <ActivityIndicator size="large" color={colors.navyBlue} />
            <Text style={{ marginTop: 10, color: colors.textSecondary }}>
              {lang === "hi" ? "लोड हो रहा है..." : "Loading..."}
            </Text>
          </View>
        ) : (
        <>
        <Text style={[styles.instruction, { color: colors.textSecondary }]}>
          {lang === "hi"
            ? "2-3 योजनाएं चुनें और तुलना करें"
            : "Select 2-3 schemes to compare"}
        </Text>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipContainer}
        >
          {allSchemes.map((scheme) => {
            const isSelected = selected.includes(scheme.id);
            return (
              <TouchableOpacity
                key={scheme.id}
                style={[
                  styles.chip,
                  {
                    backgroundColor: isSelected
                      ? colors.navyBlue
                      : colors.card,
                    borderColor: isSelected ? colors.navyBlue : colors.border,
                  },
                ]}
                onPress={() => toggleSelect(scheme.id)}
                activeOpacity={0.7}
              >
                <Text
                  style={[
                    styles.chipText,
                    { color: isSelected ? "#FFF" : colors.text },
                  ]}
                >
                  {getSchemeTitle(scheme)}
                </Text>
                {isSelected && (
                  <Ionicons name="checkmark-circle" size={16} color="#FFF" style={{ marginLeft: 6 }} />
                )}
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {selected.length > 0 && (
          <TouchableOpacity
            onPress={clearSelection}
            style={[styles.clearBtn, { borderColor: colors.danger }]}
          >
            <Ionicons name="close-circle-outline" size={16} color={colors.danger} />
            <Text style={[styles.clearBtnText, { color: colors.danger }]}>
              {lang === "hi" ? "चयन साफ़ करें" : "Clear Selection"}
            </Text>
          </TouchableOpacity>
        )}

        {selectedSchemes.length < 2 ? (
          <View style={[styles.emptyState, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Ionicons name="git-compare-outline" size={60} color={colors.textMuted} />
            <Text style={[styles.emptyTitle, { color: colors.textSecondary }]}>
              {lang === "hi"
                ? "तुलना के लिए कम से कम 2 योजनाएं चुनें"
                : "Select at least 2 schemes to compare"}
            </Text>
            <Text style={[styles.emptySubtext, { color: colors.textMuted }]}>
              {lang === "hi"
                ? "ऊपर दिए गए बटन पर टैप करके योजनाएं चुनें"
                : "Tap on the buttons above to select schemes"}
            </Text>
          </View>
        ) : (
          <View style={[styles.tableWrapper, { backgroundColor: colors.card, borderColor: colors.border }]}>
            {COMPARISON_ROWS.map((key, idx) => {
              const isDiff = !allSame(key);
              return (
                <View
                  key={key}
                  style={[
                    styles.tableRow,
                    idx === COMPARISON_ROWS.length - 1 && styles.tableRowLast,
                    isDiff && { backgroundColor: colors.saffron + "10" },
                  ]}
                >
                  <View style={[styles.labelCol, { borderRightColor: colors.border }]}>
                    <Text style={[styles.labelText, { color: colors.textSecondary }]}>
                      {getRowLabel(key)}
                    </Text>
                  </View>
                  <View style={styles.valuesContainer}>
                    {selectedSchemes.map((scheme) => (
                      <View key={scheme.id} style={[styles.valueCol, { borderRightColor: colors.border }]}>
                        <Text style={[styles.valueText, { color: colors.text }]}>
                          {getCellValue(scheme, key)}
                        </Text>
                      </View>
                    ))}
                  </View>
                </View>
              );
            })}
          </View>
        )}
        </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  tricolorStrip: { flexDirection: "row", height: 24 },
  stripPart: { flex: 1 },
  header: { paddingBottom: 16, paddingHorizontal: 16 },
  headerTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 8,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(255,255,255,0.15)",
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: { fontSize: 18, fontWeight: "bold", color: "#FFF" },
  content: { padding: 16, paddingBottom: 30 },
  instruction: { fontSize: 14, fontWeight: "600", marginBottom: 12 },
  chipContainer: { gap: 10, paddingBottom: 4 },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 14,
    borderWidth: 1,
  },
  chipText: { fontSize: 13, fontWeight: "600" },
  clearBtn: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-end",
    gap: 4,
    marginTop: 14,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
  },
  clearBtnText: { fontSize: 12, fontWeight: "600" },
  emptyState: {
    marginTop: 30,
    alignItems: "center",
    padding: 30,
    borderRadius: 14,
    borderWidth: 1,
  },
  emptyTitle: { fontSize: 16, fontWeight: "bold", marginTop: 14, textAlign: "center" },
  emptySubtext: { fontSize: 13, marginTop: 6, textAlign: "center" },
  tableWrapper: {
    marginTop: 20,
    borderRadius: 14,
    borderWidth: 1,
    overflow: "hidden",
  },
  tableRow: {
    flexDirection: "row",
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "rgba(0,0,0,0.08)",
  },
  tableRowLast: { borderBottomWidth: 0 },
  labelCol: {
    width: 110,
    padding: 12,
    borderRightWidth: StyleSheet.hairlineWidth,
    justifyContent: "center",
  },
  labelText: { fontSize: 12, fontWeight: "bold" },
  valuesContainer: { flex: 1, flexDirection: "row" },
  valueCol: {
    flex: 1,
    padding: 12,
    borderRightWidth: StyleSheet.hairlineWidth,
    justifyContent: "center",
  },
  valueText: { fontSize: 12, lineHeight: 18 },
});
