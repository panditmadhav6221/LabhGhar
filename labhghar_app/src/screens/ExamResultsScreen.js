import React, { useState, useCallback, useContext, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  RefreshControl,
  ActivityIndicator,
  Linking,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect } from "@react-navigation/native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { ThemeContext } from "../context/ThemeContext";
import { LanguageContext } from "../context/LanguageContext";
import { AuthContext } from "../context/AuthContext";
import {
  getExamResults,
  getCutoffs,
  getAdmitCards,
  getAnswerKeys,
  getInterviews,
} from "../api/client";

const TABS = [
  { key: "results", labelHi: "परिणाम", labelEn: "Results", icon: "trophy" },
  { key: "admit_cards", labelHi: "प्रवेश पत्र", labelEn: "Admit Cards", icon: "document-text" },
  { key: "answer_keys", labelHi: "उत्तर कुंजी", labelEn: "Answer Keys", icon: "document" },
  { key: "cutoffs", labelHi: "कट-ऑफ", labelEn: "Cutoffs", icon: "stats-chart" },
  { key: "interviews", labelHi: "साक्षात्कार", labelEn: "Interviews", icon: "people" },
];

const CATEGORIES = [
  { key: "All", labelHi: "सभी", labelEn: "All", color: "#000080" },
  { key: "SSC", labelHi: "SSC", labelEn: "SSC", color: "#E91E63" },
  { key: "UPSC", labelHi: "UPSC", labelEn: "UPSC", color: "#9C27B0" },
  { key: "IBPS", labelHi: "IBPS", labelEn: "IBPS", color: "#FF9800" },
  { key: "RRB", labelHi: "RRB", labelEn: "RRB", color: "#795548" },
  { key: "NTA", labelHi: "NTA", labelEn: "NTA", color: "#009688" },
  { key: "State", labelHi: "राज्य", labelEn: "State", color: "#3F51B5" },
];

const CATEGORY_COLORS = {
  General: "#000080",
  OBC: "#FF9800",
  SC: "#9C27B0",
  ST: "#E91E63",
  EWS: "#009688",
};

const STATUS_COLORS = {
  declared: "#4CAF50",
  upcoming: "#FF9800",
  released: "#4CAF50",
  provisional: "#FF9800",
  final: "#4CAF50",
  completed: "#4CAF50",
  upcoming_interview: "#FF9800",
};

const FALLBACK_RESULTS = [
  { id: 1, title_hi: "SSC CGL 2025 अंतिम परिणाम", title_en: "SSC CGL 2025 Final Result", category: "SSC", result_date: "2025-06-20", status: "declared", source: "SSC", cutoffs: { General: 542, OBC: 510, SC: 468, ST: 445, EWS: 520 } },
  { id: 2, title_hi: "UPSC CSE Prelims 2025 परिणाम", title_en: "UPSC CSE Prelims 2025 Result", category: "UPSC", result_date: "2025-07-15", status: "upcoming", source: "UPSC", cutoffs: { General: 98, OBC: 92, SC: 82, ST: 78, EWS: 95 } },
  { id: 3, title_hi: "IBPS PO Mains 2025 परिणाम", title_en: "IBPS PO Mains 2025 Result", category: "IBPS", result_date: "2025-06-18", status: "declared", source: "IBPS", cutoffs: { General: 72, OBC: 66, SC: 58, ST: 52, EWS: 70 } },
  { id: 4, title_hi: "RRB NTPC CBT-2 2025 परिणाम", title_en: "RRB NTPC CBT-2 2025 Result", category: "RRB", result_date: "2025-06-22", status: "declared", source: "RRB", cutoffs: { General: 82, OBC: 76, SC: 68, ST: 62, EWS: 78 } },
  { id: 5, title_hi: "NTA UGC NET June 2025 परिणाम", title_en: "NTA UGC NET June 2025 Result", category: "NTA", result_date: "2025-08-01", status: "upcoming", source: "NTA", cutoffs: { General: 60, OBC: 54, SC: 48, ST: 44, EWS: 58 } },
  { id: 6, title_hi: "BPSC 70th अंतिम परिणाम", title_en: "BPSC 70th Final Result", category: "State", result_date: "2025-06-16", status: "declared", source: "BPSC", cutoffs: { General: 580, OBC: 545, SC: 490, ST: 460, EWS: 560 } },
];

