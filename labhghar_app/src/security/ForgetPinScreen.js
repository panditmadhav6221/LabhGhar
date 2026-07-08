import React, { useState, useRef, useContext, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  StatusBar,
  Alert,
  ActivityIndicator,
  ScrollView,
  Keyboard,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { ThemeContext } from "../context/ThemeContext";
import { LanguageContext } from "../context/LanguageContext";
import useSecurity, { SECURITY_QUESTIONS, SecureStorage } from "./useSecurity";

export default function ForgetPinScreen({ navigation, onResetComplete }) {
  const { colors } = useContext(ThemeContext);
  const { lang } = useContext(LanguageContext);
  const { getSecurityQuestions, verifySecurityAnswers } = useSecurity();

  const [step, setStep] = useState("questions");
  const [storedQuestions, setStoredQuestions] = useState([]);
  const [answers, setAnswers] = useState([]);
  const [newPin, setNewPin] = useState("");
  const [confirmNewPin, setConfirmNewPin] = useState("");
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const newPinInputRef = useRef(null);
  const confirmPinInputRef = useRef(null);

  useEffect(() => {
    loadSecurityQuestions();
  }, []);

  useEffect(() => {
    if (step === "new-pin") {
      setTimeout(() => newPinInputRef.current?.focus(), 300);
    } else if (step === "confirm-new-pin") {
      setTimeout(() => confirmPinInputRef.current?.focus(), 300);
    }
  }, [step]);

  const loadSecurityQuestions = async () => {
    try {
      const questions = await getSecurityQuestions();
      if (!questions || questions.length === 0) {
        Alert.alert(
          lang === "hi" ? "Truti" : "Error",
          lang === "hi"
            ? "Koi security questions nahi mile. Pehle setup karein."
            : "No security questions found. Please set up first.",
          [{ text: "OK", onPress: () => navigation.goBack() }]
        );
        return;
      }
      setStoredQuestions(questions);
      setAnswers(questions.map(() => ""));
    } catch (error) {
      Alert.alert(
        lang === "hi" ? "Truti" : "Error",
        lang === "hi" ? "Questions load nahi ho paye" : "Failed to load questions"
      );
    } finally {
      setFetching(false);
    }
  };

  const getQuestionText = (questionId) => {
    const question = SECURITY_QUESTIONS.find((q) => q.id === questionId);
    if (!question) return "";
    return lang === "hi" ? question.textHi : question.textEn;
  };

  const handleVerifyAnswers = async () => {
    const hasAnyAnswer = answers.some((a) => a.trim().length > 0);
    if (!hasAnyAnswer) {
      Alert.alert(
        lang === "hi" ? "Truti" : "Error",
        lang === "hi"
          ? "Kam se kam ek sawaal ka jawaab dein"
          : "Answer at least one security question"
      );
      return;
    }

    setLoading(true);
    try {
      const result = await verifySecurityAnswers(
        storedQuestions.map((sq, idx) => ({ ...sq, answer: answers[idx] }))
      );

      if (result.success) {
        setStep("new-pin");
      } else {
        Alert.alert(
          lang === "hi" ? "Galat Jawaab" : "Wrong Answer",
          lang === "hi"
            ? "Jawaab galat hai. Dobara try karein."
            : "Incorrect answer. Please try again."
        );
        setAnswers(answers.map(() => ""));
      }
    } catch (error) {
      Alert.alert(
        lang === "hi" ? "Truti" : "Error",
        lang === "hi" ? "Verification mein dikkat aayi" : "Verification failed"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleNewPinSubmit = () => {
    if (newPin.length < 6) {
      Alert.alert(
        lang === "hi" ? "Truti" : "Error",
        lang === "hi" ? "6 digit ka PIN daalein" : "Enter 6-digit PIN"
      );
      return;
    }
    setStep("confirm-new-pin");
    setTimeout(() => confirmPinInputRef.current?.focus(), 300);
  };

  const handleConfirmNewPinSubmit = async () => {
    Keyboard.dismiss();
    if (confirmNewPin.length < 6) {
      Alert.alert(
        lang === "hi" ? "Truti" : "Error",
        lang === "hi" ? "6 digit ka PIN daalein" : "Enter 6-digit PIN"
      );
      return;
    }
    if (newPin !== confirmNewPin) {
      Alert.alert(
        lang === "hi" ? "Truti" : "Error",
        lang === "hi" ? "PIN match nahi kar raha" : "PINs don't match"
      );
      setConfirmNewPin("");
      return;
    }

    setLoading(true);
    try {
      await SecureStorage.setItemAsync("doc_security_pin", newPin);
      await SecureStorage.setItemAsync("doc_pin_attempts", "0");
      Alert.alert(
        lang === "hi" ? "Safalta!" : "Success!",
        lang === "hi"
          ? "Naya PIN set ho gaya hai!"
          : "Your new PIN has been set!",
        [{ text: "OK", onPress: () => onResetComplete && onResetComplete() }]
      );
    } catch (error) {
      Alert.alert(
        lang === "hi" ? "Truti" : "Error",
        lang === "hi" ? "PIN reset mein dikkat aayi" : "Failed to reset PIN"
      );
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.navyBlue} />
        <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
          {lang === "hi" ? "Questions load ho rahe hain..." : "Loading questions..."}
        </Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar barStyle="light-content" backgroundColor={colors.navyBlue} />
      <LinearGradient colors={[colors.headerGradientStart, colors.headerGradientEnd]} style={styles.header}>
        <TouchableOpacity style={styles.backBtnHeader} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#FFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          {lang === "hi" ? "PIN Reset" : "Reset PIN"}
        </Text>
        <View style={{ width: 40 }} />
      </LinearGradient>

      <View style={styles.progressContainer}>
        {["questions", "new-pin", "confirm-new-pin"].map((s, i) => (
          <View
            key={s}
            style={[
              styles.progressDot,
              {
                backgroundColor:
                  step === s ? colors.navyBlue : i < ["questions", "new-pin", "confirm-new-pin"].indexOf(step) ? colors.navyBlue : colors.textMuted + "40",
              },
            ]}
          />
        ))}
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        {step === "questions" && (
          <View style={styles.stepContainer}>
            <View style={[styles.iconContainer, { backgroundColor: "#4CAF5015" }]}>
              <Ionicons name="help-circle" size={60} color="#4CAF50" />
            </View>
            <Text style={[styles.title, { color: colors.text }]}>
              {lang === "hi" ? "Security Sawaal" : "Security Questions"}
            </Text>
            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
              {lang === "hi"
                ? "Kam se kam ek sawaal ka jawaab dein"
                : "Answer at least one security question to reset PIN"}
            </Text>

            {storedQuestions.map((sq, index) => (
              <View key={index} style={[styles.questionCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <View style={styles.questionHeader}>
                  <Ionicons name="help-circle" size={20} color={colors.navyBlue} />
                  <Text style={[styles.questionText, { color: colors.text }]} numberOfLines={3}>
                    {getQuestionText(sq.questionId)}
                  </Text>
                </View>
                <TextInput
                  style={[styles.answerInput, { borderColor: colors.border, color: colors.text, backgroundColor: colors.background }]}
                  placeholder={lang === "hi" ? "Jawaab yahan likhein..." : "Type your answer here..."}
                  placeholderTextColor={colors.textMuted}
                  value={answers[index]}
                  onChangeText={(val) => {
                    const updated = [...answers];
                    updated[index] = val;
                    setAnswers(updated);
                  }}
                />
              </View>
            ))}

            <View style={styles.btnRow}>
              <TouchableOpacity
                style={[styles.backBtn, { borderColor: colors.navyBlue }]}
                onPress={() => navigation.goBack()}
              >
                <Text style={[styles.backBtnText, { color: colors.navyBlue }]}>
                  {lang === "hi" ? "Wapas" : "Back"}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.nextBtn, { flex: 1, backgroundColor: loading ? colors.textMuted + "40" : colors.navyBlue }]}
                onPress={handleVerifyAnswers}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color="#FFF" />
                ) : (
                  <Text style={[styles.nextBtnText, { color: "#FFF" }]}>
                    {lang === "hi" ? "Verify Karein" : "Verify"}
                  </Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        )}

        {step === "new-pin" && (
          <View style={styles.stepContainer}>
            <View style={[styles.iconContainer, { backgroundColor: "#FF980015" }]}>
              <Ionicons name="key" size={60} color="#FF9800" />
            </View>
            <Text style={[styles.title, { color: colors.text }]}>
              {lang === "hi" ? "Naya PIN Banayein" : "Create New PIN"}
            </Text>
            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
              {lang === "hi"
                ? "Apna naya 6-digit PIN daalein"
                : "Enter your new 6-digit PIN"}
            </Text>

            <TextInput
              ref={newPinInputRef}
              style={[styles.pinInput, { borderColor: "#FF9800", color: colors.text, backgroundColor: colors.card }]}
              keyboardType="number-pad"
              maxLength={6}
              secureTextEntry
              value={newPin}
              onChangeText={setNewPin}
              placeholder="------"
              placeholderTextColor={colors.textMuted}
              textAlign="center"
            />

            <View style={styles.btnRow}>
              <TouchableOpacity
                style={[styles.backBtn, { borderColor: colors.navyBlue }]}
                onPress={() => { setStep("questions"); setNewPin(""); }}
              >
                <Text style={[styles.backBtnText, { color: colors.navyBlue }]}>
                  {lang === "hi" ? "Wapas" : "Back"}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.nextBtn, { flex: 1, backgroundColor: newPin.length < 6 ? colors.textMuted + "40" : "#FF9800" }]}
                onPress={handleNewPinSubmit}
                disabled={newPin.length < 6}
              >
                <Text style={[styles.nextBtnText, { color: newPin.length < 6 ? colors.textMuted : "#FFF" }]}>
                  {lang === "hi" ? "Aage Badhein" : "Continue"}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {step === "confirm-new-pin" && (
          <View style={styles.stepContainer}>
            <View style={[styles.iconContainer, { backgroundColor: "#4CAF5015" }]}>
              <Ionicons name="shield-checkmark" size={60} color="#4CAF50" />
            </View>
            <Text style={[styles.title, { color: colors.text }]}>
              {lang === "hi" ? "PIN Confirm Karein" : "Confirm New PIN"}
            </Text>
            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
              {lang === "hi"
                ? "Naya PIN dobara daalein"
                : "Re-enter your new PIN"}
            </Text>

            <TextInput
              ref={confirmPinInputRef}
              style={[styles.pinInput, { borderColor: "#4CAF50", color: colors.text, backgroundColor: colors.card }]}
              keyboardType="number-pad"
              maxLength={6}
              secureTextEntry
              value={confirmNewPin}
              onChangeText={setConfirmNewPin}
              placeholder="------"
              placeholderTextColor={colors.textMuted}
              textAlign="center"
            />

            <View style={styles.btnRow}>
              <TouchableOpacity
                style={[styles.backBtn, { borderColor: colors.navyBlue }]}
                onPress={() => { setStep("new-pin"); setConfirmNewPin(""); }}
              >
                <Text style={[styles.backBtnText, { color: colors.navyBlue }]}>
                  {lang === "hi" ? "Wapas" : "Back"}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.nextBtn, { flex: 1, backgroundColor: loading ? colors.textMuted + "40" : "#4CAF50" }]}
                onPress={handleConfirmNewPinSubmit}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color="#FFF" />
                ) : (
                  <Text style={[styles.nextBtnText, { color: "#FFF" }]}>
                    {lang === "hi" ? "Naya PIN Set Karein" : "Set New PIN"}
                  </Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  loadingContainer: { flex: 1, justifyContent: "center", alignItems: "center", gap: 12 },
  loadingText: { fontSize: 14, fontWeight: "600" },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 16, paddingVertical: 14 },
  backBtnHeader: { width: 40, height: 40, borderRadius: 20, backgroundColor: "rgba(255,255,255,0.2)", alignItems: "center", justifyContent: "center" },
  headerTitle: { fontSize: 18, fontWeight: "bold", color: "#FFF" },
  progressContainer: { flexDirection: "row", justifyContent: "center", gap: 10, paddingVertical: 16 },
  progressDot: { width: 10, height: 10, borderRadius: 5 },
  scrollContent: { flexGrow: 1, paddingHorizontal: 24, paddingBottom: 40 },
  stepContainer: { alignItems: "center", paddingTop: 20 },
  iconContainer: { width: 100, height: 100, borderRadius: 50, alignItems: "center", justifyContent: "center", marginBottom: 20 },
  title: { fontSize: 22, fontWeight: "bold", textAlign: "center", marginBottom: 8 },
  subtitle: { fontSize: 14, textAlign: "center", marginBottom: 30, lineHeight: 20, paddingHorizontal: 10 },
  questionCard: { width: "100%", borderWidth: 1, borderRadius: 14, padding: 16, marginBottom: 14 },
  questionHeader: { flexDirection: "row", gap: 8, marginBottom: 12, alignItems: "flex-start" },
  questionText: { fontSize: 14, fontWeight: "600", flex: 1, lineHeight: 20 },
  answerInput: { borderWidth: 1, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, fontSize: 14, width: "100%" },
  pinInput: { width: 200, height: 55, borderWidth: 2, borderRadius: 14, fontSize: 26, fontWeight: "bold", letterSpacing: 10 },
  nextBtn: { paddingVertical: 14, paddingHorizontal: 40, borderRadius: 14, minWidth: 160, alignItems: "center" },
  nextBtnText: { fontSize: 16, fontWeight: "bold" },
  backBtn: { paddingVertical: 14, paddingHorizontal: 24, borderRadius: 14, borderWidth: 1.5, marginRight: 12 },
  backBtnText: { fontSize: 16, fontWeight: "600" },
  btnRow: { flexDirection: "row", width: "100%", marginTop: 20 },
});
