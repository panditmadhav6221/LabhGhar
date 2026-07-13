import React, { useState, useEffect, useContext } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { ThemeContext } from "../context/ThemeContext";
import { LanguageContext } from "../context/LanguageContext";
import { getLifeEvents } from "../api/client";

const LIFE_EVENTS_FALLBACK = [
  { id: 1, icon: "school", color: "#9C27B0", nameHi: "पढ़ाई शुरू (स्कूल)", nameEn: "Starting School", schemesHi: ["शिक्षा का अधिकार (RTE)", "मिड-डे मील", "छात्रवृत्ति योजना"], schemesEn: ["Right to Education (RTE)", "Mid-Day Meal", "Scholarship Scheme"], benefitHi: "मुफ्त शिक्षा + छात्रवृत्ति", benefitEn: "Free education + scholarship" },
  { id: 2, icon: "book", color: "#3F51B5", nameHi: "ग्रेजुएशन", nameEn: "Graduation", schemesHi: ["UGC Scholarship", "PM Vidya Lakshmi", "Education Loan"], schemesEn: ["UGC Scholarship", "PM Vidya Lakshmi", "Education Loan"], benefitHi: "शिक्षा ऋण सब्सिडी", benefitEn: "Education loan subsidy" },
  { id: 3, icon: "briefcase", color: "#4CAF50", nameHi: "नौकरी की तलाश", nameEn: "Job Search", schemesHi: ["PM Rozgar Yojana", "Skill India", "MGNREGA"], schemesEn: ["PM Rozgar Yojana", "Skill India", "MGNREGA"], benefitHi: "रोजगार + कौशल विकास", benefitEn: "Employment + skill development" },
  { id: 4, icon: "car", color: "#FF9800", nameHi: "शादी", nameEn: "Marriage", schemesHi: ["शादी अनुदान योजना", "मुख्यमंत्री कन्या विवाह", "डॉ. अंबेडकर विवाह"], schemesEn: ["Marriage Grant Scheme", "CM Kanya Vivah", "Dr. Ambedkar Vivah"], benefitHi: "शादी अनुदान ₹50,000", benefitEn: "Marriage grant ₹50,000" },
  { id: 5, icon: "heart", color: "#E91E63", nameHi: "बच्चे का जन्म", nameEn: "Child Birth", schemesHi: ["PM Matru Vandana", "Janani Suraksha", "Child Vaccination"], schemesEn: ["PM Matru Vandana", "Janani Suraksha", "Child Vaccination"], benefitHi: "₹6,000 मातृ लाभ", benefitEn: "₹6,000 maternity benefit" },
  { id: 6, icon: "home", color: "#000080", nameHi: "घर बनाना", nameEn: "Building Home", schemesHi: ["PM Awas Yojana", "Credit Linked Subsidy", "Pradhan Mantri Awas"], schemesEn: ["PM Awas Yojana", "Credit Linked Subsidy", "Pradhan Mantri Awas"], benefitHi: "₹2.67 लाख सब्सिडी", benefitEn: "₹2.67 lakh subsidy" },
  { id: 7, icon: "leaf", color: "#4CAF50", nameHi: "खेती/कृषि", nameEn: "Farming/Agriculture", schemesHi: ["PM-KISAN", "PM Fasal Bima", "Kisan Credit Card"], schemesEn: ["PM-KISAN", "PM Fasal Bima", "Kisan Credit Card"], benefitHi: "₹6,000/वर्ष + बीमा", benefitEn: "₹6,000/year + insurance" },
  { id: 8, icon: "medkit", color: "#F44336", nameHi: "स्वास्थ्य समस्या", nameEn: "Health Issue", schemesHi: ["Ayushman Bharat", "PM-JAY", "ESIC Medical"], schemesEn: ["Ayushman Bharat", "PM-JAY", "ESIC Medical"], benefitHi: "₹5 लाख मुफ्त इलाज", benefitEn: "₹5 lakh free treatment" },
  { id: 9, icon: "people", color: "#9C27B0", nameHi: "सेवानिवृत्ति", nameEn: "Retirement", schemesHi: ["PM-SYM Pension", "Atal Pension Yojana", "PMVVY"], schemesEn: ["PM-SYM Pension", "Atal Pension Yojana", "PMVVY"], benefitHi: "₹3,000/माह पेंशन", benefitEn: "₹3,000/month pension" },
  { id: 10, icon: "train", color: "#795548", nameHi: "यात्रा", nameEn: "Travel", schemesHi: ["Railway Concession", "Senior Citizen Discount", "Tourist Visa Subsidy"], schemesEn: ["Railway Concession", "Senior Citizen Discount", "Tourist Visa Subsidy"], benefitHi: "50% छूट", benefitEn: "50% discount" },
];
const ICONS = ["school", "book", "briefcase", "car", "heart", "home", "leaf", "medkit", "people", "train"];
const COLORS = ["#9C27B0", "#3F51B5", "#4CAF50", "#FF9800", "#E91E63", "#000080", "#4CAF50", "#F44336", "#9C27B0", "#795548"];

