import React, { useState, useEffect, useContext } from "react";
import {
  View,
  Text,
  ScrollView,
  Switch,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { ThemeContext } from "../context/ThemeContext";
import { LanguageContext } from "../context/LanguageContext";

const NOTIFICATION_CATEGORIES = [
  {
    id: "jobs",
    nameHi: "सरकारी नौकरियां",
    nameEn: "Government Jobs",
    icon: "briefcase",
    color: "#3F51B5",
    items: [
      { key: "ssc", nameHi: "SSC", nameEn: "SSC" },
      { key: "railway", nameHi: "रेलवे", nameEn: "Railway" },
      { key: "upsc", nameHi: "UPSC", nameEn: "UPSC" },
      { key: "banking", nameHi: "बैंकिंग", nameEn: "Banking" },
      { key: "state_jobs", nameHi: "राज्य नौकरियां", nameEn: "State Jobs" },
    ],
  },
  {
    id: "schemes",
    nameHi: "सरकारी योजनाएं",
    nameEn: "Government Schemes",
    icon: "leaf",
    color: "#4CAF50",
    items: [
      { key: "farmer", nameHi: "किसान योजना", nameEn: "Farmer Schemes" },
      { key: "student", nameHi: "छात्र योजना", nameEn: "Student Schemes" },
      { key: "women", nameHi: "महिला योजना", nameEn: "Women Schemes" },
      { key: "senior", nameHi: "वरिष्ठ नागरिक", nameEn: "Senior Citizen" },
      { key: "health", nameHi: "स्वास्थ्य योजना", nameEn: "Health Schemes" },
    ],
  },
  {
    id: "education",
    nameHi: "शिक्षा",
    nameEn: "Education",
    icon: "school",
    color: "#9C27B0",
    items: [
      { key: "admit_card", nameHi: "एडमिट कार्ड", nameEn: "Admit Cards" },
      { key: "results", nameHi: "परिणाम", nameEn: "Results" },
      { key: "scholarship", nameHi: "छात्रवृत्ति", nameEn: "Scholarships" },
      { key: "exam_dates", nameHi: "परीक्षा तिथि", nameEn: "Exam Dates" },
    ],
  },
  {
    id: "others",
    nameHi: "अन्य",
    nameEn: "Others",
    icon: "notifications",
    color: "#FF9800",
    items: [
      { key: "govt_news", nameHi: "सरकारी समाचार", nameEn: "Government News" },
      { key: "document_expiry", nameHi: "दस्तावेज़ एक्सपायरी", nameEn: "Document Expiry" },
      { key: "deadline", nameHi: "डेडलाइन रिमाइंडर", nameEn: "Deadline Reminders" },
    ],
  },
];

export default function NotificationSettingsScreen({ navigation }) {
  const { colors } = useContext(ThemeContext);
  const { lang } = useContext(LanguageContext);
  const [settings, setSettings] = useState({});
  const [masterToggle, setMasterToggle] = useState(true);
  const [expanded, setExpanded] = useState({});

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    const saved = await AsyncStorage.getItem("notificationSettings");
    if (saved) {
      const parsed = JSON.parse(saved);
      setSettings(parsed);
      const allOn = NOTIFICATION_CATEGORIES.every((cat) =>
        cat.items.every((i) => parsed[i.key])
      );
      setMasterToggle(allOn);
    } else {
      const defaults = {};
      NOTIFICATION_CATEGORIES.forEach((cat) =>
        cat.items.forEach((item) => {
          defaults[item.key] = true;
        })
      );
      setSettings(defaults);
      setMasterToggle(true);
    }
  };

  const toggleSetting = async (key) => {
    const updated = { ...settings, [key]: !settings[key] };
    setSettings(updated);
    await AsyncStorage.setItem("notificationSettings", JSON.stringify(updated));
    const allOn = NOTIFICATION_CATEGORIES.every((cat) =>
      cat.items.every((i) => updated[i.key])
    );
    setMasterToggle(allOn);
  };

  const toggleCategory = async (catId) => {
    const cat = NOTIFICATION_CATEGORIES.find((c) => c.id === catId);
    const allOn = cat.items.every((i) => settings[i.key]);
    const updated = { ...settings };
    cat.items.forEach((i) => {
      updated[i.key] = !allOn;
    });
    setSettings(updated);
    await AsyncStorage.setItem("notificationSettings", JSON.stringify(updated));
    const allEnabled = NOTIFICATION_CATEGORIES.every((c) =>
      c.items.every((i) => updated[i.key])
    );
    setMasterToggle(allEnabled);
  };

  const toggleAll = async () => {
    const newMaster = !masterToggle;
    setMasterToggle(newMaster);
    const updated = {};
    NOTIFICATION_CATEGORIES.forEach((cat) =>
      cat.items.forEach((i) => {
        updated[i.key] = newMaster;
      })
    );
    setSettings(updated);
    await AsyncStorage.setItem("notificationSettings", JSON.stringify(updated));
  };

  const toggleExpanded = (catId) => {
    setExpanded((prev) => ({ ...prev, [catId]: !prev[catId] }));
  };

  const resetToDefault = async () => {
    const defaults = {};
    NOTIFICATION_CATEGORIES.forEach((cat) =>
      cat.items.forEach((item) => {
        defaults[item.key] = true;
      })
    );
    setSettings(defaults);
    setMasterToggle(true);
    await AsyncStorage.setItem("notificationSettings", JSON.stringify(defaults));
  };

  const totalItems = NOTIFICATION_CATEGORIES.reduce(
    (sum, cat) => sum + cat.items.length,
    0
  );
  const enabledCount = Object.values(settings).filter(Boolean).length;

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
        <Text style={styles.headerTitle}>
          {lang === "hi" ? "सूचना सेटिंग्स" : "Notification Settings"}
        </Text>
        <View style={{ width: 40 }} />
      </LinearGradient>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View
          style={[
            styles.masterCard,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <View style={styles.masterRow}>
            <View
              style={[
                styles.masterIcon,
                { backgroundColor: masterToggle ? "#4CAF50" : colors.border },
              ]}
            >
              <Ionicons
                name={masterToggle ? "notifications" : "notifications-off"}
                size={22}
                color="#FFF"
              />
            </View>
            <View style={styles.masterTextWrap}>
              <Text style={[styles.masterLabel, { color: colors.text }]}>
                {lang === "hi" ? "सभी सूचनाएँ सक्षम करें" : "Enable All Notifications"}
              </Text>
              <Text
                style={[styles.masterSub, { color: colors.textSecondary }]}
              >
                {lang === "hi"
                  ? `${enabledCount} / ${totalItems} सूचनाएँ सक्षम`
                  : `${enabledCount} of ${totalItems} notifications enabled`}
              </Text>
            </View>
            <Switch
              value={masterToggle}
              onValueChange={toggleAll}
              trackColor={{ false: colors.border, true: "#4CAF5060" }}
              thumbColor={masterToggle ? "#4CAF50" : "#f4f3f4"}
            />
          </View>
        </View>

        {NOTIFICATION_CATEGORIES.map((cat) => {
          const catAllOn = cat.items.every((i) => settings[i.key]);
          const catEnabled = cat.items.filter((i) => settings[i.key]).length;
          const isExpanded = expanded[cat.id];

          return (
            <View
              key={cat.id}
              style={[
                styles.categoryCard,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}
            >
              <TouchableOpacity
                style={styles.categoryHeader}
                onPress={() => toggleExpanded(cat.id)}
                activeOpacity={0.7}
              >
                <View
                  style={[styles.categoryIcon, { backgroundColor: cat.color + "15" }]}
                >
                  <Ionicons name={cat.icon} size={22} color={cat.color} />
                </View>
                <View style={styles.categoryTextWrap}>
                  <Text style={[styles.categoryName, { color: colors.text }]}>
                    {lang === "hi" ? cat.nameHi : cat.nameEn}
                  </Text>
                  <Text
                    style={[
                      styles.categorySub,
                      { color: colors.textSecondary },
                    ]}
                  >
                    {lang === "hi"
                      ? `${catEnabled} / ${cat.items.length} सक्षम`
                      : `${catEnabled} of ${cat.items.length} enabled`}
                  </Text>
                </View>
                <Switch
                  value={catAllOn}
                  onValueChange={() => toggleCategory(cat.id)}
                  trackColor={{
                    false: colors.border,
                    true: cat.color + "60",
                  }}
                  thumbColor={catAllOn ? cat.color : "#f4f3f4"}
                />
                <Ionicons
                  name={isExpanded ? "chevron-up" : "chevron-down"}
                  size={20}
                  color={colors.textMuted}
                  style={{ marginLeft: 8 }}
                />
              </TouchableOpacity>

              {isExpanded && (
                <View style={styles.itemsWrap}>
                  {cat.items.map((item, idx) => (
                    <View
                      key={item.key}
                      style={[
                        styles.itemRow,
                        {
                          borderTopColor: colors.border,
                          borderTopWidth: idx === 0 ? 0 : 0.5,
                        },
                      ]}
                    >
                      <View
                        style={[
                          styles.itemDot,
                          {
                            backgroundColor: settings[item.key]
                              ? cat.color
                              : colors.textMuted,
                          },
                        ]}
                      />
                      <Text style={[styles.itemName, { color: colors.text }]}>
                        {lang === "hi" ? item.nameHi : item.nameEn}
                      </Text>
                      <Switch
                        value={settings[item.key] || false}
                        onValueChange={() => toggleSetting(item.key)}
                        trackColor={{
                          false: colors.border,
                          true: cat.color + "60",
                        }}
                        thumbColor={
                          settings[item.key] ? cat.color : "#f4f3f4"
                        }
                      />
                    </View>
                  ))}
                </View>
              )}
            </View>
          );
        })}

        <TouchableOpacity
          style={[styles.saveBtn, { backgroundColor: colors.navyBlue }]}
          onPress={() => navigation.goBack()}
          activeOpacity={0.8}
        >
          <Ionicons name="checkmark-circle" size={20} color="#FFF" />
          <Text style={styles.saveBtnText}>
            {lang === "hi" ? "सेटिंग्स सहेजें" : "Save Settings"}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.resetBtn}
          onPress={resetToDefault}
          activeOpacity={0.7}
        >
          <Ionicons
            name="refresh"
            size={16}
            color={colors.textSecondary}
          />
          <Text style={[styles.resetText, { color: colors.textSecondary }]}>
            {lang === "hi" ? "डिफ़ॉल्ट पर रीसेट करें" : "Reset to Default"}
          </Text>
        </TouchableOpacity>

        <Text style={[styles.footer, { color: colors.textMuted }]}>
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
  scrollContent: { paddingBottom: 40 },
  masterCard: {
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
    elevation: 2,
  },
  masterRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  masterIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  masterTextWrap: { flex: 1 },
  masterLabel: { fontSize: 15, fontWeight: "700" },
  masterSub: { fontSize: 12, marginTop: 2 },
  categoryCard: {
    marginHorizontal: 16,
    marginTop: 12,
    borderRadius: 14,
    borderWidth: 1,
    overflow: "hidden",
    elevation: 2,
  },
  categoryHeader: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    gap: 12,
  },
  categoryIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  categoryTextWrap: { flex: 1 },
  categoryName: { fontSize: 14, fontWeight: "700" },
  categorySub: { fontSize: 12, marginTop: 2 },
  itemsWrap: { paddingHorizontal: 14, paddingBottom: 10 },
  itemRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    gap: 10,
  },
  itemDot: { width: 8, height: 8, borderRadius: 4 },
  itemName: { flex: 1, fontSize: 13, fontWeight: "500" },
  saveBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginHorizontal: 16,
    marginTop: 24,
    paddingVertical: 14,
    borderRadius: 14,
    gap: 8,
    elevation: 3,
  },
  saveBtnText: { fontSize: 16, fontWeight: "700", color: "#FFF" },
  resetBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 14,
    gap: 6,
    paddingVertical: 8,
  },
  resetText: { fontSize: 13, fontWeight: "600" },
  footer: {
    fontSize: 12,
    textAlign: "center",
    marginTop: 20,
    marginBottom: 20,
  },
});
