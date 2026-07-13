import React, { useState, useContext } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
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
import * as api from "../api/client";

const STATUS_CONFIG = {
  announced: { color: "#2196F3", icon: "megaphone", labelHi: "घोषित", labelEn: "Announced" },
  upcoming: { color: "#FF9800", icon: "time", labelHi: "आगामी", labelEn: "Upcoming" },
  open: { color: "#4CAF50", icon: "checkmark-circle", labelHi: "खुला है", labelEn: "Open" },
  closing_soon: { color: "#f44336", icon: "alert-circle", labelHi: "बंद होने वाला", labelEn: "Closing Soon" },
  starting_soon: { color: "#FF5722", icon: "rocket", labelHi: "कल शुरू", labelEn: "Starting Tomorrow" },
  completed: { color: "#9E9E9E", icon: "checkmark-done", labelHi: "पूर्ण", labelEn: "Completed" },
  cancelled: { color: "#757575", icon: "close-circle", labelHi: "रद्द", labelEn: "Cancelled" },
};

const EVENT_TYPE_CONFIG = {
  scheme: { color: "#138808", icon: "ribbon", labelHi: "सरकारी योजना", labelEn: "Government Scheme" },
  exam: { color: "#9C27B0", icon: "document-text", labelHi: "परीक्षा", labelEn: "Examination" },
  job: { color: "#2196F3", icon: "briefcase", labelHi: "सरकारी नौकरी", labelEn: "Government Job" },
  result: { color: "#4CAF50", icon: "checkmark-circle", labelHi: "परिणाम", labelEn: "Result" },
  interview: { color: "#E91E63", icon: "people", labelHi: "साक्षात्कार", labelEn: "Interview" },
  holiday: { color: "#FF9800", icon: "gift", labelHi: "अवकाश", labelEn: "Holiday" },
  camp: { color: "#00BCD4", icon: "location", labelHi: "शिविर", labelEn: "Camp" },
  admission: { color: "#795548", icon: "school", labelHi: "प्रवेश", labelEn: "Admission" },
  scholarship: { color: "#FF5722", icon: "cash", labelHi: "छात्रवृत्ति", labelEn: "Scholarship" },
  education: { color: "#3F51B5", icon: "book", labelHi: "शिक्षा", labelEn: "Education" },
  awareness: { color: "#607D8B", icon: "information-circle", labelHi: "जागरूकता", labelEn: "Awareness" },
  other: { color: "#000080", icon: "calendar", labelHi: "अन्य", labelEn: "Other" },
};

function formatDate(dateStr) {
  if (!dateStr) return null;
  try {
    const d = new Date(dateStr + "T00:00:00");
    return d.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", weekday: "long" });
  } catch {
    return dateStr;
  }
}

function daysUntil(dateStr) {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const target = new Date(dateStr + "T00:00:00");
  return Math.ceil((target - now) / (1000 * 60 * 60 * 24));
}

