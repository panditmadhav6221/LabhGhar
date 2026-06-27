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
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { ThemeContext } from "../context/ThemeContext";
import { LanguageContext } from "../context/LanguageContext";

const GOVT_UPDATES = [
  {
    id: 1,
    type: "result",
    icon: "trophy",
    color: "#4CAF50",
    titleHi: "SSC CGL 2025 Final Result",
    titleEn: "SSC CGL 2025 Final Result",
    descHi: "Staff Selection Commission ne CGL 2025 ka final result jaari kar diya hai. Tier-3 aur interview ke baad final merit list out.",
    descEn: "Staff Selection Commission has released CGL 2025 final result. Final merit list after Tier-3 and interview.",
    date: "2025-06-20",
    link: "https://ssc.nic.in",
    source: "SSC",
  },
  {
    id: 2,
    type: "result",
    icon: "trophy",
    color: "#4CAF50",
    titleHi: "RRB NTPC CBT-2 Result 2025",
    titleEn: "RRB NTPC CBT-2 Result 2025",
    descHi: "Railway Recruitment Board ne NTPC CBT-2 ka result jaari kar diya hai. Zone-wise cut-off aur merit list dekhein.",
    descEn: "Railway Recruitment Board has released NTPC CBT-2 result. Check zone-wise cut-off and merit list.",
    date: "2025-06-18",
    link: "https://indianrailways.gov.in",
    source: "RRB",
  },
  {
    id: 3,
    type: "admit",
    icon: "document-text",
    color: "#2196F3",
    titleHi: "UPSC Civil Services Prelims 2025 Admit Card",
    titleEn: "UPSC Civil Services Prelims 2025 Admit Card",
    descHi: "UPSC ne Civil Services Prelims 2025 ka admit card jaari kar diya hai. Website se download karein.",
    descEn: "UPSC has released Civil Services Prelims 2025 admit card. Download from website.",
    date: "2025-06-22",
    link: "https://upsc.gov.in",
    source: "UPSC",
  },
  {
    id: 4,
    type: "answer",
    icon: "document",
    color: "#FF9800",
    titleHi: "IBPS PO Mains Answer Key 2025",
    titleEn: "IBPS PO Mains Answer Key 2025",
    descHi: "IBPS ne PO Mains 2025 ki answer key jaari kar diya hai. Objections 3 din ke andar daal sakte hain.",
    descEn: "IBPS has released PO Mains 2025 answer key. You can submit objections within 3 days.",
    date: "2025-06-19",
    link: "https://ibps.in",
    source: "IBPS",
  },
  {
    id: 5,
    type: "result",
    icon: "trophy",
    color: "#4CAF50",
    titleHi: "CTET December 2024 Result",
    titleEn: "CTET December 2024 Result",
    descHi: "CBSE ne CTET December 2024 ka result jaari kar diya hai. Paper 1 aur Paper 2 dono ka result available hai.",
    descEn: "CBSE has released CTET December 2024 result. Both Paper 1 and Paper 2 results are available.",
    date: "2025-06-15",
    link: "https://ctet.nic.in",
    source: "CBSE",
  },
  {
    id: 6,
    type: "admit",
    icon: "document-text",
    color: "#2196F3",
    titleHi: "Delhi Police Constable Admit Card 2025",
    titleEn: "Delhi Police Constable Admit Card 2025",
    descHi: "SSC ne Delhi Police Constable 2025 ka admit card jaari kar diya hai. Exam date aur center details check karein.",
    descEn: "SSC has released Delhi Police Constable 2025 admit card. Check exam date and center details.",
    date: "2025-06-21",
    link: "https://ssc.nic.in",
    source: "SSC",
  },
  {
    id: 7,
    type: "cutOff",
    icon: "stats-chart",
    color: "#9C27B0",
    titleHi: "SBI Clerk Mains Cut-Off 2025",
    titleEn: "SBI Clerk Mains Cut-Off 2025",
    descHi: "SBI ne Clerk Mains 2025 ki cut-off jaari kar diya hai. State-wise cut-off dekhein aur next step ki taiyari karein.",
    descEn: "SBI has released Clerk Mains 2025 cut-off. Check state-wise cut-off and prepare for next step.",
    date: "2025-06-17",
    link: "https://sbi.co.in",
    source: "SBI",
  },
  {
    id: 8,
    type: "answer",
    icon: "document",
    color: "#FF9800",
    titleHi: "NTA UGC NET June 2025 Answer Key",
    titleEn: "NTA UGC NET June 2025 Answer Key",
    descHi: "NTA ne UGC NET June 2025 ki provisional answer key jaari kar diya hai. Challenge window open hai.",
    descEn: "NTA has released UGC NET June 2025 provisional answer key. Challenge window is open.",
    date: "2025-06-20",
    link: "https://ugcnet.nta.ac.in",
    source: "NTA",
  },
  {
    id: 9,
    type: "result",
    icon: "trophy",
    color: "#4CAF50",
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
    color: "#2196F3",
    titleHi: "RRB ALP CBT-2 Admit Card 2025",
    titleEn: "RRB ALP CBT-2 Admit Card 2025",
    descHi: "RRB ne Assistant Loco Pilot CBT-2 ka admit card jaari kar diya hai. Apne zone ki website se download karein.",
    descEn: "RRB has released Assistant Loco Pilot CBT-2 admit card. Download from your zone website.",
    date: "2025-06-23",
    link: "https://indianrailways.gov.in",
    source: "RRB",
  },
];

