import React, { useState, useContext } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  Linking,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { ThemeContext } from "../context/ThemeContext";
import { LanguageContext } from "../context/LanguageContext";

const FAQ_DATA = [
  {
    id: 1,
    questionHi: "LabhGhar ऐप क्या है?",
    questionEn: "What is the LabhGhar app?",
    answerHi: "LabhGhar एक ऐसी ऐप है जहाँ आपको सरकारी योजनाओं की पूरी जानकारी एक जगह मिल जाती है। आपकी कैटेगरी, उम्र, आय और अन्य डिटेल्स के हिसाब से आपको जो भी स्कीम्स एलिजिबल हैं वो दिख जाती हैं।",
    answerEn: "LabhGhar is an app where you get complete information about government schemes in one place. Based on your category, age, income and other details, all schemes you are eligible for are shown to you.",
  },
  {
    id: 2,
    questionHi: "अकाउंट कैसे बनाएं?",
    questionEn: "How do I create an account?",
    answerHi: "ऐप खोलें > Sign Up पर क्लिक करें > अपना नाम, ईमेल, मोबाइल नंबर और पासवर्ड डालें > ईमेल वेरिफाई करें। बस आपका अकाउंट बन जाएगा।",
    answerEn: "Open the app > Click Sign Up > Enter your name, email, mobile number and password > Verify your email. Your account will be created.",
  },
  {
    id: 3,
    questionHi: "स्कीम कैसे खोजें?",
    questionEn: "How do I find schemes?",
    answerHi: "होम स्क्रीन पर 'Find Schemes' पर क्लिक करें। 13 फिल्टर्स लगाकर अपने लिए सही स्कीम खोज सकते हैं। या सर्च बार में नाम टाइप करें।",
    answerEn: "Click 'Find Schemes' on the home screen. Use 13 filters to find the right schemes for you. Or type the name in the search bar.",
  },
  {
    id: 4,
    questionHi: "स्कीम बुकमार्क कैसे करें?",
    questionEn: "How do I bookmark a scheme?",
    answerHi: "स्कीम की डिटेल पेज पर जाएँ > ऊपर दाएं कोने में बुकमार्क आइकन (🔖) पर क्लिक करें। बुकमार्क की गई स्कीम्स 'Bookmarks' टैब में दिखेंगी।",
    answerEn: "Go to the scheme detail page > Click the bookmark icon (🔖) in the top right corner. Bookmarked schemes will appear in the 'Bookmarks' tab.",
  },
  {
    id: 5,
    questionHi: "प्रोफाइल कैसे अपडेट करें?",
    questionEn: "How do I update my profile?",
    answerHi: "होम स्क्रीन पर प्रोफाइल आइकन पर क्लिक करें > 'Edit Profile' पर जाएँ > अपनी डिटेल्स अपडेट करें > 'Save' दबाएं।",
    answerEn: "Click the profile icon on the home screen > Go to 'Edit Profile' > Update your details > Press 'Save'.",
  },
  {
    id: 6,
    questionHi: "भाषा कैसे बदलें?",
    questionEn: "How do I change language?",
    answerHi: "3-डॉट मेन्यू (⋮) पर क्लिक करें > 'भाषा / Language' चुनें > हिंदी या English सेलेक्ट करें।",
    answerEn: "Click the 3-dot menu (⋮) > Choose 'भाषा / Language' > Select Hindi or English.",
  },
  {
    id: 7,
    questionHi: "डार्क मोड कैसे चालू करें?",
    questionEn: "How do I enable dark mode?",
    answerHi: "3-डॉट मेन्यू (⋮) पर क्लिक करें > 'डार्क मोड / Dark Mode' पर टैप करें। ऐप डार्क थीम में बदल जाएगा।",
    answerEn: "Click the 3-dot menu (⋮) > Tap 'डार्क मोड / Dark Mode'. The app will switch to dark theme.",
  },
  {
    id: 8,
    questionHi: "ऐप में समस्या आ रही है। क्या करें?",
    questionEn: "App is not working properly. What should I do?",
    answerHi: "1. ऐप बंद करके दोबारा खोलें\n2. इंटरनेट कनेक्शन चेक करें\n3. ऐप अपडेट करें\n4. फिर भी समस्या हो तो नीचे 'Report a Bug' पर क्लिक करें।",
    answerEn: "1. Close and reopen the app\n2. Check your internet connection\n3. Update the app\n4. If issue persists, click 'Report a Bug' below.",
  },
];

