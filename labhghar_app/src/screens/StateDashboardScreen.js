import React, { useState, useContext } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  TextInput,
  Dimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { ThemeContext } from "../context/ThemeContext";
import { LanguageContext } from "../context/LanguageContext";

const { width } = Dimensions.get("window");

const STATES = [
  { nameHi: "दिल्ली", nameEn: "Delhi", schemes: 45, jobs: 12, icon: "location" },
  { nameHi: "उत्तर प्रदेश", nameEn: "Uttar Pradesh", schemes: 62, jobs: 18, icon: "location" },
  { nameHi: "महाराष्ट्र", nameEn: "Maharashtra", schemes: 58, jobs: 15, icon: "location" },
  { nameHi: "बिहार", nameEn: "Bihar", schemes: 52, jobs: 14, icon: "location" },
  { nameHi: "राजस्थान", nameEn: "Rajasthan", schemes: 48, jobs: 11, icon: "location" },
  { nameHi: "मध्य प्रदेश", nameEn: "Madhya Pradesh", schemes: 44, jobs: 10, icon: "location" },
  { nameHi: "तमिल नाडु", nameEn: "Tamil Nadu", schemes: 50, jobs: 13, icon: "location" },
  { nameHi: "गुजरात", nameEn: "Gujarat", schemes: 46, jobs: 12, icon: "location" },
  { nameHi: "कर्नाटक", nameEn: "Karnataka", schemes: 47, jobs: 14, icon: "location" },
  { nameHi: "पश्चिम बंगाल", nameEn: "West Bengal", schemes: 43, jobs: 11, icon: "location" },
];

const STATE_SCHEMES = {
  "Delhi": [
    { nameHi: "दिल्ली मुफ्त बिजली योजना", nameEn: "Delhi Free Electricity Scheme", benefit: "200 units free" },
    { nameHi: "दिल्ली मुफ्त पानी योजना", nameEn: "Delhi Free Water Scheme", benefit: "20KL free water" },
  ],
  "Uttar Pradesh": [
    { nameHi: "कन्या सुमंगला योजना", nameEn: "Kanya Sumangala Yojana", benefit: "₹15,000" },
    { nameHi: "उज्ज्वला योजना", nameEn: "Ujjwala Yojana", benefit: "Free LPG" },
  ],
  "Maharashtra": [
    { nameHi: "महाराष्ट्र किसान योजना", nameEn: "Maharashtra Farmer Scheme", benefit: "₹10,000 subsidy" },
    { nameHi: "महाराष्ट्र छात्रवृत्ति", nameEn: "Maharashtra Scholarship", benefit: "Full tuition waiver" },
  ],
  "Bihar": [
    { nameHi: "बिहार रोजगार योजना", nameEn: "Bihar Employment Scheme", benefit: "₹5,000/month" },
    { nameHi: "बिहार किसान सहायता", nameEn: "Bihar Farmer Support", benefit: "₹6,000/year" },
  ],
  "Rajasthan": [
    { nameHi: "राजस्थान बेरोजगारी भत्ता", nameEn: "Rajasthan Unemployment Allowance", benefit: "₹3,000/month" },
    { nameHi: "मुख्यमंत्री शिक्षा योजना", nameEn: "CM Education Scheme", benefit: "₹25,000 grant" },
  ],
  "Madhya Pradesh": [
    { nameHi: "मध्य प्रदेश लाडली लक्ष्मी", nameEn: "MP Ladli Laxmi", benefit: "₹1,18,000" },
    { nameHi: "मुख्यमंत्री किसान कल्याण", nameEn: "CM Farmer Welfare", benefit: "₹4,000/year" },
  ],
  "Tamil Nadu": [
    { nameHi: "तमिल नाडु छात्रवृत्ति", nameEn: "Tamil Nadu Scholarship", benefit: "₹20,000" },
    { nameHi: "अम्मा चावल योजना", nameEn: "Amma Rice Scheme", benefit: "₹1/kg rice" },
  ],
  "Gujarat": [
    { nameHi: "गुजरात सौर ऊर्जा योजना", nameEn: "Gujarat Solar Energy Scheme", benefit: "40% subsidy" },
    { nameHi: "गुजरात विद्या लक्ष्मी", nameEn: "Gujarat Vidya Laxmi", benefit: "Education loan" },
  ],
  "Karnataka": [
    { nameHi: "कर्नाटक भव्य योजना", nameEn: "Karnataka Bhavya Scheme", benefit: "₹5,000 grant" },
    { nameHi: "अन्न भाग्य योजना", nameEn: "Anna Bhagya Scheme", benefit: "10kg rice free" },
  ],
  "West Bengal": [
    { nameHi: "पश्चिम बंगाल किसान बंधु", nameEn: "WB Kisan Bandhu", benefit: "₹5,000/year" },
    { nameHi: "लक्ष्मीभंडार योजना", nameEn: "Lakshmi Bhandar Scheme", benefit: "₹1,000/month" },
  ],
};

