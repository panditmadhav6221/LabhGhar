import React, { useState, useEffect, useCallback, useRef, useContext } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  StatusBar,
  TextInput,
  RefreshControl,
  ActivityIndicator,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { ThemeContext } from "../context/ThemeContext";
import { LanguageContext } from "../context/LanguageContext";
import { AuthContext } from "../context/AuthContext";
import * as api from "../api/client";

const MONTH_NAMES_HI = ["जनवरी", "फरवरी", "मार्च", "अप्रैल", "मई", "जून", "जुलाई", "अगस्त", "सितंबर", "अक्टूबर", "नवंबर", "दिसंबर"];
const MONTH_NAMES_EN = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const DAY_NAMES_HI = ["रवि", "सोम", "मंगल", "बुध", "गुरु", "शुक्र", "शनि"];
const DAY_NAMES_EN = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const EVENT_TYPES = [
  { key: "all", labelHi: "सभी", labelEn: "All", icon: "calendar", color: "#000080" },
  { key: "scheme", labelHi: "योजनाएं", labelEn: "Schemes", icon: "ribbon", color: "#138808" },
  { key: "exam", labelHi: "परीक्षा", labelEn: "Exams", icon: "document-text", color: "#9C27B0" },
  { key: "job", labelHi: "नौकरी", labelEn: "Jobs", icon: "briefcase", color: "#2196F3" },
  { key: "result", labelHi: "परिणाम", labelEn: "Results", icon: "checkmark-circle", color: "#4CAF50" },
  { key: "interview", labelHi: "साक्षात्कार", labelEn: "Interviews", icon: "people", color: "#E91E63" },
  { key: "holiday", labelHi: "अवकाश", labelEn: "Holidays", icon: "gift", color: "#FF9800" },
  { key: "camp", labelHi: "शिविर", labelEn: "Camps", icon: "location", color: "#00BCD4" },
  { key: "admission", labelHi: "प्रवेश", labelEn: "Admissions", icon: "school", color: "#795548" },
  { key: "scholarship", labelHi: "छात्रवृत्ति", labelEn: "Scholarships", icon: "cash", color: "#FF5722" },
];

const VIEW_MODES = [
  { key: "monthly", labelHi: "मासिक", labelEn: "Monthly", icon: "calendar" },
  { key: "weekly", labelHi: "साप्ताहिक", labelEn: "Weekly", icon: "calendar-outline" },
  { key: "agenda", labelHi: "एजेंडा", labelEn: "Agenda", icon: "list" },
  { key: "timeline", labelHi: "टाइमलाइन", labelEn: "Timeline", icon: "time" },
];

const STATUS_CONFIG = {
  announced: { color: "#2196F3", icon: "megaphone", labelHi: "घोषित", labelEn: "Announced" },
  upcoming: { color: "#FF9800", icon: "time", labelHi: "आगामी", labelEn: "Upcoming" },
  open: { color: "#4CAF50", icon: "checkmark-circle", labelHi: "खुला है", labelEn: "Open" },
  closing_soon: { color: "#f44336", icon: "alert-circle", labelHi: "बंद होने वाला", labelEn: "Closing Soon" },
  starting_soon: { color: "#FF5722", icon: "rocket", labelHi: "कल शुरू", labelEn: "Starting Tomorrow" },
  completed: { color: "#9E9E9E", icon: "checkmark-done", labelHi: "पूर्ण", labelEn: "Completed" },
  cancelled: { color: "#757575", icon: "close-circle", labelHi: "रद्द", labelEn: "Cancelled" },
};

const CATEGORY_LIST = [
  "Government Schemes", "Government Jobs", "Government Exams", "Results",
  "Government Holidays", "Government Camps", "Education", "Health",
  "Skill Development", "Employment", "Agriculture",
];

function getDaysInMonth(year, month) {
  return new Date(year, month + 1, 0).getDate();
}

function getFirstDayOfMonth(year, month) {
  return new Date(year, month, 1).getDay();
}