const QUICK_ACTIONS = [
  {
    key: "email",
    icon: "mail",
    color: "#1976D2",
    titleHi: "ईमेल सपोर्ट",
    titleEn: "Email Support",
    descHi: "support@labhghar.com पर ईमेल करें",
    descEn: "Email us at support@labhghar.com",
    action: "email",
  },
  {
    key: "helpline",
    icon: "call",
    color: "#388E3C",
    titleHi: "हेल्पलाइन",
    titleEn: "Helpline",
    descHi: "1800-11-0001 (टोल फ्री)",
    descEn: "1800-11-0001 (Toll Free)",
    action: "helpline",
  },
  {
    key: "bug",
    icon: "bug",
    color: "#D32F2F",
    titleHi: "बग रिपोर्ट करें",
    titleEn: "Report a Bug",
    descHi: "ऐप में समस्या बताएं",
    descEn: "Report an issue with the app",
    action: "bug",
  },
  {
    key: "feature",
    icon: "bulb",
    color: "#F57C00",
    titleHi: "सुझाव दें",
    titleEn: "Suggest a Feature",
    descHi: "नई सुविधा का सुझाव दें",
    descEn: "Suggest a new feature",
    action: "feature",
  },
];

const TROUBLESHOOTING = [
  {
    icon: "refresh",
    titleHi: "ऐप रीस्टार्ट करें",
    titleEn: "Restart the App",
    descHi: "ऐप बंद करके दोबारा खोलें",
    descEn: "Close and reopen the app",
  },
  {
    icon: "wifi",
    titleHi: "इंटरनेट चेक करें",
    titleEn: "Check Internet",
    descHi: "Wi-Fi या मोबाइल डेटा ऑन करें",
    descEn: "Turn on Wi-Fi or mobile data",
  },
  {
    icon: "download",
    titleHi: "ऐप अपडेट करें",
    titleEn: "Update the App",
    descHi: "Play Store / App Store से अपडेट करें",
    descEn: "Update from Play Store / App Store",
  },
  {
    icon: "trash",
    titleHi: "कैश साफ़ करें",
    titleEn: "Clear Cache",
    descHi: "Settings > Apps > LabhGhar > Clear Cache",
    descEn: "Settings > Apps > LabhGhar > Clear Cache",
  },
];

