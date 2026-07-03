import React, { useState, useContext } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { ThemeContext } from "../context/ThemeContext";
import { LanguageContext } from "../context/LanguageContext";
import { AuthContext } from "../context/AuthContext";
import CustomAlert from "../components/CustomAlert";

export default function LoginScreen({ navigation }) {
  const { colors } = useContext(ThemeContext);
  const { t, lang } = useContext(LanguageContext);
  const { login } = useContext(AuthContext);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const [alertConfig, setAlertConfig] = useState({
    visible: false,
    title: "",
    message: "",
    type: "error",
  });

  const showAlert = (title, message, type = "error") => {
    setAlertConfig({ visible: true, title, message, type });
  };

  const handleLogin = async () => {
    if (!email.trim()) {
      showAlert(t.login, "Email address darj karein");
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      showAlert(t.login, "Sahi email address darj karein (jaise: naam@gmail.com)");
      return;
    }
    if (!password) {
      showAlert(t.login, "Password darj karein");
      return;
    }

    setLoading(true);
    try {
      await login(email.trim().toLowerCase(), password);
    } catch (err) {
      showAlert(
        t.login + " Failed",
        err.message || "Login mein samasya aayi. Punah prayas karein."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
      <SafeAreaView edges={['top']} style={[styles.container, { backgroundColor: colors.background }]}>
        <StatusBar barStyle="light-content" backgroundColor={colors.navyBlue} />

      <CustomAlert
        visible={alertConfig.visible}
        title={alertConfig.title}
        message={alertConfig.message}
        type={alertConfig.type}
        onClose={() => setAlertConfig({ ...alertConfig, visible: false })}
      />

      {/* Tricolor Strip */}
      <View style={styles.tricolorStrip}>
        <View style={[styles.stripPart, { backgroundColor: colors.saffron }]} />
        <View style={[styles.stripPart, { backgroundColor: colors.white }]} />
        <View style={[styles.stripPart, { backgroundColor: colors.green }]} />
      </View>

      {/* Government-style Header */}
      <LinearGradient
        colors={[colors.headerGradientStart, colors.headerGradientEnd]}
        style={styles.header}
      >
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
        </TouchableOpacity>

        <View style={styles.headerContent}>
          <View style={[styles.emblemCircle, { backgroundColor: colors.saffron }]}>
            <Ionicons name="person-circle" size={40} color="#FFFFFF" />
          </View>
          <Text style={styles.headerTitle}>{t.login}</Text>
          <Text style={styles.headerSubtitle}>{t.appName || "LabhGhar"}</Text>
        </View>
      </LinearGradient>

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.flex}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          {/* Trust Indicator */}
          <View style={[styles.trustBanner, { backgroundColor: colors.green + "15", borderColor: colors.green + "30" }]}>
            <Ionicons name="shield-checkmark" size={18} color={colors.green} />
            <Text style={[styles.trustText, { color: colors.green }]}>
              {t.welcome || (lang === "hi" ? "सुरक्षित लॉगिन" : "Secure Login")}
            </Text>
          </View>

          <View style={[styles.formCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.formTitle, { color: colors.text }]}>
              {t.welcome || (lang === "hi" ? "अपने खाते में लॉगिन करें" : "Login to your account")}
            </Text>
            <Text style={[styles.formSubtitle, { color: colors.textSecondary }]}>
              {t.description}
            </Text>

            <Text style={[styles.label, { color: colors.text }]}>{t.email || "Email"}</Text>
            <View style={[styles.inputContainer, { backgroundColor: colors.background, borderColor: colors.border }]}>
              <Ionicons name="mail-outline" size={20} color={colors.textMuted} />
              <TextInput
                style={[styles.input, { color: colors.text }]}
                placeholder={t.email || "Email address"}
                placeholderTextColor={colors.textMuted}
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
              />
            </View>

            <Text style={[styles.label, { color: colors.text }]}>{t.password || "Password"}</Text>
            <View style={[styles.inputContainer, { backgroundColor: colors.background, borderColor: colors.border }]}>
              <Ionicons name="lock-closed-outline" size={20} color={colors.textMuted} />
              <TextInput
                style={[styles.input, { color: colors.text }]}
                placeholder={t.password || "Password"}
                placeholderTextColor={colors.textMuted}
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
              />
              <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                <Ionicons
                  name={showPassword ? "eye-off-outline" : "eye-outline"}
                  size={20}
                  color={colors.textMuted}
                />
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={[styles.loginButton, { backgroundColor: colors.navyBlue, opacity: loading ? 0.7 : 1 }]}
              onPress={handleLogin}
              disabled={loading}
              activeOpacity={0.8}
            >
              {loading ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <>
                  <Ionicons name="log-in-outline" size={20} color="#FFFFFF" />
                  <Text style={styles.loginButtonText}>{t.login}</Text>
                </>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.forgotLink}
              onPress={() => navigation.navigate("ForgotPassword")}
            >
              <Text style={[styles.forgotText, { color: colors.navyBlue }]}>
                {t.forgotPassword || "Forgot Password?"}
              </Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={styles.signupLink}
            onPress={() => navigation.navigate("Signup")}
          >
            <Text style={[styles.signupText, { color: colors.textSecondary }]}>
              {t.noAccount || "Don't have an account?"}
            </Text>
            <Text style={[styles.signupHighlight, { color: colors.navyBlue }]}>
              {" "}{t.signup || "Sign Up"}
            </Text>
          </TouchableOpacity>

          <View style={styles.legalLinks}>
            <TouchableOpacity onPress={() => navigation.navigate("PrivacyPolicy")}>
              <Text style={[styles.legalText, { color: colors.navyBlue }]}>
                {lang === "hi" ? "गोपनीयता नीति" : "Privacy Policy"}
              </Text>
            </TouchableOpacity>
            <Text style={[styles.legalDot, { color: colors.textMuted }]}>{"  |  "}</Text>
            <TouchableOpacity onPress={() => navigation.navigate("TermsConditions")}>
              <Text style={[styles.legalText, { color: colors.navyBlue }]}>
                {lang === "hi" ? "नियम और शर्तें" : "Terms & Conditions"}
              </Text>
            </TouchableOpacity>
          </View>

          <Text style={[styles.version, { color: colors.textMuted }]}>
            {t.version}
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  flex: { flex: 1 },

  // Government Header
  header: {
    paddingBottom: 30,
    paddingHorizontal: 24,
  },
  tricolorStrip: { flexDirection: "row", height: 24 },
  stripPart: { flex: 1 },
  backButton: {
    position: "absolute",
    top: 20,
    left: 16,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.15)",
    alignItems: "center",
    justifyContent: "center",
  },
  headerContent: {
    alignItems: "center",
    marginTop: 20,
  },
  emblemCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#FFFFFF",
  },
  headerSubtitle: {
    fontSize: 14,
    color: "rgba(255,255,255,0.7)",
    marginTop: 4,
  },

  // Trust Banner
  trustBanner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    marginBottom: 16,
  },
  trustText: { fontSize: 13, fontWeight: "600" },

  // Form
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 30,
  },
  formCard: {
    borderRadius: 12,
    padding: 24,
    borderWidth: 1,
    elevation: 2,
  },
  formTitle: {
    fontSize: 20,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 6,
  },
  formSubtitle: {
    fontSize: 12,
    textAlign: "center",
    marginBottom: 24,
    lineHeight: 18,
  },
  label: {
    fontSize: 13,
    fontWeight: "600",
    marginBottom: 6,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 14,
    marginBottom: 16,
    height: 50,
  },
  input: {
    flex: 1,
    fontSize: 14,
    marginLeft: 10,
  },
  loginButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
    borderRadius: 10,
    gap: 8,
    marginTop: 8,
    elevation: 3,
  },
  loginButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "bold",
  },
  forgotLink: {
    alignItems: "center",
    marginTop: 16,
  },
  forgotText: {
    fontSize: 13,
    fontWeight: "600",
  },
  signupLink: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 24,
  },
  signupText: { fontSize: 14 },
  signupHighlight: { fontSize: 14, fontWeight: "bold" },
  legalLinks: { flexDirection: "row", justifyContent: "center", alignItems: "center", marginTop: 24 },
  legalText: { fontSize: 12, fontWeight: "600" },
  legalDot: { fontSize: 12 },
  version: { fontSize: 12, textAlign: "center", marginTop: 16 },
});
