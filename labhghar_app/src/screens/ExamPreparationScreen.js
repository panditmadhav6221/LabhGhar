import React, { useState, useContext } from "react";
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
import { Ionicons } from "@expo/vector-icons";
import { ThemeContext } from "../context/ThemeContext";
import { LanguageContext } from "../context/LanguageContext";

const EXAMS = [
  {
    id: 1,
    nameHi: "SSC CGL",
    nameEn: "SSC CGL",
    icon: "school",
    color: "#9C27B0",
    category: "SSC",
    sections: [
      { nameHi: "पाठ्यक्रम", nameEn: "Syllabus", icon: "book", items: ["Quantitative Aptitude", "General Awareness", "English", "Reasoning"] },
      { nameHi: "पिछले पेपर", nameEn: "Previous Papers", icon: "document-text", items: ["CGL 2024 Tier-1", "CGL 2024 Tier-2", "CGL 2023 Tier-1", "CGL 2023 Tier-2"] },
      { nameHi: "मॉक टेस्ट", nameEn: "Mock Tests", icon: "checkbox", items: ["Full Mock Test 1", "Full Mock Test 2", "Quant Sectional", "Reasoning Sectional"] },
      { nameHi: "एडमिट कार्ड", nameEn: "Admit Card", icon: "card", items: ["CGL 2025 Tier-1 Admit Card"] },
      { nameHi: "परिणाम", nameEn: "Results", icon: "trophy", items: ["CGL 2024 Tier-1 Result", "CGL 2024 Final Result"] },
    ],
  },
  {
    id: 2,
    nameHi: "UPSC CSE",
    nameEn: "UPSC CSE",
    icon: "school",
    color: "#000080",
    category: "UPSC",
    sections: [
      { nameHi: "पाठ्यक्रम", nameEn: "Syllabus", icon: "book", items: ["Prelims GS-I", "Prelims CSAT", "Mains GS Paper I-V", "Optional Subject"] },
      { nameHi: "पिछले पेपर", nameEn: "Previous Papers", icon: "document-text", items: ["UPSC Prelims 2024", "UPSC Mains 2024", "UPSC Prelims 2023"] },
      { nameHi: "मॉक टेस्ट", nameEn: "Mock Tests", icon: "checkbox", items: ["Prelims Mock 1", "Prelims Mock 2", "CSAT Mock"] },
      { nameHi: "एडमिट कार्ड", nameEn: "Admit Card", icon: "card", items: ["UPSC Prelims 2025 Admit Card"] },
      { nameHi: "परिणाम", nameEn: "Results", icon: "trophy", items: ["UPSC Prelims 2024 Result", "UPSC Final 2024"] },
    ],
  },
  {
    id: 3,
    nameHi: "Railway (RRB)",
    nameEn: "Railway (RRB)",
    icon: "train",
    color: "#795548",
    category: "Railway",
    sections: [
      { nameHi: "पाठ्यक्रम", nameEn: "Syllabus", icon: "book", items: ["Mathematics", "General Awareness", "General Science", "Reasoning"] },
      { nameHi: "पिछले पेपर", nameEn: "Previous Papers", icon: "document-text", items: ["Group D 2024", "NTPC 2024", "ALP 2024"] },
      { nameHi: "मॉक टेस्ट", nameEn: "Mock Tests", icon: "checkbox", items: ["Group D Mock 1", "NTPC Mock 1"] },
      { nameHi: "एडमिट कार्ड", nameEn: "Admit Card", icon: "card", items: ["Group D 2025 Admit Card"] },
      { nameHi: "परिणाम", nameEn: "Results", icon: "trophy", items: ["Group D 2024 Result", "NTPC 2024 Result"] },
    ],
  },
  {
    id: 4,
    nameHi: "Banking (IBPS)",
    nameEn: "Banking (IBPS)",
    icon: "card",
    color: "#4CAF50",
    category: "Banking",
    sections: [
      { nameHi: "पाठ्यक्रम", nameEn: "Syllabus", icon: "book", items: ["Quantitative Aptitude", "Reasoning", "English", "General Awareness"] },
      { nameHi: "पिछले पेपर", nameEn: "Previous Papers", icon: "document-text", items: ["IBPS PO 2024", "IBPS Clerk 2024", "IBPS RRB 2024"] },
      { nameHi: "मॉक टेस्ट", nameEn: "Mock Tests", icon: "checkbox", items: ["PO Mock 1", "Clerk Mock 1"] },
      { nameHi: "एडमिट कार्ड", nameEn: "Admit Card", icon: "card", items: ["IBPS PO 2025 Admit Card"] },
      { nameHi: "परिणाम", nameEn: "Results", icon: "trophy", items: ["IBPS PO 2024 Result"] },
    ],
  },
  {
    id: 5,
    nameHi: "State PSC",
    nameEn: "State PSC",
    icon: "location",
    color: "#FF9800",
    category: "State PSC",
    sections: [
      { nameHi: "पाठ्यक्रम", nameEn: "Syllabus", icon: "book", items: ["General Studies", "Optional Subject", "CSAT"] },
      { nameHi: "पिछले पेपर", nameEn: "Previous Papers", icon: "document-text", items: ["BPSC 70th", "UPPSC 2024", "MPPSC 2024"] },
      { nameHi: "मॉक टेस्ट", nameEn: "Mock Tests", icon: "checkbox", items: ["BPSC Mock 1", "UPPSC Mock 1"] },
      { nameHi: "एडमिट कार्ड", nameEn: "Admit Card", icon: "card", items: [] },
      { nameHi: "परिणाम", nameEn: "Results", icon: "trophy", items: [] },
    ],
  },
];

