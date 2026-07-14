import React, { useState, useContext, useCallback } from "react";
import { useFocusEffect } from "@react-navigation/native";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { ThemeContext } from "../context/ThemeContext";
import { LanguageContext } from "../context/LanguageContext";
import { AuthContext } from "../context/AuthContext";
import * as api from "../api/client";

const MONTHS_EN = ["January","February","March","April","May","June","July","August","September","October","November","December"];
const MONTHS_HI = ["जनवरी","फरवरी","मार्च","अप्रैल","मई","जून","जुलाई","अगस्त","सितंबर","अक्टूबर","नवंबर","दिसंबर"];

const ScholarshipCalendarScreen = ({ navigation }) => {
  const { colors } = useContext(ThemeContext);
  const { lang } = useContext(LanguageContext);
  const { token } = useContext(AuthContext);

  const now = new Date();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      fetchCalendar();
    }, [month, year, token])
  );

  const fetchCalendar = async () => {
    setLoading(true);
    try {
      const data = await api.getScholarshipCalendar(month, year, token);
      setEvents(Array.isArray(data) ? data : []);
    } catch (e) {
      console.log("Calendar error:", e);
    } finally {
      setLoading(false);
    }
  };

  const navigateMonth = (dir) => {
    let m = month + dir;
    let y = year;
    if (m > 12) { m = 1; y++; }
    if (m < 1) { m = 12; y--; }
    setMonth(m);
    setYear(y);
  };

  const getDaysInMonth = (m, y) => new Date(y, m, 0).getDate();
  const getFirstDay = (m, y) => new Date(y, m - 1, 1).getDay();

  const daysInMonth = getDaysInMonth(month, year);
  const firstDay = getFirstDay(month, year);
  const today = new Date();

  const daysArray = [];
  for (let i = 0; i < firstDay; i++) daysArray.push(null);
  for (let i = 1; i <= daysInMonth; i++) daysArray.push(i);

  const getEventsForDay = (day) => {
    if (!day) return [];
    const dateStr = `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    return events.filter((e) => e.date === dateStr);
  };

  const getEventTypeColor = (type) => {
    switch (type) {
      case "deadline": return "#F44336";
      case "opening": return "#4CAF50";
      case "result": return "#2196F3";
      default: return colors.navyBlue;
    }
  };

  const getEventLabel = (type) => {
    switch (type) {
      case "deadline": return lang === "hi" ? "समय सीमा" : "Deadline";
      case "opening": return lang === "hi" ? "शुरू" : "Opens";
      case "result": return lang === "hi" ? "परिणाम" : "Result";
      default: return type;
    }
  };

  const upcomingEvents = events
    .filter((e) => new Date(e.date) >= today)
    .sort((a, b) => new Date(a.date) - new Date(b.date))
    .slice(0, 10);

  return (
    <SafeAreaView edges={["top"]} style={[styles.container, { backgroundColor: colors.background }]}>
      <LinearGradient colors={[colors.headerGradientStart, colors.headerGradientEnd]} style={styles.header}>
        <View style={styles.headerRow}>
          <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={22} color="#FFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>
            {lang === "hi" ? "छात्रवृत्ति कैलेंडर" : "Scholarship Calendar"}
          </Text>
        </View>
      </LinearGradient>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={[styles.monthNav, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <TouchableOpacity onPress={() => navigateMonth(-1)} style={styles.navBtn}>
            <Ionicons name="chevron-back" size={22} color={colors.navyBlue} />
          </TouchableOpacity>
          <Text style={[styles.monthTitle, { color: colors.text }]}>
            {lang === "hi" ? MONTHS_HI[month - 1] : MONTHS_EN[month - 1]} {year}
          </Text>
          <TouchableOpacity onPress={() => navigateMonth(1)} style={styles.navBtn}>
            <Ionicons name="chevron-forward" size={22} color={colors.navyBlue} />
          </TouchableOpacity>
        </View>

        <View style={[styles.calendar, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.weekRow}>
            {["S","M","T","W","T","F","S"].map((d, i) => (
              <Text key={i} style={[styles.weekDay, { color: colors.textMuted }]}>{d}</Text>
            ))}
          </View>
          <View style={styles.daysGrid}>
            {daysArray.map((day, idx) => {
              const dayEvents = getEventsForDay(day);
              const isToday = day === today.getDate() && month === today.getMonth() + 1 && year === today.getFullYear();
              return (
                <View key={idx} style={[styles.dayCell, isToday && { backgroundColor: colors.navyBlue + "20", borderRadius: 8 }]}>
                  {day ? (
                    <>
                      <Text style={[styles.dayNum, { color: isToday ? colors.navyBlue : colors.text }, isToday && { fontWeight: "800" }]}>
                        {day}
                      </Text>
                      {dayEvents.length > 0 ? (
                        <View style={styles.eventDots}>
                          {dayEvents.slice(0, 3).map((e, i) => (
                            <View key={i} style={[styles.eventDot, { backgroundColor: getEventTypeColor(e.type) }]} />
                          ))}
                        </View>
                      ) : null}
                    </>
                  ) : null}
                </View>
              );
            })}
          </View>
        </View>

        <View style={[styles.legend, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: "#F44336" }]} />
            <Text style={[styles.legendText, { color: colors.textSecondary }]}>{lang === "hi" ? "समय सीमा" : "Deadline"}</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: "#4CAF50" }]} />
            <Text style={[styles.legendText, { color: colors.textSecondary }]}>{lang === "hi" ? "शुरू" : "Opens"}</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: "#2196F3" }]} />
            <Text style={[styles.legendText, { color: colors.textSecondary }]}>{lang === "hi" ? "परिणाम" : "Result"}</Text>
          </View>
        </View>

        {loading ? (
          <View style={styles.loadingBox}>
            <ActivityIndicator size="small" color={colors.navyBlue} />
          </View>
        ) : upcomingEvents.length > 0 ? (
          <View style={[styles.eventsSection, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              {lang === "hi" ? "आगामी कार्यक्रम" : "Upcoming Events"}
            </Text>
            {upcomingEvents.map((event, idx) => (
              <TouchableOpacity
                key={idx}
                style={[styles.eventCard, { borderBottomColor: colors.border }]}
                onPress={() => navigation.navigate("ScholarshipDetail", { scholarship: event.scholarship })}
              >
                <View style={[styles.eventTypeBar, { backgroundColor: getEventTypeColor(event.type) }]} />
                <View style={styles.eventInfo}>
                  <Text style={[styles.eventTitle, { color: colors.text }]} numberOfLines={1}>
                    {lang === "hi" ? event.title_hi || event.title : event.title}
                  </Text>
                  <View style={styles.eventMeta}>
                    <View style={[styles.eventTypeBadge, { backgroundColor: getEventTypeColor(event.type) + "18" }]}>
                      <Text style={[styles.eventTypeText, { color: getEventTypeColor(event.type) }]}>
                        {getEventLabel(event.type)}
                      </Text>
                    </View>
                    <Text style={[styles.eventDate, { color: colors.textMuted }]}>{event.date}</Text>
                  </View>
                </View>
                <Ionicons name="chevron-forward" size={16} color={colors.textMuted} />
              </TouchableOpacity>
            ))}
          </View>
        ) : (
          <View style={styles.emptyBox}>
            <Ionicons name="calendar-outline" size={50} color={colors.textMuted} />
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
              {lang === "hi" ? "इस महीने कोई कार्यक्रम नहीं" : "No events this month"}
            </Text>
          </View>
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
  headerTitle: { flex: 1, color: "#fff", fontSize: 18, fontWeight: "800" },
  scrollContent: { padding: 12 },
  monthNav: {
    flexDirection: "row", alignItems: "center", justifyContent: "space-between",
    borderRadius: 12, padding: 12, marginBottom: 12, borderWidth: 1,
  },
  navBtn: { width: 36, height: 36, borderRadius: 18, alignItems: "center", justifyContent: "center" },
  monthTitle: { fontSize: 16, fontWeight: "800" },
  calendar: { borderRadius: 14, padding: 12, marginBottom: 12, borderWidth: 1 },
  weekRow: { flexDirection: "row", marginBottom: 8 },
  weekDay: { flex: 1, textAlign: "center", fontSize: 12, fontWeight: "600" },
  daysGrid: { flexDirection: "row", flexWrap: "wrap" },
  dayCell: {
    width: "14.28%", aspectRatio: 1, alignItems: "center", justifyContent: "center", gap: 2,
  },
  dayNum: { fontSize: 13 },
  eventDots: { flexDirection: "row", gap: 2 },
  eventDot: { width: 4, height: 4, borderRadius: 2 },
  legend: {
    flexDirection: "row", justifyContent: "center", gap: 16,
    borderRadius: 12, padding: 10, marginBottom: 12, borderWidth: 1,
  },
  legendItem: { flexDirection: "row", alignItems: "center", gap: 4 },
  legendDot: { width: 8, height: 8, borderRadius: 4 },
  legendText: { fontSize: 11, fontWeight: "500" },
  loadingBox: { padding: 30, alignItems: "center" },
  eventsSection: { borderRadius: 14, padding: 14, borderWidth: 1 },
  sectionTitle: { fontSize: 15, fontWeight: "700", marginBottom: 12 },
  eventCard: {
    flexDirection: "row", alignItems: "center", paddingVertical: 10, borderBottomWidth: 0.5, gap: 10,
  },
  eventTypeBar: { width: 4, height: 40, borderRadius: 2 },
  eventInfo: { flex: 1 },
  eventTitle: { fontSize: 13, fontWeight: "600", marginBottom: 4 },
  eventMeta: { flexDirection: "row", alignItems: "center", gap: 8 },
  eventTypeBadge: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6 },
  eventTypeText: { fontSize: 10, fontWeight: "700" },
  eventDate: { fontSize: 11 },
  emptyBox: { alignItems: "center", paddingVertical: 40, gap: 10 },
  emptyText: { fontSize: 13 },
});

export default ScholarshipCalendarScreen;
