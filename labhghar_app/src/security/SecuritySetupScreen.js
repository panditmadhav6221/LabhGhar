import React, { useState, useRef, useContext, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  StatusBar,
  Alert,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { ThemeContext } from "../context/ThemeContext";
import { LanguageContext } from "../context/LanguageContext";
import useSecurity, { SECURITY_QUESTIONS } from "./useSecurity";

const PIN_LENGTH = 6;

export default function SecuritySetupScreen({ navigation, onSetupComplete }) {
  const { colors } = useContext(ThemeContext);
  const { lang } = useContext(LanguageContext);
  const { setupPin, setupSecurityQuestions, biometricAvailable, biometricEnabled, enableBiometric } = useSecurity();

  const [step, setStep] = useState("pin");
  const [pin, setPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");
  const [selectedQuestions, setSelectedQuestions] = useState([
    { questionId: null, answer: "" },
    { questionId: null, answer: "" },
    { questionId: null, answer: "" },
  ]);
  const [loading, setLoading] = useState(false);
  const pinInputRef = useRef(null);
  const confirmPinInputRef = useRef(null);

  useEffect(() => {
    setTimeout(() => pinInputRef.current?.focus(), 300);
  }, []);

  const handlePinSubmit = () => {
    if (pin.length < PIN_LENGTH) {
      Alert.alert(
        lang === "hi" ? "Truti" : "Error",
        lang === "hi" ? `${PIN_LENGTH} digit ka PIN daalein` : `Enter ${PIN_LENGTH}-digit PIN`
      );
      return;
    }
    setStep("confirm-pin");
    setTimeout(() => confirmPinInputRef.current?.focus(), 300);
  };

  const handleConfirmPinSubmit = () => {
    if (confirmPin.length < PIN_LENGTH) {
      Alert.alert(
        lang === "hi" ? "Truti" : "Error",
        lang === "hi" ? "PIN dobara daalein" : "Re-enter PIN"
      );
      return;
    }
    if (pin !== confirmPin) {
      Alert.alert(
        lang === "hi" ? "Truti" : "Error",
        lang === "hi" ? "PIN match nahi kar raha" : "PINs don't match"
      );
      setConfirmPin("");
      return;
    }
    setStep("questions");
  };

  const updateQuestion = (index, field, value) => {
    const updated = [...selectedQuestions];
    updated[index] = { ...updated[index], [field]: value };
    setSelectedQuestions(updated);
  };

  const getAvailableQuestions = (currentIndex) => {
    const selectedIds = selectedQuestions
      .filter((_, idx) => idx !== currentIndex)
      .map((q) => q.questionId)
      .filter(Boolean);
    return SECURITY_QUESTIONS.filter((q) => !selectedIds.includes(q.id));
  };

  const handleQuestionsSubmit = async () => {
    const allAnswered = selectedQuestions.every(
      (q) => q.questionId && q.answer.trim().length > 0
    );

    if (!allAnswered) {
      Alert.alert(
        lang === "hi" ? "Truti" : "Error",
        lang === "hi"
          ? "Sabhi 3 sawaalon ke jawaab dein"
          : "Answer all 3 security questions"
      );
      return;
    }

    const uniqueQuestions = new Set(selectedQuestions.map((q) => q.questionId));
    if (uniqueQuestions.size !== 3) {
      Alert.alert(
        lang === "hi" ? "Truti" : "Error",
        lang === "hi"
          ? "Alag-alag sawaal chunein"
          : "Select different questions"
      );
      return;
    }

    setLoading(true);
    try {
      await setupPin(pin);
      await setupSecurityQuestions(selectedQuestions);
      setStep("biometric");
    } catch (error) {
      Alert.alert(
        lang === "hi" ? "Truti" : "Error",
        lang === "hi" ? "Setup mein dikkat aayi" : "Setup failed. Try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleBiometricEnable = async () => {
    if (!biometricAvailable) {
      onSetupComplete && onSetupComplete();
      return;
    }
    setLoading(true);
    try {
      await enableBiometric();
    } catch (e) {}
    setLoading(false);
    onSetupComplete && onSetupComplete();
  };

  const handleBiometricSkip = () => {
    onSetupComplete && onSetupComplete();
  };

  const renderPinStep = () => (
    <View style={styles.stepContainer}>
      <View style={[styles.iconContainer, { backgroundColor: colors.navyBlue + "15" }]}>
        <Ionicons name="shield-checkmark" size={60} color={colors.navyBlue} />
      </View>
      <Text style={[styles.title, { color: colors.text }]}>
        {lang === "hi" ? "Document PIN Set Karein" : "Set Document PIN"}
      </Text>
      <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
        {lang === "hi"
          ? "Documents ki suraksha ke liye ek 6-digit PIN banayein"
          : "Create a 6-digit PIN to protect your documents"}
      </Text>

      <TextInput
        ref={pinInputRef}
        style={[styles.pinInput, { borderColor: colors.navyBlue, color: colors.text, backgroundColor: colors.card }]}
        keyboardType="number-pad"
        maxLength={PIN_LENGTH}
        secureTextEntry
        value={pin}
        onChangeText={setPin}
        placeholder="------"
        placeholderTextColor={colors.textMuted}
        textAlign="center"
      />

      <TouchableOpacity
        style={[
          styles.nextBtn,
          { backgroundColor: pin.length < PIN_LENGTH ? colors.textMuted + "40" : colors.navyBlue },
        ]}
        onPress={handlePinSubmit}
        disabled={pin.length < PIN_LENGTH}
        activeOpacity={0.7}
      >
        <Text style={[styles.nextBtnText, { color: pin.length < PIN_LENGTH ? colors.textMuted : "#FFF" }]}>
          {lang === "hi" ? "Aage Badhein" : "Continue"}
        </Text>
      </TouchableOpacity>
    </View>
  );

  const renderConfirmPinStep = () => (
    <View style={styles.stepContainer}>
      <View style={[styles.iconContainer, { backgroundColor: "#FF980015" }]}>
        <Ionicons name="key" size={60} color="#FF9800" />
      </View>
      <Text style={[styles.title, { color: colors.text }]}>
        {lang === "hi" ? "PIN Confirm Karein" : "Confirm PIN"}
      </Text>
      <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
        {lang === "hi"
          ? "Apna 6-digit PIN dobara daalein"
          : "Re-enter your 6-digit PIN"}
      </Text>

      <TextInput
        ref={confirmPinInputRef}
        style={[styles.pinInput, { borderColor: "#FF9800", color: colors.text, backgroundColor: colors.card }]}
        keyboardType="number-pad"
        maxLength={PIN_LENGTH}
        secureTextEntry
        value={confirmPin}
        onChangeText={setConfirmPin}
        placeholder="------"
        placeholderTextColor={colors.textMuted}
        textAlign="center"
      />

      <View style={styles.btnRow}>
        <TouchableOpacity
          style={[styles.backBtn, { borderColor: colors.navyBlue }]}
          onPress={() => { setStep("pin"); setConfirmPin(""); }}
        >
          <Text style={[styles.backBtnText, { color: colors.navyBlue }]}>
            {lang === "hi" ? "Wapas" : "Back"}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.nextBtn,
            { flex: 1, backgroundColor: confirmPin.length < PIN_LENGTH ? colors.textMuted + "40" : "#FF9800" },
          ]}
          onPress={handleConfirmPinSubmit}
          disabled={confirmPin.length < PIN_LENGTH}
        >
          <Text style={[styles.nextBtnText, { color: confirmPin.length < PIN_LENGTH ? colors.textMuted : "#FFF" }]}>
            {lang === "hi" ? "Aage Badhein" : "Continue"}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderQuestionsStep = () => (
    <View style={styles.stepContainer}>
      <View style={[styles.iconContainer, { backgroundColor: "#4CAF5015" }]}>
        <Ionicons name="help-circle" size={60} color="#4CAF50" />
      </View>
      <Text style={[styles.title, { color: colors.text }]}>
        {lang === "hi" ? "Security Sawaal" : "Security Questions"}
      </Text>
      <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
        {lang === "hi"
          ? "PIN bhoolne par in sawaalon se wapas layein"
          : "Use these questions to recover your PIN if forgotten"}
      </Text>

      {selectedQuestions.map((sq, index) => (
        <View key={index} style={[styles.questionCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.questionNumber, { color: colors.navyBlue }]}>
            {index + 1}.
          </Text>
          <View style={{ flex: 1 }}>
            <Text style={[styles.questionLabel, { color: colors.text }]}>
              {lang === "hi" ? "Sawaal Chunein" : "Select Question"}
            </Text>
            <View style={[styles.questionDropdown, { borderColor: colors.border, backgroundColor: colors.background }]}>
              {getAvailableQuestions(index).map((q) => (
                <TouchableOpacity
                  key={q.id}
                  style={[
                    styles.questionOption,
                    sq.questionId === q.id && { backgroundColor: colors.navyBlue + "15", borderColor: colors.navyBlue },
                  ]}
                  onPress={() => updateQuestion(index, "questionId", q.id)}
                >
                  <Text
                    style={[
                      styles.questionOptionText,
                      { color: sq.questionId === q.id ? colors.navyBlue : colors.textSecondary },
                    ]}
                    numberOfLines={2}
                  >
                    {lang === "hi" ? q.textHi : q.textEn}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={[styles.answerLabel, { color: colors.text }]}>
              {lang === "hi" ? "Jawaab" : "Answer"}
            </Text>
            <TextInput
              style={[styles.answerInput, { borderColor: colors.border, color: colors.text, backgroundColor: colors.background }]}
              placeholder={lang === "hi" ? "Yahan jawaab likhein..." : "Type your answer..."}
              placeholderTextColor={colors.textMuted}
              value={sq.answer}
              onChangeText={(val) => updateQuestion(index, "answer", val)}
              editable={!!sq.questionId}
            />
          </View>
        </View>
      ))}

      <View style={styles.btnRow}>
        <TouchableOpacity
          style={[styles.backBtn, { borderColor: colors.navyBlue }]}
          onPress={() => { setStep("confirm-pin"); setConfirmPin(""); }}
        >
          <Text style={[styles.backBtnText, { color: colors.navyBlue }]}>
            {lang === "hi" ? "Wapas" : "Back"}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.nextBtn, { flex: 1, backgroundColor: loading ? colors.textMuted + "40" : "#4CAF50" }]}
          onPress={handleQuestionsSubmit}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#FFF" />
          ) : (
            <Text style={[styles.nextBtnText, { color: "#FFF" }]}>
              {lang === "hi" ? "Set Karein" : "Set Up"}
            </Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderBiometricStep = () => (
    <View style={styles.stepContainer}>
      <View style={[styles.iconContainer, { backgroundColor: "#9C27B015" }]}>
        <Ionicons name={biometricEnabled ? "finger-print" : "finger-print-outline"} size={60} color="#9C27B0" />
      </View>
      <Text style={[styles.title, { color: colors.text }]}>
        {lang === "hi" ? "Biometric Lock" : "Biometric Lock"}
      </Text>
      <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
        {biometricAvailable
          ? lang === "hi"
            ? "Fingerprint ya Face ID se documents ko turant unlock karein"
            : "Unlock documents instantly with Fingerprint or Face ID"
          : lang === "hi"
            ? "Aapke device par biometric uplabdh nahi hai"
            : "Biometric not available on your device"}
      </Text>

      {biometricAvailable && (
        <View style={[styles.biometricInfo, { backgroundColor: colors.navyBlue + "10", borderColor: colors.navyBlue + "20" }]}>
          <Ionicons name="shield-checkmark" size={24} color={colors.navyBlue} />
          <View style={{ flex: 1 }}>
            <Text style={[styles.biometricInfoTitle, { color: colors.text }]}>
              {lang === "hi" ? "Surakshit aur Tez" : "Secure & Fast"}
            </Text>
            <Text style={[styles.biometricInfoSub, { color: colors.textSecondary }]}>
              {lang === "hi"
                ? "PIN dalne ki zaroorat nahi, sirf ungli lagayein"
                : "No need to enter PIN, just touch your finger"}
            </Text>
          </View>
        </View>
      )}

      <View style={styles.btnRow}>
        <TouchableOpacity
          style={[styles.backBtn, { borderColor: colors.navyBlue }]}
          onPress={handleBiometricSkip}
        >
          <Text style={[styles.backBtnText, { color: colors.navyBlue }]}>
            {lang === "hi" ? "Abhi Nahi" : "Skip"}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.nextBtn, { flex: 1, backgroundColor: loading ? colors.textMuted + "40" : "#9C27B0" }]}
          onPress={handleBiometricEnable}
          disabled={loading || !biometricAvailable}
        >
          {loading ? (
            <ActivityIndicator color="#FFF" />
          ) : (
            <Text style={[styles.nextBtnText, { color: "#FFF" }]}>
              {lang === "hi" ? "Enable Karein" : "Enable"}
            </Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar barStyle="light-content" backgroundColor={colors.navyBlue} />
      <LinearGradient colors={[colors.headerGradientStart, colors.headerGradientEnd]} style={styles.header}>
        <TouchableOpacity style={styles.backBtnHeader} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#FFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          {lang === "hi" ? "Security Setup" : "Security Setup"}
        </Text>
        <View style={{ width: 40 }} />
      </LinearGradient>

      <View style={styles.progressContainer}>
        {["pin", "confirm-pin", "questions", "biometric"].map((s, i) => (
          <View
            key={s}
            style={[
              styles.progressDot,
              {
                backgroundColor:
                  step === s ? colors.navyBlue : i < ["pin", "confirm-pin", "questions", "biometric"].indexOf(step) ? colors.navyBlue : colors.textMuted + "40",
              },
            ]}
          />
        ))}
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        {step === "pin" && renderPinStep()}
        {step === "confirm-pin" && renderConfirmPinStep()}
        {step === "questions" && renderQuestionsStep()}
        {step === "biometric" && renderBiometricStep()}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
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
  pinInput: { width: 200, height: 55, borderWidth: 2, borderRadius: 14, fontSize: 26, fontWeight: "bold", letterSpacing: 10, marginBottom: 24 },
  nextBtn: { paddingVertical: 14, paddingHorizontal: 40, borderRadius: 14, minWidth: 160, alignItems: "center" },
  nextBtnText: { fontSize: 16, fontWeight: "bold" },
  backBtn: { paddingVertical: 14, paddingHorizontal: 24, borderRadius: 14, borderWidth: 1.5, marginRight: 12 },
  backBtnText: { fontSize: 16, fontWeight: "600" },
  btnRow: { flexDirection: "row", width: "100%", marginTop: 20 },
  questionCard: { flexDirection: "row", borderWidth: 1, borderRadius: 14, padding: 14, marginBottom: 14, gap: 10 },
  questionNumber: { fontSize: 18, fontWeight: "bold", marginTop: 2 },
  questionLabel: { fontSize: 13, fontWeight: "600", marginBottom: 6 },
  questionDropdown: { borderWidth: 1, borderRadius: 10, marginBottom: 10, overflow: "hidden" },
  questionOption: { padding: 10, borderBottomWidth: 0.5, borderBottomColor: "rgba(0,0,0,0.05)" },
  questionOptionText: { fontSize: 12, lineHeight: 18 },
  answerLabel: { fontSize: 13, fontWeight: "600", marginBottom: 6 },
  answerInput: { borderWidth: 1, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, fontSize: 14 },
  biometricInfo: { flexDirection: "row", alignItems: "center", gap: 12, width: "100%", paddingHorizontal: 16, paddingVertical: 14, borderRadius: 14, borderWidth: 1, marginBottom: 20 },
  biometricInfoTitle: { fontSize: 14, fontWeight: "700" },
  biometricInfoSub: { fontSize: 12, marginTop: 2, lineHeight: 16 },
});
