import React, { useState, useContext, useCallback, useRef } from "react";
import { useFocusEffect } from "@react-navigation/native";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Pressable,
  StyleSheet,
  Alert,
  ActivityIndicator,
  RefreshControl,
  TextInput,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { ThemeContext } from "../context/ThemeContext";
import { LanguageContext } from "../context/LanguageContext";
import { AuthContext } from "../context/AuthContext";
import * as api from "../api/client";

const SORT_OPTIONS = [
  { key: "recent", labelHi: "नया पहले", labelEn: "Recently Saved" },
  { key: "oldest", labelHi: "पुराना पहले", labelEn: "Oldest First" },
  { key: "category", labelHi: "श्रेणी", labelEn: "Category" },
  { key: "title", labelHi: "नाम", labelEn: "Name" },
];

const CATEGORY_FILTERS = [
  { key: "", labelHi: "सभी", labelEn: "All" },
  { key: "General", labelHi: "सामान्य", labelEn: "General" },
  { key: "OBC", labelHi: "ओबीसी", labelEn: "OBC" },
  { key: "SC", labelHi: "एससी", labelEn: "SC" },
  { key: "ST", labelHi: "एसटी", labelEn: "ST" },
];

const BookmarksScreen = ({ navigation }) => {
  const { colors } = useContext(ThemeContext);
  const { t, lang } = useContext(LanguageContext);
  const { token } = useContext(AuthContext);

  const [bookmarks, setBookmarks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("recent");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [removingId, setRemovingId] = useState(null);
  const [showSortPicker, setShowSortPicker] = useState(false);
  const searchTimer = useRef(null);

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
      Alert.alert(
        lang === "hi" ? "त्रुटि" : "Error",
        lang === "hi" ? "Bookmarks load nahi ho paye. Dobara try karein." : "Could not load bookmarks. Please try again."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [token, lang]);

  useFocusEffect(
    useCallback(() => {
      fetchBookmarks();
    }, [fetchBookmarks])
  );

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchBookmarks();
  }, [fetchBookmarks]);

  const removeBookmark = useCallback((schemeId) => {
    const numId = Number(schemeId);
    const handleRemove = async () => {
      setRemovingId(numId);
      try {
        await api.removeBookmark(numId, token);
        setBookmarks((prev) => prev.filter((b) => {
          const scheme = b.scheme || b;
          return Number(scheme.id) !== numId;
        }));
      } catch (err) {
        Alert.alert(
          lang === "hi" ? "त्रुटि" : "Error",
          lang === "hi" ? "Bookmark remove nahi ho paya" : "Could not remove bookmark"
        );
      } finally {
        setRemovingId(null);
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
  }, [token, lang]);

  const clearAllBookmarks = useCallback(() => {
    const handleClear = async () => {
      try {
        await api.clearAllBookmarks(token);
        setBookmarks([]);
      } catch (err) {
        Alert.alert(
          lang === "hi" ? "त्रुटि" : "Error",
          lang === "hi" ? "Sab bookmarks remove nahi ho paye" : "Could not clear all bookmarks"
        );
      }
    };

    if (Platform.OS === "web") {
      const confirm = window.confirm(
        lang === "hi"
          ? "क्या आप सभी बुकमार्क हटाना चाहते हैं? यह क्रिया पूर्ववत नहीं की जा सकती।"
          : "Do you want to remove all bookmarks? This action cannot be undone."
      );
      if (confirm) handleClear();
    } else {
      Alert.alert(
        lang === "hi" ? "सभी बुकमार्क हटाएं" : "Clear All Bookmarks",
        lang === "hi"
          ? "क्या आप सभी बुकमार्क हटाना चाहते हैं? यह क्रिया पूर्ववत नहीं की जा सकती।"
          : "Do you want to remove all bookmarks? This action cannot be undone.",
        [
          { text: lang === "hi" ? "नहीं" : "Cancel", style: "cancel" },
          {
            text: lang === "hi" ? "हाँ, सभी हटाएं" : "Yes, Clear All",
            style: "destructive",
            onPress: handleClear,
          },
        ]
      );
    }
  }, [token, lang]);

  const getFilteredAndSorted = () => {
    let filtered = [...bookmarks];

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      filtered = filtered.filter((b) => {
        const scheme = b.scheme || b;
        const title = (scheme.title || "").toLowerCase();
        const titleHi = (scheme.title_hi || "").toLowerCase();
        const dept = (scheme.department || "").toLowerCase();
        return title.includes(q) || titleHi.includes(q) || dept.includes(q);
      });
    }

    if (categoryFilter) {
      filtered = filtered.filter((b) => {
        const scheme = b.scheme || b;
        return scheme.category === categoryFilter;
      });
    }

    switch (sortBy) {
      case "oldest":
        filtered.sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
        break;
      case "category":
        filtered.sort((a, b) => {
          const sa = a.scheme || a;
          const sb = b.scheme || b;
          return (sa.category || "").localeCompare(sb.category || "");
        });
        break;
      case "title":
        filtered.sort((a, b) => {
          const sa = a.scheme || a;
          const sb = b.scheme || b;
          return (sa.title || "").localeCompare(sb.title || "");
        });
        break;
      case "recent":
      default:
        filtered.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
        break;
    }

    return filtered;
  };

  const filteredBookmarks = getFilteredAndSorted();

  const renderCard = ({ item }) => {
    const scheme = item.scheme || item;
    const schemeTitle = lang === "hi" ? scheme.title_hi || scheme.title : scheme.title;
    const schemeBenefit = lang === "hi" ? scheme.benefit_hi || scheme.benefit : scheme.benefit;
    const isRemoving = removingId === scheme.id;

    return (
      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <TouchableOpacity
          style={{ flex: 1 }}
          onPress={() => navigation.navigate("SchemeDetail", { scheme, isBookmarked: true })}
          activeOpacity={0.7}
          disabled={isRemoving}
        >
          <View style={styles.cardHeader}>
            <View style={[styles.deptBadge, { backgroundColor: colors.navyBlue + "15" }]}>
              <Ionicons name="business-outline" size={12} color={colors.navyBlue} />
              <Text style={[styles.deptText, { color: colors.navyBlue }]} numberOfLines={1}>{scheme.department}</Text>
            </View>
            {scheme.category && (
              <View style={[styles.catBadge, { backgroundColor: colors.green + "20" }]}>
                <Text style={[styles.catText, { color: colors.green }]}>{scheme.category}</Text>
              </View>
            )}
          </View>

          <Text style={[styles.cardTitle, { color: colors.text }]} numberOfLines={2}>
            {schemeTitle}
          </Text>

          {schemeBenefit ? (
            <Text style={[styles.cardBenefit, { color: colors.textSecondary }]} numberOfLines={2}>
              {schemeBenefit}
            </Text>
          ) : null}

          <View style={styles.cardFooter}>
            <View style={styles.footerLeft}>
              <View style={styles.ageWrap}>
                <Ionicons name="calendar-outline" size={12} color={colors.textMuted} />
                <Text style={[styles.ageText, { color: colors.textMuted }]}>
                  {lang === "hi" ? "आयु" : "Age"}: {scheme.maxAge !== undefined ? scheme.maxAge : scheme.max_age}+
                </Text>
              </View>
              {scheme.status && scheme.status !== "open" && (
                <View style={[styles.statusBadge, { backgroundColor: getStatusColor(scheme.status) + "18" }]}>
                  <View style={[styles.statusDot, { backgroundColor: getStatusColor(scheme.status) }]} />
                  <Text style={[styles.statusText, { color: getStatusColor(scheme.status) }]}>
                    {getStatusLabel(scheme.status)}
                  </Text>
                </View>
              )}
            </View>
            <Text style={[styles.savedText, { color: colors.textMuted }]}>
              {formatSavedDate(item.created_at)}
            </Text>
          </View>
        </TouchableOpacity>

        <Pressable
          onPress={() => removeBookmark(scheme.id)}
          disabled={isRemoving}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          style={styles.heartBtnAbsolute}
        >
          {isRemoving ? (
            <ActivityIndicator size="small" color={colors.danger} />
          ) : (
            <Ionicons name="heart" size={22} color={colors.danger} />
          )}
        </Pressable>
      </View>
    );
  };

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
      case "closing_soon": return lang === "hi" ? "बंद होने वाली" : "Closing Soon";
      case "recently_launched": return lang === "hi" ? "नई शुरू" : "New";
      case "closed": return lang === "hi" ? "बंद" : "Closed";
      default: return "";
    }
  };

  const formatSavedDate = (dateStr) => {
    if (!dateStr) return "";
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString(lang === "hi" ? "hi-IN" : "en-IN", { day: "numeric", month: "short" });
    } catch {
      return "";
    }
  };

  if (loading) {
    return (
      <View style={[styles.centered, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.navyBlue} />
        <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
          {lang === "hi" ? "बुकमार्क लोड हो रहे हैं..." : "Loading bookmarks..."}
        </Text>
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
    <SafeAreaView edges={["top"]} style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.tricolorStrip}>
        <View style={[styles.stripPart, { backgroundColor: colors.saffron }]} />
        <View style={[styles.stripPart, { backgroundColor: colors.white }]} />
        <View style={[styles.stripPart, { backgroundColor: colors.green }]} />
      </View>

      <LinearGradient colors={[colors.headerGradientStart, colors.headerGradientEnd]} style={styles.header}>
        <View style={styles.headerRow}>
          {canGoBack && (
            <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
              <Ionicons name="arrow-back" size={22} color="#FFF" />
            </TouchableOpacity>
          )}
          <Text style={styles.headerTitle}>{t.bookmarks}</Text>
          <Text style={styles.headerCount}>
            {bookmarks.length} {lang === "hi" ? "सेव" : "saved"}
          </Text>
          {bookmarks.length > 0 && (
            <TouchableOpacity style={styles.clearBtn} onPress={clearAllBookmarks}>
              <Ionicons name="trash-outline" size={18} color="#FF6B6B" />
            </TouchableOpacity>
          )}
        </View>
      </LinearGradient>

      {bookmarks.length > 0 && (
        <View style={[styles.searchBar, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Ionicons name="search" size={18} color={colors.textMuted} />
          <TextInput
            style={[styles.searchInput, { color: colors.text }]}
            placeholder={lang === "hi" ? "बुकमार्क खोजें..." : "Search bookmarks..."}
            placeholderTextColor={colors.textMuted}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery !== "" && (
            <TouchableOpacity onPress={() => setSearchQuery("")}>
              <Ionicons name="close-circle" size={18} color={colors.textMuted} />
            </TouchableOpacity>
          )}
          <TouchableOpacity
            style={[styles.sortBtn, { backgroundColor: colors.navyBlue + "15" }]}
            onPress={() => setShowSortPicker(!showSortPicker)}
          >
            <Ionicons name="swap-vertical" size={16} color={colors.navyBlue} />
          </TouchableOpacity>
        </View>
      )}

      {showSortPicker && bookmarks.length > 0 && (
        <View style={[styles.sortPanel, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.sortRow}>
            {SORT_OPTIONS.map((opt) => (
              <TouchableOpacity
                key={opt.key}
                style={[styles.sortChip, sortBy === opt.key && { backgroundColor: colors.navyBlue }, { borderColor: colors.navyBlue }]}
                onPress={() => { setSortBy(opt.key); setShowSortPicker(false); }}
              >
                <Text style={[styles.sortChipText, { color: sortBy === opt.key ? "#FFF" : colors.navyBlue }]}>
                  {lang === "hi" ? opt.labelHi : opt.labelEn}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          <View style={styles.sortRow}>
            {CATEGORY_FILTERS.map((cat) => (
              <TouchableOpacity
                key={cat.key}
                style={[styles.sortChip, categoryFilter === cat.key && { backgroundColor: colors.green }, { borderColor: colors.green }]}
                onPress={() => setCategoryFilter(categoryFilter === cat.key ? "" : cat.key)}
              >
                <Text style={[styles.sortChipText, { color: categoryFilter === cat.key ? "#FFF" : colors.green }]}>
                  {lang === "hi" ? cat.labelHi : cat.labelEn}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}

      {bookmarks.length > 0 && (searchQuery || categoryFilter) && (
        <View style={[styles.filterInfo, { backgroundColor: colors.navyBlue + "10" }]}>
          <Text style={[styles.filterInfoText, { color: colors.navyBlue }]}>
            {filteredBookmarks.length} {lang === "hi" ? "परिणाम" : "results"}
            {searchQuery ? ` · "${searchQuery}"` : ""}
            {categoryFilter ? ` · ${categoryFilter}` : ""}
          </Text>
          <TouchableOpacity onPress={() => { setSearchQuery(""); setCategoryFilter(""); }}>
            <Ionicons name="close-circle" size={16} color={colors.navyBlue} />
          </TouchableOpacity>
        </View>
      )}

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
      ) : filteredBookmarks.length === 0 ? (
        <View style={styles.centered}>
          <Ionicons name="search-outline" size={48} color={colors.textMuted} />
          <Text style={[styles.emptyTitle, { color: colors.text }]}>
            {lang === "hi" ? "कोई परिणाम नहीं" : "No Results"}
          </Text>
          <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>
            {lang === "hi" ? "अलग खोज या फ़िल्टर आज़माएं" : "Try a different search or filter"}
          </Text>
        </View>
      ) : (
        <FlatList
          data={filteredBookmarks}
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
  tricolorStrip: { flexDirection: "row", height: 20 },
  stripPart: { flex: 1 },
  header: { paddingTop: 0, paddingBottom: 10 },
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
    gap: 10,
  },
  headerTitle: { color: "#fff", fontSize: 18, fontWeight: "800", flex: 1 },
  headerCount: { color: "rgba(255,255,255,0.8)", fontSize: 12, fontWeight: "600" },
  clearBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "rgba(255,107,107,0.15)",
    alignItems: "center",
    justifyContent: "center",
  },

  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    margin: 12,
    marginBottom: 4,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
    gap: 8,
  },
  searchInput: { flex: 1, fontSize: 13 },
  sortBtn: { width: 32, height: 32, borderRadius: 8, alignItems: "center", justifyContent: "center" },

  sortPanel: {
    marginHorizontal: 12,
    marginBottom: 8,
    borderRadius: 10,
    borderWidth: 1,
    padding: 8,
    gap: 6,
  },
  sortRow: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  sortChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
    borderWidth: 1,
  },
  sortChipText: { fontSize: 11, fontWeight: "600" },

  filterInfo: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginHorizontal: 12,
    marginBottom: 4,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  filterInfoText: { fontSize: 12, fontWeight: "600" },

  centered: { flex: 1, justifyContent: "center", alignItems: "center", paddingHorizontal: 32 },
  loadingText: { fontSize: 13, marginTop: 12, fontWeight: "500" },
  emptyTitle: { fontSize: 16, fontWeight: "700", marginTop: 16 },
  emptySubtitle: { fontSize: 13, marginTop: 8, textAlign: "center", lineHeight: 20 },

  listContent: { padding: 12, paddingBottom: 100 },
  card: {
    borderRadius: 12,
    padding: 14,
    paddingRight: 48,
    marginBottom: 10,
    borderWidth: 1,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
    gap: 6,
  },
  deptBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    gap: 4,
    flex: 1,
  },
  deptText: { fontSize: 10, fontWeight: "600", flex: 1 },
  catBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
  catText: { fontSize: 10, fontWeight: "600" },
  cardTitle: { fontSize: 14, fontWeight: "700", marginBottom: 4, lineHeight: 19 },
  cardBenefit: { fontSize: 12, lineHeight: 16, marginBottom: 8 },
  cardFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  footerLeft: { flexDirection: "row", alignItems: "center", gap: 8 },
  ageWrap: { flexDirection: "row", alignItems: "center", gap: 4 },
  ageText: { fontSize: 11, fontWeight: "500" },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
    gap: 3,
  },
  statusDot: { width: 5, height: 5, borderRadius: 2.5 },
  statusText: { fontSize: 9, fontWeight: "700" },
  savedText: { fontSize: 10, fontWeight: "500" },
  heartBtnAbsolute: {
    position: "absolute",
    top: 12,
    right: 12,
    padding: 6,
    borderRadius: 20,
    backgroundColor: "rgba(0,0,0,0.05)",
    zIndex: 10,
  },
});

export default BookmarksScreen;
