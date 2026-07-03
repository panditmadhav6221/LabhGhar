import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Linking,
  RefreshControl,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { ThemeContext } from "../context/ThemeContext";
import { LanguageContext } from "../context/LanguageContext";

const GOVT_UPDATES = [
  {
    id: 1,
    type: "result",
    icon: "trophy",
    color: "#138808",
    titleHi: "SSC CGL 2025 Final Result",
    titleEn: "SSC CGL 2025 Final Result",
    descHi: "Staff Selection Commission ne CGL 2025 ka final result jaari kar diya hai.",
    descEn: "Staff Selection Commission has released CGL 2025 final result.",
    date: "2025-06-20",
    link: "https://ssc.nic.in",
    source: "SSC",
  },
  {
    id: 2,
    type: "result",
    icon: "trophy",
    color: "#138808",
    titleHi: "RRB NTPC CBT-2 Result 2025",
    titleEn: "RRB NTPC CBT-2 Result 2025",
    descHi: "Railway Recruitment Board ne NTPC CBT-2 ka result jaari kar diya hai.",
    descEn: "Railway Recruitment Board has released NTPC CBT-2 result.",
    date: "2025-06-18",
    link: "https://indianrailways.gov.in",
    source: "RRB",
  },
  {
    id: 3,
    type: "admit",
    icon: "document-text",
    color: "#000080",
    titleHi: "UPSC Civil Services Prelims 2025 Admit Card",
    titleEn: "UPSC Civil Services Prelims 2025 Admit Card",
    descHi: "UPSC ne Civil Services Prelims 2025 ka admit card jaari kar diya hai.",
    descEn: "UPSC has released Civil Services Prelims 2025 admit card.",
    date: "2025-06-22",
    link: "https://upsc.gov.in",
    source: "UPSC",
  },
  {
    id: 4,
    type: "answer",
    icon: "document",
    color: "#FF9933",
    titleHi: "IBPS PO Mains Answer Key 2025",
    titleEn: "IBPS PO Mains Answer Key 2025",
    descHi: "IBPS ne PO Mains 2025 ki answer key jaari kar diya hai.",
    descEn: "IBPS has released PO Mains 2025 answer key.",
    date: "2025-06-19",
    link: "https://ibps.in",
    source: "IBPS",
  },
  {
    id: 5,
    type: "result",
    icon: "trophy",
    color: "#138808",
    titleHi: "CTET December 2024 Result",
    titleEn: "CTET December 2024 Result",
    descHi: "CBSE ne CTET December 2024 ka result jaari kar diya hai.",
    descEn: "CBSE has released CTET December 2024 result.",
    date: "2025-06-15",
    link: "https://ctet.nic.in",
    source: "CBSE",
  },
  {
    id: 6,
    type: "admit",
    icon: "document-text",
    color: "#000080",
    titleHi: "Delhi Police Constable Admit Card 2025",
    titleEn: "Delhi Police Constable Admit Card 2025",
    descHi: "SSC ne Delhi Police Constable 2025 ka admit card jaari kar diya hai.",
    descEn: "SSC has released Delhi Police Constable 2025 admit card.",
    date: "2025-06-21",
    link: "https://ssc.nic.in",
    source: "SSC",
  },
  {
    id: 7,
    type: "cutOff",
    icon: "stats-chart",
    color: "#000080",
    titleHi: "SBI Clerk Mains Cut-Off 2025",
    titleEn: "SBI Clerk Mains Cut-Off 2025",
    descHi: "SBI ne Clerk Mains 2025 ki cut-off jaari kar diya hai.",
    descEn: "SBI has released Clerk Mains 2025 cut-off.",
    date: "2025-06-17",
    link: "https://sbi.co.in",
    source: "SBI",
  },
  {
    id: 8,
    type: "answer",
    icon: "document",
    color: "#FF9933",
    titleHi: "NTA UGC NET June 2025 Answer Key",
    titleEn: "NTA UGC NET June 2025 Answer Key",
    descHi: "NTA ne UGC NET June 2025 ki provisional answer key jaari kar diya hai.",
    descEn: "NTA has released UGC NET June 2025 provisional answer key.",
    date: "2025-06-20",
    link: "https://ugcnet.nta.ac.in",
    source: "NTA",
  },
  {
    id: 9,
    type: "result",
    icon: "trophy",
    color: "#138808",
    titleHi: "BPSC 70th Result 2025",
    titleEn: "BPSC 70th Result 2025",
    descHi: "Bihar Public Service Commission ne 70th Combined Competitive Exam ka final result jaari kar diya.",
    descEn: "Bihar Public Service Commission has released 70th Combined Competitive Exam final result.",
    date: "2025-06-16",
    link: "https://bpsc.bih.nic.in",
    source: "BPSC",
  },
  {
    id: 10,
    type: "admit",
    icon: "document-text",
    color: "#000080",
    titleHi: "RRB ALP CBT-2 Admit Card 2025",
    titleEn: "RRB ALP CBT-2 Admit Card 2025",
    descHi: "RRB ne Assistant Loco Pilot CBT-2 ka admit card jaari kar diya hai.",
    descEn: "RRB has released Assistant Loco Pilot CBT-2 admit card.",
    date: "2025-06-23",
    link: "https://indianrailways.gov.in",
    source: "RRB",
  },
];

