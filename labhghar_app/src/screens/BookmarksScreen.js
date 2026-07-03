import React, { useState, useContext, useEffect, useCallback } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  RefreshControl,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { ThemeContext } from "../context/ThemeContext";
import { LanguageContext } from "../context/LanguageContext";
import { AuthContext } from "../context/AuthContext";
import * as api from "../api/client";

const BookmarksScreen = ({ navigation }) => {
  const { colors } = useContext(ThemeContext);
  const { t, lang } = useContext(LanguageContext);
  const { token } = useContext(AuthContext);

  const [bookmarks, setBookmarks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchBookmarks = useCallback(async () => {
    if (!token) {
      setLoading(false);
      return;
    }
    try {
      const res = await api.getBookmarks(token);
      const data = Array.isArray(res) ? res : res.data || [];
      setBookmarks(data);
    } catch (err) {
      console.log("Bookmark fetch error:", err);
      Alert.alert(
        lang === "hi" ? "त्रुटि" : "Error",
        lang === "hi" ? "Bookmarks load nahi ho paye. Dobara try karein." : "Could not load bookmarks. Please try again."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [token]);

  useEffect(() => {
    fetchBookmarks();
  }, [fetchBookmarks]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchBookmarks();
  };

  const removeBookmark = (schemeId) => {
    const handleRemove = async () => {
      try {
        await api.removeBookmark(schemeId, token);
        setBookmarks((prev) => prev.filter((b) => b.id !== schemeId));
      } catch (err) {
        Alert.alert(
          lang === "hi" ? "त्रुटि" : "Error",
          lang === "hi" ? "Bookmark remove nahi ho paya" : "Could not remove bookmark"
        );
      }
    };

    if (Platform.OS === "web") {
      const confirm = window.confirm(
        lang === "hi"
          ? "क्या आप इस योजना को बुकमार्क से हटाना चाहते हैं?"
          : "Do you want to remove this scheme from bookmarks?"
      );
      if (confirm) handleRemove();
    } else {
      Alert.alert(
        lang === "hi" ? "बुकमार्क हटाएं" : "Remove Bookmark",
        lang === "hi"
          ? "क्या आप इस योजना को बुकमार्क से हटाना चाहते हैं?"
          : "Do you want to remove this scheme from bookmarks?",
        [
          { text: lang === "hi" ? "नहीं" : "Cancel", style: "cancel" },
          {
            text: lang === "hi" ? "हाँ, हटाएं" : "Yes, Remove",
            style: "destructive",
            onPress: handleRemove,
          },
        ]
      );
    }
  };

  const renderCard = ({ item }) => {
    const scheme = item.scheme || item;
    const schemeTitle = lang === "hi" ? scheme.title_hi || scheme.title : scheme.title;
    const schemeBenefit = lang === "hi" ? scheme.benefit_hi || scheme.benefit : scheme.benefit;

    return (
      <TouchableOpacity
        style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}
        onPress={() => navigation.navigate("SchemeDetail", { scheme })}
        onLongPress={() => removeBookmark(scheme.id)}
        activeOpacity={0.7}
      >
        <View style={styles.cardHeader}>
          <View style={[styles.deptBadge, { backgroundColor: colors.navyBlue + "15" }]}>
            <Ionicons name="business-outline" size={12} color={colors.navyBlue} />
            <Text style={[styles.deptText, { color: colors.navyBlue }]}>{scheme.department}</Text>
          </View>
          <TouchableOpacity onPress={() => removeBookmark(scheme.id)}>
            <Ionicons name="heart" size={22} color={colors.danger} />
          </TouchableOpacity>
        </View>

        <Text style={[styles.cardTitle, { color: colors.text }]} numberOfLines={2}>
          {schemeTitle}
        </Text>

        <Text style={[styles.cardBenefit, { color: colors.textSecondary }]} numberOfLines={2}>
          {schemeBenefit}
        </Text>

        <View style={styles.cardFooter}>
          <View style={[styles.catBadge, { backgroundColor: colors.green + "20" }]}>
            <Text style={[styles.catText, { color: colors.green }]}>{scheme.category}</Text>
          </View>
          <View style={styles.ageWrap}>
            <Ionicons name="calendar-outline" size={13} color={colors.textMuted} />
            <Text style={[styles.ageText, { color: colors.textMuted }]}>
              Age: {scheme.maxAge !== undefined ? scheme.maxAge : scheme.max_age}
            </Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  if (loading) {
    return (
      <View style={[styles.centered, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.navyBlue} />
      </View>
    );
  }

  if (!token) {
    return (
      <View style={[styles.centered, { backgroundColor: colors.background }]}>
        <Ionicons name="lock-closed-outline" size={64} color={colors.textMuted} />
        <Text style={[styles.emptyTitle, { color: colors.text }]}>
          {lang === "hi" ? "लॉगिन ज़रूरी है" : "Login Required"}
        </Text>
        <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>
          {t.loginToBookmark}
        </Text>
      </View>
    );
  }

  const canGoBack = navigation.canGoBack();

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
          {canGoBack && (
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => navigation.goBack()}
            >
              <Ionicons name="arrow-back" size={24} color="#FFF" />
            </TouchableOpacity>
          )}
          <Text style={styles.headerTitle}>{t.bookmarks}</Text>
          <Text style={styles.headerCount}>
            {bookmarks.length} {lang === "hi" ? "योजनाएं" : "schemes"}
          </Text>
        </View>
      </LinearGradient>

      {bookmarks.length === 0 ? (
        <View style={styles.centered}>
          <Ionicons name="bookmark-outline" size={72} color={colors.textMuted} />
          <Text style={[styles.emptyTitle, { color: colors.text }]}>
            {t.noBookmarks}
          </Text>
          <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>
            {t.noBookmarksDesc}
          </Text>
        </View>
      ) : (
        <FlatList
          data={bookmarks}
          keyExtractor={(item) => String(item.id)}
          renderItem={renderCard}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={[colors.navyBlue]}
              tintColor={colors.navyBlue}
            />
          }
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },

  // Government Header
  header: { paddingTop: 0, paddingBottom: 12 },
  tricolorStrip: { flexDirection: "row", height: 24 },
  stripPart: { flex: 1 },
  backButton: {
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
  headerTitle: { color: "#fff", fontSize: 20, fontWeight: "800", flex: 1 },
  headerCount: { color: "rgba(255,255,255,0.8)", fontSize: 12 },

  // Empty
  centered: { flex: 1, justifyContent: "center", alignItems: "center", paddingHorizontal: 32 },
  emptyTitle: { fontSize: 16, fontWeight: "700", marginTop: 16 },
  emptySubtitle: { fontSize: 13, marginTop: 8, textAlign: "center" },

  // List
  listContent: { padding: 16, paddingBottom: 100 },
  card: {
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  deptBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    gap: 4,
  },
  deptText: { fontSize: 10, fontWeight: "600" },
  cardTitle: { fontSize: 15, fontWeight: "700", marginBottom: 6, lineHeight: 20 },
  cardBenefit: { fontSize: 12, lineHeight: 16, marginBottom: 10 },
  cardFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  catBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6 },
  catText: { fontSize: 10, fontWeight: "600" },
  ageWrap: { flexDirection: "row", alignItems: "center", gap: 4 },
  ageText: { fontSize: 11, fontWeight: "500" },
});

export default BookmarksScreen;
