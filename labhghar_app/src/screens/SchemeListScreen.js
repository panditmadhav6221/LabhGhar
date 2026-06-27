import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  Alert,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { ThemeContext } from "../context/ThemeContext";
import { LanguageContext } from "../context/LanguageContext";
import { AuthContext } from "../context/AuthContext";
import * as api from "../api/client";
import localSchemes, { INCOMES, FAMILY_INCOMES } from "../data/schemes";

function filterLocalSchemes(schemes, category, age, search, filters) {
  return schemes.filter((s) => {
    const catMatch = !category || s.category === category;
    const ageMatch = !age || s.maxAge >= age;
    const searchMatch =
      !search ||
      s.title.toLowerCase().includes(search.toLowerCase()) ||
      s.department.toLowerCase().includes(search.toLowerCase());

    const genderMatch = !filters.gender || filters.gender === "All" || s.gender === "All" || s.gender === filters.gender;
    const educationMatch = !filters.education || !s.education || s.education === filters.education;
    const employmentMatch = !filters.employment || !s.employment || s.employment === filters.employment;
    const schemeTypeMatch = !filters.schemeType || !s.schemeType || s.schemeType === filters.schemeType;
    const minorityMatch = !filters.minority || filters.minority === "No" || s.minority === filters.minority;
    const disabilityMatch = !filters.disability || filters.disability === "No" || s.disability === filters.disability;
    const maritalStatusMatch = !filters.maritalStatus || filters.maritalStatus === "Any" || s.maritalStatus === "Any" || s.maritalStatus === filters.maritalStatus;
    const childrenMatch = !filters.children || filters.children === "Any" || s.children === "Any" || s.children === filters.children;
    const urbanRuralMatch = !filters.urbanRural || filters.urbanRural === "Any" || s.urbanRural === "Any" || s.urbanRural === filters.urbanRural;
    const farmerTypeMatch = !filters.farmerType || filters.farmerType === "Any" || s.farmerType === "Any" || s.farmerType === filters.farmerType;
    const occupationMatch = !filters.occupation || filters.occupation === "Any" || s.occupation === "Any" || s.occupation === filters.occupation;

    let incomeMatch = true;
    if (filters.income) {
      const incomeObj = INCOMES.find((i) => i.key === filters.income);
      const schemeIncomeObj = INCOMES.find((i) => i.key === s.income);
      if (incomeObj && schemeIncomeObj) {
        incomeMatch = incomeObj.value <= schemeIncomeObj.value;
      }
    }

    let familyIncomeMatch = true;
    if (filters.familyIncome) {
      const fiObj = FAMILY_INCOMES.find((i) => i.key === filters.familyIncome);
      const schemeFiObj = FAMILY_INCOMES.find((i) => i.key === s.familyIncome);
      if (fiObj && schemeFiObj) {
        familyIncomeMatch = fiObj.value <= schemeFiObj.value;
      }
    }

    return catMatch && ageMatch && searchMatch && genderMatch && incomeMatch && educationMatch && employmentMatch && schemeTypeMatch && minorityMatch && disabilityMatch && maritalStatusMatch && childrenMatch && familyIncomeMatch && urbanRuralMatch && farmerTypeMatch && occupationMatch;
  });
}

