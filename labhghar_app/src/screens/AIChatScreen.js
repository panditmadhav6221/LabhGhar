import React, { useState, useRef, useContext, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
  Animated,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { ThemeContext } from "../context/ThemeContext";
import { LanguageContext } from "../context/LanguageContext";
import { AuthContext } from "../context/AuthContext";
import { sendChatMessage, sendGuestChatMessage } from "../api/client";

const QUICK_ACTIONS = [
  { icon: "search", labelHi: "योजनाएं", labelEn: "Schemes", action: "schemes" },
  { icon: "school", labelHi: "छात्रवृत्ति", labelEn: "Scholarships", action: "scholarships" },
  { icon: "briefcase", labelHi: "नौकरी", labelEn: "Jobs", action: "jobs" },
  { icon: "medkit", labelHi: "स्वास्थ्य", labelEn: "Health", action: "health" },
  { icon: "call", labelHi: "हेल्पलाइन", labelEn: "Helpline", action: "helpline" },
  { icon: "document-text", labelHi: "प्रमाणपत्र", labelEn: "Certificates", action: "certificates" },
  { icon: "calendar", labelHi: "कैलेंडर", labelEn: "Calendar", action: "calendar" },
  { icon: "location", labelHi: "नज़दीकी सेवा", labelEn: "Nearby", action: "nearby" },
  { icon: "checkmark-circle", labelHi: "पात्रता", labelEn: "Eligibility", action: "eligibility" },
  { icon: "calculator", labelHi: "कैलकुलेटर", labelEn: "Calculator", action: "calculator" },
];

const SUGGESTED_QUESTIONS = [
  { hi: "PM-KISAN क्या है?", en: "What is PM-KISAN?" },
  { hi: "आयुष्मान भारत कैसे apply करें?", en: "How to apply Ayushman Bharat?" },
  { hi: "सरकारी नौकरी ढूंढें", en: "Find government jobs" },
  { hi: "छात्रवृत्ति apply करें", en: "Apply for scholarship" },
  { hi: "पासपोर्ट process", en: "Passport process" },
];

function TypingIndicator({ colors }) {
  const dot1 = useRef(new Animated.Value(0)).current;
  const dot2 = useRef(new Animated.Value(0)).current;
  const dot3 = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animate = (value, delay) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.timing(value, { toValue: -4, duration: 300, useNativeDriver: true }),
          Animated.timing(value, { toValue: 0, duration: 300, useNativeDriver: true }),
        ])
      );
    const a1 = animate(dot1, 0);
    const a2 = animate(dot2, 150);
    const a3 = animate(dot3, 300);
    return () => { a1.stop(); a2.stop(); a3.stop(); };
  }, []);

  return (
    <View style={[styles.typingContainer, { backgroundColor: colors.card }]}>
      <View style={styles.typingDots}>
        <Animated.View style={[styles.typingDot, { backgroundColor: colors.textMuted, transform: [{ translateY: dot1 }] }]} />
        <Animated.View style={[styles.typingDot, { backgroundColor: colors.textMuted, transform: [{ translateY: dot2 }] }]} />
        <Animated.View style={[styles.typingDot, { backgroundColor: colors.textMuted, transform: [{ translateY: dot3 }] }]} />
      </View>
    </View>
  );
}

