import React, { useState, useEffect, useContext, useCallback } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  StatusBar,
  ActivityIndicator,
  RefreshControl,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { ThemeContext } from "../context/ThemeContext";
import { LanguageContext } from "../context/LanguageContext";
import { AuthContext } from "../context/AuthContext";
import {
  getCertificates,
  getCertificateCategories,
  searchCertificates,
} from "../api/client";

const CATEGORIES = [
  { key: "all", icon: "grid", color: "#3F51B5" },
  { key: "educational", icon: "school", color: "#2196F3" },
  { key: "skill", icon: "build", color: "#FF9800" },
  { key: "professional", icon: "briefcase", color: "#4CAF50" },
  { key: "employment", icon: "business", color: "#9C27B0" },
];

export default function CertificateListingScreen({ navigation }) {
  const { colors, isDark } = useContext(ThemeContext);
  const { lang } = useContext(LanguageContext);
  const { user } = useContext(AuthContext);

  const [certs, setCerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [categories, setCategories] = useState({});

  const t = (en, hi) => (lang === "hi" ? hi : en);

  const fetchData = useCallback(async () => {
    try {
      const params = {};
      if (selectedCategory !== "all") params.category = selectedCategory;
      if (searchQuery.trim()) params.search = searchQuery.trim();

      const [certsData, catData] = await Promise.all([
        getCertificates(selectedCategory !== "all" ? selectedCategory : ""),
        getCertificateCategories(),
      ]);
      setCerts(certsData || []);
      setCategories(catData || {});
    } catch (e) {
      console.error("Certificate fetch error:", e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [selectedCategory, searchQuery]);

  useEffect(() => {
    setLoading(true);
    fetchData();
  }, [fetchData]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchData();
  };

  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      fetchData();
      return;
    }
    try {
      setLoading(true);
      const results = await searchCertificates(searchQuery.trim());
      setCerts(results || []);
    } catch (e) {
      console.error("Search error:", e);
    } finally {
      setLoading(false);
    }
  };

  const getCategoryColor = (cat) => {
    const found = CATEGORIES.find((c) => c.key === cat);
    return found ? found.color : "#607D8B";
  };

  const getCategoryLabel = (cat) => {
    const labels = {
      educational: t("Educational", "शैक्षणिक"),
      skill: t("Skill & Professional", "कौशल और पेशेवर"),
      professional: t("Professional", "पेशेवर"),
      employment: t("Employment", "रोजगार"),
    };
    return labels[cat] || cat;
  };

  const renderCategoryChip = ({ item }) => {
    const isActive = selectedCategory === item.key;
    const count = item.key === "all" ? Object.values(categories).reduce((a, b) => a + b, 0) : (categories[item.key] || 0);
    return (
      <TouchableOpacity
        style={[
          styles.chip,
          {
            backgroundColor: isActive ? item.color : colors.card,
            borderColor: isActive ? item.color : colors.border,
          },
        ]}
        onPress={() => setSelectedCategory(item.key)}
        activeOpacity={0.7}
      >
        <Ionicons
          name={item.icon}
          size={16}
          color={isActive ? "#FFF" : item.color}
        />
        <Text
          style={[
            styles.chipText,
            { color: isActive ? "#FFF" : colors.text },
          ]}
        >
          {t(
            item.key === "all" ? "All" : item.key.charAt(0).toUpperCase() + item.key.slice(1),
            item.key === "all" ? "सभी" : item.key === "educational" ? "शैक्षणिक" : item.key === "skill" ? "कौशल" : item.key === "professional" ? "पेशेवर" : "रोजगार"
          )}
        </Text>
        {count > 0 && (
          <View
            style={[
              styles.chipCount,
              { backgroundColor: isActive ? "rgba(255,255,255,0.3)" : item.color + "20" },
            ]}
          >
            <Text style={[styles.chipCountText, { color: isActive ? "#FFF" : item.color }]}>
              {count}
            </Text>
          </View>
        )}
      </TouchableOpacity>
    );
  };

  const renderCertCard = ({ item }) => {
    const catColor = getCategoryColor(item.category);
    return (
      <TouchableOpacity
        style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}
        onPress={() => navigation.navigate("CertificateDetail", { certificateId: item.id })}
        activeOpacity={0.7}
      >
        <View style={styles.cardHeader}>
          <View style={[styles.cardIcon, { backgroundColor: catColor + "15" }]}>
            <Ionicons name="document-text" size={24} color={catColor} />
          </View>
          <View style={styles.cardHeaderRight}>
            <Text style={[styles.cardTitle, { color: colors.text }]} numberOfLines={1}>
              {lang === "hi" && item.name_hi ? item.name_hi : item.name}
            </Text>
            <View style={[styles.categoryBadge, { backgroundColor: catColor + "15" }]}>
              <Text style={[styles.categoryBadgeText, { color: catColor }]}>
                {getCategoryLabel(item.category)}
              </Text>
            </View>
          </View>
          {item.is_bookmarked && (
            <Ionicons name="bookmark" size={18} color={colors.navyBlue} />
          )}
        </View>

        <Text style={[styles.cardDesc, { color: colors.textMuted }]} numberOfLines={2}>
          {lang === "hi" && item.short_description_hi ? item.short_description_hi : (item.short_description || item.description || "")}
        </Text>

        {item.issuing_authority ? (
          <View style={styles.cardMeta}>
            <Ionicons name="building-outline" size={14} color={colors.textMuted} />
            <Text style={[styles.cardMetaText, { color: colors.textMuted }]}>
              {lang === "hi" && item.issuing_authority_hi ? item.issuing_authority_hi : item.issuing_authority}
            </Text>
          </View>
        ) : null}

        <View style={styles.cardFooter}>
          <View style={styles.statusBadge}>
            <Ionicons name="checkmark-circle" size={14} color="#4CAF50" />
            <Text style={[styles.statusText, { color: "#4CAF50" }]}>{t("Available", "उपलब्ध")}</Text>
          </View>
          <TouchableOpacity
            style={[styles.viewBtn, { backgroundColor: catColor + "15" }]}
            onPress={() => navigation.navigate("CertificateDetail", { certificateId: item.id })}
          >
            <Text style={[styles.viewBtnText, { color: catColor }]}>{t("View Details", "विवरण देखें")}</Text>
            <Ionicons name="arrow-forward" size={14} color={catColor} />
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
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
        <Text style={styles.headerTitle}>{t("Certificates", "प्रमाणपत्र")}</Text>
        <View style={{ width: 40 }} />
      </LinearGradient>

      {/* Search Bar */}
      <View style={[styles.searchContainer, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <Ionicons name="search" size={18} color={colors.textMuted} />
        <TextInput
          style={[styles.searchInput, { color: colors.text }]}
          placeholder={t("Search certificates...", "प्रमाणपत्र खोजें...")}
          placeholderTextColor={colors.textMuted}
          value={searchQuery}
          onChangeText={setSearchQuery}
          onSubmitEditing={handleSearch}
          returnKeyType="search"
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => { setSearchQuery(""); fetchData(); }}>
            <Ionicons name="close-circle" size={18} color={colors.textMuted} />
          </TouchableOpacity>
        )}
      </View>

      {/* Category Chips */}
      <View style={styles.chipContainer}>
        <FlatList
          data={CATEGORIES}
          renderItem={renderCategoryChip}
          keyExtractor={(item) => item.key}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipList}
        />
      </View>

      {/* Certificate List */}
      <View style={styles.listContainer}>
        {loading ? (
          <View style={styles.center}>
            <ActivityIndicator size="large" color={colors.navyBlue} />
          </View>
        ) : certs.length === 0 ? (
          <View style={styles.center}>
            <Ionicons name="document-text-outline" size={48} color={colors.textMuted} />
            <Text style={[styles.emptyText, { color: colors.textMuted }]}>
              {t("No certificates found", "कोई प्रमाणपत्र नहीं मिला")}
            </Text>
          </View>
        ) : (
          <FlatList
            data={certs}
            renderItem={renderCertCard}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.listContent}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
            showsVerticalScrollIndicator={false}
          />
        )}
      </View>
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
  headerTitle: { fontSize: 18, fontWeight: "bold", color: "#FFF" },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 16,
    marginTop: 12,
    marginBottom: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    gap: 8,
  },
  searchInput: { flex: 1, fontSize: 14, padding: 0 },
  chipContainer: { maxHeight: 50 },
  chipList: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    gap: 8,
  },
  listContainer: { flex: 1 },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    gap: 6,
  },
  chipText: { fontSize: 13, fontWeight: "600" },
  chipCount: {
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 10,
  },
  chipCountText: { fontSize: 11, fontWeight: "700" },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 30,
    gap: 12,
  },
  card: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 10,
  },
  cardIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  cardHeaderRight: { flex: 1 },
  cardTitle: { fontSize: 15, fontWeight: "700", marginBottom: 4 },
  categoryBadge: {
    alignSelf: "flex-start",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  categoryBadgeText: { fontSize: 11, fontWeight: "600" },
  cardDesc: { fontSize: 13, lineHeight: 18, marginBottom: 10 },
  cardMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginBottom: 12,
  },
  cardMetaText: { fontSize: 12 },
  cardFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  statusText: { fontSize: 12, fontWeight: "600" },
  viewBtn: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    gap: 4,
  },
  viewBtnText: { fontSize: 13, fontWeight: "600" },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  emptyText: { fontSize: 15, marginTop: 12 },
});