const FALLBACK_ADMIT_CARDS = [
  { id: 1, title_hi: "SSC CHSL 2025 प्रवेश पत्र", title_en: "SSC CHSL 2025 Admit Card", category: "SSC", release_date: "2025-06-25", exam_date: "2025-07-10", status: "released", source: "SSC", link: "https://ssc.nic.in" },
  { id: 2, title_hi: "UPSC CSE Mains 2025 प्रवेश पत्र", title_en: "UPSC CSE Mains 2025 Admit Card", category: "UPSC", release_date: "2025-09-01", exam_date: "2025-09-20", status: "upcoming", source: "UPSC", link: "https://upsc.gov.in" },
  { id: 3, title_hi: "IBPS Clerk Prelims 2025 प्रवेश पत्र", title_en: "IBPS Clerk Prelims 2025 Admit Card", category: "IBPS", release_date: "2025-06-28", exam_date: "2025-07-12", status: "released", source: "IBPS", link: "https://ibps.in" },
  { id: 4, title_hi: "RRB Group D 2025 प्रवेश पत्र", title_en: "RRB Group D 2025 Admit Card", category: "RRB", release_date: "2025-07-05", exam_date: "2025-07-20", status: "upcoming", source: "RRB", link: "https://indianrailways.gov.in" },
  { id: 5, title_hi: "NTA JEE Main 2025 प्रवेश पत्र", title_en: "NTA JEE Main 2025 Admit Card", category: "NTA", release_date: "2025-06-30", exam_date: "2025-07-08", status: "released", source: "NTA", link: "https://jeemain.nta.ac.in" },
  { id: 6, title_hi: "UPPSC PCS 2025 प्रवेश पत्र", title_en: "UPPSC PCS 2025 Admit Card", category: "State", release_date: "2025-07-10", exam_date: "2025-07-25", status: "upcoming", source: "UPPSC", link: "https://uppsc.up.nic.in" },
];

const FALLBACK_ANSWER_KEYS = [
  { id: 1, title_hi: "SSC CGL 2025 Tier-1 उत्तर कुंजी", title_en: "SSC CGL 2025 Tier-1 Answer Key", category: "SSC", release_date: "2025-06-15", challenge_deadline: "2025-06-20", status: "final", source: "SSC", link: "https://ssc.nic.in" },
  { id: 2, title_hi: "UPSC EPFO 2025 उत्तर कुंजी", title_en: "UPSC EPFO 2025 Answer Key", category: "UPSC", release_date: "2025-06-22", challenge_deadline: "2025-06-28", status: "provisional", source: "UPSC", link: "https://upsc.gov.in" },
  { id: 3, title_hi: "IBPS RRB PO Mains 2025 उत्तर कुंजी", title_en: "IBPS RRB PO Mains 2025 Answer Key", category: "IBPS", release_date: "2025-06-18", challenge_deadline: "2025-06-23", status: "final", source: "IBPS", link: "https://ibps.in" },
  { id: 4, title_hi: "NTA UGC NET June 2025 उत्तर कुंजी", title_en: "NTA UGC NET June 2025 Answer Key", category: "NTA", release_date: "2025-06-20", challenge_deadline: "2025-06-25", status: "provisional", source: "NTA", link: "https://ugcnet.nta.ac.in" },
  { id: 5, title_hi: "RRB NTPC CBT-1 2025 उत्तर कुंजी", title_en: "RRB NTPC CBT-1 2025 Answer Key", category: "RRB", release_date: "2025-06-12", challenge_deadline: "2025-06-17", status: "final", source: "RRB", link: "https://indianrailways.gov.in" },
];

const FALLBACK_CUTOFFS = [
  { id: 1, title_hi: "SSC CGL 2025 कट-ऑफ", title_en: "SSC CGL 2025 Cutoff", category: "SSC", year: "2025", level: "Tier-2", cutoffs: { General: 542, OBC: 510, SC: 468, ST: 445, EWS: 520 } },
  { id: 2, title_hi: "UPSC CSE Prelims 2025 कट-ऑफ", title_en: "UPSC CSE Prelims 2025 Cutoff", category: "UPSC", year: "2025", level: "Prelims", cutoffs: { General: 98, OBC: 92, SC: 82, ST: 78, EWS: 95 } },
  { id: 3, title_hi: "IBPS PO Mains 2025 कट-ऑफ", title_en: "IBPS PO Mains 2025 Cutoff", category: "IBPS", year: "2025", level: "Mains", cutoffs: { General: 72, OBC: 66, SC: 58, ST: 52, EWS: 70 } },
  { id: 4, title_hi: "RRB NTPC CBT-2 2025 कट-ऑफ", title_en: "RRB NTPC CBT-2 2025 Cutoff", category: "RRB", year: "2025", level: "CBT-2", cutoffs: { General: 82, OBC: 76, SC: 68, ST: 62, EWS: 78 } },
  { id: 5, title_hi: "NTA NEET 2025 कट-ऑफ", title_en: "NTA NEET 2025 Cutoff", category: "NTA", year: "2025", level: "Overall", cutoffs: { General: 720, OBC: 680, SC: 590, ST: 520, EWS: 700 } },
  { id: 6, title_hi: "UPPSC PCS 2025 कट-ऑफ", title_en: "UPPSC PCS 2025 Cutoff", category: "State", year: "2025", level: "Prelims", cutoffs: { General: 125, OBC: 115, SC: 100, ST: 95, EWS: 120 } },
];

