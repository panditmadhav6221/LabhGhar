import React, { useState, useContext, useCallback } from "react";
import { useFocusEffect } from "@react-navigation/native";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { ThemeContext } from "../context/ThemeContext";
import { LanguageContext } from "../context/LanguageContext";
import { AuthContext } from "../context/AuthContext";
import * as api from "../api/client";

const PROGRESS_STEPS = [
  { key: "documents_ready", labelHi: "दस्तावेज़ तैयार", labelEn: "Documents Ready", icon: "document-text", color: "#4CAF50" },
  { key: "application_started", labelHi: "आवेदन शुरू", labelEn: "Application Started", icon: "create", color: "#2196F3" },
  { key: "submitted", labelHi: "जमा किया", labelEn: "Submitted", icon: "paper-plane", color: "#9C27B0" },
  { key: "under_verification", labelHi: "सत्यापन जारी", labelEn: "Under Verification", icon: "search", color: "#FF9800" },
  { key: "approved", labelHi: "स्वीकृत", labelEn: "Approved", icon: "checkmark-circle", color: "#4CAF50" },
  { key: "scholarship_released", labelHi: "छात्रवृत्ति जारी", labelEn: "Scholarship Released", icon: "cash", color: "#00BCD4" },
];

const ScholarshipProgressScreen = ({ navigation }) => {
  const { colors } = useContext(ThemeContext);
  const { lang } = useContext(LanguageContext);
  const { token } = useContext(AuthContext);

  const [progressList, setProgressList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);

  useFocusEffect(
    useCallback(() => {
      fetchProgress();
    }, [token])
  );

  const fetchProgress = async () => {
    try {
      const data = await api.getScholarshipProgress(token);
      setProgressList(Array.isArray(data) ? data : []);
    } catch (e) {
      console.log("Progress error:", e);
    } finally {
      setLoading(false);
    }
  };

  const toggleStep = async (scholarshipId, stepKey) => {
    setUpdatingId(scholarshipId + stepKey);
    try {
      const item = progressList.find((p) => p.id === scholarshipId);
      const currentVal = item?.progress?.[stepKey] || false;
      await api.updateScholarshipProgress({
        scholarship_id: scholarshipId,
        [stepKey]: !currentVal,
      }, token);
      await fetchProgress();
    } catch (e) {
      console.log("Update error:", e);
    } finally {
      setUpdatingId(null);
    }
  };

  const getCompletedCount = (progress) => {
    return PROGRESS_STEPS.filter((step) => progress?.[step.key]).length;
  };

  const getProgressPercent = (progress) => {
    const completed = getCompletedCount(progress);
    return Math.round((completed / PROGRESS_STEPS.length) * 100);
  };

  if (loading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={colors.navyBlue} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView edges={["top"]} style={[styles.container, { backgroundColor: colors.background }]}>
      <LinearGradient colors={[colors.headerGradientStart, colors.headerGradientEnd]} style={styles.header}>
        <View style={styles.headerRow}>
          <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={22} color="#FFF" />
          </TouchableOpacity>
          <View style={styles.headerTitleWrap}>
            <Text style={styles.headerTitle}>
              {lang === "hi" ? "आवेदन ट्रैकर" : "Application Tracker"}
            </Text>
            <Text style={styles.headerSub}>{progressList.length} {lang === "hi" ? "छात्रवृत्ति" : "scholarships"}</Text>
          </View>
        </View>
      </LinearGradient>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {progressList.length === 0 ? (
          <View style={styles.emptyBox}>
            <Ionicons name="trending-up-outline" size={60} color={colors.textMuted} />
            <Text style={[styles.emptyTitle, { color: colors.text }]}>
              {lang === "hi" ? "कोई आवेदन ट्रैक नहीं" : "No applications tracked"}
            </Text>
            <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>
              {lang === "hi" ? "छात्रवृत्ति विवरण में जाकर ट्रैकिंग शुरू करें" : "Start tracking from scholarship details"}
            </Text>
          </View>
        ) : (
          progressList.map((item) => {
            const progress = item.progress || {};
            const percent = getProgressPercent(progress);
            const completed = getCompletedCount(progress);

            return (
              <TouchableOpacity
                key={item.id}
                style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}
                onPress={() => navigation.navigate("ScholarshipDetail", { scholarship: item })}
                activeOpacity={0.7}
              >
                <View style={styles.cardHeader}>
                  <Text style={[styles.cardTitle, { color: colors.text }]} numberOfLines={2}>
                    {lang === "hi" ? item.name_hi || item.name_en : item.name_en}
                  </Text>
                  <Text style={[styles.cardPercent, { color: percent === 100 ? colors.green : colors.navyBlue }]}>
                    {percent}%
                  </Text>
                </View>

                <View style={[styles.progressBar, { backgroundColor: colors.border }]}>
                  <View style={[styles.progressFill, { width: `${percent}%`, backgroundColor: percent === 100 ? colors.green : colors.navyBlue }]} />
                </View>

                <Text style={[styles.stepCount, { color: colors.textMuted }]}>
                  {completed}/{PROGRESS_STEPS.length} {lang === "hi" ? "चरण पूरे" : "steps done"}
                </Text>

                <View style={styles.stepsGrid}>
                  {PROGRESS_STEPS.map((step) => {
                    const isDone = progress[step.key] || false;
                    return (
                      <TouchableOpacity
                        key={step.key}
                        style={[styles.stepItem, isDone && { backgroundColor: step.color + "15", borderColor: step.color }]}
                        onPress={() => toggleStep(item.id, step.key)}
                        disabled={updatingId === item.id + step.key}
                      >
                        {updatingId === item.id + step.key ? (
                          <ActivityIndicator size="small" color={colors.navyBlue} />
                        ) : (
                          <Ionicons
                            name={isDone ? "checkmark-circle" : "ellipse-outline"}
                            size={18}
                            color={isDone ? step.color : colors.textMuted}
                          />
                        )}
                        <Text style={[styles.stepLabel, { color: isDone ? step.color : colors.textSecondary }]} numberOfLines={1}>
                          {lang === "hi" ? step.labelHi : step.labelEn}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </TouchableOpacity>
            );
          })
        )}
        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingTop: 0, paddingBottom: 12 },
  backButton: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: "rgba(255,255,255,0.15)",
    alignItems: "center", justifyContent: "center",
  },
  headerRow: {
    flexDirection: "row", alignItems: "center",
    paddingHorizontal: 16, paddingTop: 8, gap: 10,
  },
  headerTitleWrap: { flex: 1 },
  headerTitle: { color: "#fff", fontSize: 18, fontWeight: "800" },
  headerSub: { color: "rgba(255,255,255,0.7)", fontSize: 11 },
  centered: { flex: 1, justifyContent: "center", alignItems: "center" },
  scrollContent: { padding: 12 },
  emptyBox: { alignItems: "center", paddingVertical: 60, gap: 12 },
  emptyTitle: { fontSize: 16, fontWeight: "700" },
  emptySubtitle: { fontSize: 13, textAlign: "center" },
  card: { borderRadius: 14, padding: 14, marginBottom: 12, borderWidth: 1 },
  cardHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 },
  cardTitle: { flex: 1, fontSize: 14, fontWeight: "700", marginRight: 8 },
  cardPercent: { fontSize: 18, fontWeight: "800" },
  progressBar: { height: 6, borderRadius: 3, marginBottom: 8, overflow: "hidden" },
  progressFill: { height: "100%", borderRadius: 3 },
  stepCount: { fontSize: 11, marginBottom: 10 },
  stepsGrid: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  stepItem: {
    flexDirection: "row", alignItems: "center", gap: 4,
    paddingHorizontal: 8, paddingVertical: 6, borderRadius: 8, borderWidth: 1,
    borderColor: "transparent", minWidth: "48%",
  },
  stepLabel: { fontSize: 11, fontWeight: "500", flex: 1 },
});

export default ScholarshipProgressScreen;
