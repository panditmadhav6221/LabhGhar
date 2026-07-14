import React, { useState, useContext, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Linking,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { ThemeContext } from "../context/ThemeContext";
import { LanguageContext } from "../context/LanguageContext";
import { AuthContext } from "../context/AuthContext";
import * as api from "../api/client";

const ScholarshipDetailScreen = ({ navigation, route }) => {
  const { colors } = useContext(ThemeContext);
  const { lang } = useContext(LanguageContext);
  const { token } = useContext(AuthContext);
  const { scholarship: initialScholarship } = route.params;

  const [scholarship, setScholarship] = useState(initialScholarship);
  const [loading, setLoading] = useState(false);
  const [expandedFaq, setExpandedFaq] = useState(null);
  const [expandedStep, setExpandedStep] = useState(null);

  useEffect(() => {
    fetchDetails();
  }, []);

  const fetchDetails = async () => {
    try {
      const data = await api.getScholarship(initialScholarship.id, token);
      if (data) setScholarship(data);
    } catch (e) {
      console.log("Detail fetch error:", e);
    }
  };

  const getDaysRemaining = (deadline) => {
    if (!deadline) return 999;
    const now = new Date();
    const dl = new Date(deadline);
    return Math.ceil((dl - now) / (1000 * 60 * 60 * 24));
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "Open": return colors.green;
      case "Closing Soon": return "#F44336";
      case "Opening Soon": return "#FF9800";
      case "Recently Opened": return colors.navyBlue;
      case "Closed": return "#9E9E9E";
      default: return colors.green;
    }
  };

  const handleApply = async () => {
    try {
      if (scholarship.apply_link) {
        await Linking.openURL(scholarship.apply_link);
      }
      await api.toggleScholarshipApply(scholarship.id, token);
      setScholarship((prev) => ({ ...prev, applied: !prev.applied }));
    } catch (e) {
      console.log("Apply error:", e);
    }
  };

  const handleBookmark = async () => {
    try {
      if (scholarship.is_bookmarked) {
        await api.removeScholarshipBookmark(scholarship.id, token);
      } else {
        await api.addScholarshipBookmark(scholarship.id, token);
      }
      setScholarship((prev) => ({ ...prev, is_bookmarked: !prev.is_bookmarked }));
    } catch (e) {
      console.log("Bookmark error:", e);
    }
  };

  const handleSetReminder = async () => {
    if (!scholarship.deadline) {
      Alert.alert(lang === "hi" ? "त्रुटि" : "Error", lang === "hi" ? "कोई समय सीमा नहीं" : "No deadline set");
      return;
    }
    try {
      await api.createScholarshipReminder({
        scholarship_id: scholarship.id,
        reminder_type: "deadline",
        reminder_date: scholarship.deadline,
      });
      Alert.alert(
        lang === "hi" ? "रिमाइंडर सेट" : "Reminder Set",
        lang === "hi" ? "आपको समय सीमा से पहले याद दिलाया जाएगा" : "You'll be reminded before the deadline"
      );
    } catch (e) {
      console.log("Reminder error:", e);
    }
  };

  const statusColor = getStatusColor(scholarship.status);
  const days = getDaysRemaining(scholarship.deadline);
  const steps = (scholarship.application_process_en || "").split("\n").filter(Boolean);
  const faqs = scholarship.faqs || [];
  const docs = scholarship.required_documents || [];

  return (
    <SafeAreaView edges={["top"]} style={[styles.container, { backgroundColor: colors.background }]}>
      <LinearGradient colors={[colors.headerGradientStart, colors.headerGradientEnd]} style={styles.header}>
        <View style={styles.headerRow}>
          <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={22} color="#FFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle} numberOfLines={1}>
            {lang === "hi" ? "छात्रवृत्ति विवरण" : "Scholarship Details"}
          </Text>
          <TouchableOpacity style={styles.bookmarkBtn} onPress={handleBookmark}>
            <Ionicons
              name={scholarship.is_bookmarked ? "heart" : "heart-outline"}
              size={22}
              color={scholarship.is_bookmarked ? "#FF6B6B" : "#FFF"}
            />
          </TouchableOpacity>
        </View>
      </LinearGradient>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={[styles.titleCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.titleTop}>
            <View style={[styles.statusBadge, { backgroundColor: statusColor + "18" }]}>
              <View style={[styles.statusDot, { backgroundColor: statusColor }]} />
              <Text style={[styles.statusText, { color: statusColor }]}>{scholarship.status}</Text>
            </View>
            <View style={[styles.typeBadge, { backgroundColor: colors.navyBlue + "15" }]}>
              <Text style={[styles.typeText, { color: colors.navyBlue }]}>{scholarship.scholarship_type}</Text>
            </View>
          </View>

          <Text style={[styles.title, { color: colors.text }]}>
            {lang === "hi" ? scholarship.name_hi || scholarship.name_en : scholarship.name_en}
          </Text>

          <View style={styles.titleRow}>
            <Ionicons name="business-outline" size={14} color={colors.textMuted} />
            <Text style={[styles.titleProvider, { color: colors.textSecondary }]}>
              {lang === "hi" ? scholarship.provider_hi || scholarship.provider_en : scholarship.provider_en}
            </Text>
          </View>

          {scholarship.amount ? (
            <View style={[styles.amountBox, { backgroundColor: colors.green + "12" }]}>
              <Ionicons name="cash" size={20} color={colors.green} />
              <Text style={[styles.amountText, { color: colors.green }]}>{scholarship.amount}</Text>
            </View>
          ) : null}
        </View>

        <View style={[styles.infoRow, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.infoItem}>
            <Ionicons name="play-circle" size={16} color="#4CAF50" />
            <Text style={[styles.infoLabel, { color: colors.textMuted }]}>{lang === "hi" ? "शुरू" : "Starts"}</Text>
            <Text style={[styles.infoValue, { color: colors.text }]}>{scholarship.application_start || "—"}</Text>
          </View>
          <View style={[styles.infoDivider, { backgroundColor: colors.border }]} />
          <View style={styles.infoItem}>
            <Ionicons name="time" size={16} color={statusColor} />
            <Text style={[styles.infoLabel, { color: colors.textMuted }]}>{lang === "hi" ? "समय सीमा" : "Deadline"}</Text>
            <Text style={[styles.infoValue, { color: statusColor }]}>{scholarship.deadline || "—"}</Text>
          </View>
          <View style={[styles.infoDivider, { backgroundColor: colors.border }]} />
          <View style={styles.infoItem}>
            <Ionicons name="location" size={16} color={colors.saffron} />
            <Text style={[styles.infoLabel, { color: colors.textMuted }]}>{lang === "hi" ? "राज्य" : "State"}</Text>
            <Text style={[styles.infoValue, { color: colors.text }]} numberOfLines={1}>{scholarship.state || "All India"}</Text>
          </View>
        </View>

        {scholarship.description_en ? (
          <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              {lang === "hi" ? "विवरण" : "Description"}
            </Text>
            <Text style={[styles.sectionText, { color: colors.textSecondary }]}>
              {lang === "hi" ? scholarship.description_hi || scholarship.description_en : scholarship.description_en}
            </Text>
          </View>
        ) : null}

        {scholarship.benefits_en ? (
          <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              {lang === "hi" ? "लाभ" : "Benefits"}
            </Text>
            <Text style={[styles.sectionText, { color: colors.textSecondary }]}>
              {lang === "hi" ? scholarship.benefits_hi || scholarship.benefits_en : scholarship.benefits_en}
            </Text>
          </View>
        ) : null}

        {scholarship.eligibility_en ? (
          <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              {lang === "hi" ? "पात्रता मानदंड" : "Eligibility Criteria"}
            </Text>
            <Text style={[styles.sectionText, { color: colors.textSecondary }]}>
              {lang === "hi" ? scholarship.eligibility_hi || scholarship.eligibility_en : scholarship.eligibility_en}
            </Text>
            {scholarship.gender && scholarship.gender !== "All" ? (
              <View style={styles.eligRow}>
                <Ionicons name="person-outline" size={14} color={colors.textMuted} />
                <Text style={[styles.eligText, { color: colors.textSecondary }]}>{scholarship.gender}</Text>
              </View>
            ) : null}
            {scholarship.income_limit ? (
              <View style={styles.eligRow}>
                <Ionicons name="wallet-outline" size={14} color={colors.textMuted} />
                <Text style={[styles.eligText, { color: colors.textSecondary }]}>{scholarship.income_limit}</Text>
              </View>
            ) : null}
            {scholarship.education_level ? (
              <View style={styles.eligRow}>
                <Ionicons name="school-outline" size={14} color={colors.textMuted} />
                <Text style={[styles.eligText, { color: colors.textSecondary }]}>{scholarship.education_level}</Text>
              </View>
            ) : null}
          </View>
        ) : null}

        {docs.length > 0 ? (
          <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              {lang === "hi" ? "आवश्यक दस्तावेज़" : "Required Documents"}
            </Text>
            {docs.map((doc, idx) => (
              <View key={idx} style={styles.docRow}>
                <Ionicons name="document-text-outline" size={14} color={colors.navyBlue} />
                <Text style={[styles.docText, { color: colors.textSecondary }]}>{doc}</Text>
              </View>
            ))}
          </View>
        ) : null}

        {steps.length > 0 ? (
          <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              {lang === "hi" ? "आवेदन प्रक्रिया" : "Application Process"}
            </Text>
            {steps.map((step, idx) => (
              <View key={idx} style={styles.stepRow}>
                <View style={[styles.stepNum, { backgroundColor: colors.navyBlue }]}>
                  <Text style={styles.stepNumText}>{idx + 1}</Text>
                </View>
                <Text style={[styles.stepText, { color: colors.textSecondary }]}>{step.trim()}</Text>
              </View>
            ))}
          </View>
        ) : null}

        {scholarship.renewal_info_en ? (
          <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              {lang === "hi" ? "नवीनीकरण जानकारी" : "Renewal Information"}
            </Text>
            <Text style={[styles.sectionText, { color: colors.textSecondary }]}>
              {lang === "hi" ? scholarship.renewal_info_hi || scholarship.renewal_info_en : scholarship.renewal_info_en}
            </Text>
          </View>
        ) : null}

        {faqs.length > 0 ? (
          <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              {lang === "hi" ? "अक्सर पूछे जाने वाले प्रश्न" : "FAQs"}
            </Text>
            {faqs.map((faq, idx) => (
              <TouchableOpacity
                key={idx}
                style={[styles.faqItem, { borderBottomColor: colors.border }]}
                onPress={() => setExpandedFaq(expandedFaq === idx ? null : idx)}
              >
                <View style={styles.faqHeader}>
                  <Text style={[styles.faqQuestion, { color: colors.text }]} numberOfLines={2}>
                    {faq.question || faq.q}
                  </Text>
                  <Ionicons name={expandedFaq === idx ? "chevron-up" : "chevron-down"} size={18} color={colors.textMuted} />
                </View>
                {expandedFaq === idx && (
                  <Text style={[styles.faqAnswer, { color: colors.textSecondary }]}>
                    {faq.answer || faq.a}
                  </Text>
                )}
              </TouchableOpacity>
            ))}
          </View>
        ) : null}

        {scholarship.contact_details ? (
          <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              {lang === "hi" ? "संपर्क जानकारी" : "Contact Information"}
            </Text>
            <Text style={[styles.sectionText, { color: colors.textSecondary }]}>
              {lang === "hi" ? scholarship.contact_details_hi || scholarship.contact_details : scholarship.contact_details}
            </Text>
          </View>
        ) : null}

        <View style={styles.bottomActions}>
          <TouchableOpacity
            style={[styles.reminderBtn, { backgroundColor: colors.saffron + "15", borderColor: colors.saffron }]}
            onPress={handleSetReminder}
          >
            <Ionicons name="notifications-outline" size={18} color={colors.saffron} />
            <Text style={[styles.reminderBtnText, { color: colors.saffron }]}>{lang === "hi" ? "रिमाइंडर" : "Reminder"}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.applyBtn, { backgroundColor: scholarship.applied ? colors.green : colors.navyBlue }]}
            onPress={handleApply}
          >
            <Ionicons name={scholarship.applied ? "checkmark-circle" : "open-outline"} size={18} color="#FFF" />
            <Text style={styles.applyBtnText}>
              {scholarship.applied
                ? lang === "hi" ? "आवेदित" : "Applied"
                : lang === "hi" ? "आवेदन करें" : "Apply Now"}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingTop: 0, paddingBottom: 12 },
  backButton: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: "rgba(255,255,255,0.15)",
    alignItems: "center", justifyContent: "center",
  },
  headerRow: {
    flexDirection: "row", alignItems: "center",
    paddingHorizontal: 16, paddingTop: 8, gap: 10,
  },
  headerTitle: { flex: 1, color: "#fff", fontSize: 16, fontWeight: "800" },
  bookmarkBtn: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: "rgba(255,255,255,0.15)",
    alignItems: "center", justifyContent: "center",
  },
  scrollContent: { padding: 12 },
  titleCard: { borderRadius: 14, padding: 16, marginBottom: 12, borderWidth: 1 },
  titleTop: { flexDirection: "row", gap: 8, marginBottom: 10 },
  statusBadge: {
    flexDirection: "row", alignItems: "center", gap: 4,
    paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8,
  },
  statusDot: { width: 6, height: 6, borderRadius: 3 },
  statusText: { fontSize: 11, fontWeight: "700" },
  typeBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  typeText: { fontSize: 11, fontWeight: "700" },
  title: { fontSize: 18, fontWeight: "800", marginBottom: 8, lineHeight: 24 },
  titleRow: { flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 10 },
  titleProvider: { fontSize: 13 },
  amountBox: {
    flexDirection: "row", alignItems: "center", gap: 8,
    padding: 12, borderRadius: 10,
  },
  amountText: { fontSize: 18, fontWeight: "800" },
  infoRow: {
    flexDirection: "row", borderRadius: 14, padding: 12, marginBottom: 12, borderWidth: 1,
  },
  infoItem: { flex: 1, alignItems: "center", gap: 4 },
  infoLabel: { fontSize: 10, fontWeight: "500" },
  infoValue: { fontSize: 11, fontWeight: "700" },
  infoDivider: { width: 1, marginVertical: 4 },
  section: { borderRadius: 14, padding: 14, marginBottom: 12, borderWidth: 1 },
  sectionTitle: { fontSize: 15, fontWeight: "700", marginBottom: 10 },
  sectionText: { fontSize: 13, lineHeight: 20 },
  eligRow: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 8 },
  eligText: { fontSize: 12 },
  docRow: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 6 },
  docText: { fontSize: 12 },
  stepRow: { flexDirection: "row", alignItems: "flex-start", gap: 10, marginTop: 10 },
  stepNum: {
    width: 24, height: 24, borderRadius: 12,
    alignItems: "center", justifyContent: "center",
  },
  stepNumText: { color: "#FFF", fontSize: 11, fontWeight: "700" },
  stepText: { flex: 1, fontSize: 12, lineHeight: 18 },
  faqItem: { paddingVertical: 10, borderBottomWidth: 0.5 },
  faqHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  faqQuestion: { flex: 1, fontSize: 13, fontWeight: "600", marginRight: 8 },
  faqAnswer: { fontSize: 12, lineHeight: 18, marginTop: 8 },
  bottomActions: { flexDirection: "row", gap: 10, marginTop: 4 },
  reminderBtn: {
    flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center",
    gap: 6, paddingVertical: 14, borderRadius: 12, borderWidth: 1,
  },
  reminderBtnText: { fontSize: 13, fontWeight: "700" },
  applyBtn: {
    flex: 2, flexDirection: "row", alignItems: "center", justifyContent: "center",
    gap: 6, paddingVertical: 14, borderRadius: 12,
  },
  applyBtnText: { color: "#FFF", fontSize: 14, fontWeight: "700" },
});

export default ScholarshipDetailScreen;