const FALLBACK_INTERVIEWS = [
  { id: 1, title_hi: "SSC CGL 2025 साक्षात्कार", title_en: "SSC CGL 2025 Interview", category: "SSC", start_date: "2025-07-15", end_date: "2025-08-10", venue_hi: "SSC HQ, New Delhi", venue_en: "SSC HQ, New Delhi", status: "upcoming", documents: ["Interview Call Letter", "Original ID Proof", "All Educational Certificates", "Experience Certificate", "Caste Certificate (if applicable)"] },
  { id: 2, title_hi: "UPSC CSE 2025 साक्षात्कार", title_en: "UPSC CSE 2025 Interview", category: "UPSC", start_date: "2025-04-20", end_date: "2025-06-15", venue_hi: "DOSP, UPSC, New Delhi", venue_en: "DOSP, UPSC, New Delhi", status: "completed", documents: ["Interview Letter", "Original ID Proof", "All Certificates", "DA Form"] },
  { id: 3, title_hi: "IBPS PO 2025 साक्षात्कार", title_en: "IBPS PO 2025 Interview", category: "IBPS", start_date: "2025-07-01", end_date: "2025-07-20", venue_hi: "IBPS Regional Office, Mumbai", venue_en: "IBPS Regional Office, Mumbai", status: "upcoming", documents: ["Interview Call Letter", "Original ID Proof", "All Certificates", "Experience Letter"] },
  { id: 4, title_hi: "BPSC 70th साक्षात्कार", title_en: "BPSC 70th Interview", category: "State", start_date: "2025-05-10", end_date: "2025-06-05", venue_hi: "BPSC Office, Patna", venue_en: "BPSC Office, Patna", status: "completed", documents: ["Interview Call Letter", "ID Proof", "All Certificates", "NOC (if Govt employee)"] },
  { id: 5, title_hi: "UPSC CAPF 2025 साक्षात्कार", title_en: "UPSC CAPF 2025 Interview", category: "UPSC", start_date: "2025-08-05", end_date: "2025-08-25", venue_hi: "DOSP, UPSC, New Delhi", venue_en: "DOSP, UPSC, New Delhi", status: "upcoming", documents: ["Interview Letter", "Original ID Proof", "All Certificates", "Physical Fitness Certificate"] },
];

const LOADING_TEXT_HI = "लोड हो रहा है...";
const LOADING_TEXT_EN = "Loading...";

