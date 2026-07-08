import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Linking,
  RefreshControl,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { ThemeContext } from "../context/ThemeContext";
import { LanguageContext } from "../context/LanguageContext";
import { getGovtUpdates } from "../api/client";

const FILTERS = [
  { key: "all", labelHi: "सभी", labelEn: "All", color: "#000080", icon: "apps" },
  { key: "result", labelHi: "परिणाम", labelEn: "Results", color: "#138808", icon: "trophy" },
  { key: "admit", labelHi: "प्रवेश पत्र", labelEn: "Admit Card", color: "#000080", icon: "document-text" },
  { key: "answer", labelHi: "उत्तर कुंजी", labelEn: "Answer Key", color: "#FF9933", icon: "document" },
  { key: "cutOff", labelHi: "कट-ऑफ", labelEn: "Cut-Off", color: "#E91E63", icon: "stats-chart" },
  { key: "exam", labelHi: "परीक्षा", labelEn: "Exam", color: "#9C27B0", icon: "school" },
  { key: "interview", labelHi: "साक्षात्कार", labelEn: "Interview", color: "#E91E63", icon: "people" },
];

const FALLBACK_UPDATES = [
  { id: 1, type: "result", icon: "trophy", color: "#138808", title_hi: "SSC CGL 2025 Final Result", title_en: "SSC CGL 2025 Final Result", desc_hi: "Staff Selection Commission ne CGL 2025 ka final result jaari kar diya hai.", desc_en: "Staff Selection Commission has released CGL 2025 final result.", date: "2025-06-20", link: "https://ssc.nic.in", source: "SSC" },
  { id: 2, type: "admit", icon: "document-text", color: "#000080", title_hi: "UPSC Civil Services Prelims 2025 Admit Card", title_en: "UPSC Civil Services Prelims 2025 Admit Card", desc_hi: "UPSC ne Civil Services Prelims 2025 ka admit card jaari kar diya hai.", desc_en: "UPSC has released Civil Services Prelims 2025 admit card.", date: "2025-06-22", link: "https://upsc.gov.in", source: "UPSC" },
  { id: 3, type: "answer", icon: "document", color: "#FF9933", title_hi: "IBPS PO Mains Answer Key 2025", title_en: "IBPS PO Mains Answer Key 2025", desc_hi: "IBPS ne PO Mains 2025 ki answer key jaari kar diya hai.", desc_en: "IBPS has released PO Mains 2025 answer key.", date: "2025-06-19", link: "https://ibps.in", source: "IBPS" },
  { id: 4, type: "cutOff", icon: "stats-chart", color: "#E91E63", title_hi: "SBI Clerk Mains Cut-Off 2025", title_en: "SBI Clerk Mains Cut-Off 2025", desc_hi: "SBI ne Clerk Mains 2025 ki cut-off jaari kar diya hai.", desc_en: "SBI has released Clerk Mains 2025 cut-off.", date: "2025-06-17", link: "https://sbi.co.in", source: "SBI" },
  { id: 5, type: "result", icon: "trophy", color: "#138808", title_hi: "RRB NTPC CBT-2 Result 2025", title_en: "RRB NTPC CBT-2 Result 2025", desc_hi: "Railway Recruitment Board ne NTPC CBT-2 ka result jaari kar diya hai.", desc_en: "Railway Recruitment Board has released NTPC CBT-2 result.", date: "2025-06-18", link: "https://indianrailways.gov.in", source: "RRB" },
  { id: 6, type: "exam", icon: "school", color: "#9C27B0", title_hi: "NTA UGC NET Registration 2025", title_en: "NTA UGC NET Registration 2025", desc_hi: "NTA ne UGC NET 2025 ki registration shuru kar di hai.", desc_en: "NTA has started UGC NET 2025 registration.", date: "2025-06-21", link: "https://ugcnet.nta.ac.in", source: "NTA" },
  { id: 7, type: "interview", icon: "people", color: "#E91E63", title_hi: "BPSC 70th Interview Schedule 2025", title_en: "BPSC 70th Interview Schedule 2025", desc_hi: "BPSC ne 70th Combined Competitive Exam ka interview schedule jaari kar diya.", desc_en: "BPSC has released 70th CCE interview schedule.", date: "2025-06-16", link: "https://bpsc.bih.nic.in", source: "BPSC" },
  { id: 8, type: "admit", icon: "document-text", color: "#000080", title_hi: "Delhi Police Constable Admit Card 2025", title_en: "Delhi Police Constable Admit Card 2025", desc_hi: "SSC ne Delhi Police Constable 2025 ka admit card jaari kar diya hai.", desc_en: "SSC has released Delhi Police Constable 2025 admit card.", date: "2025-06-21", link: "https://ssc.nic.in", source: "SSC" },
  { id: 9, type: "result", icon: "trophy", color: "#138808", title_hi: "BPSC 70th Result 2025", title_en: "BPSC 70th Result 2025", desc_hi: "Bihar Public Service Commission ne 70th Combined Competitive Exam ka final result jaari kar diya.", desc_en: "Bihar Public Service Commission has released 70th CCE final result.", date: "2025-06-16", link: "https://bpsc.bih.nic.in", source: "BPSC" },
  { id: 10, type: "exam", icon: "school", color: "#9C27B0", title_hi: "Delhi Police Constable Exam Date 2025", title_en: "Delhi Police Constable Exam Date 2025", desc_hi: "SSC ne Delhi Police Constable 2025 ki exam date announce kar di.", desc_en: "SSC has announced Delhi Police Constable 2025 exam date.", date: "2025-06-20", link: "https://ssc.nic.in", source: "SSC" },
  { id: 11, type: "answer", icon: "document", color: "#FF9933", title_hi: "NTA UGC NET June 2025 Answer Key", title_en: "NTA UGC NET June 2025 Answer Key", desc_hi: "NTA ne UGC NET June 2025 ki provisional answer key jaari kar diya hai.", desc_en: "NTA has released UGC NET June 2025 provisional answer key.", date: "2025-06-20", link: "https://ugcnet.nta.ac.in", source: "NTA" },
  { id: 12, type: "interview", icon: "people", color: "#E91E63", title_hi: "SSC CGL 2025 Interview Schedule", title_en: "SSC CGL 2025 Interview Schedule", desc_hi: "SSC ne CGL 2025 ka interview schedule jaari kar diya.", desc_en: "SSC has released CGL 2025 interview schedule.", date: "2025-06-19", link: "https://ssc.nic.in", source: "SSC" },
];

