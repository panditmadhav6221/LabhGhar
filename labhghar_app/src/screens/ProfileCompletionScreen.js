import React, { useState, useEffect, useContext } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { ThemeContext } from "../context/ThemeContext";
import { LanguageContext } from "../context/LanguageContext";
import { AuthContext } from "../context/AuthContext";

const PROFILE_FIELDS = [
  { key: "name", labelHi: "नाम", labelEn: "Name" },
  { key: "email", labelHi: "ईमेल", labelEn: "Email" },
  { key: "phone", labelHi: "फ़ोन", labelEn: "Phone" },
  { key: "gender", labelHi: "लिंग", labelEn: "Gender" },
  { key: "category", labelHi: "श्रेणी", labelEn: "Category" },
  { key: "age", labelHi: "आयु", labelEn: "Age" },
  { key: "state", labelHi: "राज्य", labelEn: "State" },
  { key: "income", labelHi: "आय", labelEn: "Income" },
  { key: "education", labelHi: "शिक्षा", labelEn: "Education" },
  { key: "employment", labelHi: "रोज़गार", labelEn: "Employment" },
];

const RING_SIZE = 180;
const RING_BORDER = 14;

export default function ProfileCompletionScreen({ navigation }) {
  const { colors } = useContext(ThemeContext);
  const { lang } = useContext(LanguageContext);
  const { user } = useContext(AuthContext);

  const [percentage, setPercentage] = useState(0);

  useEffect(() => {
    if (!user) return;
    let filled = 0;
    PROFILE_FIELDS.forEach((field) => {
      if (user[field.key]) filled++;
    });
    const pct = Math.round((filled / PROFILE_FIELDS.length) * 100);
    setPercentage(pct);
  }, [user]);

  const getRingColor = () => {
    if (percentage === 100) return colors.green;
    if (percentage >= 50) return colors.saffron;
    return colors.danger;
  };

  const getMotivation = () => {
    if (percentage === 100) return lang === "hi" ? "Profile complete hai!" : "Profile is complete!";
    if (percentage >= 50) return lang === "hi" ? "Almost there!" : "Almost there!";
    return lang === "hi"
      ? "Profile complete karein schemes ke liye"
      : "Complete profile to access schemes";
  };

  const isFieldFilled = (key) => {
    return user && user[key] ? true : false;
  };

  return (
    <SafeAreaView edges={["top"]} style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar barStyle="light-content" backgroundColor={colors.navyBlue} />

      <LinearGradient colors={[colors.headerGradientStart, colors.headerGradientEnd]} style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          {lang === "hi" ? "प्रोफाइल कम्प्लीशन" : "Profile Completion"}
        </Text>
      </LinearGradient>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={[styles.ringContainer, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={[styles.ringOuter, { borderColor: colors.border }]}>
            <View
              style={[
                styles.ringMiddle,
                {
                  borderColor: getRingColor() + "30",
                },
              ]}
            >
              <View
                style={[
                  styles.ringInner,
                  {
                    borderColor: getRingColor(),
                    borderTopColor: percentage > 0 ? getRingColor() : colors.border,
                    borderRightColor: percentage >= 25 ? getRingColor() : colors.border,
                    borderBottomColor: percentage >= 50 ? getRingColor() : colors.border,
                    borderLeftColor: percentage >= 75 ? getRingColor() : colors.border,
                  },
                ]}
              >
                <Text style={[styles.percentageText, { color: getRingColor() }]}>{percentage}%</Text>
                <Text style={[styles.percentageSub, { color: colors.textMuted }]}>
                  {lang === "hi" ? "पूर्ण" : "Done"}
                </Text>
              </View>
            </View>
          </View>
          <Text style={[styles.motivationText, { color: colors.textSecondary }]}>{getMotivation()}</Text>
        </View>

        <View style={[styles.checklistCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.checklistTitle, { color: colors.text }]}>
            {lang === "hi" ? "जाँच सूची" : "Checklist"}
          </Text>

          {PROFILE_FIELDS.map((field) => {
            const filled = isFieldFilled(field.key);
            return (
              <TouchableOpacity
                key={field.key}
                style={[styles.checklistRow, { borderBottomColor: colors.border }]}
                onPress={() => navigation.navigate("Profile", { openEdit: true })}
                activeOpacity={0.6}
              >
                <View style={[styles.checkIconWrap, { backgroundColor: filled ? colors.green + "15" : colors.danger + "15" }]}>
                  <Ionicons
                    name={filled ? "checkmark-circle" : "close-circle"}
                    size={22}
                    color={filled ? colors.green : colors.danger}
                  />
                </View>
                <Text style={[styles.checklistLabel, { color: colors.text }]}>
                  {lang === "hi" ? field.labelHi : field.labelEn}
                </Text>
                <Ionicons name="chevron-forward" size={16} color={colors.textMuted} />
              </TouchableOpacity>
            );
          })}
        </View>

        <TouchableOpacity
          style={[styles.completeBtn, { backgroundColor: colors.navyBlue }]}
          onPress={() => navigation.navigate("Profile", { openEdit: true })}
          activeOpacity={0.8}
        >
          <Ionicons name="create" size={20} color="#FFF" />
          <Text style={styles.completeBtnText}>
            {lang === "hi" ? "प्रोफाइल कम्प्लीट करें" : "Complete Profile"}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 12,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.15)",
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: { fontSize: 18, fontWeight: "700", color: "#FFFFFF" },
  scrollContent: { padding: 20, paddingBottom: 40 },

  ringContainer: {
    borderRadius: 14,
    padding: 24,
    alignItems: "center",
    borderWidth: 1,
    elevation: 2,
    marginBottom: 20,
  },
  ringOuter: {
    width: RING_SIZE,
    height: RING_SIZE,
    borderRadius: RING_SIZE / 2,
    borderWidth: RING_BORDER,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  ringMiddle: {
    width: RING_SIZE - RING_BORDER * 2 + 8,
    height: RING_SIZE - RING_BORDER * 2 + 8,
    borderRadius: (RING_SIZE - RING_BORDER * 2 + 8) / 2,
    borderWidth: 6,
    alignItems: "center",
    justifyContent: "center",
  },
  ringInner: {
    width: RING_SIZE - RING_BORDER * 2 - 4,
    height: RING_SIZE - RING_BORDER * 2 - 4,
    borderRadius: (RING_SIZE - RING_BORDER * 2 - 4) / 2,
    borderWidth: RING_BORDER,
    alignItems: "center",
    justifyContent: "center",
  },
  percentageText: { fontSize: 40, fontWeight: "800" },
  percentageSub: { fontSize: 12, fontWeight: "600", marginTop: 2 },
  motivationText: { fontSize: 14, fontWeight: "600", textAlign: "center" },

  checklistCard: {
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    elevation: 2,
    marginBottom: 20,
  },
  checklistTitle: { fontSize: 16, fontWeight: "700", marginBottom: 8 },
  checklistRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
    borderBottomWidth: 1,
    gap: 12,
  },
  checkIconWrap: { width: 32, height: 32, borderRadius: 8, alignItems: "center", justifyContent: "center" },
  checklistLabel: { flex: 1, fontSize: 14, fontWeight: "600" },

  completeBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
    borderRadius: 14,
    gap: 10,
    elevation: 4,
  },
  completeBtnText: { color: "#FFF", fontSize: 16, fontWeight: "700" },
});
