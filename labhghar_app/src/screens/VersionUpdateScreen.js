import React, { useState, useContext } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  Linking,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { ThemeContext } from "../context/ThemeContext";
import { LanguageContext } from "../context/LanguageContext";

const APP_VERSION = "1.0.0";
const STORE_URL =
  "https://play.google.com/store/apps/details?id=com.labhghar.app";

const CHANGELOG = [
  {
    version: "1.0.0",
    date: "2025-07-01",
    titleHi: "Initial Release",
    titleEn: "Initial Release",
    changesHi: [
      "App launch",
      "Government schemes listing",
      "Document tracking",
      "Notifications",
    ],
    changesEn: [
      "App launch",
      "Government schemes listing",
      "Document tracking",
      "Notifications",
    ],
  },
  {
    version: "0.9.5",
    date: "2025-06-15",
    titleHi: "Beta Release",
    titleEn: "Beta Release",
    changesHi: ["Bug fixes", "Performance improvements"],
    changesEn: ["Bug fixes", "Performance improvements"],
  },
];

export default function VersionUpdateScreen({ navigation }) {
  const { colors } = useContext(ThemeContext);
  const { lang } = useContext(LanguageContext);

  const [checking, setChecking] = useState(false);
  const [updateAvailable, setUpdateAvailable] = useState(false);
  const [checked, setChecked] = useState(false);

  const checkForUpdates = () => {
    setChecking(true);
    setChecked(false);
    setUpdateAvailable(false);
    setTimeout(() => {
      setChecking(false);
      setChecked(true);
      setUpdateAvailable(true);
    }, 2000);
  };

  return (
    <SafeAreaView
      edges={["top"]}
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      <StatusBar barStyle="light-content" />
      <View style={styles.tricolorStrip}>
        <View style={[styles.stripPart, { backgroundColor: colors.saffron }]} />
        <View style={[styles.stripPart, { backgroundColor: colors.white }]} />
        <View style={[styles.stripPart, { backgroundColor: colors.green }]} />
      </View>
      <LinearGradient
        colors={[colors.headerGradientStart, colors.headerGradientEnd]}
        style={styles.header}
      >
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color="#FFF" />
        </TouchableOpacity>
        <View style={styles.headerContent}>
          <View
            style={[
              styles.headerIconWrap,
              { backgroundColor: "rgba(255,255,255,0.12)" },
            ]}
          >
            <Ionicons name="cloud-download" size={40} color="#FFF" />
          </View>
          <Text style={styles.headerTitle}>
            {lang === "hi" ? "ऐप अपडेट" : "App Updates"}
          </Text>
          <Text style={styles.headerSub}>
            {lang === "hi"
              ? "नवीनतम संस्करण और बदलाव"
              : "Latest version and changes"}
          </Text>
        </View>
      </LinearGradient>
      <View style={styles.tricolorStrip}>
        <View style={[styles.stripPart, { backgroundColor: colors.saffron }]} />
        <View style={[styles.stripPart, { backgroundColor: colors.white }]} />
        <View style={[styles.stripPart, { backgroundColor: colors.green }]} />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.versionCard, { backgroundColor: colors.card }]}>
          <View
            style={[
              styles.versionIconWrap,
              { backgroundColor: colors.green + "15" },
            ]}
          >
            <Ionicons name="checkmark-circle" size={28} color={colors.green} />
          </View>
          <View style={styles.versionInfo}>
            <Text style={[styles.versionLabel, { color: colors.textSecondary }]}>
              {lang === "hi" ? "वर्तमान संस्करण" : "Current Version"}
            </Text>
            <Text style={[styles.versionNumber, { color: colors.text }]}>
              v{APP_VERSION}
            </Text>
          </View>
        </View>

        <TouchableOpacity
          style={[
            styles.checkBtn,
            { backgroundColor: colors.navyBlue },
            checking && styles.checkBtnDisabled,
          ]}
          onPress={checkForUpdates}
          disabled={checking}
        >
          {checking ? (
            <Ionicons name="sync" size={20} color="#FFF" style={{ marginRight: 8 }} />
          ) : (
            <Ionicons name="refresh" size={20} color="#FFF" style={{ marginRight: 8 }} />
          )}
          <Text style={styles.checkBtnText}>
            {checking
              ? lang === "hi"
                ? "जाँच हो रही है..."
                : "Checking..."
              : lang === "hi"
                ? "अपडेट की जाँच करें"
                : "Check for Updates"}
          </Text>
        </TouchableOpacity>

        {checked && !updateAvailable && (
          <View style={[styles.statusCard, { backgroundColor: colors.green + "10" }]}>
            <Ionicons name="checkmark-circle" size={24} color={colors.green} />
            <Text style={[styles.statusText, { color: colors.green }]}>
              {lang === "hi"
                ? "आप अपडेटेड हैं!"
                : "You're up to date!"}
            </Text>
          </View>
        )}

        {checked && updateAvailable && (
          <View style={[styles.statusCard, { backgroundColor: colors.saffron + "10" }]}>
            <Ionicons name="arrow-up-circle" size={24} color={colors.saffron} />
            <View style={{ flex: 1 }}>
              <Text style={[styles.statusText, { color: colors.saffron }]}>
                {lang === "hi"
                  ? "नया अपडेट उपलब्ध है!"
                  : "New update available!"}
              </Text>
            </View>
            <TouchableOpacity
              style={[styles.updateBtn, { backgroundColor: colors.saffron }]}
              onPress={() => Linking.openURL(STORE_URL)}
            >
              <Text style={styles.updateBtnText}>
                {lang === "hi" ? "अभी अपडेट करें" : "Update Now"}
              </Text>
            </TouchableOpacity>
          </View>
        )}

        <Text style={[styles.changelogTitle, { color: colors.text }]}>
          {lang === "hi" ? "बदलाव की जानकारी" : "Changelog"}
        </Text>

        {CHANGELOG.map((item, index) => (
          <View
            key={index}
            style={[styles.changelogCard, { backgroundColor: colors.card }]}
          >
            <View style={styles.changelogHeader}>
              <View style={styles.changelogVersionRow}>
                <View
                  style={[
                    styles.changelogVersionBadge,
                    { backgroundColor: colors.navyBlue + "15" },
                  ]}
                >
                  <Text
                    style={[
                      styles.changelogVersionText,
                      { color: colors.navyBlue },
                    ]}
                  >
                    v{item.version}
                  </Text>
                </View>
                <Text
                  style={[styles.changelogDate, { color: colors.textSecondary }]}
                >
                  {item.date}
                </Text>
              </View>
              <Text style={[styles.changelogTitle, { color: colors.text }]}>
                {lang === "hi" ? item.titleHi : item.titleEn}
              </Text>
            </View>
            <View style={[styles.changelogDivider, { backgroundColor: colors.textSecondary + "15" }]} />
            {(lang === "hi" ? item.changesHi : item.changesEn).map(
              (change, i) => (
                <View key={i} style={styles.changeRow}>
                  <Ionicons
                    name="checkmark"
                    size={16}
                    color={colors.green}
                    style={{ marginRight: 10 }}
                  />
                  <Text
                    style={[styles.changeText, { color: colors.textSecondary }]}
                  >
                    {change}
                  </Text>
                </View>
              )
            )}
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingTop: 4,
    paddingBottom: 30,
    paddingHorizontal: 24,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  backBtn: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: "rgba(255,255,255,0.15)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  headerContent: { alignItems: "center" },
  headerIconWrap: {
    width: 72,
    height: 72,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "800",
    color: "#FFF",
    textAlign: "center",
  },
  headerSub: {
    fontSize: 13,
    color: "rgba(255,255,255,0.6)",
    marginTop: 6,
    textAlign: "center",
  },
  tricolorStrip: { flexDirection: "row", height: 24 },
  stripPart: { flex: 1 },
  scrollContent: { padding: 20, paddingBottom: 40 },
  versionCard: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 14,
    padding: 18,
    marginBottom: 16,
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
  },
  versionIconWrap: {
    width: 52,
    height: 52,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 14,
  },
  versionInfo: { flex: 1 },
  versionLabel: { fontSize: 13, fontWeight: "500", marginBottom: 2 },
  versionNumber: { fontSize: 20, fontWeight: "800" },
  checkBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 14,
    paddingVertical: 16,
    marginBottom: 16,
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
  },
  checkBtnDisabled: { opacity: 0.7 },
  checkBtnText: {
    color: "#FFF",
    fontSize: 16,
    fontWeight: "700",
  },
  statusCard: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 14,
    padding: 18,
    marginBottom: 16,
    gap: 10,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
  },
  statusText: { fontSize: 15, fontWeight: "700", flex: 1 },
  updateBtn: {
    borderRadius: 10,
    paddingHorizontal: 18,
    paddingVertical: 10,
  },
  updateBtnText: { color: "#FFF", fontSize: 14, fontWeight: "700" },
  changelogTitle: {
    fontSize: 18,
    fontWeight: "800",
    marginBottom: 14,
    marginTop: 4,
  },
  changelogCard: {
    borderRadius: 14,
    padding: 18,
    marginBottom: 14,
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
  },
  changelogHeader: { marginBottom: 12 },
  changelogVersionRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
    gap: 10,
  },
  changelogVersionBadge: {
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  changelogVersionText: { fontSize: 13, fontWeight: "700" },
  changelogDate: { fontSize: 13, fontWeight: "500" },
  changelogTitle: { fontSize: 16, fontWeight: "700" },
  changelogDivider: { height: 1, marginBottom: 12 },
  changeRow: { flexDirection: "row", alignItems: "center", marginBottom: 6 },
  changeText: { fontSize: 14, lineHeight: 21, flex: 1 },
});
