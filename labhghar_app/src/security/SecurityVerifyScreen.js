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
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { ThemeContext } from "../context/ThemeContext";
import { LanguageContext } from "../context/LanguageContext";
import useSecurity, { MAX_WRONG_ATTEMPTS, LOCKOUT_DURATION } from "./useSecurity";

export default function SecurityVerifyScreen({ navigation, onVerified, onForgetPin }) {
  const { colors } = useContext(ThemeContext);
  const { lang } = useContext(LanguageContext);
  const {
    verifyPin,
    authenticateWithBiometric,
    isLocked,
    lockoutTimer,
    wrongAttempts,
    biometricAvailable,
    biometricEnabled,
    biometricType,
    loading,
  } = useSecurity();

  const [pin, setPin] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [showForgetPin, setShowForgetPin] = useState(false);
  const pinInputRef = useRef(null);

  useEffect(() => {
    setTimeout(() => pinInputRef.current?.focus(), 300);
  }, []);

  useEffect(() => {
    if (wrongAttempts >= MAX_WRONG_ATTEMPTS - 1) {
      setShowForgetPin(true);
    }
  }, [wrongAttempts]);

  const handlePinSubmit = async () => {
    if (verifying || isLocked) return;

    if (pin.length < 6) {
      Alert.alert(
        lang === "hi" ? "Truti" : "Error",
        lang === "hi" ? "6 digit ka PIN daalein" : "Enter 6-digit PIN"
      );
      return;
    }

    setVerifying(true);
    const result = await verifyPin(pin);
    setVerifying(false);

    if (result.success) {
      onVerified && onVerified();
    } else if (result.locked) {
      const days = Math.floor(LOCKOUT_DURATION / 86400);
      Alert.alert(
        lang === "hi" ? "Locked!" : "Locked!",
        lang === "hi"
          ? `${days} dinon ke liye locked hai. Wait karein.`
          : `Locked for ${days} days. Please wait.`
      );
    } else {
      Alert.alert(
        lang === "hi" ? "Galat PIN" : "Wrong PIN",
        lang === "hi"
          ? `${result.attemptsLeft} baar aur try kar sakte hain`
          : `${result.attemptsLeft} attempts remaining`
      );
      setPin("");
      if (result.showForgetPin) setShowForgetPin(true);
    }
  };

  const handleBiometricAuth = async () => {
    if (verifying) return;

    setVerifying(true);
    const result = await authenticateWithBiometric();
    setVerifying(false);

    if (result.success) {
      onVerified && onVerified();
    }
  };

  const handleForgetPin = () => {
    if (onForgetPin) {
      onForgetPin();
    } else {
      navigation.navigate("ForgetPin");
    }
  };

  if (loading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.navyBlue} />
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
          {lang === "hi" ? "Documents Unlock Karein" : "Unlock Documents"}
        </Text>
        <View style={{ width: 40 }} />
      </LinearGradient>

      <View style={styles.content}>
        {isLocked ? (
            <>
            <View style={[styles.iconContainer, { backgroundColor: "#F4433615" }]}>
              <Ionicons name="lock-closed" size={60} color="#F44336" />
            </View>
            <Text style={[styles.title, { color: colors.text }]}>
              {lang === "hi" ? "Locked!" : "Locked!"}
            </Text>
            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
              {lang === "hi"
                ? `${Math.floor(lockoutTimer / 86400)} din ${Math.floor((lockoutTimer % 86400) / 3600)} ghante baad unlock hoga`
                : `Unlocks in ${Math.floor(lockoutTimer / 86400)}d ${Math.floor((lockoutTimer % 86400) / 3600)}h`}
            </Text>
            <Text style={[styles.timer, { color: "#F44336" }]}>
              {Math.floor(lockoutTimer / 86400)}d {Math.floor((lockoutTimer % 86400) / 3600)}h {Math.floor((lockoutTimer % 3600) / 60)}m
            </Text>
            <TouchableOpacity
              style={[styles.backToHomeBtn, { borderColor: colors.navyBlue }]}
              onPress={() => navigation.goBack()}
            >
              <Text style={[styles.backToHomeText, { color: colors.navyBlue }]}>
                {lang === "hi" ? "Wapas Jayein" : "Go Back"}
              </Text>
            </TouchableOpacity>
          </>
        ) : (
          <>
            <View style={[styles.iconContainer, { backgroundColor: colors.navyBlue + "15" }]}>
              <Ionicons name="lock-open" size={60} color={colors.navyBlue} />
            </View>
            <Text style={[styles.title, { color: colors.text }]}>
              {lang === "hi" ? "PIN Daalein" : "Enter PIN"}
            </Text>
            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
              {lang === "hi"
                ? "6-digit PIN daalein documents unlock karne ke liye"
                : "Enter 6-digit PIN to unlock documents"}
            </Text>

            <TextInput
              ref={pinInputRef}
              style={[styles.pinInput, { borderColor: colors.navyBlue, color: colors.text, backgroundColor: colors.card }]}
              keyboardType="number-pad"
              maxLength={6}
              secureTextEntry
              value={pin}
              onChangeText={setPin}
              onSubmitEditing={handlePinSubmit}
              placeholder="------"
              placeholderTextColor={colors.textMuted}
              textAlign="center"
            />

            {wrongAttempts > 0 && wrongAttempts < MAX_WRONG_ATTEMPTS - 1 && (
              <View style={[styles.attemptsWarning, { backgroundColor: "#FF980015" }]}>
                <Ionicons name="warning" size={16} color="#FF9800" />
                <Text style={[styles.attemptsText, { color: "#FF9800" }]}>
                  {lang === "hi"
                    ? `${MAX_WRONG_ATTEMPTS - wrongAttempts} baar aur try kar sakte hain`
                    : `${MAX_WRONG_ATTEMPTS - wrongAttempts} attempts remaining`}
                </Text>
              </View>
            )}

            {wrongAttempts === MAX_WRONG_ATTEMPTS - 1 && (
              <View style={[styles.attemptsWarning, { backgroundColor: "#F4433615" }]}>
                <Ionicons name="warning" size={16} color="#F44336" />
                <Text style={[styles.attemptsText, { color: "#F44336" }]}>
                  {lang === "hi"
                    ? "Aakhri mauka! Agar galat hua toh 3 dinon ke liye locked ho jayega"
                    : "Last chance! Wrong attempt will lock for 3 days"}
                </Text>
              </View>
            )}

            <TouchableOpacity
              style={[
                styles.verifyBtn,
                { backgroundColor: verifying || pin.length < 6 ? colors.textMuted + "40" : colors.navyBlue },
              ]}
              onPress={handlePinSubmit}
              disabled={verifying || pin.length < 6}
            >
              {verifying ? (
                <ActivityIndicator color="#FFF" />
              ) : (
                <Text style={[styles.verifyBtnText, { color: verifying || pin.length < 6 ? colors.textMuted : "#FFF" }]}>
                  {lang === "hi" ? "Unlock" : "Unlock"}
                </Text>
              )}
            </TouchableOpacity>

            {biometricAvailable && biometricEnabled && (
              <TouchableOpacity
                style={styles.biometricBtn}
                onPress={handleBiometricAuth}
                disabled={verifying}
              >
                <Ionicons
                  name={biometricType === "face" ? "scan-outline" : "finger-print-outline"}
                  size={50}
                  color={colors.navyBlue}
                />
                <Text style={[styles.biometricText, { color: colors.navyBlue }]}>
                  {biometricType === "face"
                    ? lang === "hi" ? "Face ID se Unlock" : "Unlock with Face ID"
                    : lang === "hi" ? "Fingerprint se Unlock" : "Unlock with Fingerprint"}
                </Text>
              </TouchableOpacity>
            )}

            {biometricAvailable && !biometricEnabled && (
              <View style={[styles.biometricSuggestion, { backgroundColor: colors.navyBlue + "10" }]}>
                <Ionicons name="finger-print-outline" size={24} color={colors.navyBlue} />
                <Text style={[styles.biometricSuggestionText, { color: colors.navyBlue }]}>
                  {lang === "hi"
                    ? "Fingerprint/Face ID enable karein settings mein"
                    : "Enable Fingerprint/Face ID in settings"}
                </Text>
              </View>
            )}

            <View style={styles.linksContainer}>
              <TouchableOpacity onPress={() => navigation.goBack()}>
                <Text style={[styles.linkText, { color: colors.navyBlue }]}>
                  {lang === "hi" ? "Wapas" : "Back"}
                </Text>
              </TouchableOpacity>

              {showForgetPin && (
                <TouchableOpacity onPress={handleForgetPin}>
                  <Text style={[styles.linkText, { color: "#F44336" }]}>
                    {lang === "hi" ? "PIN Bhool Gaya?" : "Forgot PIN?"}
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          </>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  loadingContainer: { flex: 1, justifyContent: "center", alignItems: "center" },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 16, paddingVertical: 14 },
  backBtnHeader: { width: 40, height: 40, borderRadius: 20, backgroundColor: "rgba(255,255,255,0.2)", alignItems: "center", justifyContent: "center" },
  headerTitle: { fontSize: 18, fontWeight: "bold", color: "#FFF" },
  content: { flex: 1, justifyContent: "center", alignItems: "center", paddingHorizontal: 30 },
  iconContainer: { width: 110, height: 110, borderRadius: 55, alignItems: "center", justifyContent: "center", marginBottom: 24 },
  title: { fontSize: 22, fontWeight: "bold", textAlign: "center", marginBottom: 8 },
  subtitle: { fontSize: 14, textAlign: "center", marginBottom: 30, lineHeight: 20 },
  pinInput: { width: 220, height: 55, borderWidth: 2, borderRadius: 14, fontSize: 28, fontWeight: "bold", letterSpacing: 10 },
  timer: { fontSize: 48, fontWeight: "bold", marginTop: 10 },
  verifyBtn: { marginTop: 24, paddingVertical: 14, paddingHorizontal: 50, borderRadius: 14, minWidth: 160, alignItems: "center" },
  verifyBtnText: { fontSize: 16, fontWeight: "bold" },
  attemptsWarning: { flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 10, marginTop: 16 },
  attemptsText: { fontSize: 13, fontWeight: "600" },
  biometricBtn: { marginTop: 30, alignItems: "center", gap: 8 },
  biometricText: { fontSize: 14, fontWeight: "600" },
  biometricSuggestion: { flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 16, paddingVertical: 12, borderRadius: 12, marginTop: 20 },
  biometricSuggestionText: { fontSize: 13, fontWeight: "600" },
  linksContainer: { flexDirection: "row", gap: 24, marginTop: 30 },
  linkText: { fontSize: 14, fontWeight: "600" },
  backToHomeBtn: { marginTop: 30, paddingVertical: 12, paddingHorizontal: 30, borderRadius: 14, borderWidth: 1.5 },
  backToHomeText: { fontSize: 16, fontWeight: "600" },
});