const FILTERS = [
  { key: "all", labelHi: "सभी", labelEn: "All", color: "#000080" },
  { key: "result", labelHi: "परिणाम", labelEn: "Results", color: "#138808" },
  { key: "admit", labelHi: "प्रवेश पत्र", labelEn: "Admit Card", color: "#000080" },
  { key: "answer", labelHi: "उत्तर कुंजी", labelEn: "Answer Key", color: "#FF9933" },
  { key: "cutOff", labelHi: "कट-ऑफ", labelEn: "Cut-Off", color: "#000080" },
];

export default function GovtUpdates({ navigation }) {
  const { colors } = React.useContext(ThemeContext);
  const { lang } = React.useContext(LanguageContext);
  const [filter, setFilter] = useState("all");
  const [refreshing, setRefreshing] = useState(false);

  const filtered = filter === "all" ? GOVT_UPDATES : GOVT_UPDATES.filter((u) => u.type === filter);

  const onRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1500);
  };

  const getTypeLabel = (type) => {
    if (type === "result") return lang === "hi" ? "परिणाम" : "Result";
    if (type === "admit") return lang === "hi" ? "प्रवेश पत्र" : "Admit Card";
    if (type === "answer") return lang === "hi" ? "उत्तर कुंजी" : "Answer Key";
    return lang === "hi" ? "कट-ऑफ" : "Cut-Off";
  };

  return (
    <SafeAreaView edges={['top']} style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Tricolor Strip */}
      <View style={styles.tricolorStrip}>
        <View style={[styles.stripPart, { backgroundColor: colors.saffron }]} />
        <View style={[styles.stripPart, { backgroundColor: colors.white }]} />
        <View style={[styles.stripPart, { backgroundColor: colors.green }]} />
      </View>

      {/* Government-style Header */}
      <LinearGradient colors={[colors.headerGradientStart, colors.headerGradientEnd]} style={styles.header}>
        <View style={styles.headerRow}>
          <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={24} color="#FFF" />
          </TouchableOpacity>
          <View style={styles.headerInfo}>
            <Text style={styles.headerTitle}>{lang === "hi" ? "सरकारी अपडेट" : "Govt Updates"}</Text>
            <Text style={styles.headerSub}>{lang === "hi" ? "परिणाम, प्रवेश पत्र, उत्तर कुंजी" : "Results, Admit Cards, Answer Keys"}</Text>
          </View>
        </View>
      </LinearGradient>

      <View style={styles.filterRow}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterScroll}>
          {FILTERS.map((f) => (
            <TouchableOpacity
              key={f.key}
              style={[styles.filterBtn, filter === f.key && { backgroundColor: f.color }]}
              onPress={() => setFilter(f.key)}
              activeOpacity={0.7}
            >
              <Text style={[styles.filterText, { color: filter === f.key ? "#FFF" : colors.textSecondary }]}>
                {lang === "hi" ? f.labelHi : f.labelEn}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.navyBlue} />}
      >
        {filtered.map((item) => (
          <TouchableOpacity
            key={item.id}
            style={[styles.updateCard, { backgroundColor: colors.card, borderColor: colors.border }]}
            activeOpacity={0.7}
            onPress={() => Linking.openURL(item.link)}
          >
            <View style={[styles.updateIconWrap, { backgroundColor: item.color + "15" }]}>
              <Ionicons name={item.icon} size={24} color={item.color} />
            </View>
            <View style={styles.updateContent}>
              <View style={styles.updateTopRow}>
                <View style={[styles.typeBadge, { backgroundColor: item.color + "20" }]}>
                  <Text style={[styles.typeBadgeText, { color: item.color }]}>{getTypeLabel(item.type)}</Text>
                </View>
                <Text style={[styles.sourceText, { color: colors.textMuted }]}>{item.source}</Text>
              </View>
              <Text style={[styles.updateTitle, { color: colors.text }]}>
                {lang === "hi" ? item.titleHi : item.titleEn}
              </Text>
              <Text style={[styles.updateDesc, { color: colors.textSecondary }]} numberOfLines={2}>
                {lang === "hi" ? item.descHi : item.descEn}
              </Text>
              <View style={styles.updateBottom}>
                <Text style={[styles.dateText, { color: colors.textMuted }]}>{item.date}</Text>
                <View style={styles.viewMore}>
                  <Text style={[styles.viewMoreText, { color: colors.navyBlue }]}>{lang === "hi" ? "देखें" : "View"}</Text>
                  <Ionicons name="open-outline" size={14} color={colors.navyBlue} />
                </View>
              </View>
            </View>
          </TouchableOpacity>
        ))}

        <View style={[styles.infoBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Ionicons name="information-circle" size={20} color={colors.navyBlue} />
          <Text style={[styles.infoText, { color: colors.textSecondary }]}>
            {lang === "hi"
              ? "यह लिंक सरकारी वेबसाइट की ओर ले जाती हैं। नवीनतम अपडेट के लिए आधिकारिक वेबसाइट देखते रहें।"
              : "These links lead to official government websites. Keep checking official websites for latest updates."}
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },

  // Government Header
  header: { paddingTop: 0, paddingBottom: 12 },
  tricolorStrip: { flexDirection: "row", height: 24 },
  stripPart: { flex: 1 },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(255,255,255,0.15)",
    alignItems: "center",
    justifyContent: "center",
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingTop: 8,
    gap: 12,
  },
  headerInfo: { flex: 1 },
  headerTitle: { fontSize: 20, fontWeight: "bold", color: "#FFF" },
  headerSub: { fontSize: 12, color: "rgba(255,255,255,0.7)", marginTop: 2 },

  // Filters
  filterRow: { paddingTop: 12 },
  filterScroll: { paddingHorizontal: 16, gap: 10 },
  filterBtn: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 8, backgroundColor: "rgba(0,0,0,0.05)" },
  filterText: { fontSize: 12, fontWeight: "600" },

  // Content
  scrollContent: { padding: 16, paddingBottom: 40 },
  updateCard: {
    flexDirection: "row",
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    marginBottom: 12,
    elevation: 2,
    gap: 12,
  },
  updateIconWrap: { width: 50, height: 50, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  updateContent: { flex: 1 },
  updateTopRow: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 6 },
  typeBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  typeBadgeText: { fontSize: 10, fontWeight: "700" },
  sourceText: { fontSize: 10, fontWeight: "600" },
  updateTitle: { fontSize: 14, fontWeight: "700", marginBottom: 4 },
  updateDesc: { fontSize: 11, lineHeight: 16, marginBottom: 8 },
  updateBottom: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  dateText: { fontSize: 10 },
  viewMore: { flexDirection: "row", alignItems: "center", gap: 4 },
  viewMoreText: { fontSize: 11, fontWeight: "700" },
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