export default function EventDetailScreen({ navigation, route }) {
  const { colors } = useContext(ThemeContext);
  const { lang } = useContext(LanguageContext);
  const { token } = useContext(AuthContext);
  const { event } = route.params;

  const [bookmarked, setBookmarked] = useState(event.is_bookmarked || false);
  const [reminderSet, setReminderSet] = useState(event.reminder_set || false);

  const title = lang === "hi" ? (event.title_hi || event.title) : event.title;
  const description = lang === "hi" ? (event.description_hi || event.description) : event.description;
  const department = lang === "hi" ? (event.department_hi || event.department) : event.department;
  const subType = lang === "hi" ? (event.sub_type_hi || event.sub_type) : event.sub_type;
  const venue = lang === "hi" ? (event.venue_hi || event.venue) : event.venue;
  const eligibility = lang === "hi" ? (event.eligibility_hi || event.eligibility) : event.eligibility;
  const documents = event.documents || [];

  const statusCfg = STATUS_CONFIG[event.status] || STATUS_CONFIG.upcoming;
  const typeCfg = EVENT_TYPE_CONFIG[event.event_type] || EVENT_TYPE_CONFIG.other;
  const eventColor = typeCfg.color;

  const remaining = daysUntil(event.start_date);
  const deadlineRemaining = event.last_date ? daysUntil(event.last_date) : null;

  const toggleBookmark = async () => {
    if (!token) {
      Alert.alert(lang === "hi" ? "लॉगिन करें" : "Login Required", lang === "hi" ? "इवेंट सेव करने के लिए लॉगिन करें" : "Please login to save events");
      return;
    }
    try {
      const res = await api.bookmarkCalendarEvent(event.id, null, reminderSet, token);
      setBookmarked(res.bookmarked);
    } catch {
      Alert.alert(lang === "hi" ? "त्रुटि" : "Error", lang === "hi" ? "काम नहीं हुआ" : "Something went wrong");
    }
  };

  const toggleReminder = async () => {
    if (!token) {
      Alert.alert(lang === "hi" ? "लॉगिन करें" : "Login Required", lang === "hi" ? "रिमाइंडर सेट करने के लिए लॉगिन करें" : "Please login to set reminders");
      return;
    }
    const newReminder = !reminderSet;
    try {
      await api.bookmarkCalendarEvent(event.id, event.start_date, newReminder, token);
      setReminderSet(newReminder);
      Alert.alert(
        newReminder ? (lang === "hi" ? "रिमाइंडर सेट" : "Reminder Set") : (lang === "hi" ? "रिमाइंडर हटाया" : "Reminder Removed"),
        newReminder
          ? (lang === "hi" ? `${formatDate(event.start_date)} को रिमाइंडर मिलेगा` : `You'll be reminded on ${formatDate(event.start_date)}`)
          : (lang === "hi" ? "रिमाइंडर हटा दिया गया" : "Reminder has been removed")
      );
    } catch {}
  };

  const openLink = (url, label) => {
    if (!url) {
      Alert.alert(lang === "hi" ? "लिंक उपलब्ध नहीं" : "Link Not Available", lang === "hi" ? "अभी लिंक उपलब्ध नहीं है" : "Link is not available yet");
      return;
    }
    Linking.openURL(url).catch(() => {
      Alert.alert(lang === "hi" ? "लिंक नहीं खुला" : "Could not open link", lang === "hi" ? `कृपया यह लिंक ब्राउज़र में खोलें:\n${url}` : `Please open this link in a browser:\n${url}`);
    });
  };

  const shareEvent = async () => {
    const text = `${title}\n${formatDate(event.start_date)}\n${department}\n${description?.slice(0, 200) || ""}`;
    await Linking.openURL(`whatsapp://send?text=${encodeURIComponent(text)}`).catch(() => {});
  };

  const InfoRow = ({ icon, label, value, color, onPress }) => (
    <TouchableOpacity style={[styles.infoRow, { borderBottomColor: colors.border }]} onPress={onPress} disabled={!onPress} activeOpacity={onPress ? 0.7 : 1}>
      <View style={[styles.infoIconWrap, { backgroundColor: (color || eventColor) + "15" }]}>
        <Ionicons name={icon} size={18} color={color || eventColor} />
      </View>
      <View style={styles.infoTextWrap}>
        <Text style={[styles.infoLabel, { color: colors.textMuted }]}>{label}</Text>
        <Text style={[styles.infoValue, { color: colors.text }]}>{value}</Text>
      </View>
      {onPress && <Ionicons name="open-outline" size={16} color={colors.textMuted} />}
    </TouchableOpacity>
  );

  return (
    <SafeAreaView edges={["top"]} style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.tricolorStrip}>
        <View style={[styles.stripPart, { backgroundColor: colors.saffron }]} />
        <View style={[styles.stripPart, { backgroundColor: colors.white }]} />
        <View style={[styles.stripPart, { backgroundColor: colors.green }]} />
      </View>

      <LinearGradient colors={[colors.headerGradientStart, colors.headerGradientEnd]} style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={22} color="#FFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>{lang === "hi" ? "इवेंट विवरण" : "Event Details"}</Text>
        <View style={styles.headerRight}>
          <TouchableOpacity style={styles.headerIconBtn} onPress={shareEvent}>
            <Ionicons name="share-social" size={20} color="#FFF" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.headerIconBtn} onPress={toggleBookmark}>
            <Ionicons name={bookmarked ? "bookmark" : "bookmark-outline"} size={20} color={bookmarked ? colors.saffron : "#FFF"} />
          </TouchableOpacity>
        </View>
      </LinearGradient>

      <ScrollView style={styles.scrollArea} showsVerticalScrollIndicator={false}>
        <View style={[styles.heroCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.heroBadges}>
            <View style={[styles.heroBadge, { backgroundColor: eventColor + "18" }]}>
              <Ionicons name={typeCfg.icon} size={14} color={eventColor} />
              <Text style={[styles.heroBadgeText, { color: eventColor }]}>{typeCfg[`label${lang === "hi" ? "Hi" : "En"}`]}</Text>
            </View>
            <View style={[styles.heroBadge, { backgroundColor: statusCfg.color + "18" }]}>
              <Ionicons name={statusCfg.icon} size={14} color={statusCfg.color} />
              <Text style={[styles.heroBadgeText, { color: statusCfg.color }]}>{statusCfg[`label${lang === "hi" ? "Hi" : "En"}`]}</Text>
            </View>
            {event.category && (
              <View style={[styles.heroBadge, { backgroundColor: colors.navyBlue + "15" }]}>
                <Text style={[styles.heroBadgeText, { color: colors.navyBlue }]}>{event.category}</Text>
              </View>
            )}
          </View>

          <Text style={[styles.heroTitle, { color: colors.text }]}>{title}</Text>
          {subType ? <Text style={[styles.heroSubType, { color: colors.textSecondary }]}>{subType}</Text> : null}
        </View>

        {remaining >= 0 && (
          <View style={[styles.countdownCard, { backgroundColor: eventColor + "10", borderColor: eventColor + "30" }]}>
            <Ionicons name="time" size={28} color={eventColor} />
            <View style={styles.countdownInfo}>
              <Text style={[styles.countdownBig, { color: eventColor }]}>
                {remaining === 0 ? (lang === "hi" ? "आज" : "Today") : remaining === 1 ? (lang === "hi" ? "कल" : "Tomorrow") : `${remaining} ${lang === "hi" ? "दिन" : "days"}`}
              </Text>
              <Text style={[styles.countdownSub, { color: eventColor }]}>
                {remaining === 0 ? (lang === "hi" ? "इवेंट आज है" : "Event is today") : (lang === "hi" ? "इवेंट शुरू होने में" : "Until event starts")}
              </Text>
            </View>
            {deadlineRemaining !== null && deadlineRemaining >= 0 && (
              <View style={styles.deadlineInfo}>
                <Text style={[styles.deadlineBig, { color: deadlineRemaining <= 3 ? "#f44336" : "#FF9800" }]}>
                  {deadlineRemaining === 0 ? (lang === "hi" ? "आज" : "Today") : `${deadlineRemaining}d`}
                </Text>
                <Text style={[styles.deadlineSub, { color: deadlineRemaining <= 3 ? "#f44336" : "#FF9800" }]}>
                  {lang === "hi" ? "आखिरी तारीख" : "Deadline"}
                </Text>
              </View>
            )}
          </View>
        )}

        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <InfoRow icon="calendar" label={lang === "hi" ? "शुरुआत तिथि" : "Start Date"} value={formatDate(event.start_date)} />
          {event.end_date && event.end_date !== event.start_date && (
            <InfoRow icon="calendar-outline" label={lang === "hi" ? "समाप्ति तिथि" : "End Date"} value={formatDate(event.end_date)} />
          )}
          {event.last_date && (
            <InfoRow icon="alert-circle" label={lang === "hi" ? "आवेदन की आखिरी तारीख" : "Last Date to Apply"} value={formatDate(event.last_date)} color={deadlineRemaining !== null && deadlineRemaining <= 3 ? "#f44336" : "#FF9800"} />
          )}
          {event.event_time && (
            <InfoRow icon="time-outline" label={lang === "hi" ? "समय" : "Time"} value={event.event_time} />
          )}
          {department ? (
            <InfoRow icon="business-outline" label={lang === "hi" ? "विभाग / संगठन" : "Department / Organization"} value={department} />
          ) : null}
          {event.organization && event.organization !== department && (
            <InfoRow icon="globe-outline" label={lang === "hi" ? "संगठन" : "Organization"} value={event.organization} />
          )}
        </View>

        {description ? (
          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>{lang === "hi" ? "विवरण" : "Description"}</Text>
            <Text style={[styles.descriptionText, { color: colors.textSecondary }]}>{description}</Text>
          </View>
        ) : null}

        {eligibility ? (
          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>{lang === "hi" ? "पात्रता" : "Eligibility"}</Text>
            <View style={styles.eligibilityRow}>
              <Ionicons name="person-checkmark" size={18} color={colors.green} />
              <Text style={[styles.eligibilityText, { color: colors.textSecondary }]}>{eligibility}</Text>
            </View>
          </View>
        ) : null}

        {documents.length > 0 && (
          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>{lang === "hi" ? "जरूरी दस्तावेज" : "Required Documents"}</Text>
            {documents.map((doc, i) => (
              <View key={i} style={styles.docRow}>
                <Ionicons name="document-text-outline" size={16} color={eventColor} />
                <Text style={[styles.docText, { color: colors.text }]}>{typeof doc === "string" ? doc : doc.name || doc}</Text>
              </View>
            ))}
          </View>
        )}

        {venue ? (
          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>{lang === "hi" ? "स्थान / कार्यक्रम स्थल" : "Venue / Location"}</Text>
            <View style={styles.venueRow}>
              <Ionicons name="location" size={20} color={eventColor} />
              <Text style={[styles.venueText, { color: colors.text }]}>{venue}</Text>
            </View>
            {event.latitude && event.longitude && (
              <TouchableOpacity style={[styles.mapBtn, { backgroundColor: eventColor + "15" }]} onPress={() => openLink(`https://www.google.com/maps?q=${event.latitude},${event.longitude}`, "map")}>
                <Ionicons name="map" size={16} color={eventColor} />
                <Text style={[styles.mapBtnText, { color: eventColor }]}>{lang === "hi" ? "मैप पर देखें" : "View on Map"}</Text>
              </TouchableOpacity>
            )}
          </View>
        ) : null}

        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>{lang === "hi" ? "लिंक" : "Links"}</Text>
          {event.official_link && (
            <TouchableOpacity style={[styles.linkBtn, { backgroundColor: colors.navyBlue + "10", borderColor: colors.navyBlue + "30" }]} onPress={() => openLink(event.official_link)}>
              <Ionicons name="globe" size={18} color={colors.navyBlue} />
              <Text style={[styles.linkBtnText, { color: colors.navyBlue }]}>{lang === "hi" ? "अधिकारिक वेबसाइट" : "Official Website"}</Text>
              <Ionicons name="open-outline" size={14} color={colors.navyBlue} />
            </TouchableOpacity>
          )}
          {event.apply_link && (
            <TouchableOpacity style={[styles.linkBtn, { backgroundColor: "#4CAF5010", borderColor: "#4CAF5030" }]} onPress={() => openLink(event.apply_link)}>
              <Ionicons name="paper-plane" size={18} color="#4CAF50" />
              <Text style={[styles.linkBtnText, { color: "#4CAF50" }]}>{lang === "hi" ? "आवेदन करें" : "Apply Now"}</Text>
              <Ionicons name="open-outline" size={14} color="#4CAF50" />
            </TouchableOpacity>
          )}
          {event.result_link && (
            <TouchableOpacity style={[styles.linkBtn, { backgroundColor: "#9C27B010", borderColor: "#9C27B030" }]} onPress={() => openLink(event.result_link)}>
              <Ionicons name="trophy" size={18} color="#9C27B0" />
              <Text style={[styles.linkBtnText, { color: "#9C27B0" }]}>{lang === "hi" ? "परिणाम देखें" : "View Result"}</Text>
              <Ionicons name="open-outline" size={14} color="#9C27B0" />
            </TouchableOpacity>
          )}
          {event.notification_link && (
            <TouchableOpacity style={[styles.linkBtn, { backgroundColor: "#FF980010", borderColor: "#FF980030" }]} onPress={() => openLink(event.notification_link)}>
              <Ionicons name="document" size={18} color="#FF9800" />
              <Text style={[styles.linkBtnText, { color: "#FF9800" }]}>{lang === "hi" ? "अधिसूचना देखें" : "View Notification"}</Text>
              <Ionicons name="open-outline" size={14} color="#FF9800" />
            </TouchableOpacity>
          )}
          {event.source_url && !event.official_link && (
            <TouchableOpacity style={[styles.linkBtn, { backgroundColor: colors.navyBlue + "10", borderColor: colors.navyBlue + "30" }]} onPress={() => openLink(event.source_url)}>
              <Ionicons name="link" size={18} color={colors.navyBlue} />
              <Text style={[styles.linkBtnText, { color: colors.navyBlue }]}>{lang === "hi" ? "स्रोत देखें" : "View Source"}</Text>
              <Ionicons name="open-outline" size={14} color={colors.navyBlue} />
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.actionRow}>
          <TouchableOpacity style={[styles.actionBtn, { backgroundColor: reminderSet ? eventColor : eventColor + "15" }]} onPress={toggleReminder}>
            <Ionicons name={reminderSet ? "notifications" : "notifications-outline"} size={20} color={reminderSet ? "#FFF" : eventColor} />
            <Text style={[styles.actionBtnText, { color: reminderSet ? "#FFF" : eventColor }]}>
              {reminderSet ? (lang === "hi" ? "रिमाइंडर सेट है" : "Reminder Set") : (lang === "hi" ? "रिमाइंडर सेट करें" : "Set Reminder")}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.actionBtn, { backgroundColor: bookmarked ? colors.saffron : colors.saffron + "15" }]} onPress={toggleBookmark}>
            <Ionicons name={bookmarked ? "bookmark" : "bookmark-outline"} size={20} color={bookmarked ? "#FFF" : colors.saffron} />
            <Text style={[styles.actionBtnText, { color: bookmarked ? "#FFF" : colors.saffron }]}>
              {bookmarked ? (lang === "hi" ? "सेव है" : "Saved") : (lang === "hi" ? "सेव करें" : "Save")}
            </Text>
          </TouchableOpacity>
        </View>

        {event.source && (
          <View style={[styles.sourceInfo, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Ionicons name="information-circle-outline" size={14} color={colors.textMuted} />
            <Text style={[styles.sourceText, { color: colors.textMuted }]}>
              {lang === "hi" ? "स्रोत" : "Source"}: {event.source}
              {event.source_updated_at ? ` · ${lang === "hi" ? "अपडेट" : "Updated"}: ${formatDate(event.source_updated_at?.split("T")[0])}` : ""}
            </Text>
          </View>
        )}

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  tricolorStrip: { flexDirection: "row", height: 20 },
  stripPart: { flex: 1 },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 16, paddingVertical: 12 },
  backBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: "rgba(255,255,255,0.2)", alignItems: "center", justifyContent: "center" },
  headerTitle: { flex: 1, fontSize: 16, fontWeight: "700", color: "#FFF", marginHorizontal: 12 },
  headerRight: { flexDirection: "row", gap: 8 },
  headerIconBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: "rgba(255,255,255,0.2)", alignItems: "center", justifyContent: "center" },

  scrollArea: { flex: 1, paddingHorizontal: 12, paddingTop: 12 },

  heroCard: { borderRadius: 14, borderWidth: 1, padding: 16, marginBottom: 12 },
  heroBadges: { flexDirection: "row", flexWrap: "wrap", gap: 6, marginBottom: 12 },
  heroBadge: { flexDirection: "row", alignItems: "center", paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8, gap: 4 },
  heroBadgeText: { fontSize: 11, fontWeight: "700" },
  heroTitle: { fontSize: 18, fontWeight: "800", lineHeight: 24, marginBottom: 4 },
  heroSubType: { fontSize: 13, fontWeight: "600" },

  countdownCard: { flexDirection: "row", alignItems: "center", borderRadius: 12, borderWidth: 1, padding: 14, marginBottom: 12, gap: 12 },
  countdownInfo: { flex: 1 },
  countdownBig: { fontSize: 18, fontWeight: "800" },
  countdownSub: { fontSize: 11, fontWeight: "600" },
  deadlineInfo: { alignItems: "center" },
  deadlineBig: { fontSize: 16, fontWeight: "800" },
  deadlineSub: { fontSize: 9, fontWeight: "600" },

  card: { borderRadius: 12, borderWidth: 1, padding: 14, marginBottom: 12 },
  sectionTitle: { fontSize: 14, fontWeight: "800", marginBottom: 10, textTransform: "uppercase", letterSpacing: 0.3 },
  infoRow: { flexDirection: "row", alignItems: "center", paddingVertical: 10, borderBottomWidth: 1, gap: 10 },
  infoIconWrap: { width: 34, height: 34, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  infoTextWrap: { flex: 1 },
  infoLabel: { fontSize: 10, fontWeight: "600", marginBottom: 1, textTransform: "uppercase" },
  infoValue: { fontSize: 13, fontWeight: "500", lineHeight: 18 },

  descriptionText: { fontSize: 13, lineHeight: 20 },
  eligibilityRow: { flexDirection: "row", alignItems: "flex-start", gap: 10 },
  eligibilityText: { fontSize: 13, lineHeight: 20, flex: 1 },
  docRow: { flexDirection: "row", alignItems: "center", gap: 8, paddingVertical: 6 },
  docText: { fontSize: 13, flex: 1 },
  venueRow: { flexDirection: "row", alignItems: "flex-start", gap: 10, marginBottom: 10 },
  venueText: { fontSize: 13, lineHeight: 20, flex: 1 },
  mapBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", paddingVertical: 10, borderRadius: 8, gap: 6 },
  mapBtnText: { fontSize: 12, fontWeight: "700" },

  linkBtn: { flexDirection: "row", alignItems: "center", paddingVertical: 12, paddingHorizontal: 14, borderRadius: 10, marginBottom: 8, gap: 10, borderWidth: 1 },
  linkBtnText: { flex: 1, fontSize: 13, fontWeight: "700" },

  actionRow: { flexDirection: "row", gap: 10, marginBottom: 12 },
  actionBtn: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", paddingVertical: 14, borderRadius: 10, gap: 8 },
  actionBtnText: { fontSize: 13, fontWeight: "700" },

  sourceInfo: { flexDirection: "row", alignItems: "center", gap: 6, padding: 10, borderRadius: 8, borderWidth: 1, marginBottom: 12 },
  sourceText: { fontSize: 10, flex: 1 },
});