export default function LifeEventScreen({ navigation }) {
  const { colors } = useContext(ThemeContext);
  const { lang } = useContext(LanguageContext);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedEvent, setSelectedEvent] = useState(null);

  useEffect(() => { loadEvents(); }, []);

  const loadEvents = async () => {
    try {
      setLoading(true);
      const data = await getLifeEvents();
      setEvents(data.map((e, idx) => ({
        id: e.id || idx + 1,
        icon: ICONS[idx % ICONS.length],
        color: COLORS[idx % COLORS.length],
        nameHi: e.name_hi || e.name,
        nameEn: e.name,
        schemesHi: e.schemes_hi || e.schemes || [],
        schemesEn: e.schemes || [],
        benefitHi: e.benefit_hi || e.benefit || "",
        benefitEn: e.benefit || "",
      })));
    } catch (e) {
      console.log("Load events error:", e);
      setEvents(LIFE_EVENTS_FALLBACK);
    } finally {
      setLoading(false);
    }
  };

  const toggleEvent = (id) => {
    setSelectedEvent(selectedEvent === id ? null : id);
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
        <View style={styles.headerRow}>
          <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={24} color="#FFF" />
          </TouchableOpacity>
          <View style={styles.headerInfo}>
            <Text style={styles.headerTitle}>{lang === "hi" ? "जीवन घटनाएं - योजना खोजक" : "Life Events - Scheme Finder"}</Text>
            <Text style={styles.headerSub}>
              {lang === "hi" ? "अपने वर्तमान जीवन चरण का चयन करें" : "Select your current life stage"}
            </Text>
          </View>
        </View>
      </LinearGradient>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {loading ? (
          <View style={{ paddingVertical: 40, alignItems: "center" }}>
            <ActivityIndicator size="large" color={colors.navyBlue} />
            <Text style={{ marginTop: 10, color: colors.textSecondary }}>
              {lang === "hi" ? "लोड हो रहा है..." : "Loading..."}
            </Text>
          </View>
        ) : (
        <>
        <View style={[styles.infoCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={[styles.infoIconWrap, { backgroundColor: colors.navyBlue + "15" }]}>
            <Ionicons name="help-circle" size={22} color={colors.navyBlue} />
          </View>
          <View style={styles.infoContent}>
            <Text style={[styles.infoTitle, { color: colors.text }]}>
              {lang === "hi" ? "आपका जीवन चरण क्या है?" : "What's your life stage?"}
            </Text>
            <Text style={[styles.infoText, { color: colors.textSecondary }]}>
              {lang === "hi"
                ? "अपनी जीवन स्थिति चुनें और सरकारी योजनाओं से जुड़ें जो आपके लिए उपलब्ध हैं।"
                : "Choose your life situation and connect with government schemes available for you."}
            </Text>
          </View>
        </View>

        <View style={[styles.progressCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.progressTitle, { color: colors.text }]}>
            {lang === "hi" ? "जीवन यात्रा" : "Life Journey"}
          </Text>
          <View style={styles.progressRow}>
            {events.slice(0, 5).map((event, index) => (
              <React.Fragment key={event.id}>
                <View style={[styles.progressDot, { backgroundColor: selectedEvent === event.id ? event.color : colors.border }]}>
                  <Ionicons name={event.icon} size={10} color={selectedEvent === event.id ? "#FFF" : colors.textMuted} />
                </View>
                {index < 4 && <View style={[styles.progressLine, { backgroundColor: colors.border }]} />}
              </React.Fragment>
            ))}
          </View>
          <View style={styles.progressRow}>
            {events.slice(5, 10).map((event, index) => (
              <React.Fragment key={event.id}>
                <View style={[styles.progressDot, { backgroundColor: selectedEvent === event.id ? event.color : colors.border }]}>
                  <Ionicons name={event.icon} size={10} color={selectedEvent === event.id ? "#FFF" : colors.textMuted} />
                </View>
                {index < 4 && <View style={[styles.progressLine, { backgroundColor: colors.border }]} />}
              </React.Fragment>
            ))}
          </View>
        </View>

        <View style={styles.gridContainer}>
          {events.map((event) => {
            const isSelected = selectedEvent === event.id;
            return (
              <View key={event.id} style={styles.gridItem}>
                <TouchableOpacity
                  style={[
                    styles.eventCard,
                    {
                      backgroundColor: colors.card,
                      borderColor: isSelected ? event.color : colors.border,
                      borderWidth: isSelected ? 2 : 1,
                    },
                  ]}
                  onPress={() => toggleEvent(event.id)}
                  activeOpacity={0.7}
                >
                  <View style={[styles.iconWrap, { backgroundColor: event.color + "18" }]}>
                    <Ionicons name={event.icon} size={24} color={event.color} />
                  </View>
                  <Text style={[styles.eventName, { color: colors.text }]} numberOfLines={2}>
                    {lang === "hi" ? event.nameHi : event.nameEn}
                  </Text>
                  <Text style={[styles.eventBenefit, { color: colors.green }]} numberOfLines={1}>
                    {lang === "hi" ? event.benefitHi : event.benefitEn}
                  </Text>
                </TouchableOpacity>

                {isSelected && (
                  <View style={[styles.schemesPanel, { backgroundColor: colors.card, borderColor: event.color }]}>
                    <View style={[styles.schemesHeader, { borderBottomColor: event.color + "20" }]}>
                      <Ionicons name="list" size={16} color={event.color} />
                      <Text style={[styles.schemesHeaderText, { color: event.color }]}>
                        {lang === "hi" ? "संबंधित योजनाएं" : "Related Schemes"}
                      </Text>
                    </View>
                    {(lang === "hi" ? event.schemesHi : event.schemesEn).map((scheme, idx) => (
                      <TouchableOpacity
                        key={idx}
                        style={[styles.schemeRow, { borderBottomColor: colors.border }]}
                        onPress={() => navigation.navigate("SchemeDetail", { scheme: { title: scheme } })}
                        activeOpacity={0.7}
                      >
                        <View style={[styles.schemeDot, { backgroundColor: event.color }]} />
                        <Text style={[styles.schemeName, { color: colors.text }]}>{scheme}</Text>
                        <Ionicons name="chevron-forward" size={14} color={colors.textMuted} />
                      </TouchableOpacity>
                    ))}
                  </View>
                )}
              </View>
            );
          })}
        </View>

        <View style={[styles.footerInfo, { backgroundColor: colors.navyBlue + "08", borderColor: colors.navyBlue + "20" }]}>
          <Ionicons name="bulb" size={18} color={colors.saffron} />
          <Text style={[styles.footerText, { color: colors.textSecondary }]}>
            {lang === "hi"
              ? "टिप: जीवन के हर चरण में सरकारी योजनाओं का लाभ उठाएं। अपने परिवार और दोस्तों को भी बताएं।"
              : "Tip: Make the most of government schemes at every stage of life. Share with family and friends."}
          </Text>
        </View>
        </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  tricolorStrip: { flexDirection: "row", height: 24 },
  stripPart: { flex: 1 },
  header: { paddingTop: 0, paddingBottom: 12 },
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
  headerInfo: { flex: 1 },
  headerTitle: { fontSize: 19, fontWeight: "bold", color: "#FFF" },
  headerSub: { fontSize: 12, color: "rgba(255,255,255,0.7)", marginTop: 2 },
  scrollContent: { padding: 16, paddingBottom: 40 },

  infoCard: {
    flexDirection: "row",
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    marginBottom: 14,
    gap: 12,
  },
  infoIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  infoContent: { flex: 1, gap: 4 },
  infoTitle: { fontSize: 15, fontWeight: "bold" },
  infoText: { fontSize: 12, lineHeight: 18 },

  progressCard: {
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    marginBottom: 14,
    gap: 12,
  },
  progressTitle: { fontSize: 14, fontWeight: "bold", marginBottom: 4 },
  progressRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  progressDot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  progressLine: { flex: 1, height: 2, marginHorizontal: 2 },

  gridContainer: { gap: 10 },
  gridItem: { gap: 8 },
  eventCard: {
    borderRadius: 14,
    padding: 14,
    alignItems: "center",
    gap: 8,
    minHeight: 130,
    justifyContent: "center",
  },
  iconWrap: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  eventName: { fontSize: 13, fontWeight: "700", textAlign: "center" },
  eventBenefit: { fontSize: 11, fontWeight: "600", textAlign: "center" },

  schemesPanel: {
    borderRadius: 14,
    borderWidth: 1,
    overflow: "hidden",
    marginBottom: 4,
  },
  schemesHeader: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 10,
    gap: 6,
    borderBottomWidth: 1,
  },
  schemesHeaderText: { fontSize: 13, fontWeight: "bold" },
  schemeRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderBottomWidth: 0.5,
    gap: 10,
  },
  schemeDot: { width: 6, height: 6, borderRadius: 3 },
  schemeName: { flex: 1, fontSize: 13, fontWeight: "500" },

  footerInfo: {
    flexDirection: "row",
    borderRadius: 14,
    padding: 14,
    gap: 10,
    alignItems: "flex-start",
    marginTop: 14,
    borderWidth: 1,
  },
  footerText: { flex: 1, fontSize: 12, lineHeight: 18 },
});
