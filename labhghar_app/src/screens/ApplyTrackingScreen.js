import React, { useState, useEffect, useContext, useCallback } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  Alert,
  TextInput,
  Modal,
  RefreshControl,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { ThemeContext } from "../context/ThemeContext";
import { LanguageContext } from "../context/LanguageContext";
import { AuthContext } from "../context/AuthContext";
import { getApplications, addApplication, updateApplication, deleteApplication } from "../api/client";

const STATUS_OPTIONS = ["applied", "pending", "approved", "rejected"];

const STATUS_CONFIG = {
  applied: { color: "#2196F3", labelHi: "Applied", labelEn: "Applied", icon: "paper-plane" },
  pending: { color: "#FF9800", labelHi: "Pending", labelEn: "Pending", icon: "time" },
  approved: { color: "#4CAF50", labelHi: "Approved", labelEn: "Approved", icon: "checkmark-circle" },
  rejected: { color: "#F44336", labelHi: "Rejected", labelEn: "Rejected", icon: "close-circle" },
};

export default function ApplyTrackingScreen({ navigation }) {
  const { colors } = useContext(ThemeContext);
  const { lang } = useContext(LanguageContext);
  const { token } = useContext(AuthContext);

  const [trackedSchemes, setTrackedSchemes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newSchemeName, setNewSchemeName] = useState("");
  const [newSchemeNotes, setNewSchemeNotes] = useState("");

  useEffect(() => {
    loadApplications();
  }, []);

  const loadApplications = async () => {
    try {
      setLoading(true);
      const data = await getApplications(token);
      setTrackedSchemes(data);
    } catch (e) {
      console.log("Load applications error:", e);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    loadApplications();
    setTimeout(() => setRefreshing(false), 800);
  }, []);

  const addScheme = async () => {
    const trimmed = newSchemeName.trim();
    if (!trimmed) {
      Alert.alert(
        lang === "hi" ? "Naam Zaroori" : "Name Required",
        lang === "hi" ? "Scheme ka naam daalein" : "Please enter scheme name"
      );
      return;
    }
    try {
      await addApplication({ scheme_name: trimmed, notes: newSchemeNotes.trim(), status: "applied" }, token);
      setShowAddModal(false);
      setNewSchemeName("");
      setNewSchemeNotes("");
      loadApplications();
    } catch (e) {
      Alert.alert("Error", e.message);
    }
  };

  const cycleStatus = async (id) => {
    const item = trackedSchemes.find((s) => s.id === id);
    if (!item) return;
    const currentIndex = STATUS_OPTIONS.indexOf(item.status);
    const nextStatus = STATUS_OPTIONS[(currentIndex + 1) % STATUS_OPTIONS.length];
    try {
      await updateApplication(id, { status: nextStatus }, token);
      loadApplications();
    } catch (e) {
      console.log("Status update error:", e);
    }
  };

  const removeScheme = (id) => {
    Alert.alert(
      lang === "hi" ? "Hatayein?" : "Remove?",
      lang === "hi" ? "Is tracking ko hata denge" : "This tracking will be removed",
      [
        { text: lang === "hi" ? "Nahi" : "Cancel", style: "cancel" },
        {
          text: lang === "hi" ? "Haan" : "Yes",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteApplication(id, token);
              loadApplications();
            } catch (e) {
              console.log("Delete error:", e);
            }
          },
        },
      ]
    );
  };

  const formatDate = (isoString) => {
    const d = new Date(isoString);
    const day = String(d.getDate()).padStart(2, "0");
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const year = d.getFullYear();
    return `${day}/${month}/${year}`;
  };

  const getCounts = () => {
    const counts = { total: trackedSchemes.length, applied: 0, pending: 0, approved: 0, rejected: 0 };
    trackedSchemes.forEach((s) => {
      if (counts[s.status] !== undefined) counts[s.status]++;
    });
    return counts;
  };

  const counts = getCounts();

  return (
    <SafeAreaView edges={["top"]} style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar barStyle="light-content" backgroundColor={colors.navyBlue} />
      <View style={styles.tricolorStrip}>
        <View style={[styles.stripPart, { backgroundColor: colors.saffron }]} />
        <View style={[styles.stripPart, { backgroundColor: colors.white }]} />
        <View style={[styles.stripPart, { backgroundColor: colors.green }]} />
      </View>
      <LinearGradient colors={[colors.headerGradientStart, colors.headerGradientEnd]} style={styles.header}>
        <View style={styles.headerRow}>
          <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={24} color="#FFF" />
          </TouchableOpacity>
          <View style={{ flex: 1 }}>
            <Text style={styles.headerTitle}>
              {lang === "hi" ? "Apply Tracker" : "Apply Tracker"}
            </Text>
            <Text style={styles.headerSub}>
              {trackedSchemes.length} {lang === "hi" ? "schemes tracked" : "schemes tracked"}
            </Text>
          </View>
        </View>
      </LinearGradient>

      {trackedSchemes.length > 0 && (
        <View style={[styles.statsBar, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
          <View style={styles.statItem}>
            <Text style={[styles.statCount, { color: colors.text }]}>{counts.total}</Text>
            <Text style={[styles.statLabel, { color: colors.textMuted }]}>
              {lang === "hi" ? "Total" : "Total"}
            </Text>
          </View>
          <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
          <View style={styles.statItem}>
            <Text style={[styles.statCount, { color: "#2196F3" }]}>{counts.applied}</Text>
            <Text style={[styles.statLabel, { color: colors.textMuted }]}>
              {lang === "hi" ? "Applied" : "Applied"}
            </Text>
          </View>
          <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
          <View style={styles.statItem}>
            <Text style={[styles.statCount, { color: "#FF9800" }]}>{counts.pending}</Text>
            <Text style={[styles.statLabel, { color: colors.textMuted }]}>
              {lang === "hi" ? "Pending" : "Pending"}
            </Text>
          </View>
          <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
          <View style={styles.statItem}>
            <Text style={[styles.statCount, { color: "#4CAF50" }]}>{counts.approved}</Text>
            <Text style={[styles.statLabel, { color: colors.textMuted }]}>
              {lang === "hi" ? "Approved" : "Approved"}
            </Text>
          </View>
          <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
          <View style={styles.statItem}>
            <Text style={[styles.statCount, { color: "#F44336" }]}>{counts.rejected}</Text>
            <Text style={[styles.statLabel, { color: colors.textMuted }]}>
              {lang === "hi" ? "Rejected" : "Rejected"}
            </Text>
          </View>
        </View>
      )}

      <ScrollView
        contentContainerStyle={trackedSchemes.length === 0 ? styles.emptyList : styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[colors.navyBlue]} tintColor={colors.navyBlue} />
        }
      >
        {loading ? (
          <View style={styles.emptyList}>
            <Text style={{ color: colors.textMuted }}>{lang === "hi" ? "लोड हो रहा है..." : "Loading..."}</Text>
          </View>
        ) : trackedSchemes.length === 0 ? (
          <View style={styles.emptyWrap}>
            <Ionicons name="clipboard-outline" size={72} color={colors.textMuted} />
            <Text style={[styles.emptyTitle, { color: colors.text }]}>
              {lang === "hi" ? "Koi Tracking Nahi" : "No Tracking Yet"}
            </Text>
            <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>
              {lang === "hi"
                ? "Applied schemes ki tracking shuru karein"
                : "Start tracking your applied schemes"}
            </Text>
            <TouchableOpacity
              style={[styles.emptyAddBtn, { backgroundColor: colors.navyBlue }]}
              onPress={() => setShowAddModal(true)}
              activeOpacity={0.8}
            >
              <Ionicons name="add" size={20} color="#FFF" />
              <Text style={styles.emptyAddBtnText}>
                {lang === "hi" ? "Add Karein" : "Add Scheme"}
              </Text>
            </TouchableOpacity>
          </View>
        ) : (
          trackedSchemes.map((item) => {
            const statusConf = STATUS_CONFIG[item.status] || STATUS_CONFIG.applied;
            return (
              <View key={item.id} style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <View style={styles.cardTop}>
                  <View style={[styles.schemeIconWrap, { backgroundColor: statusConf.color + "15" }]}>
                    <Ionicons name={statusConf.icon} size={22} color={statusConf.color} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.schemeName, { color: colors.text }]} numberOfLines={2}>
                      {item.schemeName}
                    </Text>
                    <Text style={[styles.appliedDate, { color: colors.textMuted }]}>
                      <Ionicons name="calendar-outline" size={11} color={colors.textMuted} />{" "}
                      {lang === "hi" ? "Applied:" : "Applied:"} {formatDate(item.appliedDate)}
                    </Text>
                  </View>
                  <View style={[styles.statusBadge, { backgroundColor: statusConf.color + "18" }]}>
                    <Text style={[styles.statusText, { color: statusConf.color }]}>
                      {lang === "hi" ? statusConf.labelHi : statusConf.labelEn}
                    </Text>
                  </View>
                </View>

                {item.notes ? (
                  <View style={[styles.notesWrap, { backgroundColor: colors.background }]}>
                    <Ionicons name="chatbubble-ellipses-outline" size={13} color={colors.textMuted} />
                    <Text style={[styles.notesText, { color: colors.textSecondary }]} numberOfLines={3}>
                      {item.notes}
                    </Text>
                  </View>
                ) : null}

                <View style={styles.cardActions}>
                  <TouchableOpacity
                    style={[styles.statusBtn, { backgroundColor: statusConf.color + "15" }]}
                    onPress={() => cycleStatus(item.id)}
                    activeOpacity={0.7}
                  >
                    <Ionicons name="refresh" size={15} color={statusConf.color} />
                    <Text style={[styles.statusBtnText, { color: statusConf.color }]}>
                      {lang === "hi" ? "Status Badlein" : "Update Status"}
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.removeBtn, { borderColor: "#F4433640" }]}
                    onPress={() => removeScheme(item.id)}
                    activeOpacity={0.7}
                  >
                    <Ionicons name="trash-outline" size={15} color="#F44336" />
                    <Text style={styles.removeBtnText}>
                      {lang === "hi" ? "Hatayein" : "Remove"}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            );
          })
        )}
      </ScrollView>

      <TouchableOpacity
        style={styles.fab}
        onPress={() => setShowAddModal(true)}
        activeOpacity={0.8}
      >
        <LinearGradient colors={[colors.headerGradientStart, colors.headerGradientEnd]} style={styles.fabGradient}>
          <Ionicons name="add" size={28} color="#FFF" />
        </LinearGradient>
      </TouchableOpacity>

      <Modal visible={showAddModal} animationType="slide" transparent onRequestClose={() => setShowAddModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.card }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.text }]}>
                {lang === "hi" ? "Scheme Add Karein" : "Add Scheme Tracking"}
              </Text>
              <TouchableOpacity onPress={() => { setShowAddModal(false); setNewSchemeName(""); setNewSchemeNotes(""); }}>
                <Ionicons name="close" size={24} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <Text style={[styles.inputLabel, { color: colors.text }]}>
              {lang === "hi" ? "Scheme Ka Naam *" : "Scheme Name *"}
            </Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.background, color: colors.text, borderColor: colors.border }]}
              placeholder={lang === "hi" ? "Jaise: PM Kisan, Ujjwala..." : "e.g. PM Kisan, Ujjwala..."}
              placeholderTextColor={colors.textMuted}
              value={newSchemeName}
              onChangeText={setNewSchemeName}
              autoFocus
            />

            <Text style={[styles.inputLabel, { color: colors.text }]}>
              {lang === "hi" ? "Notes (Optional)" : "Notes (Optional)"}
            </Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.background, color: colors.text, borderColor: colors.border, height: 80, textAlignVertical: "top" }]}
              placeholder={lang === "hi" ? "Application number, reference id..." : "Application number, reference id..."}
              placeholderTextColor={colors.textMuted}
              value={newSchemeNotes}
              onChangeText={setNewSchemeNotes}
              multiline
            />

            <TouchableOpacity style={styles.addBtn} onPress={addScheme} activeOpacity={0.8}>
              <LinearGradient colors={[colors.headerGradientStart, colors.headerGradientEnd]} style={styles.addBtnGradient}>
                <Ionicons name="add-circle" size={20} color="#FFF" />
                <Text style={styles.addBtnText}>
                  {lang === "hi" ? "Track Shuru Karein" : "Start Tracking"}
                </Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  tricolorStrip: { flexDirection: "row", height: 24 },
  stripPart: { flex: 1 },
  header: {
    paddingTop: 0,
    paddingBottom: 14,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingTop: 8,
    gap: 12,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(255,255,255,0.15)",
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: { color: "#FFF", fontSize: 20, fontWeight: "800" },
  headerSub: { color: "rgba(255,255,255,0.7)", fontSize: 12, marginTop: 2 },
  statsBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  statItem: { alignItems: "center", flex: 1 },
  statCount: { fontSize: 18, fontWeight: "800" },
  statLabel: { fontSize: 10, fontWeight: "600", marginTop: 2 },
  statDivider: { width: 1, height: 28 },
  listContent: { padding: 16, paddingBottom: 100 },
  emptyList: { flex: 1, justifyContent: "center", alignItems: "center" },
  emptyWrap: { alignItems: "center", paddingVertical: 60, paddingHorizontal: 32 },
  emptyTitle: { fontSize: 18, fontWeight: "700", marginTop: 16 },
  emptySubtitle: { fontSize: 13, marginTop: 8, textAlign: "center", lineHeight: 18 },
  emptyAddBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
    marginTop: 24,
  },
  emptyAddBtnText: { color: "#FFF", fontSize: 14, fontWeight: "700" },
  card: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    marginBottom: 12,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
  },
  cardTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  schemeIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  schemeName: { fontSize: 15, fontWeight: "700", lineHeight: 20 },
  appliedDate: { fontSize: 11, marginTop: 3 },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
  },
  statusText: { fontSize: 11, fontWeight: "700" },
  notesWrap: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 6,
    marginTop: 10,
    padding: 10,
    borderRadius: 10,
  },
  notesText: { fontSize: 12, flex: 1, lineHeight: 17 },
  cardActions: {
    flexDirection: "row",
    marginTop: 12,
    gap: 10,
  },
  statusBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 10,
    borderRadius: 10,
    gap: 6,
  },
  statusBtnText: { fontSize: 12, fontWeight: "700" },
  removeBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 10,
    borderWidth: 1,
    gap: 6,
  },
  removeBtnText: { fontSize: 12, fontWeight: "600", color: "#F44336" },
  fab: { position: "absolute", bottom: 30, right: 20 },
  fabGradient: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: "center",
    justifyContent: "center",
    elevation: 6,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
  },
  modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "flex-end" },
  modalContent: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  modalTitle: { fontSize: 20, fontWeight: "bold" },
  inputLabel: { fontSize: 14, fontWeight: "600", marginBottom: 8, marginTop: 10 },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    marginBottom: 4,
  },
  addBtn: { marginTop: 16, borderRadius: 14, overflow: "hidden" },
  addBtnGradient: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
    borderRadius: 14,
    gap: 8,
  },
  addBtnText: { color: "#FFF", fontSize: 16, fontWeight: "bold" },
});