export default function HelpSupportScreen({ navigation }) {
  const { colors } = useContext(ThemeContext);
  const { lang } = useContext(LanguageContext);
  const [expandedFaq, setExpandedFaq] = useState(null);

  const toggleFaq = (id) => {
    setExpandedFaq(expandedFaq === id ? null : id);
  };

  const handleAction = (action) => {
    switch (action) {
      case "email":
        Linking.openURL(
          "mailto:support@labhghar.com?subject=" +
            encodeURIComponent("LabhGhar - Help Request")
        );
        break;
      case "helpline":
        Linking.openURL("tel:1800110001");
        break;
      case "bug":
        Linking.openURL(
          "mailto:support@labhghar.com?subject=" +
            encodeURIComponent("[BUG REPORT] LabhGhar App Issue") +
            "&body=" +
            encodeURIComponent(
              "Please describe the issue:\n\n1. What happened?\n2. What did you expect?\n3. Steps to reproduce:\n4. Device & OS version:\n\n"
            )
        );
        break;
      case "feature":
        Linking.openURL(
          "mailto:support@labhghar.com?subject=" +
            encodeURIComponent("[FEATURE REQUEST] LabhGhar App Suggestion") +
            "&body=" +
            encodeURIComponent(
              "Please describe your feature idea:\n\nWhat problem does it solve?\nHow should it work?\n\n"
            )
        );
        break;
    }
  };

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
          {lang === "hi" ? "सहायता और सपोर्ट" : "Help & Support"}
        </Text>
        <View style={{ width: 40 }} />
      </LinearGradient>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Quick Actions */}
        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          {lang === "hi" ? "संपर्क करें" : "GET IN TOUCH"}
        </Text>
        <View style={styles.quickActionsGrid}>
          {QUICK_ACTIONS.map((item) => (
            <TouchableOpacity
              key={item.key}
              style={[styles.quickActionCard, { backgroundColor: colors.card, borderColor: colors.border }]}
              onPress={() => handleAction(item.action)}
              activeOpacity={0.7}
            >
              <View style={[styles.quickActionIcon, { backgroundColor: item.color + "15" }]}>
                <Ionicons name={item.icon} size={24} color={item.color} />
              </View>
              <Text style={[styles.quickActionTitle, { color: colors.text }]}>
                {lang === "hi" ? item.titleHi : item.titleEn}
              </Text>
              <Text style={[styles.quickActionDesc, { color: colors.textSecondary }]}>
                {lang === "hi" ? item.descHi : item.descEn}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* FAQ Section */}
        <View style={[styles.faqHeader, { borderBottomColor: colors.border }]}>
          <Ionicons name="help-circle" size={22} color={colors.navyBlue} />
          <Text style={[styles.faqTitle, { color: colors.text }]}>
            {lang === "hi" ? "अक्सर पूछे जाने वाले सवाल" : "Frequently Asked Questions"}
          </Text>
        </View>

        {FAQ_DATA.map((item) => (
          <View
            key={item.id}
            style={[styles.faqCard, { backgroundColor: colors.card, borderColor: colors.border }]}
          >
            <TouchableOpacity
              style={styles.faqQuestion}
              onPress={() => toggleFaq(item.id)}
              activeOpacity={0.7}
            >
              <Text style={[styles.faqQuestionText, { color: colors.text }]}>
                {lang === "hi" ? item.questionHi : item.questionEn}
              </Text>
              <Ionicons
                name={expandedFaq === item.id ? "chevron-up" : "chevron-down"}
                size={20}
                color={colors.textMuted}
              />
            </TouchableOpacity>
            {expandedFaq === item.id && (
              <View style={[styles.faqAnswer, { borderTopColor: colors.border }]}>
                <Text style={[styles.faqAnswerText, { color: colors.textSecondary }]}>
                  {lang === "hi" ? item.answerHi : item.answerEn}
                </Text>
              </View>
            )}
          </View>
        ))}

        {/* Troubleshooting */}
        <Text style={[styles.sectionTitle, { color: colors.text, marginTop: 10 }]}>
          {lang === "hi" ? "समस्या निवारण" : "TROUBLESHOOTING"}
        </Text>
        <View style={[styles.troubleshootCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          {TROUBLESHOOTING.map((item, idx) => (
            <View key={idx}>
              <View style={styles.troubleshootRow}>
                <View style={[styles.troubleshootIcon, { backgroundColor: colors.navyBlue + "10" }]}>
                  <Ionicons name={item.icon} size={20} color={colors.navyBlue} />
                </View>
                <View style={styles.troubleshootInfo}>
                  <Text style={[styles.troubleshootTitle, { color: colors.text }]}>
                    {lang === "hi" ? item.titleHi : item.titleEn}
                  </Text>
                  <Text style={[styles.troubleshootDesc, { color: colors.textSecondary }]}>
                    {lang === "hi" ? item.descHi : item.descEn}
                  </Text>
                </View>
              </View>
              {idx < TROUBLESHOOTING.length - 1 && (
                <View style={[styles.troubleshootDivider, { backgroundColor: colors.border }]} />
              )}
            </View>
          ))}
        </View>

        {/* Bottom Info */}
        <View style={[styles.bottomInfo, { backgroundColor: colors.navyBlue + "08", borderColor: colors.navyBlue + "20" }]}>
          <Ionicons name="information-circle" size={20} color={colors.navyBlue} />
          <Text style={[styles.bottomInfoText, { color: colors.textSecondary }]}>
            {lang === "hi"
              ? "हमारी सपोर्ट टीम 24-48 घंटे के अंदर जवाब देती है।"
              : "Our support team responds within 24-48 hours."}
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  tricolorStrip: { flexDirection: "row", height: 24 },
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
  scrollContent: { padding: 20, paddingBottom: 40 },
  sectionTitle: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.8,
    marginBottom: 12,
    color: "#888",
  },
  quickActionsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginBottom: 24,
  },
  quickActionCard: {
    width: "47%",
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },
  quickActionIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },
  quickActionTitle: {
    fontSize: 14,
    fontWeight: "700",
    marginBottom: 4,
  },
  quickActionDesc: {
    fontSize: 11,
    lineHeight: 16,
  },
  faqHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingBottom: 12,
    marginBottom: 4,
    borderBottomWidth: 1,
  },
  faqTitle: {
    fontSize: 17,
    fontWeight: "800",
    flex: 1,
  },
  faqCard: {
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 10,
    overflow: "hidden",
  },
  faqQuestion: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    gap: 10,
  },
  faqQuestionText: {
    fontSize: 14,
    fontWeight: "600",
    flex: 1,
  },
  faqAnswer: {
    paddingHorizontal: 16,
    paddingBottom: 16,
    borderTopWidth: 1,
  },
  faqAnswerText: {
    fontSize: 13,
    lineHeight: 22,
    paddingTop: 14,
  },
  troubleshootCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
    marginBottom: 16,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },
  troubleshootRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    paddingVertical: 6,
  },
  troubleshootIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  troubleshootInfo: { flex: 1 },
  troubleshootTitle: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 2,
  },
  troubleshootDesc: {
    fontSize: 12,
    lineHeight: 18,
  },
  troubleshootDivider: {
    height: 1,
    marginVertical: 10,
    marginLeft: 54,
  },
  bottomInfo: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
    gap: 10,
    marginBottom: 10,
  },
  bottomInfoText: {
    fontSize: 12,
    lineHeight: 18,
    flex: 1,
  },
});