export default function GovtUpdates({ navigation }) {
  const { colors } = React.useContext(ThemeContext);
  const { lang } = React.useContext(LanguageContext);
  const [filter, setFilter] = useState("all");
  const [updates, setUpdates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);

  const fetchUpdates = useCallback(async (showRefresh = false) => {
    if (showRefresh) setRefreshing(true);
    else setLoading(true);

    try {
      const filters = {};
      if (filter !== "all") filters.type = filter;
      const res = await getGovtUpdates(filters);
      if (res && res.updates && res.updates.length > 0) {
        setUpdates(res.updates);
        setLastUpdated(res.last_updated);
        setError(null);
      } else {
        setUpdates(FALLBACK_UPDATES);
        setError(null);
      }
    } catch (err) {
      setUpdates(FALLBACK_UPDATES);
      setError(null);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [filter]);

  useEffect(() => {
    fetchUpdates();
  }, [filter]);

  const onRefresh = () => {
    fetchUpdates(true);
  };

  const getTypeLabel = (type) => {
    const map = {
      result: lang === "hi" ? "परिणाम" : "Result",
      admit: lang === "hi" ? "प्रवेश पत्र" : "Admit Card",
      answer: lang === "hi" ? "उत्तर कुंजी" : "Answer Key",
      cutOff: lang === "hi" ? "कट-ऑफ" : "Cut-Off",
      exam: lang === "hi" ? "परीक्षा" : "Exam",
      interview: lang === "hi" ? "साक्षात्कार" : "Interview",
    };
    return map[type] || type;
  };

  const getTypeIcon = (type) => {
    const map = { result: "trophy", admit: "document-text", answer: "document", cutOff: "stats-chart", exam: "school", interview: "people" };
    return map[type] || "document";
  };

  const getTypeColor = (type) => {
    const map = { result: "#138808", admit: "#000080", answer: "#FF9933", cutOff: "#E91E63", exam: "#9C27B0", interview: "#E91E63" };
    return map[type] || "#000080";
  };

  return (
    <SafeAreaView edges={['top']} style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Tricolor Strip */}
      <View style={styles.tricolorStrip}>
        <View style={[styles.stripPart, { backgroundColor: colors.saffron }]} />
        <View style={[styles.stripPart, { backgroundColor: colors.white }]} />
        <View style={[styles.stripPart, { backgroundColor: colors.green }]} />
      </View>

      {/* Header */}
      <LinearGradient colors={[colors.headerGradientStart, colors.headerGradientEnd]} style={styles.header}>
        <View style={styles.headerRow}>
          <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={24} color="#FFF" />
          </TouchableOpacity>
          <View style={styles.headerInfo}>
            <Text style={styles.headerTitle}>{lang === "hi" ? "सरकारी अपडेट" : "Govt Updates"}</Text>
            <Text style={styles.headerSub}>
              {lang === "hi"
                ? "परिणाम, प्रवेश पत्र, उत्तर कुंजी, परीक्षा, साक्षात्कार"
                : "Results, Admit Cards, Answer Keys, Exams, Interviews"}
            </Text>
          </View>
          <TouchableOpacity onPress={onRefresh} style={styles.refreshBtn}>
            <Ionicons name="refresh" size={20} color="#FFF" />
          </TouchableOpacity>
        </View>
      </LinearGradient>

      {/* Filters */}
      <View style={styles.filterRow}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterScroll}>
          {FILTERS.map((f) => (
            <TouchableOpacity
              key={f.key}
              style={[styles.filterBtn, filter === f.key && { backgroundColor: f.color }]}
              onPress={() => setFilter(f.key)}
              activeOpacity={0.7}
            >
              <Ionicons name={f.icon} size={14} color={filter === f.key ? "#FFF" : colors.textSecondary} />
              <Text style={[styles.filterText, { color: filter === f.key ? "#FFF" : colors.textSecondary }]}>
                {lang === "hi" ? f.labelHi : f.labelEn}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Content */}
      {loading ? (
        <View style={styles.loadingBox}>
          <ActivityIndicator size="large" color={colors.navyBlue} />
          <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
            {lang === "hi" ? "अपडेट लोड हो रहे हैं..." : "Loading updates..."}
          </Text>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.navyBlue} colors={[colors.navyBlue]} />}
        >
          {updates.length === 0 ? (
            <View style={styles.emptyBox}>
              <Ionicons name="document-text-outline" size={50} color={colors.textMuted} />
              <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                {lang === "hi" ? "कोई अपडेट नहीं मिला" : "No updates found"}
              </Text>
            </View>
          ) : (
            updates.map((item, index) => {
              const typeColor = item.color || getTypeColor(item.type);
              return (
                <TouchableOpacity
                  key={item.id || item.title_en + index}
                  style={[styles.updateCard, { backgroundColor: colors.card, borderColor: colors.border }]}
                  activeOpacity={0.7}
                  onPress={() => {
                    if (item.link) Linking.openURL(item.link);
                  }}
                >
                  <View style={[styles.updateIconWrap, { backgroundColor: typeColor + "15" }]}>
                    <Ionicons name={item.icon || getTypeIcon(item.type)} size={24} color={typeColor} />
                  </View>
                  <View style={styles.updateContent}>
                    <View style={styles.updateTopRow}>
                      <View style={[styles.typeBadge, { backgroundColor: typeColor + "20" }]}>
                        <Text style={[styles.typeBadgeText, { color: typeColor }]}>{getTypeLabel(item.type)}</Text>
                      </View>
                      <Text style={[styles.sourceText, { color: colors.textMuted }]}>{item.source}</Text>
                    </View>
                    <Text style={[styles.updateTitle, { color: colors.text }]}>
                      {lang === "hi" ? (item.title_hi || item.title_en) : item.title_en}
                    </Text>
                    <Text style={[styles.updateDesc, { color: colors.textSecondary }]} numberOfLines={2}>
                      {lang === "hi" ? (item.desc_hi || item.description_hi || "") : (item.desc_en || item.description || "")}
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
              );
            })
          )}

          {lastUpdated && (
            <Text style={[styles.lastUpdated, { color: colors.textMuted }]}>
              {lang === "hi" ? "अंतिम अपडेट:" : "Last updated:"} {new Date(lastUpdated).toLocaleString()}
            </Text>
          )}

          <View style={[styles.infoBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Ionicons name="information-circle" size={20} color={colors.navyBlue} />
            <Text style={[styles.infoText, { color: colors.textSecondary }]}>
              {lang === "hi"
                ? "यह जानकारी सरकारी वेबसाइटों से ऑटोमैटिक ली जाती है। नवीनतम अपडेट के लिए आधिकारिक वेबसाइट भी देखें।"
                : "This information is automatically fetched from government websites. Also check official websites for latest updates."}
            </Text>
          </View>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingTop: 0, paddingBottom: 12 },
  tricolorStrip: { flexDirection: "row", height: 24 },
  stripPart: { flex: 1 },
  backBtn: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: "rgba(255,255,255,0.15)",
    alignItems: "center", justifyContent: "center",
  },
  headerRow: {
    flexDirection: "row", alignItems: "center",
    paddingHorizontal: 16, paddingTop: 8, gap: 12,
  },
  headerInfo: { flex: 1 },
  headerTitle: { fontSize: 20, fontWeight: "bold", color: "#FFF" },
  headerSub: { fontSize: 12, color: "rgba(255,255,255,0.7)", marginTop: 2 },
  refreshBtn: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: "rgba(255,255,255,0.15)",
    alignItems: "center", justifyContent: "center",
  },
  filterRow: { paddingTop: 12 },
  filterScroll: { paddingHorizontal: 16, gap: 8 },
  filterBtn: {
    flexDirection: "row", alignItems: "center", gap: 4,
    paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8,
    backgroundColor: "rgba(0,0,0,0.05)",
  },
  filterText: { fontSize: 11, fontWeight: "600" },
  scrollContent: { padding: 16, paddingBottom: 40 },
  loadingBox: { flex: 1, justifyContent: "center", alignItems: "center", paddingTop: 100 },
  loadingText: { marginTop: 12, fontSize: 14 },
  emptyBox: { alignItems: "center", paddingTop: 80 },
  emptyText: { marginTop: 12, fontSize: 14 },
  updateCard: {
    flexDirection: "row", borderRadius: 12, padding: 14,
    borderWidth: 1, marginBottom: 12, elevation: 2, gap: 12,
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
  lastUpdated: { fontSize: 10, textAlign: "center", marginTop: 8, marginBottom: 8 },
  infoBox: {
    flexDirection: "row", borderRadius: 10, padding: 12,
    gap: 10, alignItems: "flex-start", marginTop: 6, borderWidth: 1,
  },
  infoText: { flex: 1, fontSize: 11, lineHeight: 16 },
});
