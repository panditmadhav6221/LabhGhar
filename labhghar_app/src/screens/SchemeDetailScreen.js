import React, { useState, useContext, useMemo } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Linking,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { ThemeContext } from "../context/ThemeContext";
import { LanguageContext } from "../context/LanguageContext";
import { AuthContext } from "../context/AuthContext";
import * as api from "../api/client";

const SchemeDetailScreen = ({ navigation, route }) => {
  const { colors } = useContext(ThemeContext);
  const { t, lang } = useContext(LanguageContext);
  const { token } = useContext(AuthContext);
  const { scheme } = route.params;
  const maxAge = scheme.maxAge !== undefined ? scheme.maxAge : scheme.max_age;

  const [checkedDocs, setCheckedDocs] = useState([]);
  const [isBookmarked, setIsBookmarked] = useState(scheme.is_bookmarked || scheme.isBookmarked || false);

  const schemeTitle = lang === "hi" ? scheme.title_hi || scheme.title : scheme.title;
  const schemeDescription = lang === "hi" ? scheme.description_hi || scheme.description : scheme.description;
  const schemeBenefit = lang === "hi" ? scheme.benefit_hi || scheme.benefit : scheme.benefit;
  const schemeDepartment = lang === "hi" ? scheme.department_hi || scheme.department : scheme.department;
  const documents = scheme.documents || [];
  const launchDate = scheme.start_date;
  const lastDate = scheme.last_date_to_apply;
  const schemeStatus = scheme.status || "open";
  const schemeLevel = scheme.scheme_level || "central";
  const schemeSource = scheme.source;
  const lastUpdated = scheme.last_updated_at;

  const getStatusColor = (status) => {
    switch (status) {
      case "open": return colors.green;
      case "closing_soon": return "#f59e0b";
      case "recently_launched": return colors.navyBlue;
      case "closed": return "#ef4444";
      default: return colors.textMuted;
    }
  };

  const getStatusLabel = (status) => {
    switch (status) {
      case "open": return lang === "hi" ? "खुली है" : "Open";
      case "closing_soon": return lang === "hi" ? "बंद होने वाली है" : "Closing Soon";
      case "recently_launched": return lang === "hi" ? "नई शुरू" : "Newly Launched";
      case "closed": return lang === "hi" ? "बंद" : "Closed";
      default: return lang === "hi" ? "खुली है" : "Open";
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return null;
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString(lang === "hi" ? "hi-IN" : "en-IN", { day: "numeric", month: "long", year: "numeric" });
    } catch {
      return dateStr;
    }
  };

  const checkedCount = useMemo(
    () => checkedDocs.filter(Boolean).length,
    [checkedDocs]
  );
  const allDocsChecked = documents.length === 0 || checkedCount === documents.length;

  const toggleDocCheck = (index) => {
    setCheckedDocs((prev) => {
      const newChecked = [...prev];
      newChecked[index] = !newChecked[index];
      return newChecked;
    });
  };

  const shareScheme = async () => {
    try {
      const title = lang === "hi" ? scheme.title_hi || scheme.title : scheme.title;
      const benefit = lang === "hi" ? scheme.benefit_hi || scheme.benefit : scheme.benefit;
      const text = `LabhGhar App se scheme info:\n\nScheme: ${title}\nBenefit: ${benefit}\nCategory: ${scheme.category}\nAge: ${maxAge} tak`;
      await Linking.openURL(`whatsapp://send?text=${encodeURIComponent(text)}`);
    } catch (err) {
      Alert.alert(
        lang === "hi" ? "शेयर नहीं हो सका" : "Could not share",
        lang === "hi" ? "WhatsApp install nahi hai ya share nahi ho paya" : "WhatsApp not installed or sharing failed"
      );
    }
  };

  const toggleBookmark = async () => {
    if (!token) {
      Alert.alert(t.login, t.loginToBookmark);
      return;
    }
    const schemeId = Number(scheme.id);
    if (!schemeId || isNaN(schemeId)) return;
    const wasBookmarked = isBookmarked;

    // Optimistic update
    setIsBookmarked(!wasBookmarked);

    try {
      if (wasBookmarked) {
        await api.removeBookmark(schemeId, token);
      } else {
        await api.addBookmark(schemeId, token);
      }
    } catch (err) {
      setIsBookmarked(wasBookmarked);
    }
  };

  // Fetch fresh bookmark status from API on mount
  React.useEffect(() => {
    if (!token || !scheme.id) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await api.getScheme(Number(scheme.id), token);
        if (!cancelled && res && res.is_bookmarked !== undefined) {
          setIsBookmarked(res.is_bookmarked);
        }
      } catch {}
    })();
    return () => { cancelled = true; };
  }, [scheme.id, token]);

  const openOfficialLink = () => {
    const link = scheme.official_link || scheme.officialLink;
    if (link) {
      Linking.openURL(link);
    }
  };

  const openLink = (url) => {
    if (Platform.OS === "web") {
      window.open(url, "_blank");
    } else {
      Linking.openURL(url).catch(() => {
        Alert.alert(
          lang === "hi" ? "लिंक नहीं खुला" : "Could not open link",
          lang === "hi"
            ? `कृपया यह लिंक ब्राउज़र में खोलें:\n${url}`
            : `Please open this link in a browser:\n${url}`,
          [{ text: "OK", style: "cancel" }]
        );
      });
    }
  };

  const handleApplyNow = () => {
    if (documents.length > 0 && !allDocsChecked) {
      const unchecked = documents.length - checkedCount;
      Alert.alert(
        lang === "hi" ? "जरूरी दस्तावेज बाकी हैं" : "Required Documents Pending",
        lang === "hi"
          ? `कृपया सभी जरूरी दस्तावेज टिक करें। ${unchecked} दस्तावेज अभी बाकी हैं।`
          : `Please tick all required documents. ${unchecked} document(s) remaining.`,
        [{ text: lang === "hi" ? "ठीक है" : "OK", style: "cancel" }]
      );
      return;
    }
    const link = scheme.apply_link || scheme.applyLink || scheme.official_link || scheme.officialLink;
    if (link) {
      openLink(link);
    } else {
      Alert.alert(
        lang === "hi" ? "आवेदन कैसे करें?" : "How to Apply?",
        lang === "hi"
          ? `इस योजना के लिए आवेदन करने हैं, कृपया ${schemeDepartment} से संपर्क करें या अपने नजदीकी सरकारी कार्यालय में जाएं।`
          : `To apply for this scheme, please contact the ${schemeDepartment} or visit your nearest government office.`,
        [{ text: lang === "hi" ? "ठीक है" : "OK", style: "cancel" }]
      );
    }
  };

  const applyBtnBg = allDocsChecked ? colors.saffron : "#999";
  const applyBtnOpacity = allDocsChecked ? 1 : 0.6;
  const applyIcon = allDocsChecked ? "paper-plane" : "document-text";
  const applyLabel = allDocsChecked
    ? (lang === "hi" ? "अभी आवेदन करें" : "Apply Now")
    : (lang === "hi" ? `दस्तावेज टिक करें (${checkedCount}/${documents.length})` : `Tick Documents (${checkedCount}/${documents.length})`);

  return (
    <SafeAreaView edges={['top']} style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Tricolor Strip */}
      <View style={styles.tricolorStrip}>
        <View style={[styles.stripPart, { backgroundColor: colors.saffron }]} />
        <View style={[styles.stripPart, { backgroundColor: colors.white }]} />
        <View style={[styles.stripPart, { backgroundColor: colors.green }]} />
      </View>

      <LinearGradient colors={[colors.headerGradientStart, colors.headerGradientEnd]} style={styles.header}>
        <View style={styles.headerRow}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.headerTitle} numberOfLines={1}>{schemeTitle}</Text>
          <TouchableOpacity onPress={toggleBookmark}>
            <Ionicons
              name={isBookmarked ? "heart" : "heart-outline"}
              size={26}
              color={isBookmarked ? colors.saffron : "#fff"}
            />
          </TouchableOpacity>
        </View>
      </LinearGradient>

      <ScrollView style={styles.scrollArea} showsVerticalScrollIndicator={false}>
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.badgeRow}>
            <View style={[styles.badge, { backgroundColor: colors.navyBlue + "15" }]}>
              <Ionicons name="business-outline" size={14} color={colors.navyBlue} />
              <Text style={[styles.badgeText, { color: colors.navyBlue }]}>{schemeDepartment}</Text>
            </View>
            <View style={[styles.badge, { backgroundColor: colors.green + "15" }]}>
              <Ionicons name="pricetag-outline" size={14} color={colors.green} />
              <Text style={[styles.badgeText, { color: colors.green }]}>{scheme.category}</Text>
            </View>
            <View style={[styles.badge, { backgroundColor: getStatusColor(schemeStatus) + "18" }]}>
              <View style={[styles.statusDot, { backgroundColor: getStatusColor(schemeStatus) }]} />
              <Text style={[styles.badgeText, { color: getStatusColor(schemeStatus) }]}>{getStatusLabel(schemeStatus)}</Text>
            </View>
            {schemeLevel && (
              <View style={[styles.badge, { backgroundColor: (schemeLevel === "central" ? colors.navyBlue : colors.green) + "15" }]}>
                <Ionicons name={schemeLevel === "central" ? "flag-outline" : "map-outline"} size={14} color={schemeLevel === "central" ? colors.navyBlue : colors.green} />
                <Text style={[styles.badgeText, { color: schemeLevel === "central" ? colors.navyBlue : colors.green }]}>
                  {schemeLevel === "central" ? (lang === "hi" ? "केंद्रीय" : "Central") : (lang === "hi" ? "राज्य" : "State")}
                </Text>
              </View>
            )}
          </View>
          <Text style={[styles.title, { color: colors.text }]}>{schemeTitle}</Text>
          <View style={[styles.infoRow, { borderBottomColor: colors.border }]}>
            <Ionicons name="gift-outline" size={20} color={colors.green} />
            <View style={styles.infoTextWrap}>
              <Text style={[styles.infoLabel, { color: colors.textMuted }]}>{lang === "hi" ? "लाभ" : "Benefit"}</Text>
              <Text style={[styles.infoValue, { color: colors.green }]}>{schemeBenefit}</Text>
            </View>
          </View>
          <View style={[styles.infoRow, { borderBottomColor: colors.border }]}>
            <Ionicons name="calendar-outline" size={20} color={colors.navyBlue} />
            <View style={styles.infoTextWrap}>
              <Text style={[styles.infoLabel, { color: colors.textMuted }]}>{lang === "hi" ? "आयु सीमा" : "Age Limit"}</Text>
              <Text style={[styles.infoValue, { color: colors.text }]}>
                {lang === "hi" ? `${maxAge} साल तक` : `Up to ${maxAge} years`}
              </Text>
            </View>
          </View>
          <View style={[styles.infoRow, { borderBottomColor: colors.border, borderBottomWidth: 0 }]}>
            <Ionicons name="pricetag-outline" size={20} color={colors.navyBlue} />
            <View style={styles.infoTextWrap}>
              <Text style={[styles.infoLabel, { color: colors.textMuted }]}>{lang === "hi" ? "वर्ग" : "Category"}</Text>
              <Text style={[styles.infoValue, { color: colors.text }]}>{scheme.category}</Text>
            </View>
          </View>
        </View>

        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            {lang === "hi" ? "विवरण" : "Description"}
          </Text>
          <Text style={[styles.description, { color: colors.textSecondary }]}>{schemeDescription}</Text>
        </View>

        {(launchDate || lastDate || schemeSource) && (
          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              {lang === "hi" ? "महत्वपूर्ण तिथियां और स्रोत" : "Important Dates & Source"}
            </Text>
            {launchDate && (
              <View style={[styles.infoRow, { borderBottomColor: colors.border }]}>
                <Ionicons name="rocket-outline" size={20} color={colors.navyBlue} />
                <View style={styles.infoTextWrap}>
                  <Text style={[styles.infoLabel, { color: colors.textMuted }]}>{lang === "hi" ? "शुरुआत तिथि" : "Launch Date"}</Text>
                  <Text style={[styles.infoValue, { color: colors.text }]}>{formatDate(launchDate)}</Text>
                </View>
              </View>
            )}
            {lastDate && (
              <View style={[styles.infoRow, { borderBottomColor: colors.border }]}>
                <Ionicons name="time-outline" size={20} color={getStatusColor(schemeStatus)} />
                <View style={styles.infoTextWrap}>
                  <Text style={[styles.infoLabel, { color: colors.textMuted }]}>{lang === "hi" ? "आवेदन की आखिरी तारीख" : "Last Date to Apply"}</Text>
                  <Text style={[styles.infoValue, { color: getStatusColor(schemeStatus) }]}>{formatDate(lastDate)}</Text>
                </View>
              </View>
            )}
            {schemeSource && (
              <View style={[styles.infoRow, { borderBottomColor: colors.border, borderBottomWidth: 0 }]}>
                <Ionicons name="globe-outline" size={20} color={colors.navyBlue} />
                <View style={styles.infoTextWrap}>
                  <Text style={[styles.infoLabel, { color: colors.textMuted }]}>{lang === "hi" ? "स्रोत" : "Source"}</Text>
                  <Text style={[styles.infoValue, { color: colors.text }]}>{schemeSource}</Text>
                </View>
              </View>
            )}
            {lastUpdated && (
              <View style={{ flexDirection: "row", alignItems: "center", gap: 6, marginTop: 4, paddingTop: 8, borderTopWidth: 1, borderTopColor: colors.border }}>
                <Ionicons name="refresh-outline" size={14} color={colors.textMuted} />
                <Text style={{ fontSize: 10, color: colors.textMuted }}>
                  {lang === "hi" ? "अंतिम अपडेट" : "Last Updated"}: {formatDate(lastUpdated)}
                </Text>
              </View>
            )}
          </View>
        )}

        {documents.length > 0 && (
          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              {t.requiredDocuments}
            </Text>
            {documents.map((doc, index) => (
              <TouchableOpacity
                key={index}
                style={[styles.docRow, { borderBottomColor: colors.border }]}
                onPress={() => toggleDocCheck(index)}
                activeOpacity={0.7}
              >
                <Ionicons
                  name={checkedDocs[index] ? "checkbox" : "square-outline"}
                  size={22}
                  color={checkedDocs[index] ? colors.green : colors.textMuted}
                />
                <Text
                  style={[
                    styles.docText,
                    {
                      color: checkedDocs[index] ? colors.green : colors.text,
                      textDecorationLine: checkedDocs[index] ? "line-through" : "none",
                    },
                  ]}
                >
                  {typeof doc === "string" ? doc : doc.name}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        <TouchableOpacity
          style={[styles.applyBtn, { backgroundColor: applyBtnBg, opacity: applyBtnOpacity }]}
          onPress={handleApplyNow}
          activeOpacity={0.8}
        >
          <Ionicons name={applyIcon} size={20} color="#fff" />
          <Text style={styles.applyBtnText}>{applyLabel}</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.linkBtn, { backgroundColor: colors.saffron || "#f59e0b", marginBottom: 12 }]}
          onPress={() => {
            const getRecommendCategory = () => {
              const title = scheme.title.toLowerCase();
              const dept = scheme.department ? scheme.department.toLowerCase() : "";
              if (title.includes("passport") || dept.includes("passport")) return "Passport Seva Kendras";
              if (title.includes("aadhaar") || title.includes("uidai") || dept.includes("aadhaar") || title.includes("आधार")) return "Aadhaar Centre";
              if (title.includes("licence") || title.includes("rto") || title.includes("driving") || dept.includes("transport") || title.includes("ड्राइविंग")) return "RTO Offices";
              if (title.includes("kisan") || title.includes("farm") || dept.includes("agriculture") || title.includes("किसान")) return "Government Office";
              if (title.includes("college") || title.includes("university") || title.includes("degree") || title.includes("higher education") || title.includes("विश्वविद्यालय") || title.includes("स्नातक") || title.includes("महाविद्यालय")) return "Colleges";
              if (title.includes("scholarship") || title.includes("school") || dept.includes("education") || title.includes("छात्रवृत्ति") || title.includes("स्कूल") || title.includes("विद्यालय")) return "Government Schools";
              if (title.includes("police") || title.includes("fir") || title.includes("complaint") || title.includes("safety") || title.includes("पुलिस") || title.includes("कोतवाली")) return "Police Stations";
              if (title.includes("ayushman") || title.includes("health") || title.includes("medical") || dept.includes("health") || title.includes("आयुष्मान")) return "Hospital";
              return "Government Office";
            };
            navigation.navigate("NearbyServices", {
              recommendCategory: getRecommendCategory(),
              schemeTitle: scheme.title
            });
          }}
        >
          <Ionicons name="location-outline" size={20} color="#fff" />
          <Text style={styles.linkBtnText}>
            {lang === "hi" ? "निकटतम आवेदन कार्यालय देखें" : "View Nearest Office to Apply"}
          </Text>
        </TouchableOpacity>


        {(scheme.official_link || scheme.officialLink) && (
          <TouchableOpacity
            style={[styles.linkBtn, { backgroundColor: colors.navyBlue }]}
            onPress={openOfficialLink}
          >
            <Ionicons name="open-outline" size={20} color="#fff" />
            <Text style={styles.linkBtnText}>
              {lang === "hi" ? "अधिकारिक लिंक देखें" : "View Official Link"}
            </Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity style={[styles.shareBtn, { borderColor: colors.green }]} onPress={shareScheme}>
          <Ionicons name="logo-whatsapp" size={20} color={colors.green} />
          <Text style={[styles.shareBtnText, { color: colors.green }]}>
            {t.shareScheme}
          </Text>
        </TouchableOpacity>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingTop: 0, paddingBottom: 12 },
  tricolorStrip: { flexDirection: "row", height: 24 },
  stripPart: { flex: 1 },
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
  headerTitle: { flex: 1, color: "#fff", fontSize: 16, fontWeight: "700" },
  scrollArea: { flex: 1, paddingHorizontal: 16, paddingTop: 16 },
  card: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    elevation: 2,
  },
  badgeRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 12 },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
    gap: 4,
  },
  badgeText: { fontSize: 11, fontWeight: "600" },
  statusDot: { width: 7, height: 7, borderRadius: 4 },
  title: { fontSize: 18, fontWeight: "800", marginBottom: 16, lineHeight: 24 },
  infoRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 12,
    gap: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  infoTextWrap: { flex: 1 },
  infoLabel: { fontSize: 11, fontWeight: "600", marginBottom: 2, textTransform: "uppercase" },
  infoValue: { fontSize: 14, fontWeight: "500", lineHeight: 20 },
  sectionTitle: { fontSize: 16, fontWeight: "800", marginBottom: 12, textTransform: "uppercase", letterSpacing: 0.5 },
  description: { fontSize: 13, lineHeight: 20 },
  docRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    borderBottomWidth: 1,
    gap: 10,
  },
  docText: { fontSize: 13, flex: 1 },
  applyBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
    borderRadius: 12,
    marginBottom: 12,
    gap: 10,
    elevation: 4,
  },
  applyBtnText: { color: "#fff", fontSize: 16, fontWeight: "800", letterSpacing: 0.5 },
  linkBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
    borderRadius: 10,
    marginBottom: 12,
    gap: 8,
  },
  linkBtnText: { color: "#fff", fontSize: 14, fontWeight: "700" },
  shareBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
    borderRadius: 10,
    borderWidth: 2,
    marginBottom: 12,
    gap: 8,
  },
  shareBtnText: { fontSize: 14, fontWeight: "700" },
});

export default SchemeDetailScreen;
