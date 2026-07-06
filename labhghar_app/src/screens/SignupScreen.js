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
  Modal,
  FlatList,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { ThemeContext } from "../context/ThemeContext";
import { LanguageContext } from "../context/LanguageContext";
import { AuthContext } from "../context/AuthContext";
import CustomAlert from "../components/CustomAlert";

const CATEGORIES = ["General", "OBC", "SC", "ST"];

const INDIAN_STATES = [
  { key: "national", label: "All India" },
  { key: "andhraPradesh", label: "Andhra Pradesh" },
  { key: "arunachalPradesh", label: "Arunachal Pradesh" },
  { key: "assam", label: "Assam" },
  { key: "bihar", label: "Bihar" },
  { key: "chhattisgarh", label: "Chhattisgarh" },
  { key: "goa", label: "Goa" },
  { key: "gujarat", label: "Gujarat" },
  { key: "haryana", label: "Haryana" },
  { key: "himachalPradesh", label: "Himachal Pradesh" },
  { key: "jharkhand", label: "Jharkhand" },
  { key: "karnataka", label: "Karnataka" },
  { key: "kerala", label: "Kerala" },
  { key: "madhyaPradesh", label: "Madhya Pradesh" },
  { key: "maharashtra", label: "Maharashtra" },
  { key: "manipur", label: "Manipur" },
  { key: "meghalaya", label: "Meghalaya" },
  { key: "mizoram", label: "Mizoram" },
  { key: "nagaland", label: "Nagaland" },
  { key: "odisha", label: "Odisha" },
  { key: "punjab", label: "Punjab" },
  { key: "rajasthan", label: "Rajasthan" },
  { key: "sikkim", label: "Sikkim" },
  { key: "tamilNadu", label: "Tamil Nadu" },
  { key: "telangana", label: "Telangana" },
  { key: "tripura", label: "Tripura" },
  { key: "uttarPradesh", label: "Uttar Pradesh" },
  { key: "uttarakhand", label: "Uttarakhand" },
  { key: "westBengal", label: "West Bengal" },
  { key: "delhi", label: "Delhi" },
  { key: "jammuKashmir", label: "Jammu & Kashmir" },
  { key: "ladakh", label: "Ladakh" },
  { key: "chandigarh", label: "Chandigarh" },
];