export default function SchemeListScreen({ route, navigation }) {
  const { colors } = React.useContext(ThemeContext);
  const { t, lang } = React.useContext(LanguageContext);
  const { token } = React.useContext(AuthContext);

  const userName = route.params?.userName || "User";
  const userCategory = route.params?.userCategory || "";
  const userAge = route.params?.userAge || 0;
  const userState = route.params?.userState || "national";
  const userGender = route.params?.userGender || "All";
  const userIncome = route.params?.userIncome || "";
  const userEducation = route.params?.userEducation || "";
  const userEmployment = route.params?.userEmployment || "";
  const userSchemeType = route.params?.userSchemeType || "";
  const userMinority = route.params?.userMinority || "No";
  const userDisability = route.params?.userDisability || "No";
  const userMaritalStatus = route.params?.userMaritalStatus || "Any";
  const userChildren = route.params?.userChildren || "Any";
  const userFamilyIncome = route.params?.userFamilyIncome || "LIG";
  const userUrbanRural = route.params?.userUrbanRural || "Any";
  const userFarmerType = route.params?.userFarmerType || "Any";
  const userOccupation = route.params?.userOccupation || "Any";

  const filterParams = {
    gender: userGender,
    income: userIncome,
    education: userEducation,
    employment: userEmployment,
    schemeType: userSchemeType,
    minority: userMinority,
    disability: userDisability,
    maritalStatus: userMaritalStatus,
    children: userChildren,
    familyIncome: userFamilyIncome,
    urbanRural: userUrbanRural,
    farmerType: userFarmerType,
    occupation: userOccupation,
  };

  const [schemes, setSchemes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");
  const [bookmarkLoading, setBookmarkLoading] = useState({});
  const [offline, setOffline] = useState(false);

  const searchTimer = useRef(null);

  const fetchSchemes = useCallback(
    async (searchValue) => {
      try {
        setLoading(true);
        setError(null);
        const res = await api.getSchemes(
          {
            category: userCategory,
            state: userState,
            age: userAge,
            search: searchValue || undefined,
            gender: userGender !== "All" ? userGender : undefined,
            income: userIncome || undefined,
            education: userEducation || undefined,
            employment: userEmployment || undefined,
            schemeType: userSchemeType || undefined,
            minority: userMinority !== "No" ? userMinority : undefined,
            disability: userDisability !== "No" ? userDisability : undefined,
            maritalStatus: userMaritalStatus !== "Any" ? userMaritalStatus : undefined,
            children: userChildren !== "Any" ? userChildren : undefined,
            familyIncome: userFamilyIncome || undefined,
            urbanRural: userUrbanRural !== "Any" ? userUrbanRural : undefined,
            farmerType: userFarmerType !== "Any" ? userFarmerType : undefined,
            occupation: userOccupation !== "Any" ? userOccupation : undefined,
          },
          token || ""
        );
        setSchemes(Array.isArray(res) ? res : res.schemes || []);
        setOffline(false);
      } catch (err) {
        const localFiltered = filterLocalSchemes(
          localSchemes,
          userCategory,
          userAge,
          searchValue,
          filterParams
        );
        setSchemes(localFiltered);
        setOffline(true);
      } finally {
        setLoading(false);
      }
    },
    [userCategory, userAge, userState, userGender, userIncome, userEducation, userEmployment, userSchemeType, userMinority, userDisability, userMaritalStatus, userChildren, userFamilyIncome, userUrbanRural, userFarmerType, userOccupation, token]
  );

  useEffect(() => {
    fetchSchemes("");
  }, [fetchSchemes]);

  const handleSearch = (text) => {
    setSearch(text);
    if (searchTimer.current) clearTimeout(searchTimer.current);
    searchTimer.current = setTimeout(() => {
      fetchSchemes(text);
    }, 500);
  };

  const clearSearch = () => {
    setSearch("");
    fetchSchemes("");
  };

  const toggleBookmark = async (scheme) => {
    if (!token) {
      Alert.alert(t.login, t.loginToBookmark);
      return;
    }
    setBookmarkLoading((prev) => ({ ...prev, [scheme.id]: true }));
    try {
      if (scheme.is_bookmarked) {
        await api.removeBookmark(scheme.id, token);
      } else {
        await api.addBookmark(scheme.id, token);
      }
      setSchemes((prev) =>
        prev.map((s) =>
          s.id === scheme.id
            ? { ...s, is_bookmarked: !s.is_bookmarked }
            : s
        )
      );
    } catch (err) {
      Alert.alert("Error", err.message);
    } finally {
      setBookmarkLoading((prev) => ({ ...prev, [scheme.id]: false }));
    }
  };

  const renderScheme = ({ item }) => {
    const title =
      lang === "hi" ? item.title_hi || item.title : item.title;
    const benefit =
      lang === "hi" ? item.benefit_hi || item.benefit : item.benefit;

    return (
      <TouchableOpacity
        style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}
        onPress={() =>
          navigation.navigate("SchemeDetail", {
            scheme: item,
            isBookmarked: item.is_bookmarked,
          })
        }
        activeOpacity={0.7}
      >
        <View style={styles.cardHeader}>
          <View style={[styles.deptBadge, { backgroundColor: colors.primary + "15" }]}>
            <Text style={[styles.deptText, { color: colors.primary }]}>
              {item.department}
            </Text>
          </View>
          <Text style={[styles.ageLimit, { color: colors.textMuted }]}>
            {t.ageLimit}: {item.maxAge !== undefined ? item.maxAge : item.max_age}+
          </Text>
        </View>

        <Text style={[styles.schemeTitle, { color: colors.text }]}>{title}</Text>

        <View style={styles.benefitRow}>
          <Ionicons name="gift" size={16} color={colors.success} />
          <Text style={[styles.benefitText, { color: colors.success }]}>{benefit}</Text>
        </View>

        <View style={styles.cardFooter}>
          <Text style={[styles.categoryTag, { color: colors.primary, backgroundColor: colors.primary + "15" }]}>
            {item.category}
          </Text>
          <View style={styles.footerRight}>
            <TouchableOpacity
              onPress={() => toggleBookmark(item)}
              disabled={!!bookmarkLoading[item.id]}
              style={styles.bookmarkBtn}
            >
              {bookmarkLoading[item.id] ? (
                <ActivityIndicator size="small" color={colors.danger} />
              ) : (
                <Ionicons
                  name={item.is_bookmarked ? "heart" : "heart-outline"}
                  size={22}
                  color={item.is_bookmarked ? colors.danger : colors.textMuted}
                />
              )}
            </TouchableOpacity>
            <Text style={[styles.viewMore, { color: colors.textSecondary }]}>
              {t.viewDetails} →
            </Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <LinearGradient colors={[colors.primary, colors.primaryLight]} style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <Ionicons name="arrow-back" size={24} color="#FFF" />
        </TouchableOpacity>
        <View style={styles.headerContent}>
          <Text style={styles.greeting}>
            {t.namaste} {userName}!
          </Text>
          <Text style={styles.filterInfo}>
            {t.category}: {userCategory} | {t.ageFilter}: {userAge} | {t.yourState}: {userState}
            {offline ? "  (Offline)" : ""}
          </Text>
          {!loading && (
            <Text style={styles.count}>
              {schemes.length} {t.schemesFound}
            </Text>
          )}
        </View>
      </LinearGradient>

      <View style={[styles.searchContainer, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Ionicons name="search" size={20} color={colors.textMuted} />
        <TextInput
          style={[styles.searchInput, { color: colors.text }]}
          placeholder={t.searchPlaceholder}
          placeholderTextColor={colors.textMuted}
          value={search}
          onChangeText={handleSearch}
        />
        {search !== "" && (
          <TouchableOpacity onPress={clearSearch}>
            <Ionicons name="close-circle" size={20} color={colors.textMuted} />
          </TouchableOpacity>
        )}
      </View>

      {loading ? (
        <View style={styles.emptyContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[styles.emptyTitle, { color: colors.textSecondary, marginTop: 15 }]}>
            {t.schemes}...
          </Text>
        </View>
      ) : schemes.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="search-outline" size={60} color={colors.textMuted} />
          <Text style={[styles.emptyTitle, { color: colors.textSecondary, marginTop: 15 }]}>
            {t.noSchemes}
          </Text>
          <Text style={[styles.emptyText, { color: colors.textMuted, marginTop: 8 }]}>
            {t.noSchemesDesc}
          </Text>
        </View>
      ) : (
        <FlatList
          data={schemes}
          renderItem={renderScheme}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  backButton: {
    marginBottom: 10,
  },
  headerContent: {
    gap: 4,
  },
  greeting: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#FFFFFF",
  },
  filterInfo: {
    fontSize: 13,
    color: "rgba(255,255,255,0.7)",
  },
  count: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#ECC94B",
    marginTop: 4,
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    margin: 16,
    borderRadius: 12,
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderWidth: 1,
    gap: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 20,
  },
  card: {
    borderRadius: 14,
    padding: 16,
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
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  deptText: {
    fontSize: 11,
    fontWeight: "bold",
  },
  ageLimit: {
    fontSize: 11,
    fontWeight: "600",
  },
  schemeTitle: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 8,
  },
  benefitRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 10,
  },
  benefitText: {
    fontSize: 13,
    fontWeight: "600",
    flex: 1,
  },
  cardFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  categoryTag: {
    fontSize: 12,
    fontWeight: "bold",
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 6,
  },
  footerRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  bookmarkBtn: {
    padding: 4,
  },
  viewMore: {
    fontSize: 12,
    fontWeight: "600",
  },
  emptyContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 40,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "bold",
  },
  emptyText: {
    fontSize: 14,
    textAlign: "center",
    lineHeight: 22,
  },
  retryBtn: {
    marginTop: 16,
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 10,
  },
  retryBtnText: {
    color: "#FFF",
    fontSize: 14,
    fontWeight: "bold",
  },
});