const CATEGORIES = [
  { key: "all", labelHi: "सभी", labelEn: "All", color: "#000080", icon: "apps" },
  { key: "SSC", labelHi: "SSC", labelEn: "SSC", color: "#9C27B0", icon: "school" },
  { key: "UPSC", labelHi: "UPSC", labelEn: "UPSC", color: "#000080", icon: "school" },
  { key: "Railway", labelHi: "Railway", labelEn: "Railway", color: "#795548", icon: "train" },
  { key: "Banking", labelHi: "Banking", labelEn: "Banking", color: "#4CAF50", icon: "card" },
  { key: "State PSC", labelHi: "State PSC", labelEn: "State PSC", color: "#FF9800", icon: "location" },
];

export default function ExamPreparationScreen({ navigation }) {
  const { colors } = useContext(ThemeContext);
  const { lang } = useContext(LanguageContext);
  const [searchText, setSearchText] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");
  const [selectedExam, setSelectedExam] = useState(null);
  const [expandedSections, setExpandedSections] = useState({});
  const [bookmarks, setBookmarks] = useState({});

  const filteredExams = EXAMS.filter((exam) => {
    const matchCategory = activeCategory === "all" || exam.category === activeCategory;
    const matchSearch =
      searchText === "" ||
      exam.nameEn.toLowerCase().includes(searchText.toLowerCase()) ||
      exam.nameHi.toLowerCase().includes(searchText.toLowerCase());
    return matchCategory && matchSearch;
  });

  const toggleCategory = (key) => {
    setActiveCategory(key);
    setSelectedExam(null);
  };

  const selectExam = (exam) => {
    setSelectedExam(exam);
    setExpandedSections({});
  };

  const toggleSection = (examId, sectionIndex) => {
    const key = `${examId}-${sectionIndex}`;
    setExpandedSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const toggleBookmark = (examId) => {
    setBookmarks((prev) => ({ ...prev, [examId]: !prev[examId] }));
  };

  const handleItemPress = (itemName, sectionName, sectionIcon) => {
    if (sectionIcon === "trophy") {
      navigation.navigate("ExamResults");
    } else if (sectionIcon === "card") {
      navigation.navigate("ExamResults");
    } else if (sectionIcon === "document-text") {
      navigation.navigate("CutoffTracker");
    } else {
      Alert.alert(
        lang === "hi" ? sectionName : sectionName,
        `${itemName}\n\n${lang === "hi" ? "जल्द आ रहा है!" : "Coming soon!"}`,
        [{ text: "OK" }]
      );
    }
  };

  const getStats = () => {
    const totalPapers = EXAMS.reduce((sum, exam) => {
      const pp = exam.sections.find((s) => s.icon === "document-text");
      return sum + (pp ? pp.items.length : 0);
    }, 0);
    const totalMocks = EXAMS.reduce((sum, exam) => {
      const mt = exam.sections.find((s) => s.icon === "checkbox");
      return sum + (mt ? mt.items.length : 0);
    }, 0);
    return { totalExams: EXAMS.length, totalPapers, totalMocks };
  };

  const stats = getStats();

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
            <Text style={styles.headerTitle}>{lang === "hi" ? "परीक्षा तैयारी हब" : "Exam Preparation Hub"}</Text>
            <Text style={styles.headerSub}>{lang === "hi" ? "SSC, UPSC, Railway, Banking, State PSC" : "SSC, UPSC, Railway, Banking, State PSC"}</Text>
          </View>
          <TouchableOpacity style={styles.headerAction}>
            <Ionicons name="notifications-outline" size={22} color="#FFF" />
          </TouchableOpacity>
        </View>
      </LinearGradient>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={[styles.statsRow, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.statItem}>
            <Ionicons name="school" size={20} color="#9C27B0" />
            <Text style={[styles.statNum, { color: colors.text }]}>{stats.totalExams}</Text>
            <Text style={[styles.statLabel, { color: colors.textMuted }]}>{lang === "hi" ? "परीक्षाएं" : "Exams"}</Text>
          </View>
          <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
          <View style={styles.statItem}>
            <Ionicons name="document-text" size={20} color="#4CAF50" />
            <Text style={[styles.statNum, { color: colors.text }]}>{stats.totalPapers}+</Text>
            <Text style={[styles.statLabel, { color: colors.textMuted }]}>{lang === "hi" ? "पेपर" : "Papers"}</Text>
          </View>
          <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
          <View style={styles.statItem}>
            <Ionicons name="checkbox" size={20} color="#FF9800" />
            <Text style={[styles.statNum, { color: colors.text }]}>{stats.totalMocks}+</Text>
            <Text style={[styles.statLabel, { color: colors.textMuted }]}>{lang === "hi" ? "मॉक टेस्ट" : "Mock Tests"}</Text>
          </View>
        </View>

        <View style={[styles.searchContainer, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Ionicons name="search" size={18} color={colors.textMuted} />
          <Text
            style={[styles.searchPlaceholder, { color: colors.textMuted }]}
            onPress={() => {
              navigation.navigate("ExamResults");
            }}
          >
            {searchText || (lang === "hi" ? "परीक्षा खोजें..." : "Search exams...")}
          </Text>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoryScroll}>
          {CATEGORIES.map((cat) => (
            <TouchableOpacity
              key={cat.key}
              style={[styles.categoryBtn, activeCategory === cat.key && { backgroundColor: cat.color }]}
              onPress={() => toggleCategory(cat.key)}
              activeOpacity={0.7}
            >
              <Ionicons name={cat.icon} size={14} color={activeCategory === cat.key ? "#FFF" : colors.textSecondary} />
              <Text style={[styles.categoryText, { color: activeCategory === cat.key ? "#FFF" : colors.textSecondary }]}>
                {lang === "hi" ? cat.labelHi : cat.labelEn}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {!selectedExam ? (
          filteredExams.map((exam) => {
            const isBookmarked = bookmarks[exam.id];
            return (
              <TouchableOpacity
                key={exam.id}
                style={[styles.examCard, { backgroundColor: colors.card, borderColor: colors.border }]}
                onPress={() => selectExam(exam)}
                activeOpacity={0.7}
              >
                <View style={styles.examCardTop}>
                  <View style={[styles.examIconWrap, { backgroundColor: exam.color + "18" }]}>
                    <Ionicons name={exam.icon} size={28} color={exam.color} />
                  </View>
                  <View style={styles.examInfo}>
                    <Text style={[styles.examName, { color: colors.text }]}>{lang === "hi" ? exam.nameHi : exam.nameEn}</Text>
                    <Text style={[styles.examCategory, { color: exam.color }]}>
                      {exam.category}
                    </Text>
                  </View>
                  <TouchableOpacity
                    style={styles.bookmarkBtn}
                    onPress={() => toggleBookmark(exam.id)}
                    activeOpacity={0.6}
                  >
                    <Ionicons
                      name={isBookmarked ? "bookmark" : "bookmark-outline"}
                      size={22}
                      color={isBookmarked ? "#FF9800" : colors.textMuted}
                    />
                  </TouchableOpacity>
                </View>
                <View style={styles.examSectionsRow}>
                  {exam.sections.map((sec, idx) => (
                    <View key={idx} style={[styles.miniSection, { backgroundColor: exam.color + "10" }]}>
                      <Ionicons name={sec.icon} size={14} color={exam.color} />
                      <Text style={[styles.miniSectionText, { color: exam.color }]}>
                        {sec.items.length}
                      </Text>
                    </View>
                  ))}
                </View>
                <View style={styles.examCardBottom}>
                  <Text style={[styles.viewDetailsText, { color: exam.color }]}>
                    {lang === "hi" ? "देखें" : "View Details"}
                  </Text>
                  <Ionicons name="chevron-forward" size={16} color={exam.color} />
                </View>
              </TouchableOpacity>
            );
          })
        ) : (
          <View>
            <TouchableOpacity
              style={[styles.backToListBtn, { backgroundColor: colors.card, borderColor: colors.border }]}
              onPress={() => setSelectedExam(null)}
              activeOpacity={0.7}
            >
              <Ionicons name="arrow-back" size={18} color={selectedExam.color} />
              <Text style={[styles.backToListText, { color: selectedExam.color }]}>
                {lang === "hi" ? "सभी परीक्षाएं" : "All Exams"}
              </Text>
            </TouchableOpacity>

            <View style={[styles.selectedExamHeader, { backgroundColor: selectedExam.color + "12", borderColor: selectedExam.color + "30" }]}>
              <View style={[styles.selectedExamIcon, { backgroundColor: selectedExam.color }]}>
                <Ionicons name={selectedExam.icon} size={30} color="#FFF" />
              </View>
              <View style={styles.selectedExamInfo}>
                <Text style={[styles.selectedExamName, { color: colors.text }]}>{selectedExam.nameEn}</Text>
                <View style={styles.selectedExamBadges}>
                  <View style={[styles.sectionCountBadge, { backgroundColor: selectedExam.color + "20" }]}>
                    <Ionicons name="layers" size={12} color={selectedExam.color} />
                    <Text style={[styles.sectionCountText, { color: selectedExam.color }]}>
                      {selectedExam.sections.length} {lang === "hi" ? "सेक्शन" : "Sections"}
                    </Text>
                  </View>
                  <TouchableOpacity
                    onPress={() => toggleBookmark(selectedExam.id)}
                    activeOpacity={0.6}
                  >
                    <Ionicons
                      name={bookmarks[selectedExam.id] ? "bookmark" : "bookmark-outline"}
                      size={20}
                      color={bookmarks[selectedExam.id] ? "#FF9800" : colors.textMuted}
                    />
                  </TouchableOpacity>
                </View>
              </View>
            </View>

            {selectedExam.sections.map((section, sIdx) => {
              const sectionKey = `${selectedExam.id}-${sIdx}`;
              const isExpanded = expandedSections[sectionKey];
              return (
                <View
                  key={sIdx}
                  style={[styles.sectionCard, { backgroundColor: colors.card, borderColor: colors.border }]}
                >
                  <TouchableOpacity
                    style={styles.sectionHeader}
                    onPress={() => toggleSection(selectedExam.id, sIdx)}
                    activeOpacity={0.7}
                  >
                    <View style={[styles.sectionIconWrap, { backgroundColor: selectedExam.color + "18" }]}>
                      <Ionicons name={section.icon} size={20} color={selectedExam.color} />
                    </View>
                    <View style={styles.sectionInfo}>
                      <Text style={[styles.sectionName, { color: colors.text }]}>
                        {lang === "hi" ? section.nameHi : section.nameEn}
                      </Text>
                      <Text style={[styles.sectionItemCount, { color: colors.textMuted }]}>
                        {section.items.length} {lang === "hi" ? "आइटम" : "items"}
                      </Text>
                    </View>
                    <Ionicons
                      name={isExpanded ? "chevron-up" : "chevron-down"}
                      size={20}
                      color={colors.textMuted}
                    />
                  </TouchableOpacity>

                  {isExpanded && (
                    <View style={[styles.sectionItems, { borderTopColor: colors.border }]}>
                      {section.items.length === 0 ? (
                        <View style={styles.emptySection}>
                          <Ionicons name="document-outline" size={24} color={colors.textMuted} />
                          <Text style={[styles.emptySectionText, { color: colors.textMuted }]}>
                            {lang === "hi" ? "जल्द आ रहा है!" : "Coming soon!"}
                          </Text>
                        </View>
                      ) : (
                        section.items.map((item, iIdx) => (
                          <TouchableOpacity
                            key={iIdx}
                            style={[styles.itemRow, { borderBottomColor: colors.border }]}
                            onPress={() => handleItemPress(item, section.nameEn, section.icon)}
                            activeOpacity={0.7}
                          >
                            <View style={[styles.itemDot, { backgroundColor: selectedExam.color }]} />
                            <Text style={[styles.itemText, { color: colors.text }]}>{item}</Text>
                            <Ionicons name="chevron-forward" size={16} color={colors.textMuted} />
                          </TouchableOpacity>
                        ))
                      )}
                    </View>
                  )}
                </View>
              );
            })}

            <TouchableOpacity
              style={[styles.bookmarkExamBtn, { backgroundColor: selectedExam.color }]}
              onPress={() => {
                toggleBookmark(selectedExam.id);
                Alert.alert(
                  lang === "hi" ? "बुकमार्क" : "Bookmark",
                  bookmarks[selectedExam.id]
                    ? lang === "hi" ? "बुकमार्क हटाया गया" : "Bookmark removed"
                    : lang === "hi" ? "बुकमार्क में जोड़ा गया" : "Bookmarked successfully",
                  [{ text: "OK" }]
                );
              }}
              activeOpacity={0.8}
            >
              <Ionicons
                name={bookmarks[selectedExam.id] ? "bookmark" : "bookmark-outline"}
                size={20}
                color="#FFF"
              />
              <Text style={styles.bookmarkExamText}>
                {bookmarks[selectedExam.id]
                  ? lang === "hi" ? "बुकमार्क हटाएं" : "Remove Bookmark"
                  : lang === "hi" ? "बुकमार्क करें" : "Bookmark Exam"}
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {!selectedExam && filteredExams.length === 0 && (
          <View style={styles.emptyBox}>
            <Ionicons name="school-outline" size={60} color={colors.textMuted} />
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
              {lang === "hi" ? "कोई परीक्षा नहीं मिली" : "No exams found"}
            </Text>
            <Text style={[styles.emptySubText, { color: colors.textMuted }]}>
              {lang === "hi" ? "अलग कैटेगरी चुनकर देखें" : "Try selecting a different category"}
            </Text>
          </View>
        )}

        {!selectedExam && (
          <View style={[styles.quickLinksRow, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <TouchableOpacity
              style={[styles.quickLinkBtn, { backgroundColor: "#9C27B015" }]}
              onPress={() => navigation.navigate("ExamResults")}
              activeOpacity={0.7}
            >
              <Ionicons name="trophy" size={20} color="#9C27B0" />
              <Text style={[styles.quickLinkText, { color: colors.text }]}>{lang === "hi" ? "परिणाम" : "Results"}</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.quickLinkBtn, { backgroundColor: "#4CAF5015" }]}
              onPress={() => navigation.navigate("CutoffTracker")}
              activeOpacity={0.7}
            >
              <Ionicons name="stats-chart" size={20} color="#4CAF50" />
              <Text style={[styles.quickLinkText, { color: colors.text }]}>{lang === "hi" ? "कट-ऑफ" : "Cutoffs"}</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.quickLinkBtn, { backgroundColor: "#FF980015" }]}
              onPress={() => navigation.navigate("CertificateGuide")}
              activeOpacity={0.7}
            >
              <Ionicons name="document-lock" size={20} color="#FF9800" />
              <Text style={[styles.quickLinkText, { color: colors.text }]}>{lang === "hi" ? "प्रमाणपत्र" : "Certs"}</Text>
            </TouchableOpacity>
          </View>
        )}

        {!selectedExam && (
          <View style={[styles.infoBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Ionicons name="information-circle" size={20} color={colors.navyBlue} />
            <Text style={[styles.infoText, { color: colors.textSecondary }]}>
              {lang === "hi"
                ? "सभी परीक्षाओं का पाठ्यक्रम, पिछले पेपर, मॉक टेस्ट, एडमिट कार्ड और परिणाम यहां मिलेंगे।"
                : "Find syllabus, previous papers, mock tests, admit cards, and results for all major exams."}
            </Text>
          </View>
        )}

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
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
  headerAction: {
    width: 42, height: 42, borderRadius: 14,
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center", justifyContent: "center",
  },
  scrollContent: { padding: 16, paddingBottom: 40 },
  statsRow: {
    flexDirection: "row", alignItems: "center",
    justifyContent: "space-around", borderRadius: 14,
    padding: 16, borderWidth: 1, marginBottom: 12,
  },
  statItem: { alignItems: "center", gap: 4 },
  statNum: { fontSize: 20, fontWeight: "bold" },
  statLabel: { fontSize: 11, fontWeight: "600" },
  statDivider: { width: 1, height: 36 },
  searchContainer: {
    flexDirection: "row", alignItems: "center",
    borderRadius: 14, borderWidth: 1, padding: 14,
    marginBottom: 12, gap: 10,
  },
  searchPlaceholder: { fontSize: 14, flex: 1 },
  categoryScroll: { gap: 8, paddingBottom: 12 },
  categoryBtn: {
    flexDirection: "row", alignItems: "center", gap: 6,
    paddingHorizontal: 14, paddingVertical: 10, borderRadius: 10,
    backgroundColor: "rgba(0,0,0,0.05)",
  },
  categoryText: { fontSize: 12, fontWeight: "600" },
  examCard: {
    borderRadius: 14, borderWidth: 1, padding: 16,
    marginBottom: 12, elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
  },
  examCardTop: {
    flexDirection: "row", alignItems: "center", gap: 14, marginBottom: 12,
  },
  examIconWrap: {
    width: 52, height: 52, borderRadius: 14,
    alignItems: "center", justifyContent: "center",
  },
  examInfo: { flex: 1 },
  examName: { fontSize: 17, fontWeight: "bold" },
  examCategory: { fontSize: 12, fontWeight: "700", marginTop: 2 },
  bookmarkBtn: { padding: 4 },
  examSectionsRow: {
    flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 12,
  },
  miniSection: {
    flexDirection: "row", alignItems: "center", gap: 4,
    paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8,
  },
  miniSectionText: { fontSize: 11, fontWeight: "700" },
  examCardBottom: {
    flexDirection: "row", alignItems: "center", justifyContent: "flex-end",
    gap: 4,
  },
  viewDetailsText: { fontSize: 13, fontWeight: "700" },
  backToListBtn: {
    flexDirection: "row", alignItems: "center", gap: 8,
    borderRadius: 14, borderWidth: 1, padding: 14, marginBottom: 14,
  },
  backToListText: { fontSize: 14, fontWeight: "700" },
  selectedExamHeader: {
    flexDirection: "row", alignItems: "center", gap: 14,
    borderRadius: 14, borderWidth: 1, padding: 16, marginBottom: 14,
  },
  selectedExamIcon: {
    width: 56, height: 56, borderRadius: 14,
    alignItems: "center", justifyContent: "center",
  },
  selectedExamInfo: { flex: 1 },
  selectedExamName: { fontSize: 20, fontWeight: "bold" },
  selectedExamBadges: {
    flexDirection: "row", alignItems: "center", gap: 10, marginTop: 6,
  },
  sectionCountBadge: {
    flexDirection: "row", alignItems: "center", gap: 4,
    paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8,
  },
  sectionCountText: { fontSize: 11, fontWeight: "700" },
  sectionCard: {
    borderRadius: 14, borderWidth: 1, marginBottom: 10,
    overflow: "hidden",
  },
  sectionHeader: {
    flexDirection: "row", alignItems: "center", padding: 14, gap: 12,
  },
  sectionIconWrap: {
    width: 42, height: 42, borderRadius: 12,
    alignItems: "center", justifyContent: "center",
  },
  sectionInfo: { flex: 1 },
  sectionName: { fontSize: 15, fontWeight: "700" },
  sectionItemCount: { fontSize: 11, marginTop: 2 },
  sectionItems: { borderTopWidth: 1, paddingHorizontal: 14 },
  itemRow: {
    flexDirection: "row", alignItems: "center", gap: 10,
    paddingVertical: 12, borderBottomWidth: 0.5,
  },
  itemDot: { width: 8, height: 8, borderRadius: 4 },
  itemText: { flex: 1, fontSize: 13, fontWeight: "600" },
  emptySection: {
    alignItems: "center", paddingVertical: 20, gap: 6,
  },
  emptySectionText: { fontSize: 12, fontWeight: "600" },
  bookmarkExamBtn: {
    flexDirection: "row", alignItems: "center", justifyContent: "center",
    gap: 8, paddingVertical: 14, borderRadius: 14, marginTop: 8,
  },
  bookmarkExamText: { color: "#FFF", fontSize: 15, fontWeight: "700" },
  emptyBox: { alignItems: "center", paddingTop: 60 },
  emptyText: { marginTop: 14, fontSize: 16, fontWeight: "bold" },
  emptySubText: { marginTop: 6, fontSize: 12, textAlign: "center", lineHeight: 18 },
  quickLinksRow: {
    flexDirection: "row", borderRadius: 14, padding: 12,
    gap: 8, marginTop: 4, borderWidth: 1,
  },
  quickLinkBtn: {
    flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center",
    paddingVertical: 10, borderRadius: 10, gap: 6,
  },
  quickLinkText: { fontSize: 12, fontWeight: "600" },
  infoBox: {
    flexDirection: "row", borderRadius: 14, padding: 14,
    gap: 10, alignItems: "flex-start", marginTop: 4, borderWidth: 1,
  },
  infoText: { flex: 1, fontSize: 12, lineHeight: 18 },
});