export default function SignupScreen({ navigation }) {
  const { colors } = useContext(ThemeContext);
  const { t, lang } = useContext(LanguageContext);
  const { signup } = useContext(AuthContext);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [gender, setGender] = useState("");
  const [category, setCategory] = useState("");
  const [age, setAge] = useState("");
  const [state, setState] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [showStateModal, setShowStateModal] = useState(false);

  const [alertConfig, setAlertConfig] = useState({
    visible: false,
    title: "",
    message: "",
    type: "error",
  });

  const showAlert = (title, message, type = "error") => {
    setAlertConfig({ visible: true, title, message, type });
  };

  const validate = () => {
    if (!name.trim()) {
      showAlert(t.signup, "Apna naam darj karein");
      return false;
    }
    if (!email.trim()) {
      showAlert(t.signup, "Email address darj karein");
      return false;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      showAlert(t.signup, "Sahi email address darj karein (jaise: naam@gmail.com)");
      return false;
    }
    if (!password) {
      showAlert(t.signup, "Password darj karein");
      return false;
    }
    if (password.length < 6) {
      showAlert(t.signup, "Password kam se kam 6 akshar ka hona chahiye");
      return false;
    }
    if (password !== confirmPassword) {
      showAlert(t.signup, "Dono password alag hain. Dobara try karein");
      return false;
    }
    if (!gender) {
      showAlert(t.signup, "Apna ling chunein (Male/Female/Other)");
      return false;
    }
    if (!category) {
      showAlert(t.signup, "Apni category chunein (General/OBC/SC/ST)");
      return false;
    }
    if (!age.trim()) {
      showAlert(t.signup, "Apni umr darj karein");
      return false;
    }
    const ageNum = parseInt(age, 10);
    if (isNaN(ageNum) || ageNum < 1 || ageNum > 120) {
      showAlert(t.signup, "Sahi umr darj karein (1 se 120 ke beech)");
      return false;
    }
    if (!state) {
      showAlert(t.signup, "Apna rajya chunein");
      return false;
    }
    return true;
  };

  const handleSignup = async () => {
    if (!validate()) return;

    setLoading(true);
    try {
      const payload = {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
        gender,
        category,
        age: parseInt(age, 10),
        state,
      };
      if (phone.trim()) {
        payload.phone = phone.trim();
      }
      await signup(payload);
    } catch (err) {
      let errorMsg = err.message || "Signup mein samasya aayi. Punah prayas karein.";

      if (errorMsg.includes("Internet connection nahi hai")) {
        errorMsg = lang === "hi" ? "Internet nahi hai. WiFi ya data on karein." : "No internet. Turn on WiFi or mobile data.";
      } else if (errorMsg.includes("Server jawaab nahi de raha")) {
        errorMsg = lang === "hi" ? "Server slow hai ya band hai. 1-2 minute baad try karein." : "Server is slow or down. Try again in 1-2 minutes.";
      } else if (errorMsg.includes("Server start ho raha hai")) {
        errorMsg = lang === "hi" ? "Server start ho raha hai, 30 second baad try karein." : "Server is starting up, try again in 30 seconds.";
      } else if (errorMsg.includes("Email pehle se registered hai")) {
        errorMsg = lang === "hi" ? "Ye email already registered hai. Login karein." : "This email is already registered. Please login.";
      }

      showAlert(
        lang === "hi" ? "Registration Fail" : "Signup Failed",
        errorMsg
      );
    } finally {
      setLoading(false);
    }
  };

  const renderCategoryItem = ({ item }) => (
    <TouchableOpacity
      style={[
        styles.modalItem,
        {
          backgroundColor: category === item ? colors.navyBlue : colors.card,
          borderColor: category === item ? colors.navyBlue : colors.border,
        },
      ]}
      onPress={() => {
        setCategory(item);
        setShowCategoryModal(false);
      }}
    >
      <Text
        style={[
          styles.modalItemText,
          { color: category === item ? "#FFFFFF" : colors.text },
        ]}
      >
        {item}
      </Text>
      {category === item && (
        <Ionicons name="checkmark-circle" size={20} color="#FFFFFF" />
      )}
    </TouchableOpacity>
  );

  const renderStateItem = ({ item }) => (
    <TouchableOpacity
      style={[
        styles.modalItem,
        {
          backgroundColor: state === item.key ? colors.navyBlue : colors.card,
          borderColor: state === item.key ? colors.navyBlue : colors.border,
        },
      ]}
      onPress={() => {
        setState(item.key);
        setShowStateModal(false);
      }}
    >
      <Text
        style={[
          styles.modalItemText,
          { color: state === item.key ? "#FFFFFF" : colors.text },
        ]}
      >
        {t.states[item.key] || item.label}
      </Text>
      {state === item.key && (
        <Ionicons name="checkmark-circle" size={20} color="#FFFFFF" />
      )}
    </TouchableOpacity>
  );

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
            <Ionicons name="person-add" size={36} color="#FFFFFF" />
          </View>
          <Text style={styles.headerTitle}>{t.signup || "Registration"}</Text>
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
              {lang === "hi" ? "आपका डेटा सुरक्षित है" : "Your data is secure"}
            </Text>
          </View>

          <View style={[styles.formCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.formTitle, { color: colors.text }]}>
              {t.signup || "Registration"}
            </Text>
            <Text style={[styles.formSubtitle, { color: colors.textSecondary }]}>
              {lang === "hi" ? "अपनी जानकारी भरें और योजनाएं देखें" : "Fill your details and view schemes"}
            </Text>

            <Text style={[styles.label, { color: colors.text }]}>{t.yourName || "Full Name"}</Text>
            <View style={[styles.inputContainer, { backgroundColor: colors.background, borderColor: colors.border }]}>
              <Ionicons name="person-outline" size={20} color={colors.textMuted} />
              <TextInput
                style={[styles.input, { color: colors.text }]}
                placeholder={t.namePlaceholder || "Enter your name"}
                placeholderTextColor={colors.textMuted}
                value={name}
                onChangeText={setName}
                autoCorrect={false}
              />
            </View>

            <Text style={[styles.label, { color: colors.text }]}>{t.email || "Email"}</Text>
            <View style={[styles.inputContainer, { backgroundColor: colors.background, borderColor: colors.border }]}>
              <Ionicons name="mail-outline" size={20} color={colors.textMuted} />
              <TextInput
                style={[styles.input, { color: colors.text }]}
                placeholder="email@example.com"
                placeholderTextColor={colors.textMuted}
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
              />
            </View>

            <Text style={[styles.label, { color: colors.text }]}>
              {t.phone || "Phone"} <Text style={[styles.optional, { color: colors.textMuted }]}>({t.optional || "Optional"})</Text>
            </Text>
            <View style={[styles.inputContainer, { backgroundColor: colors.background, borderColor: colors.border }]}>
              <Ionicons name="call-outline" size={20} color={colors.textMuted} />
              <TextInput
                style={[styles.input, { color: colors.text }]}
                placeholder="9876543210"
                placeholderTextColor={colors.textMuted}
                value={phone}
                onChangeText={setPhone}
                keyboardType="phone-pad"
                maxLength={10}
              />
            </View>

            <Text style={[styles.label, { color: colors.text }]}>{t.gender || "Gender"}</Text>
            <View style={styles.genderRow}>
              {["Male", "Female", "Other"].map((g) => (
                <TouchableOpacity
                  key={g}
                  style={[
                    styles.genderButton,
                    {
                      backgroundColor: gender === g ? colors.navyBlue : colors.background,
                      borderColor: gender === g ? colors.navyBlue : colors.border,
                    },
                  ]}
                  onPress={() => setGender(g)}
                >
                  <Ionicons
                    name={g === "Male" ? "male-outline" : g === "Female" ? "female-outline" : "people-outline"}
                    size={18}
                    color={gender === g ? "#FFFFFF" : colors.textMuted}
                  />
                  <Text
                    style={{
                      color: gender === g ? "#FFFFFF" : colors.text,
                      fontSize: 13,
                      fontWeight: "600",
                    }}
                  >
                    {g === "Male" ? (t.male || "Male") : g === "Female" ? (t.female || "Female") : (t.other || "Other")}
                  </Text>
                </TouchableOpacity>
              ))}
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

            <Text style={[styles.label, { color: colors.text }]}>{t.confirmPassword || "Confirm Password"}</Text>
            <View style={[styles.inputContainer, { backgroundColor: colors.background, borderColor: colors.border }]}>
              <Ionicons name="lock-closed-outline" size={20} color={colors.textMuted} />
              <TextInput
                style={[styles.input, { color: colors.text }]}
                placeholder={t.confirmPassword || "Confirm Password"}
                placeholderTextColor={colors.textMuted}
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                secureTextEntry={!showConfirmPassword}
              />
              <TouchableOpacity onPress={() => setShowConfirmPassword(!showConfirmPassword)}>
                <Ionicons
                  name={showConfirmPassword ? "eye-off-outline" : "eye-outline"}
                  size={20}
                  color={colors.textMuted}
                />
              </TouchableOpacity>
            </View>

            <Text style={[styles.label, { color: colors.text }]}>{t.selectCategory || "Category"}</Text>
            <TouchableOpacity
              style={[styles.pickerButton, { backgroundColor: colors.background, borderColor: colors.border }]}
              onPress={() => setShowCategoryModal(true)}
              activeOpacity={0.7}
            >
              <Ionicons name="people-outline" size={20} color={colors.textMuted} />
              <Text style={[styles.pickerText, { color: category ? colors.text : colors.textMuted }]}>
                {category || t.selectCategory || "Select Category"}
              </Text>
              <Ionicons name="chevron-down" size={20} color={colors.textMuted} />
            </TouchableOpacity>

            <Text style={[styles.label, { color: colors.text }]}>{t.yourAge || "Age"}</Text>
            <View style={[styles.inputContainer, { backgroundColor: colors.background, borderColor: colors.border }]}>
              <Ionicons name="calendar-outline" size={20} color={colors.textMuted} />
              <TextInput
                style={[styles.input, { color: colors.text }]}
                placeholder={t.agePlaceholder || "Enter age"}
                placeholderTextColor={colors.textMuted}
                value={age}
                onChangeText={setAge}
                keyboardType="numeric"
                maxLength={3}
              />
            </View>

            <Text style={[styles.label, { color: colors.text }]}>{t.yourState || "State"}</Text>
            <TouchableOpacity
              style={[styles.pickerButton, { backgroundColor: colors.background, borderColor: colors.border }]}
              onPress={() => setShowStateModal(true)}
              activeOpacity={0.7}
            >
              <Ionicons name="location-outline" size={20} color={colors.textMuted} />
              <Text style={[styles.pickerText, { color: state ? colors.text : colors.textMuted }]}>
                {state ? (t.states[state] || state) : t.statePlaceholder || "Select State"}
              </Text>
              <Ionicons name="chevron-down" size={20} color={colors.textMuted} />
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.signupButton, { backgroundColor: colors.navyBlue, opacity: loading ? 0.7 : 1 }]}
              onPress={handleSignup}
              disabled={loading}
              activeOpacity={0.8}
            >
              {loading ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <>
                  <Ionicons name="person-add-outline" size={20} color="#FFFFFF" />
                  <Text style={styles.signupButtonText}>{t.signup || "Register"}</Text>
                </>
              )}
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={styles.loginLink}
            onPress={() => navigation.navigate("Login")}
          >
            <Text style={[styles.loginText, { color: colors.textSecondary }]}>
              {t.alreadyAccount || "Already have an account?"}
            </Text>
            <Text style={[styles.loginHighlight, { color: colors.navyBlue }]}>
              {" "}{t.login || "Login"}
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

      {/* Category Modal */}
      <Modal
        visible={showCategoryModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowCategoryModal(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setShowCategoryModal(false)}
        >
          <View style={[styles.modalContainer, { backgroundColor: colors.card }]}>
            <View style={[styles.modalHeader, { borderBottomColor: colors.border }]}>
              <Text style={[styles.modalTitle, { color: colors.text }]}>
                {t.selectCategory || "Select Category"}
              </Text>
              <TouchableOpacity onPress={() => setShowCategoryModal(false)}>
                <Ionicons name="close" size={24} color={colors.textMuted} />
              </TouchableOpacity>
            </View>
            <FlatList
              data={CATEGORIES}
              renderItem={renderCategoryItem}
              keyExtractor={(item) => item}
              contentContainerStyle={styles.modalList}
            />
          </View>
        </TouchableOpacity>
      </Modal>

      {/* State Modal */}
      <Modal
        visible={showStateModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowStateModal(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setShowStateModal(false)}
        >
          <View style={[styles.modalContainer, { backgroundColor: colors.card }]}>
            <View style={[styles.modalHeader, { borderBottomColor: colors.border }]}>
              <Text style={[styles.modalTitle, { color: colors.text }]}>
                {t.yourState || "Select State"}
              </Text>
              <TouchableOpacity onPress={() => setShowStateModal(false)}>
                <Ionicons name="close" size={24} color={colors.textMuted} />
              </TouchableOpacity>
            </View>
            <FlatList
              data={INDIAN_STATES}
              renderItem={renderStateItem}
              keyExtractor={(item) => item.key}
              contentContainerStyle={styles.modalList}
            />
          </View>
        </TouchableOpacity>
      </Modal>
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
    width: 68,
    height: 68,
    borderRadius: 34,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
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
    marginBottom: 4,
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
    marginTop: 4,
  },
  optional: {
    fontSize: 12,
    fontWeight: "normal",
    fontStyle: "italic",
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 14,
    marginBottom: 14,
    height: 50,
  },
  input: {
    flex: 1,
    fontSize: 14,
    marginLeft: 10,
  },
  genderRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 14,
  },
  genderButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderRadius: 10,
    paddingVertical: 12,
    gap: 6,
  },
  pickerButton: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 14,
    marginBottom: 14,
    height: 50,
  },
  pickerText: {
    flex: 1,
    fontSize: 14,
    marginLeft: 10,
  },
  signupButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
    borderRadius: 10,
    gap: 8,
    marginTop: 8,
    elevation: 3,
  },
  signupButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "bold",
  },
  loginLink: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 24,
  },
  loginText: { fontSize: 14 },
  loginHighlight: { fontSize: 14, fontWeight: "bold" },
  legalLinks: { flexDirection: "row", justifyContent: "center", alignItems: "center", marginTop: 24 },
  legalText: { fontSize: 12, fontWeight: "600" },
  legalDot: { fontSize: 12 },
  version: { fontSize: 12, textAlign: "center", marginTop: 16 },

  // Modals
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  modalContainer: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: "60%",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 20,
    borderBottomWidth: 1,
  },
  modalTitle: { fontSize: 18, fontWeight: "bold" },
  modalList: {
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  modalItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1,
    borderRadius: 10,
    padding: 14,
    marginBottom: 8,
  },
  modalItemText: { fontSize: 14, fontWeight: "500" },
});
