import React, { useState, useContext } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  Switch,
  Linking,
  Alert,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { ThemeContext } from "../context/ThemeContext";
import { LanguageContext } from "../context/LanguageContext";
import { AuthContext } from "../context/AuthContext";

export default function SettingsScreen({ navigation }) {
  const { colors, isDark, toggleTheme } = useContext(ThemeContext);
  const { lang, toggleLanguage } = useContext(LanguageContext);
  const { user, logout } = useContext(AuthContext);

  const [pushEnabled, setPushEnabled] = useState(true);

  const handleLogout = () => {
    if (Platform.OS === "web") {
      const confirm = window.confirm(
        lang === "hi" ? "क्या आप लॉगआउट करना चाहते हैं?" : "Do you want to logout?"
      );
      if (confirm) logout();
    } else {
      Alert.alert(
        lang === "hi" ? "लॉगआउट" : "Logout",
        lang === "hi" ? "क्या आप लॉगआउट करना चाहते हैं?" : "Do you want to logout?",
        [
          { text: lang === "hi" ? "नहीं" : "Cancel", style: "cancel" },
          { text: lang === "hi" ? "हाँ" : "Yes", style: "destructive", onPress: () => logout() },
        ]
      );
    }
  };

  const handleRateApp = () => {
    const url = Platform.OS === "ios"
      ? "itms-apps://itunes.apple.com/app/id000000000"
      : "market://details?id=com.labhghar.app";
    Linking.openURL(url).catch(() => {});
  };

  const handleShareApp = () => {
    const message = lang === "hi"
      ? "LabhGhar - सरकारी योजनाओं की जानकारी एक जगह। अभी डाउनलोड करें!"
      : "LabhGhar - All govt scheme info in one place. Download now!";
    if (Platform.OS === "web") {
      if (navigator.share) {
        navigator.share({ title: "LabhGhar", text: message });
      }
    } else {
      Linking.openURL(`whatsapp://send?text=${encodeURIComponent(message)}`).catch(() => {
        Linking.openURL(`https://api.whatsapp.com/send?text=${encodeURIComponent(message)}`).catch(() => {});
      });
    }
  };

  const SettingRow = ({ icon, iconBg, label, onPress, right, last }) => (
    <TouchableOpacity
      style={[
        styles.settingRow,
        { borderBottomColor: colors.border, borderBottomWidth: last ? 0 : 0.5 },
      ]}
      onPress={onPress}
      activeOpacity={onPress ? 0.6 : 1}
      disabled={!onPress}
    >
      <View style={[styles.settingIcon, { backgroundColor: iconBg || colors.navyBlue + "15" }]}>
        <Ionicons name={icon} size={20} color={iconBg ? "#FFF" : colors.navyBlue} />
      </View>
      <Text style={[styles.settingLabel, { color: colors.text }]}>{label}</Text>
      {right}
    </TouchableOpacity>
  );

  const SectionHeader = ({ label }) => (
    <Text style={[styles.sectionHeader, { color: colors.textMuted }]}>{label}</Text>
  );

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
        <Text style={styles.headerTitle}>
          {lang === "hi" ? "सेटिंग्स" : "Settings"}
        </Text>
        <View style={{ width: 40 }} />
      </LinearGradient>

      <ScrollView
        style={styles.scrollArea}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <SectionHeader label={lang === "hi" ? "दिखावट" : "APPEARANCE"} />
        <View style={[styles.sectionCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <SettingRow
            icon={isDark ? "moon" : "sunny"}
            iconBg={colors.navyBlue}
            label={lang === "hi" ? (isDark ? "डार्क मोड" : "लाइट मोड") : (isDark ? "Dark Mode" : "Light Mode")}
            right={
              <Switch
                value={isDark}
                onValueChange={toggleTheme}
                trackColor={{ false: colors.border, true: colors.navyBlue + "60" }}
                thumbColor={isDark ? colors.navyBlue : "#f4f3f4"}
              />
            }
          />
          <SettingRow
            icon="language"
            iconBg={colors.saffron}
            label={lang === "hi" ? "भाषा" : "Language"}
            right={
              <TouchableOpacity
                style={[styles.langBadge, { backgroundColor: colors.navyBlue + "15" }]}
                onPress={toggleLanguage}
                activeOpacity={0.7}
              >
                <Text style={[styles.langBadgeText, { color: colors.navyBlue }]}>
                  {lang === "hi" ? "हिन्दी" : "English"}
                </Text>
                <Ionicons name="chevron-forward" size={14} color={colors.navyBlue} />
              </TouchableOpacity>
            }
            last
          />
        </View>

        <SectionHeader label={lang === "hi" ? "सूचनाएँ" : "NOTIFICATIONS"} />
        <View style={[styles.sectionCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <SettingRow
            icon="notifications"
            iconBg="#4CAF50"
            label={lang === "hi" ? "पुश सूचनाएँ" : "Push Notifications"}
            right={
              <Switch
                value={pushEnabled}
                onValueChange={setPushEnabled}
                trackColor={{ false: colors.border, true: "#4CAF5060" }}
                thumbColor={pushEnabled ? "#4CAF50" : "#f4f3f4"}
              />
            }
            last
          />
        </View>

        <SectionHeader label={lang === "hi" ? "सुरक्षा" : "SECURITY"} />
        <View style={[styles.sectionCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <SettingRow
            icon="lock-closed"
            iconBg="#FF9800"
            label={lang === "hi" ? "PIN बदलें" : "Change PIN"}
            onPress={() => navigation.navigate("SecuritySetup")}
            right={<Ionicons name="chevron-forward" size={20} color={colors.textMuted} />}
          />
          <SettingRow
            icon="shield-checkmark"
            iconBg="#E91E63"
            label={lang === "hi" ? "सिक्योरिटी क्वेश्चन रीसेट करें" : "Reset Security Questions"}
            onPress={() => navigation.navigate("ForgetPin")}
            right={<Ionicons name="chevron-forward" size={20} color={colors.textMuted} />}
            last
          />
        </View>

        <SectionHeader label={lang === "hi" ? "ऐप के बारे में" : "ABOUT"} />
        <View style={[styles.sectionCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <SettingRow
            icon="information-circle"
            iconBg={colors.navyBlue}
            label={lang === "hi" ? "ऐप संस्करण" : "App Version"}
            right={
              <Text style={[styles.versionText, { color: colors.textMuted }]}>v1.0.0</Text>
            }
          />
          <SettingRow
            icon="shield-checkmark"
            iconBg="#2196F3"
            label={lang === "hi" ? "गोपनीयता नीति" : "Privacy Policy"}
            onPress={() => navigation.navigate("PrivacyPolicy")}
            right={<Ionicons name="chevron-forward" size={20} color={colors.textMuted} />}
          />
          <SettingRow
            icon="document-text"
            iconBg={colors.saffron}
            label={lang === "hi" ? "नियम और शर्तें" : "Terms & Conditions"}
            onPress={() => navigation.navigate("TermsConditions")}
            right={<Ionicons name="chevron-forward" size={20} color={colors.textMuted} />}
          />
          <SettingRow
            icon="star"
            iconBg="#FF9800"
            label={lang === "hi" ? "ऐप रेट करें" : "Rate App"}
            onPress={handleRateApp}
            right={<Ionicons name="open-outline" size={18} color={colors.textMuted} />}
          />
          <SettingRow
            icon="share-social"
            iconBg="#4CAF50"
            label={lang === "hi" ? "ऐप शेयर करें" : "Share App"}
            onPress={handleShareApp}
            right={<Ionicons name="open-outline" size={18} color={colors.textMuted} />}
          />
          <SettingRow
            icon="help-circle"
            iconBg="#9C27B0"
            label={lang === "hi" ? "सहायता और सपोर्ट" : "Help & Support"}
            onPress={() => Linking.openURL("mailto:support@labhghar.com")}
            right={<Ionicons name="chevron-forward" size={20} color={colors.textMuted} />}
            last
          />
        </View>

        <SectionHeader label={lang === "hi" ? "अतिरिक्त सुविधाएँ" : "MORE FEATURES"} />
        <View style={[styles.sectionCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <SettingRow
            icon="calendar"
            iconBg="#4CAF50"
            label={lang === "hi" ? "कैलेंडर" : "Calendar"}
            onPress={() => navigation.navigate("Calendar")}
            right={<Ionicons name="chevron-forward" size={20} color={colors.textMuted} />}
          />
          <SettingRow
            icon="git-compare"
            iconBg="#E91E63"
            label={lang === "hi" ? "योजना तुलना" : "Scheme Comparison"}
            onPress={() => navigation.navigate("SchemeComparison")}
            right={<Ionicons name="chevron-forward" size={20} color={colors.textMuted} />}
          />
          <SettingRow
            icon="school"
            iconBg="#00BCD4"
            label={lang === "hi" ? "छात्रवृत्ति" : "Scholarships"}
            onPress={() => navigation.navigate("ScholarshipList")}
            right={<Ionicons name="chevron-forward" size={20} color={colors.textMuted} />}
          />
          <SettingRow
            icon="document-text"
            iconBg="#4CAF50"
            label={lang === "hi" ? "प्रमाणपत्र" : "Certificates"}
            onPress={() => navigation.navigate("CertificateList")}
            right={<Ionicons name="chevron-forward" size={20} color={colors.textMuted} />}
          />
          <SettingRow
            icon="download"
            iconBg="#607D8B"
            label={lang === "hi" ? "डाउनलोड सेंटर" : "Download Center"}
            onPress={() => navigation.navigate("DownloadCenter")}
            right={<Ionicons name="chevron-forward" size={20} color={colors.textMuted} />}
          />
          <SettingRow
            icon="location"
            iconBg="#000080"
            label={lang === "hi" ? "राज्य डैशबोर्ड" : "State Dashboard"}
            onPress={() => navigation.navigate("StateDashboard")}
            right={<Ionicons name="chevron-forward" size={20} color={colors.textMuted} />}
          />
          <SettingRow
            icon="people"
            iconBg="#795548"
            label={lang === "hi" ? "जीवन घटना" : "Life Events"}
            onPress={() => navigation.navigate("LifeEvent")}
            right={<Ionicons name="chevron-forward" size={20} color={colors.textMuted} />}
          />
          <SettingRow
            icon="chatbubble"
            iconBg="#4CAF50"
            label={lang === "hi" ? "फीडबैक" : "Feedback"}
            onPress={() => navigation.navigate("Feedback")}
            right={<Ionicons name="chevron-forward" size={20} color={colors.textMuted} />}
          />
          <SettingRow
            icon="star"
            iconBg="#FF9800"
            label={lang === "hi" ? "रेफर और कमाएं" : "Refer & Earn"}
            onPress={() => navigation.navigate("Referral")}
            right={<Ionicons name="chevron-forward" size={20} color={colors.textMuted} />}
          />
          <SettingRow
            icon="cloud-upload"
            iconBg="#3F51B5"
            label={lang === "hi" ? "ऐप अपडेट" : "App Updates"}
            onPress={() => navigation.navigate("VersionUpdate")}
            right={<Ionicons name="chevron-forward" size={20} color={colors.textMuted} />}
          />
          <SettingRow
            icon="compass"
            iconBg="#000080"
            label={lang === "hi" ? "नज़दीकी सेवाएं" : "Nearby Services"}
            onPress={() => navigation.navigate("NearbyServices")}
            right={<Ionicons name="chevron-forward" size={20} color={colors.textMuted} />}
            last
          />
        </View>

        <SectionHeader label={lang === "hi" ? "खाता" : "ACCOUNT"} />
        <View style={[styles.sectionCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <TouchableOpacity
            style={styles.logoutRow}
            onPress={handleLogout}
            activeOpacity={0.7}
          >
            <View style={[styles.settingIcon, { backgroundColor: colors.danger + "15" }]}>
              <Ionicons name="log-out" size={20} color={colors.danger} />
            </View>
            <Text style={[styles.logoutLabel, { color: colors.danger }]}>
              {lang === "hi" ? "लॉगआउट" : "Logout"}
            </Text>
          </TouchableOpacity>
        </View>

        <Text style={[styles.footerVersion, { color: colors.textMuted }]}>
          LabhGhar v1.0.0
        </Text>
      </ScrollView>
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
  scrollArea: { flex: 1 },
  scrollContent: { paddingBottom: 60 },
  sectionHeader: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    fontWeight: "700",
    fontSize: 12,
    letterSpacing: 0.5,
  },
  sectionCard: {
    marginHorizontal: 16,
    borderRadius: 14,
    borderWidth: 1,
    overflow: "hidden",
    elevation: 2,
    marginBottom: 16,
  },
  settingRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    gap: 12,
  },
  settingIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  settingLabel: { flex: 1, fontSize: 14, fontWeight: "600" },
  langBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    gap: 4,
  },
  langBadgeText: { fontSize: 13, fontWeight: "700" },
  versionText: { fontSize: 13, fontWeight: "500" },
  logoutRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    gap: 12,
  },
  logoutLabel: { fontSize: 14, fontWeight: "700" },
  footerVersion: {
    fontSize: 12,
    textAlign: "center",
    marginTop: 8,
    marginBottom: 20,
  },
});