const STATE_COLORS = {
  "Delhi": "#E91E63",
  "Uttar Pradesh": "#000080",
  "Maharashtra": "#FF9933",
  "Bihar": "#138808",
  "Rajasthan": "#9C27B0",
  "Madhya Pradesh": "#3F51B5",
  "Tamil Nadu": "#00BCD4",
  "Gujarat": "#FF5722",
  "Karnataka": "#4CAF50",
  "West Bengal": "#607D8B",
};

export default function StateDashboardScreen({ navigation }) {
  const { colors } = useContext(ThemeContext);
  const { lang } = useContext(LanguageContext);

  const [selectedState, setSelectedState] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");

  const selectedStateData = STATES.find(
    (s) => s.nameEn === selectedState
  );

  const schemesForState = selectedState
    ? (STATE_SCHEMES[selectedState] || []).filter((s) => {
        if (!searchQuery) return true;
        const query = searchQuery.toLowerCase();
        return (
          s.nameEn.toLowerCase().includes(query) ||
          s.nameHi.includes(searchQuery) ||
          s.benefit.toLowerCase().includes(query)
        );
      })
    : [];

  const handleStateSelect = (stateName) => {
    setSelectedState(stateName);
    setSearchQuery("");
  };

  return (
    <SafeAreaView edges={["top"]} style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar barStyle="light-content" backgroundColor={colors.navyBlue} />

      <View style={styles.tricolorStrip}>
        <View style={[styles.stripPart, { backgroundColor: colors.saffron }]} />
        <View style={[styles.stripPart, { backgroundColor: colors.white }]} />
        <View style={[styles.stripPart, { backgroundColor: colors.green }]} />
      </View>

      <LinearGradient colors={[colors.headerGradientStart, colors.headerGradientEnd]} style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#FFF" />
        </TouchableOpacity>
        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>
            {lang === "hi" ? "राज्य डैशबोर्ड" : "State Dashboard"}
          </Text>
          <Text style={styles.headerSubtitle}>
            {lang === "hi" ? "राज्यवार योजनाओं की जानकारी" : "State-wise scheme information"}
          </Text>
        </View>
      </LinearGradient>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          {lang === "hi" ? "राज्य चुनें" : "Select a State"}
        </Text>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.stateChipsScroll}
        >
          {STATES.map((state) => {
            const isSelected = selectedState === state.nameEn;
            return (
              <TouchableOpacity
                key={state.nameEn}
                style={[
                  styles.stateChip,
                  {
                    backgroundColor: isSelected ? colors.navyBlue : colors.card,
                    borderColor: isSelected ? colors.navyBlue : colors.border,
                  },
                ]}
                activeOpacity={0.7}
                onPress={() => handleStateSelect(state.nameEn)}
              >
                <Ionicons
                  name={state.icon}
                  size={14}
                  color={isSelected ? "#FFF" : colors.navyBlue}
                />
                <Text
                  style={[
                    styles.stateChipText,
                    { color: isSelected ? "#FFF" : colors.text },
                  ]}
                  numberOfLines={1}
                >
                  {lang === "hi" ? state.nameHi : state.nameEn}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {selectedState && selectedStateData && (
          <>
            <View style={styles.mapPlaceholder}>
              <LinearGradient
                colors={[STATE_COLORS[selectedState] + "30", STATE_COLORS[selectedState] + "10"]}
                style={styles.mapCard}
              >
                <Ionicons name="map" size={40} color={STATE_COLORS[selectedState]} />
                <Text style={[styles.mapStateName, { color: STATE_COLORS[selectedState] }]}>
                  {lang === "hi" ? selectedStateData.nameHi : selectedStateData.nameEn}
                </Text>
                <Text style={[styles.mapStateSub, { color: colors.textSecondary }]}>
                  {lang === "hi" ? "राज्य विवरण देखने के लिए चुनें" : "Selected state overview"}
                </Text>
              </LinearGradient>
            </View>

            <View style={styles.statsRow}>
              <View style={[styles.statCard, { backgroundColor: colors.navyBlue + "12", borderColor: colors.navyBlue + "25" }]}>
                <Ionicons name="folder-open" size={20} color={colors.navyBlue} />
                <Text style={[styles.statValue, { color: colors.navyBlue }]}>
                  {selectedStateData.schemes}
                </Text>
                <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
                  {lang === "hi" ? "योजनाएं" : "Schemes"}
                </Text>
              </View>
              <View style={[styles.statCard, { backgroundColor: colors.green + "12", borderColor: colors.green + "25" }]}>
                <Ionicons name="briefcase" size={20} color={colors.green} />
                <Text style={[styles.statValue, { color: colors.green }]}>
                  {selectedStateData.jobs}
                </Text>
                <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
                  {lang === "hi" ? "रोजगार" : "Jobs"}
                </Text>
              </View>
              <View style={[styles.statCard, { backgroundColor: colors.saffron + "12", borderColor: colors.saffron + "25" }]}>
                <Ionicons name="gift" size={20} color={colors.saffron} />
                <Text style={[styles.statValue, { color: colors.saffron }]}>
                  {schemesForState.length}
                </Text>
                <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
                  {lang === "hi" ? "लाभ" : "Benefits"}
                </Text>
              </View>
            </View>

            <View style={[styles.searchBar, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Ionicons name="search" size={18} color={colors.textMuted} />
              <TextInput
                style={[styles.searchInput, { color: colors.text }]}
                placeholder={lang === "hi" ? "योजनाएं खोजें..." : "Search schemes..."}
                placeholderTextColor={colors.textMuted}
                value={searchQuery}
                onChangeText={setSearchQuery}
              />
              {searchQuery !== "" && (
                <TouchableOpacity onPress={() => setSearchQuery("")}>
                  <Ionicons name="close-circle" size={18} color={colors.textMuted} />
                </TouchableOpacity>
              )}
            </View>

            <Text style={[styles.subSectionTitle, { color: colors.text }]}>
              {lang === "hi" ? "उपलब्ध योजनाएं" : "Available Schemes"}
              <Text style={{ color: colors.textMuted }}> ({schemesForState.length})</Text>
            </Text>

            {schemesForState.length > 0 ? (
              schemesForState.map((scheme, index) => (
                <TouchableOpacity
                  key={index}
                  style={[styles.schemeCard, { backgroundColor: colors.card, borderColor: colors.border }]}
                  activeOpacity={0.7}
                >
                  <View style={[styles.schemeIconWrap, { backgroundColor: STATE_COLORS[selectedState] + "15" }]}>
                    <Ionicons name="document-text" size={20} color={STATE_COLORS[selectedState]} />
                  </View>
                  <View style={styles.schemeInfo}>
                    <Text style={[styles.schemeName, { color: colors.text }]} numberOfLines={2}>
                      {lang === "hi" ? scheme.nameHi : scheme.nameEn}
                    </Text>
                    <View style={styles.benefitRow}>
                      <Ionicons name="gift-outline" size={14} color={colors.green} />
                      <Text style={[styles.schemeBenefit, { color: colors.green }]}>
                        {scheme.benefit}
                      </Text>
                    </View>
                  </View>
                  <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
                </TouchableOpacity>
              ))
            ) : (
              <View style={[styles.emptyState, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <Ionicons name="search-outline" size={40} color={colors.textMuted} />
                <Text style={[styles.emptyTitle, { color: colors.textSecondary }]}>
                  {lang === "hi" ? "कोई योजना नहीं मिली" : "No schemes found"}
                </Text>
                <Text style={[styles.emptyText, { color: colors.textMuted }]}>
                  {lang === "hi" ? "अलग शब्द से खोजें" : "Try a different search term"}
                </Text>
              </View>
            )}

            <TouchableOpacity
              style={[styles.viewAllBtn, { backgroundColor: STATE_COLORS[selectedState] }]}
              activeOpacity={0.8}
              onPress={() => navigation.navigate("SchemeList", { state: selectedState })}
            >
              <Ionicons name="list" size={18} color="#FFF" />
              <Text style={styles.viewAllBtnText}>
                {lang === "hi" ? "सभी योजनाएं देखें" : "View All Schemes"}
              </Text>
            </TouchableOpacity>
          </>
        )}

        {!selectedState && (
          <View style={[styles.emptyState, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Ionicons name="map-outline" size={60} color={colors.textMuted} />
            <Text style={[styles.emptyTitle, { color: colors.textSecondary }]}>
              {lang === "hi" ? "राज्य चुनें" : "Select a State"}
            </Text>
            <Text style={[styles.emptyText, { color: colors.textMuted }]}>
              {lang === "hi" ? "ऊपर दिए गए विकल्पों में से एक राज्य चुनें" : "Choose a state from the options above"}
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

  header: { paddingTop: 0, paddingBottom: 16, paddingHorizontal: 16 },
  backButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(255,255,255,0.15)",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 8,
    marginBottom: 8,
  },
  headerContent: { gap: 4, paddingHorizontal: 4 },
  headerTitle: { fontSize: 20, fontWeight: "bold", color: "#FFFFFF" },
  headerSubtitle: { fontSize: 12, color: "rgba(255,255,255,0.7)" },

  scrollContent: { paddingHorizontal: 16, paddingTop: 16, paddingBottom: 40 },

  sectionTitle: { fontSize: 16, fontWeight: "700", marginBottom: 12 },

  stateChipsScroll: { gap: 10, paddingBottom: 8 },
  stateChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
  },
  stateChipText: { fontSize: 13, fontWeight: "600", maxWidth: 120 },

  mapPlaceholder: { marginTop: 16, marginBottom: 16 },
  mapCard: {
    borderRadius: 14,
    padding: 24,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "transparent",
    elevation: 2,
  },
  mapStateName: { fontSize: 18, fontWeight: "800", marginTop: 10 },
  mapStateSub: { fontSize: 12, marginTop: 4 },

  statsRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 16,
  },
  statCard: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 1,
    gap: 4,
  },
  statValue: { fontSize: 20, fontWeight: "800" },
  statLabel: { fontSize: 11, fontWeight: "600" },

  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderWidth: 1,
    gap: 10,
    marginBottom: 16,
  },
  searchInput: { flex: 1, fontSize: 14 },

  subSectionTitle: { fontSize: 15, fontWeight: "700", marginBottom: 12 },

  schemeCard: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    elevation: 2,
    gap: 12,
  },
  schemeIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  schemeInfo: { flex: 1 },
  schemeName: { fontSize: 14, fontWeight: "700", marginBottom: 4 },
  benefitRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  schemeBenefit: { fontSize: 12, fontWeight: "600" },

  viewAllBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 14,
    borderRadius: 14,
    marginTop: 8,
  },
  viewAllBtnText: { fontSize: 14, fontWeight: "700", color: "#FFF" },

  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 40,
    borderRadius: 14,
    borderWidth: 1,
    marginTop: 20,
    gap: 10,
  },
  emptyTitle: { fontSize: 16, fontWeight: "700" },
  emptyText: { fontSize: 13 },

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
