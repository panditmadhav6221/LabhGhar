import React, { useState, useEffect, useContext, useRef } from "react";
import {
  View,
  Text,
  TextInput,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  Keyboard,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { ThemeContext } from "../context/ThemeContext";
import { LanguageContext } from "../context/LanguageContext";
import { getSchemes } from "../api/client";

const RECENT_KEY = "recent_searches";
const MAX_RECENT = 10;

export default function SearchScreen({ navigation }) {
  const { colors } = useContext(ThemeContext);
  const { lang } = useContext(LanguageContext);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [allSchemes, setAllSchemes] = useState([]);
  const [recentSearches, setRecentSearches] = useState([]);
  const [showRecent, setShowRecent] = useState(true);
  const inputRef = useRef(null);
  const debounceRef = useRef(null);

  useEffect(() => {
    inputRef.current?.focus();
    loadRecentSearches();
    loadAllSchemes();
  }, []);

  const loadRecentSearches = async () => {
    try {
      const stored = await AsyncStorage.getItem(RECENT_KEY);
      if (stored) setRecentSearches(JSON.parse(stored));
    } catch (e) {}
  };

  const saveRecentSearch = async (term) => {
    if (!term.trim()) return;
    try {
      const updated = [term.trim(), ...recentSearches.filter((s) => s !== term.trim())].slice(0, MAX_RECENT);
      setRecentSearches(updated);
      await AsyncStorage.setItem(RECENT_KEY, JSON.stringify(updated));
    } catch (e) {}
  };

  const clearRecentSearches = async () => {
    setRecentSearches([]);
    await AsyncStorage.removeItem(RECENT_KEY);
  };

  const loadAllSchemes = async () => {
    try {
      const res = await getSchemes({});
      const data = Array.isArray(res) ? res : res.schemes || [];
      setAllSchemes(data);
    } catch (e) {
      setAllSchemes([]);
    }
  };

  const searchLocal = (text, schemes) => {
    const q = text.toLowerCase().trim();
    if (!q) return [];
    return schemes.filter((s) => {
      const fields = [
        s.title,
        s.title_hi,
        s.department,
        s.department_hi,
        s.description,
        s.description_hi,
      ].map((f) => (f || "").toLowerCase());
      return fields.some((f) => f.includes(q));
    });
  };

  const performSearch = async (text) => {
    const trimmed = text.trim();
    if (!trimmed) {
      setResults([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      let apiResults = [];
      try {
        const res = await getSchemes({ search: trimmed });
        apiResults = Array.isArray(res) ? res : res.schemes || [];
      } catch (e) {}
      if (apiResults.length > 0) {
        setResults(apiResults);
      } else {
        setResults(searchLocal(trimmed, allSchemes));
      }
    } catch (e) {
      setResults(searchLocal(trimmed, allSchemes));
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (text) => {
    setQuery(text);
    setShowRecent(!text.trim());
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (!text.trim()) {
      setResults([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    debounceRef.current = setTimeout(() => {
      performSearch(text);
    }, 300);
  };

  const handleClear = () => {
    setQuery("");
    setResults([]);
    setShowRecent(true);
    inputRef.current?.focus();
  };

  const handleSubmit = () => {
    if (query.trim()) {
      saveRecentSearch(query);
      Keyboard.dismiss();
    }
  };

  const handleRecentPress = (term) => {
    setQuery(term);
    setShowRecent(false);
    performSearch(term);
    Keyboard.dismiss();
  };

  const navigateToDetail = (scheme) => {
    saveRecentSearch(query);
    navigation.navigate("SchemeDetail", {
      scheme,
      isBookmarked: scheme.is_bookmarked || false,
    });
  };

  const renderResult = ({ item }) => {
    const title = lang === "hi" ? item.title_hi || item.title : item.title;
    const department = lang === "hi" ? item.department_hi || item.department : item.department;
    const benefit = lang === "hi" ? item.benefit_hi || item.benefit : item.benefit;

    return (
      <TouchableOpacity
        style={[styles.resultCard, { backgroundColor: colors.card, borderColor: colors.border }]}
        onPress={() => navigateToDetail(item)}
        activeOpacity={0.7}
      >
        <View style={styles.resultHeader}>
          <View style={[styles.deptBadge, { backgroundColor: colors.navyBlue + "15" }]}>
            <Ionicons name="business" size={12} color={colors.navyBlue} />
            <Text style={[styles.deptText, { color: colors.navyBlue }]} numberOfLines={1}>
              {department}
            </Text>
          </View>
          {item.category && (
            <View style={[styles.categoryBadge, { backgroundColor: colors.saffron + "15" }]}>
              <Text style={[styles.categoryText, { color: colors.saffron }]} numberOfLines={1}>
                {item.category}
              </Text>
            </View>
          )}
        </View>
        <Text style={[styles.resultTitle, { color: colors.text }]} numberOfLines={2}>
          {title}
        </Text>
        {benefit ? (
          <View style={styles.benefitRow}>
            <Ionicons name="gift-outline" size={14} color={colors.green} />
            <Text style={[styles.benefitText, { color: colors.green }]} numberOfLines={1}>
              {benefit}
            </Text>
          </View>
        ) : null}
        <Ionicons name="chevron-forward" size={18} color={colors.textMuted} style={styles.arrowIcon} />
      </TouchableOpacity>
    );
  };

  const renderRecentItem = ({ item }) => (
    <TouchableOpacity
      style={[styles.recentItem, { backgroundColor: colors.card, borderColor: colors.border }]}
      onPress={() => handleRecentPress(item)}
      activeOpacity={0.7}
    >
      <Ionicons name="time-outline" size={18} color={colors.textMuted} />
      <Text style={[styles.recentText, { color: colors.text }]} numberOfLines={1}>
        {item}
      </Text>
      <Ionicons name="arrow-forward" size={14} color={colors.textMuted} />
    </TouchableOpacity>
  );

  return (
    <SafeAreaView edges={["top"]} style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar barStyle={colors.text === "#E0E0E0" ? "light-content" : "dark-content"} backgroundColor={colors.background} />

      <View style={[styles.searchBarContainer, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={colors.text} />
        </TouchableOpacity>
        <View style={[styles.searchInputWrap, { backgroundColor: colors.background, borderColor: colors.border }]}>
          <Ionicons name="search" size={18} color={colors.textMuted} />
          <TextInput
            ref={inputRef}
            style={[styles.searchInput, { color: colors.text }]}
            placeholder={lang === "hi" ? "योजनाएं खोजें..." : "Search schemes..."}
            placeholderTextColor={colors.textMuted}
            value={query}
            onChangeText={handleChange}
            onSubmitEditing={handleSubmit}
            returnKeyType="search"
            autoCorrect={false}
            autoCapitalize="none"
          />
          {query.length > 0 && (
            <TouchableOpacity onPress={handleClear} style={styles.clearBtn}>
              <Ionicons name="close-circle" size={18} color={colors.textMuted} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {loading && (
        <View style={styles.loadingRow}>
          <ActivityIndicator size="small" color={colors.navyBlue} />
          <Text style={[styles.loadingText, { color: colors.textMuted }]}>
            {lang === "hi" ? "खोज रहे हैं..." : "Searching..."}
          </Text>
        </View>
      )}

      {showRecent && !loading && query.length === 0 && recentSearches.length > 0 && (
        <View style={styles.recentSection}>
          <View style={styles.recentHeader}>
            <Text style={[styles.recentTitle, { color: colors.text }]}>
              {lang === "hi" ? "हाल की खोजें" : "Recent Searches"}
            </Text>
            <TouchableOpacity onPress={clearRecentSearches}>
              <Text style={[styles.clearAll, { color: colors.danger }]}>
                {lang === "hi" ? "सभी हटाएं" : "Clear All"}
              </Text>
            </TouchableOpacity>
          </View>
          <FlatList
            data={recentSearches}
            renderItem={renderRecentItem}
            keyExtractor={(item, i) => String(i)}
            scrollEnabled={false}
          />
        </View>
      )}

      {showRecent && !loading && query.length === 0 && recentSearches.length === 0 && (
        <View style={styles.emptyState}>
          <Ionicons name="search-outline" size={56} color={colors.textMuted} />
          <Text style={[styles.emptyTitle, { color: colors.textSecondary }]}>
            {lang === "hi" ? "योजनाएं खोजें" : "Search Schemes"}
          </Text>
          <Text style={[styles.emptyDesc, { color: colors.textMuted }]}>
            {lang === "hi"
              ? "सरकारी योजनाओं का नाम, विभाग या विवरण टाइप करें"
              : "Type scheme name, department or description"}
          </Text>
        </View>
      )}

      {!showRecent && !loading && results.length === 0 && query.length > 0 && (
        <View style={styles.emptyState}>
          <Ionicons name="search-outline" size={56} color={colors.textMuted} />
          <Text style={[styles.emptyTitle, { color: colors.textSecondary }]}>
            {lang === "hi" ? "कोई परिणाम नहीं" : "No Results Found"}
          </Text>
          <Text style={[styles.emptyDesc, { color: colors.textMuted }]}>
            {lang === "hi"
              ? `"${query}" के लिए कोई योजना नहीं मिली`
              : `No schemes found for "${query}"`}
          </Text>
        </View>
      )}

      {!loading && results.length > 0 && (
        <FlatList
          data={results}
          renderItem={renderResult}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  searchBarContainer: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 10,
    borderBottomWidth: 1,
  },
  backBtn: { padding: 6 },
  searchInputWrap: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 8,
    gap: 8,
    borderWidth: 1,
  },
  searchInput: { flex: 1, fontSize: 15, paddingVertical: 2 },
  clearBtn: { padding: 2 },
  loadingRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 10,
  },
  loadingText: { fontSize: 13, fontWeight: "500" },
  recentSection: { paddingHorizontal: 16, paddingTop: 16 },
  recentHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  recentTitle: { fontSize: 15, fontWeight: "700" },
  clearAll: { fontSize: 13, fontWeight: "600" },
  recentItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 10,
    marginBottom: 8,
    gap: 12,
    borderWidth: 1,
  },
  recentText: { flex: 1, fontSize: 14, fontWeight: "500" },
  emptyState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 40,
  },
  emptyTitle: { fontSize: 18, fontWeight: "700", marginTop: 16 },
  emptyDesc: { fontSize: 13, marginTop: 8, textAlign: "center", lineHeight: 20 },
  listContent: { paddingHorizontal: 16, paddingVertical: 12, paddingBottom: 30 },
  resultCard: {
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    elevation: 2,
    position: "relative",
  },
  resultHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 8,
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
  deptText: { fontSize: 10, fontWeight: "700", flex: 1 },
  categoryBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  categoryText: { fontSize: 10, fontWeight: "700" },
  resultTitle: { fontSize: 14, fontWeight: "700", marginBottom: 6, lineHeight: 20 },
  benefitRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  benefitText: { fontSize: 12, fontWeight: "600", flex: 1 },
  arrowIcon: { position: "absolute", right: 14, bottom: 14 },
});
