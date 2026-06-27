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
} from "react-native";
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
    Alert.alert(
      lang === "hi" ? "Bookmark Hataen" : "Remove Bookmark",
      lang === "hi"
        ? "Kya aap is scheme ko bookmark se hatana chahte hain?"
        : "Do you want to remove this scheme from bookmarks?",
      [
        { text: lang === "hi" ? "Nahi" : "Cancel", style: "cancel" },
        {
          text: lang === "hi" ? "Haan, Hataen" : "Yes, Remove",
          style: "destructive",
          onPress: async () => {
            try {
              await api.removeBookmark(schemeId, token);
              setBookmarks((prev) => prev.filter((b) => b.id !== schemeId));
            } catch (err) {
              Alert.alert("Error", "Bookmark remove nahi ho paya");
            }
          },
        },
      ]
    );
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
          <View style={[styles.deptBadge, { backgroundColor: colors.primary + "15" }]}>
            <Ionicons name="business-outline" size={12} color={colors.primary} />
            <Text style={[styles.deptText, { color: colors.primary }]}>{scheme.department}</Text>
          </View>
          <TouchableOpacity onPress={() => removeBookmark(scheme.id)}>
            <Ionicons name="heart" size={22} color="#ff4757" />
          </TouchableOpacity>
        </View>

        <Text style={[styles.cardTitle, { color: colors.text }]} numberOfLines={2}>
          {schemeTitle}
        </Text>

        <Text style={[styles.cardBenefit, { color: colors.textSecondary }]} numberOfLines={2}>
          {schemeBenefit}
        </Text>

        <View style={styles.cardFooter}>
          <View style={[styles.catBadge, { backgroundColor: colors.success + "20" }]}>
            <Text style={[styles.catText, { color: colors.success }]}>{scheme.category}</Text>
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
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (!token) {
    return (
      <View style={[styles.centered, { backgroundColor: colors.background }]}>
        <Ionicons name="lock-closed-outline" size={64} color={colors.textMuted} />
        <Text style={[styles.emptyTitle, { color: colors.text }]}>
          {lang === "hi" ? "Login zaroori hai" : "Login Required"}
        </Text>
        <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>
          {t.loginToBookmark}
        </Text>
      </View>
    );
  }

  const canGoBack = navigation.canGoBack();

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <LinearGradient colors={[colors.primary, colors.primaryLight]} style={styles.header}>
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
          {bookmarks.length} {lang === "hi" ? "schemes" : "schemes"}
        </Text>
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
              colors={[colors.primary]}
              tintColor={colors.primary}
            />
          }
        />
      )}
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
    paddingBottom: 18,
    paddingHorizontal: 20,
    gap: 12,
  },
  backButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(255,255,255,0.15)",
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    color: "#fff",
    fontSize: 22,
    fontWeight: "800",
  },
  headerCount: {
    color: "rgba(255,255,255,0.8)",
    fontSize: 13,
    marginTop: 4,
  },
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 32,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "700",
    marginTop: 16,
  },
  emptySubtitle: {
    fontSize: 14,
    marginTop: 8,
    textAlign: "center",
  },
  listContent: {
    padding: 16,
    paddingBottom: 100,
  },
  card: {
    borderRadius: 14,
    padding: 16,
    marginBottom: 14,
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
    borderRadius: 14,
    gap: 4,
  },
  deptText: {
    fontSize: 11,
    fontWeight: "600",
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 6,
    lineHeight: 22,
  },
  cardBenefit: {
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 12,
  },
  cardFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  catBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  catText: {
    fontSize: 11,
    fontWeight: "600",
  },
  ageWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  ageText: {
    fontSize: 12,
    fontWeight: "500",
  },
});

export default BookmarksScreen;
