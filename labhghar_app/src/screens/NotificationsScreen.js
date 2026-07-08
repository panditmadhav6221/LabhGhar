import React, { useContext, useCallback } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  StatusBar,
  RefreshControl,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { ThemeContext } from "../context/ThemeContext";
import { LanguageContext } from "../context/LanguageContext";
import { NotificationsContext } from "../context/NotificationsContext";

const TYPE_CONFIG = {
  scheme: { icon: "ribbon", color: "#4CAF50", labelHi: "योजना", labelEn: "Scheme" },
  govt_update: { icon: "newspaper", color: "#2196F3", labelHi: "सरकारी अपडेट", labelEn: "Govt Update" },
  general: { icon: "information-circle", color: "#9C27B0", labelHi: "सामान्य", labelEn: "General" },
};

function timeAgo(dateStr, lang) {
  if (!dateStr) return "";
  const now = Date.now();
  const then = new Date(dateStr).getTime();
  const diff = Math.floor((now - then) / 1000);
  if (diff < 60) return lang === "hi" ? "अभी" : "Just now";
  if (diff < 3600) {
    const m = Math.floor(diff / 60);
    return lang === "hi" ? `${m} मिनट पहले` : `${m}m ago`;
  }
  if (diff < 86400) {
    const h = Math.floor(diff / 3600);
    return lang === "hi" ? `${h} घंटे पहले` : `${h}h ago`;
  }
  const d = Math.floor(diff / 86400);
  if (d < 7) return lang === "hi" ? `${d} दिन पहले` : `${d}d ago`;
  const w = Math.floor(d / 7);
  if (w < 4) return lang === "hi" ? `${w} हफ्ते पहले` : `${w}w ago`;
  const mo = Math.floor(d / 30);
  return lang === "hi" ? `${mo} महीने पहले` : `${mo}mo ago`;
}

