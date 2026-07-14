import React, { useState, useEffect, useContext } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  ActivityIndicator,
  Linking,
  Share,
  Alert,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { ThemeContext } from "../context/ThemeContext";
import { LanguageContext } from "../context/LanguageContext";
import { AuthContext } from "../context/AuthContext";
import { getCertificateDetail, toggleCertificateBookmark } from "../api/client";

const CATEGORY_COLORS = {
  educational: "#2196F3",
  skill: "#FF9800",
  professional: "#4CAF50",
  employment: "#9C27B0",
};

export default function CertificateDetailScreen({ route, navigation }) {
  const { certificateId } = route.params;
  const { colors, isDark } = useContext(ThemeContext);
  const { lang } = useContext(LanguageContext);
  const { user } = useContext(AuthContext);

  const [cert, setCert] = useState(null);
  const [loading, setLoading] = useState(true);
  const [bookmarked, setBookmarked] = useState(false);
  const [expandedSection, setExpandedSection] = useState(null);

  const t = (en, hi) => (lang === "hi" ? hi : en);

  useEffect(() => {
    loadCertificate();
  }, [certificateId]);

  const loadCertificate = async () => {
    try {
      const data = await getCertificateDetail(certificateId, user?.id);
      setCert(data);
      setBookmarked(data.is_bookmarked || false);
    } catch (e) {
      console.error("Certificate load error:", e);
    } finally {
      setLoading(false);
    }
  };

  const handleBookmark = async () => {
    if (!user) {
      Alert.alert(t("Login Required", "लॉगिन आवश्यक"), t("Please login to bookmark", "बुकमार्क के लिए कृपया लॉगिन करें"));
      return;
    }
    try {
      const result = await toggleCertificateBookmark(certificateId, user.id);
      setBookmarked(result.bookmarked);
    } catch (e) {
      console.error("Bookmark error:", e);
    }
  };

  const handleShare = async () => {
    try {
      await Share.share({
        title: cert.name,
        message: `${cert.name}\n\n${cert.short_description || cert.description || ""}\n\n${t("Learn more on LabhGhar", "LabhGhar पर और जानें")}`,
      });
    } catch (e) {}
  };

  const handleOpenWebsite = () => {
    if (cert.official_website) {
      Linking.openURL(cert.official_website).catch(() => {});
    }
  };

  const toggleSection = (section) => {
    setExpandedSection(expandedSection === section ? null : section);
  };

  const getLocalized = (field, fieldHi) => {
    if (lang === "hi" && fieldHi) return fieldHi;
    return field || "";
  };

  if (loading) {
    return (
      <SafeAreaView edges={["top"]} style={[styles.container, { backgroundColor: colors.background }]}>
        <StatusBar barStyle="light-content" />
        <LinearGradient colors={[colors.headerGradientStart, colors.headerGradientEnd]} style={styles.header}>
          <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={24} color="#FFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{t("Certificate", "प्रमाणपत्र")}</Text>
          <View style={{ width: 40 }} />
        </LinearGradient>
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.navyBlue} />
        </View>
      </SafeAreaView>
    );
  }

  if (!cert) {
    return (
      <SafeAreaView edges={["top"]} style={[styles.container, { backgroundColor: colors.background }]}>
        <StatusBar barStyle="light-content" />
        <LinearGradient colors={[colors.headerGradientStart, colors.headerGradientEnd]} style={styles.header}>
          <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={24} color="#FFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{t("Certificate", "प्रमाणपत्र")}</Text>
          <View style={{ width: 40 }} />
        </LinearGradient>
        <View style={styles.center}>
          <Text style={{ color: colors.textMuted }}>{t("Certificate not found", "प्रमाणपत्र नहीं मिला")}</Text>
        </View>
      </SafeAreaView>
    );
  }

  const catColor = CATEGORY_COLORS[cert.category] || "#607D8B";

  const Section = ({ title, icon, children, sectionKey }) => {
    const isExpanded = expandedSection === sectionKey || expandedSection === null;
    return (
      <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <TouchableOpacity
          style={styles.sectionHeader}
          onPress={() => toggleSection(sectionKey)}
          activeOpacity={0.7}
        >
          <View style={styles.sectionHeaderLeft}>
            <Ionicons name={icon} size={18} color={catColor} />
            <Text style={[styles.sectionTitle, { color: colors.text }]}>{title}</Text>
          </View>
          <Ionicons
            name={isExpanded ? "chevron-up" : "chevron-down"}
            size={18}
            color={colors.textMuted}
          />
        </TouchableOpacity>
        {isExpanded && <View style={styles.sectionContent}>{children}</View>}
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
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#FFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>
          {getLocalized(cert.name, cert.name_hi) || t("Certificate", "प्रमाणपत्र")}
        </Text>
        <View style={styles.headerActions}>
          <TouchableOpacity style={styles.headerActionBtn} onPress={handleBookmark}>
            <Ionicons name={bookmarked ? "bookmark" : "bookmark-outline"} size={20} color="#FFF" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.headerActionBtn} onPress={handleShare}>
            <Ionicons name="share-outline" size={20} color="#FFF" />
          </TouchableOpacity>
        </View>
      </LinearGradient>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Hero Card */}
        <View style={[styles.heroCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={[styles.heroIcon, { backgroundColor: catColor + "15" }]}>
            <Ionicons name="document-text" size={36} color={catColor} />
          </View>
          <Text style={[styles.heroTitle, { color: colors.text }]}>
            {getLocalized(cert.name, cert.name_hi)}
          </Text>
          <View style={[styles.heroBadge, { backgroundColor: catColor + "15" }]}>
            <Text style={[styles.heroBadgeText, { color: catColor }]}>
              {t(cert.category.charAt(0).toUpperCase() + cert.category.slice(1), cert.category === "educational" ? "शैक्षणिक" : cert.category === "skill" ? "कौशल" : cert.category === "professional" ? "पेशेवर" : "रोजगार")}
            </Text>
          </View>
          {cert.issuing_authority && (
            <View style={styles.heroMeta}>
              <Ionicons name="building-outline" size={14} color={colors.textMuted} />
              <Text style={[styles.heroMetaText, { color: colors.textMuted }]}>
                {getLocalized(cert.issuing_authority, cert.issuing_authority_hi)}
              </Text>
            </View>
          )}
        </View>

        {/* Overview */}
        <Section title={t("Overview", "अवलोकन")} icon="information-circle" sectionKey="overview">
          <Text style={[styles.descText, { color: colors.text }]}>
            {getLocalized(cert.description, cert.description_hi)}
          </Text>
          {cert.purpose && (
            <View style={styles.infoRow}>
              <Ionicons name="flag-outline" size={16} color={catColor} />
              <Text style={[styles.infoLabel, { color: colors.textMuted }]}>{t("Purpose:", "उद्देश्य:")}</Text>
              <Text style={[styles.infoValue, { color: colors.text }]}>{getLocalized(cert.purpose, cert.purpose_hi)}</Text>
            </View>
          )}
          {cert.benefits && cert.benefits.length > 0 && (
            <View style={{ marginTop: 10 }}>
              <Text style={[styles.subLabel, { color: colors.text }]}>{t("Benefits:", "लाभ:")}</Text>
              {cert.benefits.map((b, i) => (
                <View key={i} style={styles.benefitRow}>
                  <Ionicons name="checkmark-circle" size={14} color="#4CAF50" />
                  <Text style={[styles.benefitText, { color: colors.text }]}>{b}</Text>
                </View>
              ))}
            </View>
          )}
        </Section>

        {/* Eligibility */}
        <Section title={t("Eligibility", "पात्रता")} icon="checkmark-circle" sectionKey="eligibility">
          <Text style={[styles.descText, { color: colors.text }]}>
            {getLocalized(cert.eligibility, cert.eligibility_hi)}
          </Text>
        </Section>

        {/* Required Documents */}
        <Section title={t("Required Documents", "आवश्यक दस्तावेज")} icon="documents" sectionKey="documents">
          {(cert.required_documents || []).map((doc, i) => (
            <View key={i} style={styles.docRow}>
              <Ionicons name="document-outline" size={16} color={catColor} />
              <Text style={[styles.docText, { color: colors.text }]}>
                {getLocalized(doc, cert.required_documents_hi?.[i])}
              </Text>
            </View>
          ))}
        </Section>

        {/* How to Apply */}
        <Section title={t("How to Apply", "आवेदन कैसे करें")} icon="list-circle" sectionKey="apply">
          {(cert.how_to_apply || []).map((step, i) => (
            <View key={i} style={styles.stepRow}>
              <View style={[styles.stepNumber, { backgroundColor: catColor }]}>
                <Text style={styles.stepNumberText}>{step.step || i + 1}</Text>
              </View>
              <View style={styles.stepContent}>
                <Text style={[styles.stepTitle, { color: colors.text }]}>
                  {getLocalized(step.title, step.title_hi)}
                </Text>
                <Text style={[styles.stepDesc, { color: colors.textMuted }]}>
                  {getLocalized(step.description, step.description_hi)}
                </Text>
              </View>
            </View>
          ))}
        </Section>

        {/* Fee, Time, Validity */}
        <Section title={t("Details", "विवरण")} icon="time" sectionKey="details">
          <View style={styles.detailRow}>
            <Ionicons name="cash-outline" size={18} color={catColor} />
            <View>
              <Text style={[styles.detailLabel, { color: colors.textMuted }]}>{t("Application Fee", "आवेदन शुल्क")}</Text>
              <Text style={[styles.detailValue, { color: colors.text }]}>{cert.application_fee || "Free"}</Text>
            </View>
          </View>
          <View style={styles.detailRow}>
            <Ionicons name="hourglass-outline" size={18} color={catColor} />
            <View>
              <Text style={[styles.detailLabel, { color: colors.textMuted }]}>{t("Processing Time", "प्रसंस्करण समय")}</Text>
              <Text style={[styles.detailValue, { color: colors.text }]}>
                {getLocalized(cert.processing_time, cert.processing_time_hi)}
              </Text>
            </View>
          </View>
          <View style={styles.detailRow}>
            <Ionicons name="calendar-outline" size={18} color={catColor} />
            <View>
              <Text style={[styles.detailLabel, { color: colors.textMuted }]}>{t("Validity", "वैधता")}</Text>
              <Text style={[styles.detailValue, { color: colors.text }]}>
                {getLocalized(cert.validity, cert.validity_hi)}
              </Text>
            </View>
          </View>
        </Section>

        {/* Official Website */}
        {cert.official_website ? (
          <Section title={t("Official Website", "आधिकारिक वेबसाइट")} icon="globe" sectionKey="website">
            <TouchableOpacity
              style={[styles.websiteBtn, { backgroundColor: catColor + "15" }]}
              onPress={handleOpenWebsite}
            >
              <Ionicons name="open-outline" size={18} color={catColor} />
              <Text style={[styles.websiteBtnText, { color: catColor }]}>
                {cert.official_website}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.applyBtn, { backgroundColor: catColor }]}
              onPress={handleOpenWebsite}
            >
              <Text style={styles.applyBtnText}>{t("Apply Now", "अभी आवेदन करें")}</Text>
            </TouchableOpacity>
          </Section>
        ) : null}

        {/* FAQs */}
        {cert.faqs && cert.faqs.length > 0 && (
          <Section title={t("FAQs", "अक्सर पूछे जाने वाले प्रश्न")} icon="help-circle" sectionKey="faqs">
            {cert.faqs.map((faq, i) => (
              <View key={i} style={styles.faqItem}>
                <View style={styles.faqQ}>
                  <Ionicons name="chatbubble-outline" size={14} color={catColor} />
                  <Text style={[styles.faqQText, { color: colors.text }]}>
                    {getLocalized(faq.q, faq.q_hi)}
                  </Text>
                </View>
                <Text style={[styles.faqA, { color: colors.textMuted }]}>
                  {getLocalized(faq.a, faq.a_hi)}
                </Text>
              </View>
            ))}
          </Section>
        )}

        {/* Contact */}
        <Section title={t("Contact Information", "संपर्क जानकारी")} icon="call" sectionKey="contact">
          {cert.contact_department && (
            <View style={styles.contactRow}>
              <Ionicons name="business-outline" size={16} color={catColor} />
              <Text style={[styles.contactText, { color: colors.text }]}>
                {getLocalized(cert.contact_department, cert.contact_department_hi)}
              </Text>
            </View>
          )}
          {cert.contact_helpline && (
            <TouchableOpacity style={styles.contactRow} onPress={() => Linking.openURL(`tel:${cert.contact_helpline}`)}>
              <Ionicons name="call-outline" size={16} color={catColor} />
              <Text style={[styles.contactText, { color: catColor }]}>{cert.contact_helpline}</Text>
            </TouchableOpacity>
          )}
          {cert.contact_email && (
            <TouchableOpacity style={styles.contactRow} onPress={() => Linking.openURL(`mailto:${cert.contact_email}`)}>
              <Ionicons name="mail-outline" size={16} color={catColor} />
              <Text style={[styles.contactText, { color: catColor }]}>{cert.contact_email}</Text>
            </TouchableOpacity>
          )}
          {cert.contact_address && (
            <View style={styles.contactRow}>
              <Ionicons name="location-outline" size={16} color={catColor} />
              <Text style={[styles.contactText, { color: colors.text }]}>
                {getLocalized(cert.contact_address, cert.contact_address_hi)}
              </Text>
            </View>
          )}
        </Section>

        <View style={{ height: 30 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  tricolorStrip: { flexDirection: "row", height: 24, alignSelf: "stretch" },
  stripPart: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: { fontSize: 17, fontWeight: "bold", color: "#FFF", flex: 1, marginHorizontal: 8 },
  headerActions: { flexDirection: "row", gap: 4 },
  headerActionBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
  },
  scrollContent: { paddingHorizontal: 16, paddingTop: 16 },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  heroCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 20,
    alignItems: "center",
    marginBottom: 16,
    elevation: 2,
  },
  heroIcon: {
    width: 64,
    height: 64,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  heroTitle: { fontSize: 18, fontWeight: "800", textAlign: "center", marginBottom: 8 },
  heroBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 8,
    marginBottom: 8,
  },
  heroBadgeText: { fontSize: 13, fontWeight: "600" },
  heroMeta: { flexDirection: "row", alignItems: "center", gap: 4 },
  heroMetaText: { fontSize: 13 },
  section: {
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 12,
    overflow: "hidden",
    elevation: 1,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 14,
  },
  sectionHeaderLeft: { flexDirection: "row", alignItems: "center", gap: 8 },
  sectionTitle: { fontSize: 15, fontWeight: "700" },
  sectionContent: { paddingHorizontal: 14, paddingBottom: 14 },
  descText: { fontSize: 14, lineHeight: 22 },
  infoRow: { flexDirection: "row", alignItems: "flex-start", gap: 6, marginTop: 8 },
  infoLabel: { fontSize: 13, fontWeight: "600" },
  infoValue: { fontSize: 13, flex: 1 },
  subLabel: { fontSize: 13, fontWeight: "700", marginBottom: 6 },
  benefitRow: { flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 4 },
  benefitText: { fontSize: 13, flex: 1 },
  docRow: { flexDirection: "row", alignItems: "center", gap: 8, paddingVertical: 6 },
  docText: { fontSize: 13, flex: 1 },
  stepRow: { flexDirection: "row", gap: 12, marginBottom: 14 },
  stepNumber: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  stepNumberText: { color: "#FFF", fontSize: 13, fontWeight: "700" },
  stepContent: { flex: 1 },
  stepTitle: { fontSize: 14, fontWeight: "700", marginBottom: 2 },
  stepDesc: { fontSize: 13, lineHeight: 18 },
  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "rgba(0,0,0,0.1)",
  },
  detailLabel: { fontSize: 12 },
  detailValue: { fontSize: 14, fontWeight: "600" },
  websiteBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    padding: 10,
    borderRadius: 8,
    marginBottom: 10,
  },
  websiteBtnText: { fontSize: 13, fontWeight: "600" },
  applyBtn: {
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: "center",
  },
  applyBtnText: { color: "#FFF", fontSize: 15, fontWeight: "700" },
  faqItem: { marginBottom: 14 },
  faqQ: { flexDirection: "row", alignItems: "flex-start", gap: 6, marginBottom: 4 },
  faqQText: { fontSize: 13, fontWeight: "700", flex: 1 },
  faqA: { fontSize: 13, lineHeight: 18, marginLeft: 20 },
  contactRow: { flexDirection: "row", alignItems: "center", gap: 8, paddingVertical: 6 },
  contactText: { fontSize: 13, flex: 1 },
});
