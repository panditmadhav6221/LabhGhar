import React, { useState, useContext } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Linking,
} from "react-native";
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

  const toggleDocCheck = (index) => {
    setCheckedDocs((prev) => {
      const newChecked = [...prev];
      newChecked[index] = !newChecked[index];
      return newChecked;
    });
  };

  const shareScheme = () => {
    const title = lang === "hi" ? scheme.title_hi || scheme.title : scheme.title;
    const benefit = lang === "hi" ? scheme.benefit_hi || scheme.benefit : scheme.benefit;
    const text = `LabhGhar App se scheme info:\n\nScheme: ${title}\nBenefit: ${benefit}\nCategory: ${scheme.category}\nAge: ${maxAge} tak`;
    Linking.openURL(`whatsapp://send?text=${encodeURIComponent(text)}`);
  };

  const toggleBookmark = async () => {
    if (!token) {
      Alert.alert(t.login, t.loginToBookmark);
      return;
    }
    try {
      if (isBookmarked) {
        await api.removeBookmark(scheme.id, token);
        setIsBookmarked(false);
      } else {
        await api.addBookmark(scheme.id, token);
        setIsBookmarked(true);
      }
    } catch (err) {
      Alert.alert("Error", "Bookmark update nahi ho paya");
    }
  };

  const openOfficialLink = () => {
    const link = scheme.official_link || scheme.officialLink;
    if (link) {
      Linking.openURL(link);
    }
  };

  const schemeTitle = lang === "hi" ? scheme.title_hi || scheme.title : scheme.title;
  const schemeDescription = lang === "hi" ? scheme.description_hi || scheme.description : scheme.description;
  const schemeBenefit = lang === "hi" ? scheme.benefit_hi || scheme.benefit : scheme.benefit;
  const schemeDepartment = lang === "hi" ? scheme.department_hi || scheme.department : scheme.department;
  const documents = scheme.documents || [];

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <LinearGradient colors={[colors.primary, colors.primaryLight]} style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>{schemeTitle}</Text>
        <TouchableOpacity onPress={toggleBookmark}>
          <Ionicons
            name={isBookmarked ? "heart" : "heart-outline"}
            size={26}
            color={isBookmarked ? "#ff4757" : "#fff"}
          />
        </TouchableOpacity>
      </LinearGradient>

      <ScrollView style={styles.scrollArea} showsVerticalScrollIndicator={false}>
        <View style={[styles.card, { backgroundColor: colors.card }]}>
          <View style={styles.badgeRow}>
            <View style={[styles.badge, { backgroundColor: colors.primary + "20" }]}>
              <Ionicons name="business-outline" size={14} color={colors.primary} />
              <Text style={[styles.badgeText, { color: colors.primary }]}>{schemeDepartment}</Text>
            </View>
            <View style={[styles.badge, { backgroundColor: colors.success + "20" }]}>
              <Ionicons name="pricetag-outline" size={14} color={colors.success} />
              <Text style={[styles.badgeText, { color: colors.success }]}>{scheme.category}</Text>
            </View>
          </View>

          <Text style={[styles.title, { color: colors.text }]}>{schemeTitle}</Text>

          <View style={styles.infoRow}>
            <Ionicons name="gift-outline" size={20} color={colors.success} />
            <View style={styles.infoTextWrap}>
              <Text style={[styles.infoLabel, { color: colors.textMuted }]}>
                {lang === "hi" ? "Labh" : "Benefit"}
              </Text>
              <Text style={[styles.infoValue, { color: colors.success }]}>{schemeBenefit}</Text>
            </View>
          </View>

          <View style={styles.infoRow}>
            <Ionicons name="calendar-outline" size={20} color={colors.primary} />
            <View style={styles.infoTextWrap}>
              <Text style={[styles.infoLabel, { color: colors.textMuted }]}>
                {lang === "hi" ? "Aayu Seema" : "Age Limit"}
              </Text>
              <Text style={[styles.infoValue, { color: colors.text }]}>
                {lang === "hi" ? `${maxAge} saal tak` : `Up to ${maxAge} years`}
              </Text>
            </View>
          </View>

          <View style={styles.infoRow}>
            <Ionicons name="pricetag-outline" size={20} color={colors.primary} />
            <View style={styles.infoTextWrap}>
              <Text style={[styles.infoLabel, { color: colors.textMuted }]}>
                {lang === "hi" ? "Varg" : "Category"}
              </Text>
              <Text style={[styles.infoValue, { color: colors.text }]}>{scheme.category}</Text>
            </View>
          </View>
        </View>

        <View style={[styles.card, { backgroundColor: colors.card }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            {lang === "hi" ? "Vivaran" : "Description"}
          </Text>
          <Text style={[styles.description, { color: colors.textSecondary }]}>
            {schemeDescription}
          </Text>
        </View>

        {documents.length > 0 && (
          <View style={[styles.card, { backgroundColor: colors.card }]}>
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
                  color={checkedDocs[index] ? colors.success : colors.textMuted}
                />
                <Text
                  style={[
                    styles.docText,
                    {
                      color: checkedDocs[index] ? colors.success : colors.text,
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

        {(scheme.official_link || scheme.officialLink) && (
          <TouchableOpacity
            style={[styles.linkBtn, { backgroundColor: colors.primary }]}
            onPress={openOfficialLink}
          >
            <Ionicons name="open-outline" size={20} color="#fff" />
            <Text style={styles.linkBtnText}>
              {lang === "hi" ? "Adhikarik Link Dekhein" : "View Official Link"}
            </Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity style={[styles.shareBtn, { borderColor: colors.primary }]} onPress={shareScheme}>
          <Ionicons name="logo-whatsapp" size={20} color="#25d366" />
          <Text style={[styles.shareBtnText, { color: colors.primary }]}>
            {t.shareScheme}
          </Text>
        </TouchableOpacity>

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingTop: 48,
    paddingBottom: 16,
    paddingHorizontal: 16,
  },
  backBtn: {
    marginRight: 12,
  },
  headerTitle: {
    flex: 1,
    color: "#fff",
    fontSize: 18,
    fontWeight: "700",
  },
  scrollArea: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  card: {
    borderRadius: 14,
    padding: 18,
    marginBottom: 14,
    elevation: 2,
  },
  badgeRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 12,
  },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    gap: 4,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: "600",
  },
  title: {
    fontSize: 20,
    fontWeight: "800",
    marginBottom: 16,
    lineHeight: 26,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 14,
    gap: 12,
  },
  infoTextWrap: {
    flex: 1,
  },
  infoLabel: {
    fontSize: 12,
    fontWeight: "600",
    marginBottom: 2,
    textTransform: "uppercase",
  },
  infoValue: {
    fontSize: 15,
    fontWeight: "500",
    lineHeight: 20,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: "800",
    marginBottom: 12,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  description: {
    fontSize: 14,
    lineHeight: 22,
  },
  docRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    borderBottomWidth: 1,
    gap: 10,
  },
  docText: {
    fontSize: 14,
    flex: 1,
  },
  linkBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
    borderRadius: 12,
    marginBottom: 14,
    gap: 8,
  },
  linkBtnText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "700",
  },
  shareBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 2,
    marginBottom: 14,
    gap: 8,
  },
  shareBtnText: {
    fontSize: 15,
    fontWeight: "700",
  },
});

export default SchemeDetailScreen;
