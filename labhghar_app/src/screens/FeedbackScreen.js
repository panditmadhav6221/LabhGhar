import React, { useState, useEffect, useContext } from "react";
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  Alert,
  Linking,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { ThemeContext } from "../context/ThemeContext";
import { LanguageContext } from "../context/LanguageContext";
import { AuthContext } from "../context/AuthContext";
import { submitFeedback, getFAQs } from "../api/client";

const FAQ_ITEMS_FALLBACK = [
  {
    id: 1,
    questionHi: "मैं अपना PIN कैसे रीसेट करूँ?",
    questionEn: "How do I reset my PIN?",
    answerHi: "Settings > Security > PIN Change पर जाएँ। अपना पुराना PIN डालें और नया PIN सेट करें।",
    answerEn: "Go to Settings > Security > Change PIN. Enter your old PIN and set a new one.",
  },
  {
    id: 2,
    questionHi: "बायोमेट्रिक कैसे चालू करें?",
    questionEn: "How to enable biometric?",
    answerHi: "Settings > Security में जाएँ और बायोमेट्रिक लॉगिन विकल्प चालू करें।",
    answerEn: "Go to Settings > Security and enable the biometric login option.",
  },
  {
    id: 3,
    questionHi: "सपोर्ट से कैसे संपर्क करें?",
    questionEn: "How to contact support?",
    answerHi: "आप support@labhghar.com पर ईमेल कर सकते हैं या Settings > Help & Support पर क्लिक करें।",
    answerEn: "You can email support@labhghar.com or click Settings > Help & Support.",
  },
];