export default function NotificationsScreen({ navigation }) {
  const { colors } = useContext(ThemeContext);
  const { lang } = useContext(LanguageContext);
  const { notifications, unreadCount, loading, fetchNotifications, markRead, markAllRead, deleteNotif } =
    useContext(NotificationsContext);

  const onRefresh = useCallback(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  const handlePress = (item) => {
    if (!item.is_read) markRead(item.id);
    if (item.type === "scheme" && item.reference_id) {
      navigation.navigate("SchemeDetail", { schemeId: item.reference_id });
    } else if (item.type === "govt_update") {
      navigation.navigate("GovtUpdates");
    }
  };

  const handleDelete = (item) => {
    Alert.alert(
      lang === "hi" ? "Notification delete karein?" : "Delete notification?",
      lang === "hi" ? "Yeh notification hata dega" : "This will remove the notification",
      [
        { text: lang === "hi" ? "Nahi" : "Cancel", style: "cancel" },
        { text: lang === "hi" ? "Haan" : "Delete", style: "destructive", onPress: () => deleteNotif(item.id) },
      ]
    );
  };

  const renderItem = ({ item }) => {
    const config = TYPE_CONFIG[item.type] || TYPE_CONFIG.general;
    return (
      <TouchableOpacity
        style={[
          styles.notifCard,
          {
            backgroundColor: colors.card,
            borderColor: colors.border,
            borderLeftColor: item.is_read ? colors.border : config.color,
            borderLeftWidth: item.is_read ? 1 : 4,
          },
        ]}
        onPress={() => handlePress(item)}
        onLongPress={() => handleDelete(item)}
        activeOpacity={0.7}
      >
        <View style={[styles.notifIconWrap, { backgroundColor: config.color + "15" }]}>
          <Ionicons name={config.icon} size={22} color={config.color} />
        </View>
        <View style={styles.notifContent}>
          <View style={styles.notifTitleRow}>
            {!item.is_read && <View style={[styles.unreadDot, { backgroundColor: config.color }]} />}
            <Text
              style={[styles.notifTitle, { color: colors.text }]}
              numberOfLines={1}
            >
              {lang === "hi" ? item.title_hi || item.title : item.title}
            </Text>
          </View>
          <Text style={[styles.notifMessage, { color: colors.textSecondary }]} numberOfLines={2}>
            {lang === "hi" ? item.message_hi || item.message : item.message}
          </Text>
          <View style={styles.notifMeta}>
            <View style={[styles.typeBadge, { backgroundColor: config.color + "15" }]}>
              <Text style={[styles.typeBadgeText, { color: config.color }]}>
                {lang === "hi" ? config.labelHi : config.labelEn}
              </Text>
            </View>
            <Text style={[styles.timeAgo, { color: colors.textMuted }]}>
              {timeAgo(item.created_at, lang)}
            </Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <View style={[styles.emptyIconWrap, { backgroundColor: colors.navyBlue + "10" }]}>
        <Ionicons name="notifications-off-outline" size={60} color={colors.textMuted} />
      </View>
      <Text style={[styles.emptyTitle, { color: colors.text }]}>
        {lang === "hi" ? "Koi notification nahi" : "No notifications yet"}
      </Text>
      <Text style={[styles.emptySub, { color: colors.textSecondary }]}>
        {lang === "hi"
          ? "Nayi schemes aur updates ki jaankari yahan dikhegi"
          : "Updates about new schemes and govt news will appear here"}
      </Text>
    </View>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={["top"]}>
      <StatusBar barStyle="light-content" backgroundColor={colors.navyBlue} />
      <LinearGradient colors={[colors.headerGradientStart, colors.headerGradientEnd]} style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#FFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          {lang === "hi" ? "Notifications" : "Notifications"}
        </Text>
        {unreadCount > 0 && (
          <TouchableOpacity onPress={markAllRead} style={styles.markAllBtn}>
            <Text style={styles.markAllText}>
              {lang === "hi" ? "Sab padha" : "Read all"}
            </Text>
          </TouchableOpacity>
        )}
        {unreadCount === 0 && <View style={{ width: 60 }} />}
      </LinearGradient>

      {unreadCount > 0 && (
        <View style={[styles.badgeBar, { backgroundColor: colors.navyBlue + "10" }]}>
          <Ionicons name="notifications" size={16} color={colors.navyBlue} />
          <Text style={[styles.badgeBarText, { color: colors.navyBlue }]}>
            {lang === "hi"
              ? `${unreadCount} nayi notification${unreadCount > 1 ? "e" : ""}`
              : `${unreadCount} new notification${unreadCount > 1 ? "s" : ""}`}
          </Text>
        </View>
      )}

      <FlatList
        data={notifications}
        keyExtractor={(item) => String(item.id)}
        renderItem={renderItem}
        contentContainerStyle={notifications.length === 0 ? styles.emptyList : styles.listContent}
        ListEmptyComponent={!loading ? renderEmpty : null}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={onRefresh} colors={[colors.navyBlue]} />}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 16, paddingVertical: 14 },
  backBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: "rgba(255,255,255,0.2)", alignItems: "center", justifyContent: "center" },
  headerTitle: { fontSize: 18, fontWeight: "bold", color: "#FFF" },
  markAllBtn: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8, backgroundColor: "rgba(255,255,255,0.2)" },
  markAllText: { fontSize: 12, fontWeight: "600", color: "#FFF" },
  badgeBar: { flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 16, paddingVertical: 10 },
  badgeBarText: { fontSize: 13, fontWeight: "600" },
  listContent: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 20 },
  emptyList: { flex: 1, justifyContent: "center", alignItems: "center" },
  notifCard: { flexDirection: "row", borderRadius: 14, borderWidth: 1, padding: 14, marginBottom: 10, gap: 12 },
  notifIconWrap: { width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center" },
  notifContent: { flex: 1, gap: 6 },
  notifTitleRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  unreadDot: { width: 8, height: 8, borderRadius: 4 },
  notifTitle: { fontSize: 14, fontWeight: "700", flex: 1 },
  notifMessage: { fontSize: 13, lineHeight: 18 },
  notifMeta: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 2 },
  typeBadge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 },
  typeBadgeText: { fontSize: 11, fontWeight: "600" },
  timeAgo: { fontSize: 11 },
  emptyContainer: { alignItems: "center", gap: 12, paddingHorizontal: 40 },
  emptyIconWrap: { width: 100, height: 100, borderRadius: 50, alignItems: "center", justifyContent: "center", marginBottom: 8 },
  emptyTitle: { fontSize: 18, fontWeight: "bold" },
  emptySub: { fontSize: 14, textAlign: "center", lineHeight: 20 },
});