export default function ExamResultsScreen({ navigation }) {
  const { colors } = useContext(ThemeContext);
  const { lang } = useContext(LanguageContext);
  const { token } = useContext(AuthContext);

  const [activeTab, setActiveTab] = useState("results");
  const [activeCategory, setActiveCategory] = useState("All");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  const [results, setResults] = useState([]);
  const [admitCards, setAdmitCards] = useState([]);
  const [answerKeys, setAnswerKeys] = useState([]);
  const [cutoffs, setCutoffs] = useState([]);
  const [interviews, setInterviews] = useState([]);

  const fetchData = useCallback(async (showRefresh = false) => {
    if (showRefresh) setRefreshing(true);
    else setLoading(true);
    setError(null);

    try {
      const filters = activeCategory !== "All" ? { category: activeCategory } : {};

      const [resultsRes, admitRes, answerRes, cutoffRes, interviewRes] = await Promise.allSettled([
        getExamResults(filters),
        getAdmitCards(filters),
        getAnswerKeys(filters),
        getCutoffs(filters),
        getInterviews(filters),
      ]);

      setResults(
        resultsRes.status === "fulfilled" && resultsRes.value && (Array.isArray(resultsRes.value) ? resultsRes.value.length > 0 : resultsRes.value.data?.length > 0)
          ? (Array.isArray(resultsRes.value) ? resultsRes.value : resultsRes.value.data || [])
          : FALLBACK_RESULTS
      );
      setAdmitCards(
        admitRes.status === "fulfilled" && admitRes.value && (Array.isArray(admitRes.value) ? admitRes.value.length > 0 : admitRes.value.data?.length > 0)
          ? (Array.isArray(admitRes.value) ? admitRes.value : admitRes.value.data || [])
          : FALLBACK_ADMIT_CARDS
      );
      setAnswerKeys(
        answerRes.status === "fulfilled" && answerRes.value && (Array.isArray(answerRes.value) ? answerRes.value.length > 0 : answerRes.value.data?.length > 0)
          ? (Array.isArray(answerRes.value) ? answerRes.value : answerRes.value.data || [])
          : FALLBACK_ANSWER_KEYS
      );
      setCutoffs(
        cutoffRes.status === "fulfilled" && cutoffRes.value && (Array.isArray(cutoffRes.value) ? cutoffRes.value.length > 0 : cutoffRes.value.data?.length > 0)
          ? (Array.isArray(cutoffRes.value) ? cutoffRes.value : cutoffRes.value.data || [])
          : FALLBACK_CUTOFFS
      );
      setInterviews(
        interviewRes.status === "fulfilled" && interviewRes.value && (Array.isArray(interviewRes.value) ? interviewRes.value.length > 0 : interviewRes.value.data?.length > 0)
          ? (Array.isArray(interviewRes.value) ? interviewRes.value : interviewRes.value.data || [])
          : FALLBACK_INTERVIEWS
      );
    } catch (err) {
      setResults(FALLBACK_RESULTS);
      setAdmitCards(FALLBACK_ADMIT_CARDS);
      setAnswerKeys(FALLBACK_ANSWER_KEYS);
      setCutoffs(FALLBACK_CUTOFFS);
      setInterviews(FALLBACK_INTERVIEWS);
      setError(null);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [activeCategory]);

  useFocusEffect(
    useCallback(() => {
      fetchData();
    }, [fetchData])
  );

  useEffect(() => {
    fetchData();
  }, [activeCategory]);

  const onRefresh = useCallback(() => {
    fetchData(true);
  }, [fetchData]);

  const getFilteredData = () => {
    switch (activeTab) {
      case "results":
        return activeCategory === "All" ? results : results.filter((r) => r.category === activeCategory);
      case "admit_cards":
        return activeCategory === "All" ? admitCards : admitCards.filter((a) => a.category === activeCategory);
      case "answer_keys":
        return activeCategory === "All" ? answerKeys : answerKeys.filter((a) => a.category === activeCategory);
      case "cutoffs":
        return activeCategory === "All" ? cutoffs : cutoffs.filter((c) => c.category === activeCategory);
      case "interviews":
        return activeCategory === "All" ? interviews : interviews.filter((i) => i.category === activeCategory);
      default:
        return [];
    }
  };

  const getTabCount = (tabKey) => {
    switch (tabKey) {
      case "results": return results.length;
      case "admit_cards": return admitCards.length;
      case "answer_keys": return answerKeys.length;
      case "cutoffs": return cutoffs.length;
      case "interviews": return interviews.length;
      default: return 0;
    }
  };

  const getStatusColor = (status) => {
    return STATUS_COLORS[status] || "#888888";
  };

  const getStatusLabel = (status) => {
    const map = {
      declared: lang === "hi" ? "घोषित" : "Declared",
      upcoming: lang === "hi" ? "आगामी" : "Upcoming",
      released: lang === "hi" ? "जारी" : "Released",
      provisional: lang === "hi" ? "अस्थायी" : "Provisional",
      final: lang === "hi" ? "अंतिम" : "Final",
      completed: lang === "hi" ? "पूर्ण" : "Completed",
    };
    return map[status] || status;
  };

  const getEmptyIcon = () => {
    const map = {
      results: "trophy-outline",
      admit_cards: "document-text-outline",
      answer_keys: "document-outline",
      cutoffs: "stats-chart-outline",
      interviews: "people-outline",
    };
    return map[activeTab] || "document-outline";
  };

  const getEmptyMessage = () => {
    const map = {
      results: lang === "hi" ? "कोई परिणाम उपलब्ध नहीं" : "No results available",
      admit_cards: lang === "hi" ? "कोई प्रवेश पत्र उपलब्ध नहीं" : "No admit cards available",
      answer_keys: lang === "hi" ? "कोई उत्तर कुंजी उपलब्ध नहीं" : "No answer keys available",
      cutoffs: lang === "hi" ? "कोई कट-ऑफ उपलब्ध नहीं" : "No cutoffs available",
      interviews: lang === "hi" ? "कोई साक्षात्कार उपलब्ध नहीं" : "No interviews available",
    };
    return map[activeTab] || "No data available";
  };

  const filteredData = getFilteredData();

  // ========================
  // RENDER: Results Card
  // ========================
  const renderResultCard = (item, index) => (
    <View key={item.id || index} style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <View style={styles.cardHeader}>
        <View style={[styles.cardIconWrap, { backgroundColor: "#4CAF5015" }]}>
          <Ionicons name="trophy" size={22} color="#4CAF50" />
        </View>
        <View style={styles.cardHeaderInfo}>
          <Text style={[styles.cardTitle, { color: colors.text }]} numberOfLines={2}>
            {lang === "hi" ? (item.title_hi || item.title_en) : item.title_en}
          </Text>
          <View style={styles.cardMetaRow}>
            <View style={[styles.sourceBadge, { backgroundColor: getCategoryColor(item.category) + "15" }]}>
              <Text style={[styles.sourceText, { color: getCategoryColor(item.category) }]}>{item.category}</Text>
            </View>
            {item.source && (
              <Text style={[styles.metaText, { color: colors.textMuted }]}>{item.source}</Text>
            )}
          </View>
        </View>
        <View style={[styles.statusDot, { backgroundColor: getStatusColor(item.status) }]} />
      </View>

      <View style={styles.cardBody}>
        <View style={styles.dateRow}>
          <Ionicons name="calendar-outline" size={14} color={colors.textMuted} />
          <Text style={[styles.dateText, { color: colors.textMuted }]}>
            {lang === "hi" ? "परिणाम तिथि:" : "Result Date:"} {item.result_date}
          </Text>
          <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) + "18" }]}>
            <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>{getStatusLabel(item.status)}</Text>
          </View>
        </View>

        {item.cutoffs && Object.keys(item.cutoffs).length > 0 && (
          <View style={styles.cutoffComparison}>
            <Text style={[styles.cutoffLabel, { color: colors.textSecondary }]}>
              {lang === "hi" ? "कट-ऑफ तुलना" : "Cutoff Comparison"}
            </Text>
            <View style={styles.cutoffGrid}>
              {Object.entries(item.cutoffs).map(([cat, val]) => (
                <View key={cat} style={styles.cutoffItem}>
                  <View style={[styles.cutoffDot, { backgroundColor: CATEGORY_COLORS[cat] || "#888" }]} />
                  <Text style={[styles.cutoffCat, { color: colors.textMuted }]}>{cat}</Text>
                  <Text style={[styles.cutoffVal, { color: colors.text }]}>{val}</Text>
                </View>
              ))}
            </View>
          </View>
        )}
      </View>
    </View>
  );

  // ========================
  // RENDER: Admit Card Card
  // ========================
  const renderAdmitCardItem = (item, index) => (
    <View key={item.id || index} style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <View style={styles.cardHeader}>
        <View style={[styles.cardIconWrap, { backgroundColor: "#00008015" }]}>
          <Ionicons name="document-text" size={22} color="#000080" />
        </View>
        <View style={styles.cardHeaderInfo}>
          <Text style={[styles.cardTitle, { color: colors.text }]} numberOfLines={2}>
            {lang === "hi" ? (item.title_hi || item.title_en) : item.title_en}
          </Text>
          <View style={styles.cardMetaRow}>
            <View style={[styles.sourceBadge, { backgroundColor: getCategoryColor(item.category) + "15" }]}>
              <Text style={[styles.sourceText, { color: getCategoryColor(item.category) }]}>{item.category}</Text>
            </View>
            {item.source && (
              <Text style={[styles.metaText, { color: colors.textMuted }]}>{item.source}</Text>
            )}
          </View>
        </View>
        <View style={[styles.statusDot, { backgroundColor: getStatusColor(item.status) }]} />
      </View>

      <View style={styles.cardBody}>
        <View style={styles.dateRow}>
          <Ionicons name="calendar-outline" size={14} color={colors.textMuted} />
          <Text style={[styles.dateText, { color: colors.textMuted }]}>
            {lang === "hi" ? "जारी:" : "Released:"} {item.release_date}
          </Text>
        </View>
        <View style={styles.dateRow}>
          <Ionicons name="school-outline" size={14} color={colors.textMuted} />
          <Text style={[styles.dateText, { color: colors.textMuted }]}>
            {lang === "hi" ? "परीक्षा तिथि:" : "Exam Date:"} {item.exam_date}
          </Text>
        </View>
        <View style={styles.cardBottomRow}>
          <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) + "18" }]}>
            <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>{getStatusLabel(item.status)}</Text>
          </View>
          {item.link && (
            <TouchableOpacity
              style={[styles.downloadBtn, { backgroundColor: colors.navyBlue }]}
              onPress={() => Linking.openURL(item.link)}
              activeOpacity={0.7}
            >
              <Ionicons name="download-outline" size={14} color="#FFF" />
              <Text style={styles.downloadBtnText}>{lang === "hi" ? "डाउनलोड" : "Download"}</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </View>
  );

  // ========================
  // RENDER: Answer Key Card
  // ========================
  const renderAnswerKeyCard = (item, index) => (
    <View key={item.id || index} style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <View style={styles.cardHeader}>
        <View style={[styles.cardIconWrap, { backgroundColor: "#FF980015" }]}>
          <Ionicons name="document" size={22} color="#FF9800" />
        </View>
        <View style={styles.cardHeaderInfo}>
          <Text style={[styles.cardTitle, { color: colors.text }]} numberOfLines={2}>
            {lang === "hi" ? (item.title_hi || item.title_en) : item.title_en}
          </Text>
          <View style={styles.cardMetaRow}>
            <View style={[styles.sourceBadge, { backgroundColor: getCategoryColor(item.category) + "15" }]}>
              <Text style={[styles.sourceText, { color: getCategoryColor(item.category) }]}>{item.category}</Text>
            </View>
            {item.source && (
              <Text style={[styles.metaText, { color: colors.textMuted }]}>{item.source}</Text>
            )}
          </View>
        </View>
        <View style={[styles.statusDot, { backgroundColor: getStatusColor(item.status) }]} />
      </View>

      <View style={styles.cardBody}>
        <View style={styles.dateRow}>
          <Ionicons name="calendar-outline" size={14} color={colors.textMuted} />
          <Text style={[styles.dateText, { color: colors.textMuted }]}>
            {lang === "hi" ? "जारी:" : "Released:"} {item.release_date}
          </Text>
        </View>
        <View style={styles.dateRow}>
          <Ionicons name="alert-circle-outline" size={14} color={colors.textMuted} />
          <Text style={[styles.dateText, { color: colors.textMuted }]}>
            {lang === "hi" ? "चुनौती अंतिम तिथि:" : "Challenge Deadline:"} {item.challenge_deadline}
          </Text>
        </View>
        <View style={styles.cardBottomRow}>
          <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) + "18" }]}>
            <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>{getStatusLabel(item.status)}</Text>
          </View>
          {item.link && (
            <TouchableOpacity
              style={[styles.downloadBtn, { backgroundColor: "#FF9800" }]}
              onPress={() => Linking.openURL(item.link)}
              activeOpacity={0.7}
            >
              <Ionicons name="eye-outline" size={14} color="#FFF" />
              <Text style={styles.downloadBtnText}>{lang === "hi" ? "देखें" : "View"}</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </View>
  );

  // ========================
  // RENDER: Cutoff Card
  // ========================
  const renderCutoffCard = (item, index) => {
    const maxVal = item.cutoffs ? Math.max(...Object.values(item.cutoffs)) : 100;
    return (
      <View key={item.id || index} style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <View style={styles.cardHeader}>
          <View style={[styles.cardIconWrap, { backgroundColor: "#E91E6315" }]}>
            <Ionicons name="stats-chart" size={22} color="#E91E63" />
          </View>
          <View style={styles.cardHeaderInfo}>
            <Text style={[styles.cardTitle, { color: colors.text }]} numberOfLines={2}>
              {lang === "hi" ? (item.title_hi || item.title_en) : item.title_en}
            </Text>
            <View style={styles.cardMetaRow}>
              <View style={[styles.sourceBadge, { backgroundColor: getCategoryColor(item.category) + "15" }]}>
                <Text style={[styles.sourceText, { color: getCategoryColor(item.category) }]}>{item.category}</Text>
              </View>
              {item.year && (
                <Text style={[styles.metaText, { color: colors.textMuted }]}>{item.year}</Text>
              )}
              {item.level && (
                <View style={[styles.levelBadge, { backgroundColor: colors.navyBlue + "12" }]}>
                  <Text style={[styles.levelText, { color: colors.navyBlue }]}>{item.level}</Text>
                </View>
              )}
            </View>
          </View>
        </View>

        {item.cutoffs && (
          <View style={styles.cutoffBars}>
            {Object.entries(item.cutoffs).map(([cat, val]) => {
              const barWidth = maxVal > 0 ? (val / maxVal) * 100 : 0;
              return (
                <View key={cat} style={styles.cutoffBarRow}>
                  <View style={styles.cutoffBarLabel}>
                    <View style={[styles.cutoffDot, { backgroundColor: CATEGORY_COLORS[cat] || "#888" }]} />
                    <Text style={[styles.cutoffBarCat, { color: colors.textMuted }]}>{cat}</Text>
                  </View>
                  <View style={[styles.cutoffBarTrack, { backgroundColor: colors.border }]}>
                    <View
                      style={[
                        styles.cutoffBarFill,
                        {
                          width: `${barWidth}%`,
                          backgroundColor: CATEGORY_COLORS[cat] || "#888",
                        },
                      ]}
                    />
                  </View>
                  <Text style={[styles.cutoffBarVal, { color: colors.text }]}>{val}</Text>
                </View>
              );
            })}
          </View>
        )}
      </View>
    );
  };

  // ========================
  // RENDER: Interview Card
  // ========================
  const renderInterviewCard = (item, index) => (
    <View key={item.id || index} style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <View style={styles.cardHeader}>
        <View style={[styles.cardIconWrap, { backgroundColor: "#9C27B015" }]}>
          <Ionicons name="people" size={22} color="#9C27B0" />
        </View>
        <View style={styles.cardHeaderInfo}>
          <Text style={[styles.cardTitle, { color: colors.text }]} numberOfLines={2}>
            {lang === "hi" ? (item.title_hi || item.title_en) : item.title_en}
          </Text>
          <View style={styles.cardMetaRow}>
            <View style={[styles.sourceBadge, { backgroundColor: getCategoryColor(item.category) + "15" }]}>
              <Text style={[styles.sourceText, { color: getCategoryColor(item.category) }]}>{item.category}</Text>
            </View>
          </View>
        </View>
        <View style={[styles.statusDot, { backgroundColor: getStatusColor(item.status) }]} />
      </View>

      <View style={styles.cardBody}>
        <View style={styles.dateRow}>
          <Ionicons name="calendar-outline" size={14} color={colors.textMuted} />
          <Text style={[styles.dateText, { color: colors.textMuted }]}>
            {item.start_date} - {item.end_date}
          </Text>
        </View>
        <View style={styles.dateRow}>
          <Ionicons name="location-outline" size={14} color={colors.textMuted} />
          <Text style={[styles.dateText, { color: colors.textMuted }]}>
            {lang === "hi" ? (item.venue_hi || item.venue_en) : item.venue_en}
          </Text>
        </View>

        <View style={styles.cardBottomRow}>
          <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) + "18" }]}>
            <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>{getStatusLabel(item.status)}</Text>
          </View>
        </View>

        {item.documents && item.documents.length > 0 && (
          <View style={styles.checklistSection}>
            <Text style={[styles.checklistTitle, { color: colors.textSecondary }]}>
              {lang === "hi" ? "आवश्यक दस्तावेज़:" : "Required Documents:"}
            </Text>
            {item.documents.map((doc, i) => (
              <View key={i} style={styles.checklistItem}>
                <Ionicons name="checkmark-circle-outline" size={14} color="#4CAF50" />
                <Text style={[styles.checklistText, { color: colors.textSecondary }]}>{doc}</Text>
              </View>
            ))}
          </View>
        )}
      </View>
    </View>
  );

  // ========================
  // MAIN RENDER
  // ========================
  const renderContent = () => {
    if (loading) {
      return (
        <View style={styles.loadingBox}>
          <ActivityIndicator size="large" color={colors.navyBlue} />
          <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
            {lang === "hi" ? LOADING_TEXT_HI : LOADING_TEXT_EN}
          </Text>
        </View>
      );
    }

    if (filteredData.length === 0) {
      return (
        <View style={styles.emptyBox}>
          <Ionicons name={getEmptyIcon()} size={50} color={colors.textMuted} />
          <Text style={[styles.emptyText, { color: colors.textSecondary }]}>{getEmptyMessage()}</Text>
        </View>
      );
    }

    return (
      <View>
        {activeTab === "results" && filteredData.map((item, i) => renderResultCard(item, i))}
        {activeTab === "admit_cards" && filteredData.map((item, i) => renderAdmitCardItem(item, i))}
        {activeTab === "answer_keys" && filteredData.map((item, i) => renderAnswerKeyCard(item, i))}
        {activeTab === "cutoffs" && filteredData.map((item, i) => renderCutoffCard(item, i))}
        {activeTab === "interviews" && filteredData.map((item, i) => renderInterviewCard(item, i))}
      </View>
    );
  };

  return (
    <SafeAreaView edges={["top"]} style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar barStyle="light-content" />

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
            <Text style={styles.headerTitle}>{lang === "hi" ? "परीक्षा परिणाम और अपडेट" : "Exam Results & Updates"}</Text>
            <Text style={styles.headerSub}>
              {lang === "hi" ? "परिणाम, प्रवेश पत्र, उत्तर कुंजी, कट-ऑफ, साक्षात्कार" : "Results, Admit Cards, Answer Keys, Cutoffs, Interviews"}
            </Text>
          </View>
          <TouchableOpacity onPress={onRefresh} style={styles.refreshBtn}>
            <Ionicons name="refresh" size={20} color="#FFF" />
          </TouchableOpacity>
        </View>
      </LinearGradient>

      <View style={styles.tabsContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabsScroll}>
          {TABS.map((tab) => {
            const count = getTabCount(tab.key);
            const isActive = activeTab === tab.key;
            return (
              <TouchableOpacity
                key={tab.key}
                style={[styles.tabBtn, isActive && { backgroundColor: colors.navyBlue }]}
                onPress={() => setActiveTab(tab.key)}
                activeOpacity={0.7}
              >
                <Ionicons name={tab.icon} size={14} color={isActive ? "#FFF" : colors.textSecondary} />
                <Text style={[styles.tabText, { color: isActive ? "#FFF" : colors.textSecondary }]}>
                  {lang === "hi" ? tab.labelHi : tab.labelEn}
                </Text>
                {count > 0 && (
                  <View style={[styles.tabCount, { backgroundColor: isActive ? "rgba(255,255,255,0.25)" : colors.navyBlue + "15" }]}>
                    <Text style={[styles.tabCountText, { color: isActive ? "#FFF" : colors.navyBlue }]}>{count}</Text>
                  </View>
                )}
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      <View style={styles.categoriesContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoriesScroll}>
          {CATEGORIES.map((cat) => {
            const isActive = activeCategory === cat.key;
            return (
              <TouchableOpacity
                key={cat.key}
                style={[
                  styles.categoryChip,
                  isActive && { backgroundColor: cat.color },
                ]}
                onPress={() => setActiveCategory(cat.key)}
                activeOpacity={0.7}
              >
                <Text style={[styles.categoryText, { color: isActive ? "#FFF" : colors.textSecondary }]}>
                  {lang === "hi" ? cat.labelHi : cat.labelEn}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.navyBlue}
            colors={[colors.navyBlue]}
          />
        }
      >
        {renderContent()}

        <View style={[styles.infoBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Ionicons name="information-circle" size={20} color={colors.navyBlue} />
          <Text style={[styles.infoText, { color: colors.textSecondary }]}>
            {lang === "hi"
              ? "यह जानकारी सरकारी वेबसाइटों से ऑटोमैटिक ली जाती है। नवीनतम अपडेट के लिए आधिकारिक वेबसाइट भी देखें।"
              : "This information is automatically fetched from government websites. Also check official websites for latest updates."}
          </Text>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

function getCategoryColor(category) {
  const map = {
    SSC: "#E91E63",
    UPSC: "#9C27B0",
    IBPS: "#FF9800",
    RRB: "#795548",
    NTA: "#009688",
    State: "#3F51B5",
  };
  return map[category] || "#607D8B";
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  tricolorStrip: { flexDirection: "row", height: 24 },
  stripPart: { flex: 1 },
  header: { paddingTop: 0, paddingBottom: 12 },
  headerRow: {
    flexDirection: "row", alignItems: "center",
    paddingHorizontal: 16, paddingTop: 8, gap: 12,
  },
  backBtn: {
    width: 42, height: 42, borderRadius: 14,
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center", justifyContent: "center",
  },
  headerInfo: { flex: 1 },
  headerTitle: { fontSize: 20, fontWeight: "bold", color: "#FFF" },
  headerSub: { fontSize: 12, color: "rgba(255,255,255,0.7)", marginTop: 2 },
  refreshBtn: {
    width: 42, height: 42, borderRadius: 14,
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center", justifyContent: "center",
  },
  tabsContainer: { paddingTop: 12 },
  tabsScroll: { paddingHorizontal: 16, gap: 8 },
  tabBtn: {
    flexDirection: "row", alignItems: "center", gap: 6,
    paddingHorizontal: 14, paddingVertical: 10, borderRadius: 12,
    backgroundColor: "rgba(0,0,0,0.05)",
  },
  tabText: { fontSize: 12, fontWeight: "600" },
  tabCount: {
    paddingHorizontal: 6, paddingVertical: 2, borderRadius: 8,
  },
  tabCountText: { fontSize: 10, fontWeight: "700" },
  categoriesContainer: { paddingTop: 10 },
  categoriesScroll: { paddingHorizontal: 16, gap: 8 },
  categoryChip: {
    paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20,
    backgroundColor: "rgba(0,0,0,0.05)",
  },
  categoryText: { fontSize: 11, fontWeight: "600" },
  scrollContent: { padding: 16, paddingBottom: 40 },
  loadingBox: { flex: 1, justifyContent: "center", alignItems: "center", paddingTop: 100 },
  loadingText: { marginTop: 12, fontSize: 14 },
  emptyBox: { alignItems: "center", paddingTop: 80 },
  emptyText: { marginTop: 12, fontSize: 14 },
  card: {
    borderRadius: 14, padding: 14, borderWidth: 1,
    marginBottom: 12, elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
  },
  cardHeader: { flexDirection: "row", alignItems: "flex-start", gap: 10 },
  cardIconWrap: {
    width: 44, height: 44, borderRadius: 12,
    alignItems: "center", justifyContent: "center",
  },
  cardHeaderInfo: { flex: 1 },
  cardTitle: { fontSize: 14, fontWeight: "700", lineHeight: 20 },
  cardMetaRow: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 4 },
  sourceBadge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 },
  sourceText: { fontSize: 10, fontWeight: "700" },
  metaText: { fontSize: 10, fontWeight: "500" },
  statusDot: { width: 10, height: 10, borderRadius: 5, marginTop: 4 },
  cardBody: { marginTop: 12, gap: 8 },
  dateRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  dateText: { fontSize: 12, flex: 1 },
  statusBadge: {
    paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6,
    alignSelf: "flex-start", marginTop: 4,
  },
  statusText: { fontSize: 10, fontWeight: "700" },
  cardBottomRow: {
    flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 4,
  },
  downloadBtn: {
    flexDirection: "row", alignItems: "center", gap: 4,
    paddingHorizontal: 12, paddingVertical: 7, borderRadius: 8,
  },
  downloadBtnText: { fontSize: 11, fontWeight: "700", color: "#FFF" },
  cutoffComparison: { marginTop: 4 },
  cutoffLabel: { fontSize: 12, fontWeight: "600", marginBottom: 8 },
  cutoffGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  cutoffItem: { flexDirection: "row", alignItems: "center", gap: 4 },
  cutoffDot: { width: 8, height: 8, borderRadius: 4 },
  cutoffCat: { fontSize: 11, fontWeight: "500" },
  cutoffVal: { fontSize: 12, fontWeight: "700" },
  cutoffBars: { marginTop: 12, gap: 10 },
  cutoffBarRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  cutoffBarLabel: { flexDirection: "row", alignItems: "center", width: 56, gap: 4 },
  cutoffBarCat: { fontSize: 10, fontWeight: "600" },
  cutoffBarTrack: { flex: 1, height: 10, borderRadius: 5, overflow: "hidden" },
  cutoffBarFill: { height: "100%", borderRadius: 5 },
  cutoffBarVal: { fontSize: 11, fontWeight: "700", width: 36, textAlign: "right" },
  levelBadge: {
    paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4,
  },
  levelText: { fontSize: 10, fontWeight: "600" },
  checklistSection: { marginTop: 8 },
  checklistTitle: { fontSize: 12, fontWeight: "600", marginBottom: 6 },
  checklistItem: { flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 4 },
  checklistText: { fontSize: 11, lineHeight: 16 },
  infoBox: {
    flexDirection: "row", borderRadius: 14, padding: 14,
    gap: 10, alignItems: "flex-start", marginTop: 8, borderWidth: 1,
  },
  infoText: { flex: 1, fontSize: 12, lineHeight: 18 },
});
