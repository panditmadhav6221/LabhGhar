import React, { useState, useContext } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  ScrollView,
  Dimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { ThemeContext } from "../context/ThemeContext";
import { LanguageContext } from "../context/LanguageContext";

const { width } = Dimensions.get("window");
const CARD_WIDTH = (width - 52) / 2;

export default function CategoriesScreen({ navigation }) {
  const { colors } = useContext(ThemeContext);
  const { lang } = useContext(LanguageContext);

  const CATEGORIES = [
    { key: "women", nameHi: "महिला योजनाएं", nameEn: "Women Schemes", icon: "women", color: "#E91E63", count: 42 },
    { key: "general", nameHi: "सामान्य वर्ग", nameEn: "General Category", icon: "people", color: "#2196F3", count: 56 },
    { key: "farmer", nameHi: "किसान योजनाएं", nameEn: "Farmer Schemes", icon: "leaf", color: "#4CAF50", count: 38 },
    { key: "student", nameHi: "छात्र योजनाएं", nameEn: "Student Schemes", icon: "school", color: "#9C27B0", count: 31 },
    { key: "disability", nameHi: "विकलांग योजनाएं", nameEn: "Disability Schemes", icon: "accessibility", color: "#FF9800", count: 19 },
    { key: "minority", nameHi: "अल्पसंख्यक योजनाएं", nameEn: "Minority Schemes", icon: "globe", color: "#00BCD4", count: 24 },
    { key: "senior", nameHi: "वरिष्ठ नागरिक", nameEn: "Senior Citizen", icon: "heart", color: "#F44336", count: 17 },
    { key: "employment", nameHi: "रोजगार योजनाएं", nameEn: "Employment Schemes", icon: "briefcase", color: "#3F51B5", count: 28 },
    { key: "sc", nameHi: "SC वर्ग", nameEn: "SC Category", icon: "people-circle", color: "#795548", count: 33 },
    { key: "st", nameHi: "ST वर्ग", nameEn: "ST Category", icon: "people-circle", color: "#607D8B", count: 29 },
    { key: "obc", nameHi: "OBC वर्ग", nameEn: "OBC Category", icon: "people-circle", color: "#8BC34A", count: 35 },
  ];

  const handleCategoryPress = (item) => {
    navigation.navigate("SchemeList", { category: item.key });
  };

  return (
    <SafeAreaView edges={["top"]} style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar barStyle="light-content" backgroundColor={colors.navyBlue} />

      <View style={styles.tricolorStrip}>
        <View style={[styles.stripPart, { backgroundColor: colors.saffron }]} />
        <View style={[styles.stripPart, { backgroundColor: colors.white }]} />
        <View style={[styles.stripPart, { backgroundColor: colors.green }]} />
      </View>

      <LinearGradient colors={[colors.headerGradientStart, colors.headerGradientEnd]} style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#FFF" />
        </TouchableOpacity>
        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>
            {lang === "hi" ? "श्रेणियां" : "Categories"}
          </Text>
          <Text style={styles.headerSubtitle}>
            {lang === "hi" ? "योजनाओं को श्रेणी अनुसार देखें" : "Browse schemes by category"}
          </Text>
        </View>
      </LinearGradient>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.grid}>
          {CATEGORIES.map((item) => (
            <TouchableOpacity
              key={item.key}
              style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}
              activeOpacity={0.7}
              onPress={() => handleCategoryPress(item)}
            >
              <View style={[styles.iconCircle, { backgroundColor: item.color + "18" }]}>
                <Ionicons name={item.icon} size={28} color={item.color} />
              </View>
              <Text style={[styles.cardName, { color: colors.text }]} numberOfLines={1}>
                {lang === "hi" ? item.nameHi : item.nameEn}
              </Text>
              <View style={styles.countRow}>
                <Text style={[styles.cardCount, { color: item.color }]}>
                  {item.count} {lang === "hi" ? "योजनाएं" : "schemes"}
                </Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },

  tricolorStrip: { flexDirection: "row", height: 24 },
  stripPart: { flex: 1 },

  header: { paddingTop: 0, paddingBottom: 16, paddingHorizontal: 16 },
  backButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(255,255,255,0.15)",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 8,
    marginBottom: 8,
  },
  headerContent: { gap: 4, paddingHorizontal: 4 },
  headerTitle: { fontSize: 20, fontWeight: "bold", color: "#FFFFFF" },
  headerSubtitle: { fontSize: 12, color: "rgba(255,255,255,0.7)" },

  scrollContent: { paddingHorizontal: 16, paddingTop: 16, paddingBottom: 30 },

  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },

  card: {
    width: CARD_WIDTH,
    borderRadius: 14,
    padding: 16,
    alignItems: "center",
    borderWidth: 1,
    elevation: 2,
  },

  iconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },

  cardName: {
    fontSize: 13,
    fontWeight: "700",
    textAlign: "center",
    marginBottom: 6,
  },

  countRow: {
    alignItems: "center",
  },

  cardCount: {
    fontSize: 11,
    fontWeight: "600",
  },
});