export default function AIChatScreen({ navigation }) {
  const { colors } = useContext(ThemeContext);
  const { lang } = useContext(LanguageContext);
  const { token } = useContext(AuthContext);
  const [messages, setMessages] = useState([
    {
      id: 1,
      role: "bot",
      text: lang === "hi"
        ? "नमस्ते! मैं LabhGhar सहायक हूँ।\n\nसरकारी योजनाओं, छात्रवृत्ति, नौकरियों या किसी भी सेवा के बारे में कुछ भी पूछ सकते हैं। मैं आपकी मदद करूँगा।"
        : "Hello! I'm LabhGhar assistant.\n\nFeel free to ask me anything about government schemes, scholarships, jobs, or any service. I'm here to help.",
    },
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    scrollRef.current?.scrollToEnd({ animated: true });
  }, [messages]);

  const handleSend = async (text) => {
    const messageText = text || input.trim();
    if (!messageText || isTyping) return;

    const userMsg = { id: Date.now(), role: "user", text: messageText };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsTyping(true);

    try {
      const history = messages.slice(-10).map((m) => ({
        role: m.role === "user" ? "user" : "assistant",
        text: m.text,
      }));

      let response;
      if (token) {
        response = await sendChatMessage(messageText, history, token);
      } else {
        response = await sendGuestChatMessage(messageText, history);
      }

      const botMsg = {
        id: Date.now() + 1,
        role: "bot",
        text: response.reply || "Sorry, couldn't process that. Please try again.",
      };
      setMessages((prev) => [...prev, botMsg]);
    } catch (err) {
      const botMsg = {
        id: Date.now() + 1,
        role: "bot",
        text: lang === "hi"
          ? "Maaf karein, kuch gadbad ho gayi. Dobara try karein."
          : "Sorry, something went wrong. Please try again.",
      };
      setMessages((prev) => [...prev, botMsg]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleQuickAction = (action) => {
    const questions = {
      schemes: lang === "hi" ? "Mujhe sarkari yojanao ki jankari chahiye" : "Tell me about government schemes",
      scholarships: lang === "hi" ? "Chhatravritti ke baare mein batayein" : "Tell me about scholarships",
      jobs: lang === "hi" ? "Sarkari naukri ke baare mein batayein" : "Tell me about government jobs",
      health: lang === "hi" ? "Swasthya yojanao ke baare mein batayein" : "Tell me about health schemes",
      helpline: lang === "hi" ? "Helpline number batayein" : "Give me helpline numbers",
      certificates: lang === "hi" ? "Pramanpatra kaise apply karein" : "How to apply for certificates",
      calendar: lang === "hi" ? "Sarkari chuttiya aur dates batayein" : "Tell me about holidays and important dates",
      nearby: lang === "hi" ? "Najdeeki sarkari karyalay dhundhein" : "Find nearby government offices",
      eligibility: lang === "hi" ? "Meri yojanao ki patrata check karein" : "Check my scheme eligibility",
      calculator: lang === "hi" ? "Labh calculator chalayein" : "Calculate my benefits",
    };
    handleSend(questions[action] || action);
  };

  const renderMessage = (msg, index) => {
    const isUser = msg.role === "user";
    const isLast = index === messages.length - 1;
    return (
      <View key={msg.id} style={[styles.messageRow, isUser ? styles.userRow : styles.botRow]}>
        {!isUser && (
          <View style={[styles.avatar, { backgroundColor: colors.navyBlue }]}>
            <Text style={styles.avatarText}>LG</Text>
          </View>
        )}
        <View style={[styles.messageWrap, isUser && styles.userMessageWrap]}>
          {!isUser && <Text style={[styles.senderName, { color: colors.textMuted }]}>{lang === "hi" ? "LabhGhar" : "LabhGhar"}</Text>}
          <View
            style={[
              styles.messageBubble,
              isUser
                ? [styles.userBubble, { backgroundColor: colors.navyBlue }]
                : [styles.botBubble, { backgroundColor: colors.card }],
            ]}
          >
            <Text
              style={[
                styles.messageText,
                isUser ? { color: "#FFF" } : { color: colors.text },
              ]}
            >
              {msg.text}
            </Text>
          </View>
          <Text style={[styles.timestamp, { color: colors.textMuted }]}>
            {new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
          </Text>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={["top"]}>
      <StatusBar barStyle="light-content" />
      <LinearGradient colors={[colors.headerGradientStart, colors.headerGradientEnd]} style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={22} color="#FFF" />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <View style={[styles.headerAvatar, { backgroundColor: "rgba(255,255,255,0.2)" }]}>
            <Text style={styles.headerAvatarText}>LG</Text>
          </View>
          <View>
            <Text style={styles.headerTitle}>LabhGhar</Text>
            <View style={styles.statusRow}>
              <View style={styles.onlineDot} />
              <Text style={styles.headerSub}>{lang === "hi" ? "Online" : "Online"}</Text>
            </View>
          </View>
        </View>
        <View style={{ width: 40 }} />
      </LinearGradient>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        keyboardVerticalOffset={0}
      >
        <ScrollView
          ref={scrollRef}
          style={styles.chatArea}
          contentContainerStyle={styles.chatContent}
          showsVerticalScrollIndicator={false}
          onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: true })}
        >
          {messages.map((msg, i) => renderMessage(msg, i))}

          {isTyping && (
            <View style={[styles.messageRow, styles.botRow]}>
              <View style={[styles.avatar, { backgroundColor: colors.navyBlue }]}>
                <Text style={styles.avatarText}>LG</Text>
              </View>
              <View>
                <Text style={[styles.senderName, { color: colors.textMuted }]}>LabhGhar</Text>
                <TypingIndicator colors={colors} />
              </View>
            </View>
          )}
        </ScrollView>

        <View style={[styles.quickActionBar, { backgroundColor: colors.card, borderTopColor: colors.border }]}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.quickActionsScroll}>
            {QUICK_ACTIONS.map((action, idx) => (
              <TouchableOpacity
                key={idx}
                style={[styles.quickActionChip, { backgroundColor: colors.navyBlue + "10", borderColor: colors.navyBlue + "25" }]}
                onPress={() => handleQuickAction(action.action)}
                activeOpacity={0.7}
              >
                <Ionicons name={action.icon} size={15} color={colors.navyBlue} />
                <Text style={[styles.quickActionLabel, { color: colors.navyBlue }]}>
                  {lang === "hi" ? action.labelHi : action.labelEn}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        <View style={[styles.inputBar, { backgroundColor: colors.card, borderTopColor: colors.border }]}>
          <TextInput
            style={[styles.textInput, { color: colors.text, backgroundColor: colors.background, borderColor: colors.border }]}
            placeholder={lang === "hi" ? "Kuch bhi puchein..." : "Ask anything..."}
            placeholderTextColor={colors.textMuted}
            value={input}
            onChangeText={setInput}
            onSubmitEditing={() => handleSend()}
            returnKeyType="send"
            editable={!isTyping}
          />
          <TouchableOpacity
            style={[
              styles.sendBtn,
              { backgroundColor: input.trim() && !isTyping ? colors.navyBlue : colors.border },
            ]}
            onPress={() => handleSend()}
            activeOpacity={0.7}
            disabled={!input.trim() || isTyping}
          >
            <Ionicons name="send" size={18} color="#FFF" />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  flex: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "rgba(255,255,255,0.15)",
    alignItems: "center",
    justifyContent: "center",
  },
  headerCenter: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  headerAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  headerAvatarText: { color: "#FFF", fontSize: 14, fontWeight: "700" },
  headerTitle: { fontSize: 16, fontWeight: "700", color: "#FFF" },
  statusRow: { flexDirection: "row", alignItems: "center", gap: 5 },
  onlineDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: "#4CAF50",
  },
  headerSub: { fontSize: 11, color: "rgba(255,255,255,0.8)", fontWeight: "500" },
  chatArea: { flex: 1 },
  chatContent: { padding: 16, paddingBottom: 8 },
  messageRow: {
    flexDirection: "row",
    marginBottom: 14,
    alignItems: "flex-end",
  },
  userRow: { justifyContent: "flex-end" },
  botRow: { justifyContent: "flex-start" },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 8,
  },
  avatarText: { color: "#FFF", fontSize: 11, fontWeight: "700" },
  messageWrap: { maxWidth: "78%" },
  userMessageWrap: { alignItems: "flex-end" },
  senderName: { fontSize: 10, fontWeight: "600", marginBottom: 3, marginLeft: 4 },
  messageBubble: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 18,
  },
  userBubble: { borderBottomRightRadius: 4 },
  botBubble: { borderBottomLeftRadius: 4 },
  messageText: { fontSize: 14, lineHeight: 21 },
  timestamp: { fontSize: 9, marginTop: 3, marginLeft: 4, fontWeight: "500" },
  typingContainer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 18,
    borderBottomLeftRadius: 4,
  },
  typingDots: { flexDirection: "row", gap: 4 },
  typingDot: { width: 6, height: 6, borderRadius: 3 },
  quickActionBar: {
    borderTopWidth: 1,
    paddingVertical: 8,
  },
  quickActionsScroll: { paddingHorizontal: 12, gap: 8 },
  quickActionChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
  },
  quickActionLabel: { fontSize: 12, fontWeight: "600" },
  inputBar: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderTopWidth: 1,
    gap: 10,
  },
  textInput: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 24,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: 14,
  },
  sendBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
});