const FILTERS = [
  { key: "all", labelHi: "Sab", labelEn: "All", color: "#6C63FF" },
  { key: "result", labelHi: "Results", labelEn: "Results", color: "#4CAF50" },
  { key: "admit", labelHi: "Admit Card", labelEn: "Admit Card", color: "#2196F3" },
  { key: "answer", labelHi: "Answer Key", labelEn: "Answer Key", color: "#FF9800" },
  { key: "cutOff", labelHi: "Cut-Off", labelEn: "Cut-Off", color: "#9C27B0" },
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
    if (type === "result") return lang === "hi" ? "Result" : "Result";
    if (type === "admit") return lang === "hi" ? "Admit Card" : "Admit Card";
    if (type === "answer") return lang === "hi" ? "Answer Key" : "Answer Key";
    return lang === "hi" ? "Cut-Off" : "Cut-Off";
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <LinearGradient colors={["#11998e", "#38ef7d"]} style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#FFF" />
        </TouchableOpacity>
        <Ionicons name="newspaper" size={36} color="#FFF" />
        <Text style={styles.headerTitle}>{lang === "hi" ? "Sarkari Updates" : "Govt Updates"}</Text>
        <Text style={styles.headerSub}>{lang === "hi" ? "Results, Admit Cards, Answer Keys" : "Results, Admit Cards, Answer Keys"}</Text>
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
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
      >
        {filtered.map((item) => (
          <TouchableOpacity
            key={item.id}
            style={[styles.updateCard, { backgroundColor: colors.card, borderColor: colors.border }]}
            activeOpacity={0.7}
            onPress={() => Linking.openURL(item.link)}
          >
            <View style={[styles.updateIconWrap, { backgroundColor: item.color + "15" }]}>
              <Ionicons name={item.icon} size={28} color={item.color} />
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
                  <Text style={[styles.viewMoreText, { color: colors.primary }]}>{lang === "hi" ? "Dekhein" : "View"}</Text>
                  <Ionicons name="open-outline" size={14} color={colors.primary} />
                </View>
              </View>
            </View>
          </TouchableOpacity>
        ))}

        <View style={[styles.infoBox, { backgroundColor: colors.card }]}>
          <Ionicons name="information-circle" size={20} color={colors.primary} />
          <Text style={[styles.infoText, { color: colors.textSecondary }]}>
            {lang === "hi"
              ? "Yeh links sarkari websites ki taraf le jaati hain. Latest updates ke liye official websites check karte rahein."
              : "These links lead to official government websites. Keep checking official websites for latest updates."}
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingTop: 50, paddingBottom: 20, paddingHorizontal: 20 },
  backBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: "rgba(255,255,255,0.2)", alignItems: "center", justifyContent: "center", marginBottom: 10 },
  headerTitle: { fontSize: 24, fontWeight: "bold", color: "#FFF" },
  headerSub: { fontSize: 14, color: "rgba(255,255,255,0.7)", marginTop: 4 },
  filterRow: { paddingTop: 12 },
  filterScroll: { paddingHorizontal: 20, gap: 10 },
  filterBtn: { paddingHorizontal: 18, paddingVertical: 8, borderRadius: 20, backgroundColor: "rgba(0,0,0,0.05)" },
  filterText: { fontSize: 13, fontWeight: "600" },
  scrollContent: { padding: 20, paddingBottom: 40 },
  updateCard: { flexDirection: "row", borderRadius: 16, padding: 16, borderWidth: 0.5, marginBottom: 14, elevation: 2, shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 8, gap: 14 },
  updateIconWrap: { width: 56, height: 56, borderRadius: 16, alignItems: "center", justifyContent: "center" },
  updateContent: { flex: 1 },
  updateTopRow: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 6 },
  typeBadge: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: 10 },
  typeBadgeText: { fontSize: 11, fontWeight: "700" },
  sourceText: { fontSize: 11, fontWeight: "600" },
  updateTitle: { fontSize: 15, fontWeight: "700", marginBottom: 4 },
  updateDesc: { fontSize: 12, lineHeight: 18, marginBottom: 8 },
  updateBottom: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  dateText: { fontSize: 11 },
  viewMore: { flexDirection: "row", alignItems: "center", gap: 4 },
  viewMoreText: { fontSize: 12, fontWeight: "700" },
  infoBox: { flexDirection: "row", borderRadius: 12, padding: 14, gap: 10, alignItems: "flex-start", marginTop: 6 },
  infoText: { flex: 1, fontSize: 12, lineHeight: 18 },
});