export default function FeedbackScreen({ navigation }) {
  const { colors } = useContext(ThemeContext);
  const { lang } = useContext(LanguageContext);
  const { token } = useContext(AuthContext);
  const [type, setType] = useState("feedback");
  const [message, setMessage] = useState("");
  const [email, setEmail] = useState("");
  const [rating, setRating] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [expandedFaq, setExpandedFaq] = useState(null);
  const [faqItems, setFaqItems] = useState(FAQ_ITEMS_FALLBACK);
  const [loadingFaq, setLoadingFaq] = useState(true);

  const feedbackTypes = [
    { key: "feedback", labelHi: "Feedback", labelEn: "Feedback", icon: "chatbubble-ellipses" },
    { key: "bug", labelHi: "Bug Report", labelEn: "Bug Report", icon: "bug" },
    { key: "feature", labelHi: "Feature Request", labelEn: "Feature Request", icon: "bulb" },
  ];

  useEffect(() => { loadFAQs(); }, []);

  const loadFAQs = async () => {
    try {
      setLoadingFaq(true);
      const data = await getFAQs();
      if (data && data.length > 0) {
        setFaqItems(data.map((f, idx) => ({
          id: f.id || idx + 1,
          questionHi: f.question_hi || f.question,
          questionEn: f.question,
          answerHi: f.answer_hi || f.answer,
          answerEn: f.answer,
        })));
      }
    } catch (e) {
      console.log("Load FAQs error:", e);
    } finally {
      setLoadingFaq(false);
    }
  };

  const handleSubmit = async () => {
    if (!message.trim()) {
      Alert.alert(lang === "hi" ? "कृपया संदेश लिखें" : "Please enter message");
      return;
    }
    try {
      await submitFeedback({ type, message, email, rating }, token);
      setSubmitted(true);
    } catch (e) {
      console.log("Submit feedback error:", e);
      const subject = `[${type.toUpperCase()}] LabhGhar App Feedback`;
      const body = `Type: ${type}\nRating: ${rating}/5\nMessage: ${message}\nEmail: ${email}`;
      Linking.openURL(`mailto:support@labhghar.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`);
      setSubmitted(true);
    }
  };

  const handleReset = () => {
    setType("feedback");
    setMessage("");
    setEmail("");
    setRating(0);
    setSubmitted(false);
  };

  const toggleFaq = (id) => {
    setExpandedFaq(expandedFaq === id ? null : id);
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
          {lang === "hi" ? "Feedback & Support" : "Feedback & Support"}
        </Text>
        <View style={{ width: 40 }} />
      </LinearGradient>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {submitted ? (
          <View style={[styles.successCard, { backgroundColor: colors.card }]}>
            <View style={[styles.successIconWrap, { backgroundColor: colors.green + "15" }]}>
              <Ionicons name="checkmark-circle" size={64} color={colors.green} />
            </View>
            <Text style={[styles.successTitle, { color: colors.text }]}>
              {lang === "hi" ? "संदेश भेजा गया!" : "Message Sent!"}
            </Text>
            <Text style={[styles.successSub, { color: colors.textSecondary }]}>
              {lang === "hi"
                ? "आपका संदेश सपोर्ट टीम को भेज दिया गया है। जल्द ही जवाब मिलेगा।"
                : "Your message has been sent to the support team. You will hear back soon."}
            </Text>
            <TouchableOpacity style={[styles.submitBtn, { backgroundColor: colors.saffron }]} onPress={handleReset}>
              <Ionicons name="add-circle" size={20} color="#FFF" />
              <Text style={styles.submitBtnText}>
                {lang === "hi" ? "नया संदेश भेजें" : "Send Another"}
              </Text>
            </TouchableOpacity>
          </View>
        ) : (
          <>
            <View style={[styles.sectionCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>
                {lang === "hi" ? "प्रकार चुनें" : "SELECT TYPE"}
              </Text>
              <View style={styles.typeRow}>
                {feedbackTypes.map((item) => (
                  <TouchableOpacity
                    key={item.key}
                    style={[
                      styles.typeChip,
                      {
                        backgroundColor: type === item.key ? colors.saffron : colors.saffron + "10",
                        borderColor: type === item.key ? colors.saffron : colors.border,
                      },
                    ]}
                    onPress={() => setType(item.key)}
                    activeOpacity={0.7}
                  >
                    <Ionicons
                      name={item.icon}
                      size={16}
                      color={type === item.key ? "#FFF" : colors.textSecondary}
                    />
                    <Text
                      style={[
                        styles.typeChipText,
                        { color: type === item.key ? "#FFF" : colors.textSecondary },
                      ]}
                    >
                      {lang === "hi" ? item.labelHi : item.labelEn}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View style={[styles.sectionCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>
                {lang === "hi" ? "रेटिंग" : "RATING"}
              </Text>
              <View style={styles.ratingRow}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <TouchableOpacity key={star} onPress={() => setRating(star)} activeOpacity={0.6}>
                    <Ionicons
                      name={star <= rating ? "star" : "star-outline"}
                      size={36}
                      color={star <= rating ? "#FFB800" : colors.textMuted}
                      style={styles.starIcon}
                    />
                  </TouchableOpacity>
                ))}
              </View>
              {rating > 0 && (
                <Text style={[styles.ratingText, { color: colors.textSecondary }]}>
                  {rating === 1 && (lang === "hi" ? "बहुत खराब" : "Very Poor")}
                  {rating === 2 && (lang === "hi" ? "खराब" : "Poor")}
                  {rating === 3 && (lang === "hi" ? "ठीक है" : "Average")}
                  {rating === 4 && (lang === "hi" ? "अच्छा" : "Good")}
                  {rating === 5 && (lang === "hi" ? "बहुत अच्छा" : "Excellent")}
                </Text>
              )}
            </View>

            <View style={[styles.sectionCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>
                {lang === "hi" ? "संदेश" : "MESSAGE"}
              </Text>
              <TextInput
                style={[styles.messageInput, { color: colors.text, borderColor: colors.border, backgroundColor: colors.background }]}
                placeholder={lang === "hi" ? "अपना संदेश लिखें..." : "Write your message..."}
                placeholderTextColor={colors.textMuted}
                multiline
                numberOfLines={4}
                textAlignVertical="top"
                value={message}
                onChangeText={setMessage}
              />
            </View>

            <View style={[styles.sectionCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>
                {lang === "hi" ? "ईमेल (ऐच्छिक)" : "EMAIL (OPTIONAL)"}
              </Text>
              <TextInput
                style={[styles.emailInput, { color: colors.text, borderColor: colors.border, backgroundColor: colors.background }]}
                placeholder={lang === "hi" ? "your@email.com" : "your@email.com"}
                placeholderTextColor={colors.textMuted}
                keyboardType="email-address"
                autoCapitalize="none"
                value={email}
                onChangeText={setEmail}
              />
            </View>

            <TouchableOpacity
              style={[styles.submitBtn, { backgroundColor: colors.saffron }]}
              onPress={handleSubmit}
              activeOpacity={0.8}
            >
              <Ionicons name="send" size={20} color="#FFF" />
              <Text style={styles.submitBtnText}>
                {lang === "hi" ? "संदेश भेजें" : "Send Message"}
              </Text>
            </TouchableOpacity>
          </>
        )}

        <View style={[styles.faqHeader, { borderBottomColor: colors.border }]}>
          <Ionicons name="help-circle" size={22} color={colors.navyBlue} />
          <Text style={[styles.faqTitle, { color: colors.text }]}>
            {lang === "hi" ? "अक्सर पूछे जाने वाले सवाल" : "Frequently Asked Questions"}
          </Text>
        </View>

        {loadingFaq ? (
          <ActivityIndicator size="small" color={colors.navyBlue} style={{ marginVertical: 20 }} />
        ) : faqItems.map((item) => (
          <View key={item.id} style={[styles.faqCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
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

        <View style={[styles.contactCard, { backgroundColor: colors.navyBlue + "10", borderColor: colors.navyBlue + "20" }]}>
          <Ionicons name="call" size={24} color={colors.navyBlue} />
          <View style={styles.contactInfo}>
            <Text style={[styles.contactTitle, { color: colors.text }]}>
              {lang === "hi" ? "तुरंत सहायता" : "Need Help?"}
            </Text>
            <Text style={[styles.contactSub, { color: colors.textSecondary }]}>
              {lang === "hi" ? "1800-11-0001 (Toll Free)" : "1800-11-0001 (Toll Free)"}
            </Text>
          </View>
          <TouchableOpacity
            style={[styles.contactBtn, { backgroundColor: colors.navyBlue }]}
            onPress={() => Linking.openURL("tel:1800110001")}
          >
            <Ionicons name="call" size={18} color="#FFF" />
          </TouchableOpacity>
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
  sectionCard: {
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
  sectionLabel: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.8,
    marginBottom: 12,
  },
  typeRow: {
    flexDirection: "row",
    gap: 10,
  },
  typeChip: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    gap: 6,
  },
  typeChipText: {
    fontSize: 12,
    fontWeight: "600",
  },
  ratingRow: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 8,
  },
  starIcon: {
    marginHorizontal: 4,
  },
  ratingText: {
    fontSize: 13,
    fontWeight: "600",
    textAlign: "center",
    marginTop: 10,
  },
  messageInput: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 14,
    fontSize: 14,
    minHeight: 110,
    lineHeight: 20,
  },
  emailInput: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 14,
    fontSize: 14,
  },
  submitBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
    borderRadius: 14,
    gap: 10,
    marginBottom: 24,
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
  },
  submitBtnText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#FFF",
  },
  successCard: {
    borderRadius: 18,
    padding: 30,
    alignItems: "center",
    marginBottom: 24,
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
  },
  successIconWrap: {
    width: 100,
    height: 100,
    borderRadius: 50,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
  },
  successTitle: {
    fontSize: 22,
    fontWeight: "800",
    marginBottom: 10,
    textAlign: "center",
  },
  successSub: {
    fontSize: 14,
    lineHeight: 22,
    textAlign: "center",
    marginBottom: 24,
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
  contactCard: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
    marginTop: 8,
    gap: 12,
  },
  contactInfo: {
    flex: 1,
  },
  contactTitle: {
    fontSize: 14,
    fontWeight: "700",
  },
  contactSub: {
    fontSize: 12,
    marginTop: 2,
  },
  contactBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
});