function formatDate(dateStr) {
  if (!dateStr) return "";
  const d = new Date(dateStr + "T00:00:00");
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

function daysUntil(dateStr) {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const target = new Date(dateStr + "T00:00:00");
  return Math.ceil((target - now) / (1000 * 60 * 60 * 24));
}

function getEventColor(event) {
  const typeColors = {
    scheme: "#138808", exam: "#9C27B0", job: "#2196F3", result: "#4CAF50",
    interview: "#E91E63", holiday: "#FF9800", camp: "#00BCD4",
    admission: "#795548", scholarship: "#FF5722", education: "#3F51B5",
    awareness: "#607D8B", other: "#000080",
  };
  return typeColors[event?.event_type] || "#000080";
}

export default function CalendarScreen({ navigation }) {
  const { colors } = useContext(ThemeContext);
  const { lang } = useContext(LanguageContext);
  const { token } = useContext(AuthContext);

  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState(null);
  const [searching, setSearching] = useState(false);

  const [currentMonth, setCurrentMonth] = useState(new Date().getMonth());
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());
  const [selectedDate, setSelectedDate] = useState(null);
  const [activeType, setActiveType] = useState("all");
  const [activeCategory, setActiveCategory] = useState("");
  const [viewMode, setViewMode] = useState("monthly");
  const [showFilters, setShowFilters] = useState(false);
  const [showViewPicker, setShowViewPicker] = useState(false);
  const [categories, setCategories] = useState(CATEGORY_LIST);
  const [stats, setStats] = useState(null);

  const searchTimer = useRef(null);

  const fetchEvents = useCallback(async () => {
    try {
      setLoading(true);
      const filters = {
        month: currentMonth + 1,
        year: currentYear,
        view: viewMode,
      };
      if (activeType !== "all") filters.event_type = activeType;
      if (activeCategory) filters.category = activeCategory;

      const res = await api.getCalendarEvents(filters, token || "");
      setEvents(res.events || []);

      if (!activeCategory) {
        try {
          const catRes = await api.getCalendarCategories();
          if (catRes.categories?.length) setCategories(catRes.categories);
        } catch {}
      }

      try {
        const statsRes = await api.getCalendarStats(token || "");
        setStats(statsRes);
      } catch {}
    } catch (err) {
      setEvents([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [currentMonth, currentYear, viewMode, activeType, activeCategory, token]);

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchEvents();
  }, [fetchEvents]);

  const handleSearch = (text) => {
    setSearchQuery(text);
    if (searchTimer.current) clearTimeout(searchTimer.current);
    if (text.length < 2) {
      setSearchResults(null);
      setSearching(false);
      return;
    }
    setSearching(true);
    searchTimer.current = setTimeout(async () => {
      try {
        const res = await api.searchCalendarEvents(text, token || "");
        setSearchResults(res.events || []);
      } catch {
        setSearchResults([]);
      } finally {
        setSearching(false);
      }
    }, 400);
  };

  const clearSearch = () => {
    setSearchQuery("");
    setSearchResults(null);
    setSearching(false);
  };

  const prevMonth = () => {
    if (currentMonth === 0) { setCurrentMonth(11); setCurrentYear(currentYear - 1); }
    else { setCurrentMonth(currentMonth - 1); }
  };

  const nextMonth = () => {
    if (currentMonth === 11) { setCurrentMonth(0); setCurrentYear(currentYear + 1); }
    else { setCurrentMonth(currentMonth + 1); }
  };

  const goToToday = () => {
    const now = new Date();
    setCurrentMonth(now.getMonth());
    setCurrentYear(now.getFullYear());
    setSelectedDate(`${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`);
  };

  const getEventsForDate = (dateStr) => {
    return events.filter(e => {
      const start = e.start_date;
      const end = e.end_date || start;
      return dateStr >= start && dateStr <= end;
    });
  };

  const getSelectedDateEvents = () => {
    if (!selectedDate) return [];
    return getEventsForDate(selectedDate);
  };

  const monthNames = lang === "hi" ? MONTH_NAMES_HI : MONTH_NAMES_EN;
  const dayNames = lang === "hi" ? DAY_NAMES_HI : DAY_NAMES_EN;

  const daysInMonth = getDaysInMonth(currentYear, currentMonth);
  const firstDay = getFirstDayOfMonth(currentYear, currentMonth);

  const calendarDays = [];
  for (let i = 0; i < firstDay; i++) calendarDays.push(null);
  for (let d = 1; d <= daysInMonth; d++) calendarDays.push(d);

  const displayEvents = searchResults !== null ? searchResults : events;
  const today = new Date();
  const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;

  const renderCalendarDay = (day, index) => {
    if (day === null) return <View key={`empty-${index}`} style={styles.dayCell} />;
    const dateStr = `${currentYear}-${String(currentMonth + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    const dayEvents = getEventsForDate(dateStr);
    const isToday = dateStr === todayStr;
    const isSelected = dateStr === selectedDate;
    const hasDeadline = dayEvents.some(e => e.last_date === dateStr);

    return (
      <TouchableOpacity key={`day-${day}`} style={styles.dayCell} onPress={() => setSelectedDate(dateStr)} activeOpacity={0.7}>
        <View style={[
          styles.dayNumber,
          isToday && { backgroundColor: colors.navyBlue },
          isSelected && !isToday && { backgroundColor: colors.navyBlue + "25", borderWidth: 1.5, borderColor: colors.navyBlue },
          hasDeadline && !isToday && { backgroundColor: "#f4433620" },
        ]}>
          <Text style={[styles.dayText, isToday && { color: "#FFF", fontWeight: "700" }, isSelected && !isToday && { color: colors.navyBlue, fontWeight: "700" }, { color: isToday ? "#FFF" : colors.text }]}>
            {day}
          </Text>
        </View>
        {dayEvents.length > 0 && (
          <View style={styles.dotsRow}>
            {dayEvents.slice(0, 3).map((e, i) => (
              <View key={i} style={[styles.dot, { backgroundColor: getEventColor(e) }]} />
            ))}
          </View>
        )}
      </TouchableOpacity>
    );
  };

  const renderWeekView = () => {
    const weekStart = new Date(currentYear, currentMonth, today.getDate() - today.getDay());
    const weekDays = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(weekStart);
      d.setDate(d.getDate() + i);
      weekDays.push(d);
    }
    return (
      <View style={styles.weekContainer}>
        {weekDays.map((d, i) => {
          const dateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
          const dayEvents = getEventsForDate(dateStr);
          const isToday = dateStr === todayStr;
          return (
            <TouchableOpacity key={i} style={[styles.weekDayCol, isToday && { backgroundColor: colors.navyBlue + "10" }]} onPress={() => setSelectedDate(dateStr)}>
              <Text style={[styles.weekDayName, { color: colors.textMuted }]}>{dayNames[d.getDay()]}</Text>
              <Text style={[styles.weekDayNum, isToday && { color: colors.navyBlue, fontWeight: "800" }, { color: colors.text }]}>{d.getDate()}</Text>
              {dayEvents.length > 0 && <View style={[styles.weekDot, { backgroundColor: getEventColor(dayEvents[0]) }]} />}
              <Text style={[styles.weekEventCount, { color: colors.textMuted }]}>{dayEvents.length}</Text>
            </TouchableOpacity>
          );
        })}
      </View>
    );
  };

  const renderEventCard = (event, index) => {
    const title = lang === "hi" ? (event.title_hi || event.title) : event.title;
    const subType = lang === "hi" ? (event.sub_type_hi || event.sub_type) : event.sub_type;
    const department = lang === "hi" ? (event.department_hi || event.department) : event.department;
    const statusCfg = STATUS_CONFIG[event.status] || STATUS_CONFIG.upcoming;
    const eventColor = getEventColor(event);
    const remaining = daysUntil(event.start_date);
    const deadlineRemaining = event.last_date ? daysUntil(event.last_date) : null;

    return (
      <TouchableOpacity
        key={`${event.id}-${index}`}
        style={[styles.eventCard, { backgroundColor: colors.card, borderColor: colors.border }]}
        onPress={() => navigation.navigate("EventDetail", { event })}
        activeOpacity={0.7}
      >
        <View style={[styles.eventColorBar, { backgroundColor: eventColor }]} />
        <View style={styles.eventCardContent}>
          <View style={styles.eventCardHeader}>
            <View style={[styles.eventTypeBadge, { backgroundColor: eventColor + "18" }]}>
              <Ionicons name={STATUS_CONFIG[event.status]?.icon || "calendar"} size={12} color={eventColor} />
              <Text style={[styles.eventTypeText, { color: eventColor }]}>{statusCfg[`label${lang === "hi" ? "Hi" : "En"}`]}</Text>
            </View>
            {event.is_featured && (
              <View style={[styles.featuredBadge, { backgroundColor: "#FF9800" + "18" }]}>
                <Ionicons name="star" size={10} color="#FF9800" />
                <Text style={[styles.featuredText, { color: "#FF9800" }]}>{lang === "hi" ? "विशेष" : "Featured"}</Text>
              </View>
            )}
          </View>

          <Text style={[styles.eventTitle, { color: colors.text }]} numberOfLines={2}>{title}</Text>

          {subType ? <Text style={[styles.eventSubType, { color: colors.textSecondary }]}>{subType}</Text> : null}

          {department ? <Text style={[styles.eventDept, { color: colors.textMuted }]} numberOfLines={1}>{department}</Text> : null}

          <View style={styles.eventDatesRow}>
            <View style={styles.eventDateItem}>
              <Ionicons name="calendar-outline" size={12} color={eventColor} />
              <Text style={[styles.eventDateText, { color: colors.text }]}>{formatDate(event.start_date)}</Text>
            </View>
            {event.end_date && event.end_date !== event.start_date && (
              <View style={styles.eventDateItem}>
                <Ionicons name="arrow-forward" size={12} color={colors.textMuted} />
                <Text style={[styles.eventDateText, { color: colors.text }]}>{formatDate(event.end_date)}</Text>
              </View>
            )}
          </View>

          {deadlineRemaining !== null && deadlineRemaining >= 0 && (
            <View style={[styles.deadlineRow, { backgroundColor: deadlineRemaining <= 3 ? "#f4433615" : "#FF980015" }]}>
              <Ionicons name="alert-circle" size={14} color={deadlineRemaining <= 3 ? "#f44336" : "#FF9800"} />
              <Text style={[styles.deadlineText, { color: deadlineRemaining <= 3 ? "#f44336" : "#FF9800" }]}>
                {lang === "hi" ? "आवेदन की आखिरी तारीख" : "Last Date"}: {formatDate(event.last_date)} ({deadlineRemaining} {lang === "hi" ? "दिन बाकी" : "days left"})
              </Text>
            </View>
          )}

          {remaining > 0 && remaining <= 7 && event.start_date !== todayStr && (
            <View style={[styles.countdownRow, { backgroundColor: eventColor + "10" }]}>
              <Ionicons name="time-outline" size={14} color={eventColor} />
              <Text style={[styles.countdownText, { color: eventColor }]}>
                {remaining === 1
                  ? (lang === "hi" ? "कल शुरू हो रहा है" : "Starts Tomorrow")
                  : (lang === "hi" ? `${remaining} दिन में शुरू` : `Starts in ${remaining} days`)}
              </Text>
            </View>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  const renderTimelineEvent = (event, index) => {
    const title = lang === "hi" ? (event.title_hi || event.title) : event.title;
    const eventColor = getEventColor(event);
    const statusCfg = STATUS_CONFIG[event.status] || STATUS_CONFIG.upcoming;
    const isToday = event.start_date === todayStr;

    return (
      <TouchableOpacity key={`${event.id}-${index}`} style={styles.timelineItem} onPress={() => navigation.navigate("EventDetail", { event })} activeOpacity={0.7}>
        <View style={styles.timelineLeft}>
          <View style={[styles.timelineDot, { backgroundColor: eventColor }]} />
          {index < displayEvents.length - 1 && <View style={[styles.timelineLine, { backgroundColor: colors.border }]} />}
        </View>
        <View style={[styles.timelineCard, { backgroundColor: colors.card, borderColor: colors.border }, isToday && { borderColor: eventColor, borderWidth: 1.5 }]}>
          <View style={styles.timelineHeader}>
            <Text style={[styles.timelineDate, { color: eventColor }]}>{formatDate(event.start_date)}</Text>
            <View style={[styles.statusPill, { backgroundColor: statusCfg.color + "18" }]}>
              <Text style={[styles.statusPillText, { color: statusCfg.color }]}>{statusCfg[`label${lang === "hi" ? "Hi" : "En"}`]}</Text>
            </View>
          </View>
          <Text style={[styles.timelineTitle, { color: colors.text }]} numberOfLines={2}>{title}</Text>
          {event.department ? <Text style={[styles.timelineDept, { color: colors.textMuted }]} numberOfLines={1}>{event.department}</Text> : null}
        </View>
      </TouchableOpacity>
    );
  };

  const renderAgendaDay = (dateStr) => {
    const dayEvents = getEventsForDate(dateStr);
    if (dayEvents.length === 0) return null;
    const isToday = dateStr === todayStr;

    return (
      <View key={dateStr} style={styles.agendaDaySection}>
        <View style={[styles.agendaDateHeader, isToday && { backgroundColor: colors.navyBlue + "10" }]}>
          <Text style={[styles.agendaDayName, { color: isToday ? colors.navyBlue : colors.text }]}>
            {isToday ? (lang === "hi" ? "आज" : "Today") : new Date(dateStr + "T00:00:00").toLocaleDateString(lang === "hi" ? "hi-IN" : "en-IN", { weekday: "long", day: "numeric", month: "short" })}
          </Text>
          <Text style={[styles.agendaEventCount, { color: colors.textMuted }]}>{dayEvents.length} {lang === "hi" ? "इवेंट" : "events"}</Text>
        </View>
        {dayEvents.map((e, i) => renderEventCard(e, i))}
      </View>
    );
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
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={22} color="#FFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{lang === "hi" ? "कैलेंडर" : "Calendar"}</Text>
        <View style={styles.headerRight}>
          <TouchableOpacity style={styles.headerBtn} onPress={goToToday}>
            <Text style={styles.headerBtnText}>{lang === "hi" ? "आज" : "Today"}</Text>
          </TouchableOpacity>
        </View>
      </LinearGradient>

      <View style={[styles.searchBar, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Ionicons name="search" size={18} color={colors.textMuted} />
        <TextInput
          style={[styles.searchInput, { color: colors.text }]}
          placeholder={lang === "hi" ? "योजना, परीक्षा, नौकरी खोजें..." : "Search schemes, exams, jobs..."}
          placeholderTextColor={colors.textMuted}
          value={searchQuery}
          onChangeText={handleSearch}
        />
        {searchQuery !== "" && (
          <TouchableOpacity onPress={clearSearch}>
            <Ionicons name="close-circle" size={18} color={colors.textMuted} />
          </TouchableOpacity>
        )}
        <TouchableOpacity style={[styles.viewToggleBtn, { backgroundColor: colors.navyBlue + "15" }]} onPress={() => setShowViewPicker(!showViewPicker)}>
          <Ionicons name={VIEW_MODES.find(v => v.key === viewMode)?.icon || "calendar"} size={16} color={colors.navyBlue} />
        </TouchableOpacity>
        <TouchableOpacity style={[styles.filterBtn, { backgroundColor: showFilters ? colors.navyBlue : colors.navyBlue + "15" }]} onPress={() => setShowFilters(!showFilters)}>
          <Ionicons name="filter" size={16} color={showFilters ? "#FFF" : colors.navyBlue} />
        </TouchableOpacity>
      </View>

      {showViewPicker && (
        <View style={[styles.viewPicker, { backgroundColor: colors.card, borderColor: colors.border }]}>
          {VIEW_MODES.map(v => (
            <TouchableOpacity key={v.key} style={[styles.viewOption, viewMode === v.key && { backgroundColor: colors.navyBlue }]} onPress={() => { setViewMode(v.key); setShowViewPicker(false); }}>
              <Ionicons name={v.icon} size={16} color={viewMode === v.key ? "#FFF" : colors.text} />
              <Text style={[styles.viewOptionText, { color: viewMode === v.key ? "#FFF" : colors.text }]}>{lang === "hi" ? v.labelHi : v.labelEn}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      {showFilters && (
        <View style={[styles.filterPanel, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterChips}>
            {EVENT_TYPES.map(t => (
              <TouchableOpacity key={t.key} style={[styles.filterChip, activeType === t.key && { backgroundColor: t.color }, { borderColor: t.color }]} onPress={() => setActiveType(activeType === t.key ? "all" : t.key)}>
                <Ionicons name={t.icon} size={12} color={activeType === t.key ? "#FFF" : t.color} />
                <Text style={[styles.filterChipText, { color: activeType === t.key ? "#FFF" : t.color }]}>{lang === "hi" ? t.labelHi : t.labelEn}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterChips}>
            {categories.map(c => (
              <TouchableOpacity key={c} style={[styles.filterChip, activeCategory === c && { backgroundColor: colors.navyBlue }, { borderColor: colors.navyBlue }]} onPress={() => setActiveCategory(activeCategory === c ? "" : c)}>
                <Text style={[styles.filterChipText, { color: activeCategory === c ? "#FFF" : colors.navyBlue }]}>{c}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      )}

      {loading && !refreshing ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.navyBlue} />
          <Text style={[styles.loadingText, { color: colors.textSecondary }]}>{lang === "hi" ? "इवेंट लोड हो रहे हैं..." : "Loading events..."}</Text>
        </View>
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[colors.navyBlue]} tintColor={colors.navyBlue} />}
        >
          {viewMode === "monthly" && (
            <>
              <View style={[styles.monthNav, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <TouchableOpacity onPress={prevMonth} style={styles.monthNavBtn}>
                  <Ionicons name="chevron-back" size={22} color={colors.text} />
                </TouchableOpacity>
                <Text style={[styles.monthTitle, { color: colors.text }]}>{monthNames[currentMonth]} {currentYear}</Text>
                <TouchableOpacity onPress={nextMonth} style={styles.monthNavBtn}>
                  <Ionicons name="chevron-forward" size={22} color={colors.text} />
                </TouchableOpacity>
              </View>
              <View style={[styles.calendarGrid, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <View style={styles.dayHeaderRow}>
                  {dayNames.map((d, i) => (
                    <View key={i} style={styles.dayHeaderCell}>
                      <Text style={[styles.dayHeaderText, { color: i === 0 ? "#f44336" : colors.textSecondary }]}>{d}</Text>
                    </View>
                  ))}
                </View>
                <View style={styles.daysGrid}>{calendarDays.map((day, i) => renderCalendarDay(day, i))}</View>
              </View>
            </>
          )}

          {viewMode === "weekly" && renderWeekView()}

          {stats && (
            <View style={[styles.statsRow, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <View style={styles.statItem}>
                <Text style={[styles.statNum, { color: colors.navyBlue }]}>{stats.total_upcoming || 0}</Text>
                <Text style={[styles.statLabel, { color: colors.textMuted }]}>{lang === "hi" ? "आगामी" : "Upcoming"}</Text>
              </View>
              <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
              <View style={styles.statItem}>
                <Text style={[styles.statNum, { color: "#f44336" }]}>{stats.deadlines_this_week || 0}</Text>
                <Text style={[styles.statLabel, { color: colors.textMuted }]}>{lang === "hi" ? "डेडलाइन" : "Deadlines"}</Text>
              </View>
              <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
              <View style={styles.statItem}>
                <Text style={[styles.statNum, { color: colors.green }]}>{Object.keys(stats.by_type || {}).length}</Text>
                <Text style={[styles.statLabel, { color: colors.textMuted }]}>{lang === "hi" ? "प्रकार" : "Types"}</Text>
              </View>
            </View>
          )}

          {selectedDate && viewMode === "monthly" && (
            <View style={styles.selectedSection}>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>
                {lang === "hi" ? "चयनित तिथि" : "Selected"}: {formatDate(selectedDate)}
              </Text>
              {getSelectedDateEvents().length > 0 ? (
                getSelectedDateEvents().map((e, i) => renderEventCard(e, i))
              ) : (
                <View style={[styles.noEventsCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                  <Ionicons name="calendar-outline" size={32} color={colors.textMuted} />
                  <Text style={[styles.noEventsText, { color: colors.textMuted }]}>{lang === "hi" ? "इस तिथि कोई इवेंट नहीं" : "No events on this date"}</Text>
                </View>
              )}
            </View>
          )}

          {viewMode === "agenda" && (
            <View>
              {(() => {
                const agendaDates = [...new Set(displayEvents.map(e => e.start_date))].sort();
                const todayIdx = agendaDates.indexOf(todayStr);
                if (todayIdx > 0) { agendaDates.splice(todayIdx, 1); agendaDates.unshift(todayStr); }
                return agendaDates.length > 0 ? (
                  agendaDates.map(d => renderAgendaDay(d))
                ) : (
                  <View style={styles.emptyContainer}>
                    <Ionicons name="calendar-outline" size={48} color={colors.textMuted} />
                    <Text style={[styles.emptyText, { color: colors.textSecondary }]}>{lang === "hi" ? "कोई इवेंट नहीं मिला" : "No events found"}</Text>
                  </View>
                );
              })()}
            </View>
          )}

          {(viewMode === "monthly" || viewMode === "weekly") && !selectedDate && (
            <View>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>
                {lang === "hi" ? "इस महीने के इवेंट" : "This Month's Events"} ({displayEvents.length})
              </Text>
              {displayEvents.length > 0 ? (
                displayEvents.slice(0, 30).map((e, i) => renderEventCard(e, i))
              ) : (
                <View style={styles.emptyContainer}>
                  <Ionicons name="calendar-outline" size={48} color={colors.textMuted} />
                  <Text style={[styles.emptyText, { color: colors.textSecondary }]}>{lang === "hi" ? "कोई इवेंट नहीं मिला" : "No events found"}</Text>
                </View>
              )}
            </View>
          )}

          {viewMode === "timeline" && (
            <View>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>
                {lang === "hi" ? "टाइमलाइन" : "Timeline"}
              </Text>
              {displayEvents.length > 0 ? (
                displayEvents.slice(0, 50).map((e, i) => renderTimelineEvent(e, i))
              ) : (
                <View style={styles.emptyContainer}>
                  <Ionicons name="time-outline" size={48} color={colors.textMuted} />
                  <Text style={[styles.emptyText, { color: colors.textSecondary }]}>{lang === "hi" ? "कोई इवेंट नहीं मिला" : "No events found"}</Text>
                </View>
              )}
            </View>
          )}

          <View style={{ height: 40 }} />
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  tricolorStrip: { flexDirection: "row", height: 20 },
  stripPart: { flex: 1 },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 16, paddingVertical: 12 },
  backBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: "rgba(255,255,255,0.2)", alignItems: "center", justifyContent: "center" },
  headerTitle: { fontSize: 17, fontWeight: "bold", color: "#FFF" },
  headerRight: { flexDirection: "row", gap: 8 },
  headerBtn: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 14, backgroundColor: "rgba(255,255,255,0.2)" },
  headerBtnText: { color: "#FFF", fontSize: 12, fontWeight: "600" },

  searchBar: { flexDirection: "row", alignItems: "center", margin: 12, marginBottom: 4, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 8, borderWidth: 1, gap: 8 },
  searchInput: { flex: 1, fontSize: 13 },
  viewToggleBtn: { width: 32, height: 32, borderRadius: 8, alignItems: "center", justifyContent: "center" },
  filterBtn: { width: 32, height: 32, borderRadius: 8, alignItems: "center", justifyContent: "center" },

  viewPicker: { flexDirection: "row", marginHorizontal: 12, marginBottom: 8, borderRadius: 10, borderWidth: 1, padding: 6, gap: 4 },
  viewOption: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", paddingVertical: 8, borderRadius: 8, gap: 4 },
  viewOptionText: { fontSize: 11, fontWeight: "600" },

  filterPanel: { marginHorizontal: 12, marginBottom: 8, borderRadius: 10, borderWidth: 1, padding: 8, gap: 6 },
  filterChips: { gap: 6, paddingBottom: 2 },
  filterChip: { flexDirection: "row", alignItems: "center", paddingHorizontal: 10, paddingVertical: 5, borderRadius: 14, borderWidth: 1, gap: 4 },
  filterChipText: { fontSize: 11, fontWeight: "600" },

  scrollContent: { padding: 12, paddingBottom: 80 },
  monthNav: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", borderRadius: 12, borderWidth: 1, padding: 10, marginBottom: 10 },
  monthNavBtn: { width: 32, height: 32, borderRadius: 16, alignItems: "center", justifyContent: "center" },
  monthTitle: { fontSize: 15, fontWeight: "700" },

  calendarGrid: { borderRadius: 12, borderWidth: 1, padding: 10, marginBottom: 12 },
  dayHeaderRow: { flexDirection: "row", marginBottom: 6 },
  dayHeaderCell: { flex: 1, alignItems: "center" },
  dayHeaderText: { fontSize: 10, fontWeight: "600" },
  daysGrid: { flexDirection: "row", flexWrap: "wrap" },
  dayCell: { width: `${100 / 7}%`, alignItems: "center", paddingVertical: 3, minHeight: 42 },
  dayNumber: { width: 30, height: 30, borderRadius: 15, alignItems: "center", justifyContent: "center" },
  dayText: { fontSize: 12, fontWeight: "500" },
  dotsRow: { flexDirection: "row", gap: 2, marginTop: 1 },
  dot: { width: 4, height: 4, borderRadius: 2 },

  weekContainer: { flexDirection: "row", margin: 12, marginBottom: 8, gap: 4 },
  weekDayCol: { flex: 1, alignItems: "center", paddingVertical: 10, borderRadius: 10, gap: 4 },
  weekDayName: { fontSize: 10, fontWeight: "600" },
  weekDayNum: { fontSize: 16, fontWeight: "700" },
  weekDot: { width: 6, height: 6, borderRadius: 3 },
  weekEventCount: { fontSize: 10, fontWeight: "500" },

  statsRow: { flexDirection: "row", alignItems: "center", borderRadius: 12, borderWidth: 1, padding: 14, marginBottom: 12 },
  statItem: { flex: 1, alignItems: "center", gap: 2 },
  statNum: { fontSize: 18, fontWeight: "800" },
  statLabel: { fontSize: 10, fontWeight: "600" },
  statDivider: { width: 1, height: 30 },

  selectedSection: { marginBottom: 12 },
  sectionTitle: { fontSize: 15, fontWeight: "700", marginBottom: 10 },

  eventCard: { flexDirection: "row", borderRadius: 12, borderWidth: 1, marginBottom: 10, overflow: "hidden" },
  eventColorBar: { width: 4 },
  eventCardContent: { flex: 1, padding: 12 },
  eventCardHeader: { flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 6 },
  eventTypeBadge: { flexDirection: "row", alignItems: "center", paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10, gap: 4 },
  eventTypeText: { fontSize: 10, fontWeight: "700" },
  featuredBadge: { flexDirection: "row", alignItems: "center", paddingHorizontal: 6, paddingVertical: 2, borderRadius: 8, gap: 3 },
  featuredText: { fontSize: 9, fontWeight: "700" },
  eventTitle: { fontSize: 14, fontWeight: "700", marginBottom: 4, lineHeight: 19 },
  eventSubType: { fontSize: 11, fontWeight: "600", marginBottom: 2 },
  eventDept: { fontSize: 10, marginBottom: 6 },
  eventDatesRow: { flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 6 },
  eventDateItem: { flexDirection: "row", alignItems: "center", gap: 4 },
  eventDateText: { fontSize: 11, fontWeight: "500" },
  deadlineRow: { flexDirection: "row", alignItems: "center", gap: 6, paddingVertical: 5, paddingHorizontal: 8, borderRadius: 6, marginTop: 4 },
  deadlineText: { fontSize: 10, fontWeight: "700", flex: 1 },
  countdownRow: { flexDirection: "row", alignItems: "center", gap: 6, paddingVertical: 5, paddingHorizontal: 8, borderRadius: 6, marginTop: 4 },
  countdownText: { fontSize: 10, fontWeight: "700" },

  timelineItem: { flexDirection: "row", marginBottom: 4 },
  timelineLeft: { width: 24, alignItems: "center" },
  timelineDot: { width: 10, height: 10, borderRadius: 5, marginTop: 14 },
  timelineLine: { width: 2, flex: 1, marginTop: 4 },
  timelineCard: { flex: 1, borderRadius: 10, borderWidth: 1, padding: 10, marginBottom: 8 },
  timelineHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 4 },
  timelineDate: { fontSize: 10, fontWeight: "700" },
  statusPill: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: 8 },
  statusPillText: { fontSize: 9, fontWeight: "700" },
  timelineTitle: { fontSize: 13, fontWeight: "700", marginBottom: 2 },
  timelineDept: { fontSize: 10 },

  agendaDaySection: { marginBottom: 12 },
  agendaDateHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 8, paddingVertical: 6, borderRadius: 8, marginBottom: 6 },
  agendaDayName: { fontSize: 13, fontWeight: "700" },
  agendaEventCount: { fontSize: 11, fontWeight: "600" },

  noEventsCard: { borderRadius: 10, borderWidth: 1, padding: 24, alignItems: "center", gap: 8 },
  noEventsText: { fontSize: 13, fontWeight: "500" },
  emptyContainer: { alignItems: "center", paddingVertical: 40 },
  emptyText: { fontSize: 14, marginTop: 10 },

  loadingContainer: { flex: 1, alignItems: "center", justifyContent: "center", gap: 12 },
  loadingText: { fontSize: 14, fontWeight: "500" },
});
