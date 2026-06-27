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
  const { t } = useContext(LanguageContext);
  const { signup } = useContext(AuthContext);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [category, setCategory] = useState("");
  const [age, setAge] = useState("");
  const [state, setState] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [showStateModal, setShowStateModal] = useState(false);

  // Naya state variable: signup screen par errors ko visible modal popup ke roop mein dikhane ke liye
  const [alertConfig, setAlertConfig] = useState({
    visible: false,
    title: "",
    message: "",
    type: "error",
  });

  // Naya helper function: Purane Alert.alert ko replace karke CustomAlert show karne ke liye
  const showAlert = (title, message, type = "error") => {
    setAlertConfig({
      visible: true,
      title,
      message,
      type,
    });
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
        category,
        age: parseInt(age, 10),
        state,
      };
      if (phone.trim()) {
        payload.phone = phone.trim();
      }
      await signup(payload);
      navigation.replace("Profile");
    } catch (err) {
      showAlert(
        t.signup + " Failed",
        err.message || "Signup mein samasya aayi. Punah prayas karein."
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
          backgroundColor: category === item ? colors.primary : colors.card,
          borderColor: colors.border,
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
          backgroundColor: state === item.key ? colors.primary : colors.card,
          borderColor: colors.border,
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
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar barStyle="light-content" />

      <CustomAlert
        visible={alertConfig.visible}
        title={alertConfig.title}
        message={alertConfig.message}
        type={alertConfig.type}
        onClose={() => setAlertConfig({ ...alertConfig, visible: false })}
      />

      <LinearGradient
        colors={[colors.primary, colors.primaryLight]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.header}
      >
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
        </TouchableOpacity>

        <View style={styles.headerContent}>
          <View style={styles.logoCircle}>
            <Ionicons name="person-add" size={44} color="#FFFFFF" />
          </View>
          <Text style={styles.headerTitle}>{t.signup}</Text>
          <Text style={styles.headerSubtitle}>{t.appName}</Text>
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
          <View style={[styles.formCard, { backgroundColor: colors.card }]}>
            <Text style={[styles.formTitle, { color: colors.text }]}>
              {t.signup}
            </Text>
            <Text style={[styles.formSubtitle, { color: colors.textSecondary }]}>
              Apni jaankari bharein aur schemes dekhein
            </Text>

            <Text style={[styles.label, { color: colors.text }]}>{t.yourName}</Text>
            <View style={[styles.inputContainer, { backgroundColor: colors.background, borderColor: colors.border }]}>
              <Ionicons name="person-outline" size={20} color={colors.textMuted} />
              <TextInput
                style={[styles.input, { color: colors.text }]}
                placeholder={t.namePlaceholder}
                placeholderTextColor={colors.textMuted}
                value={name}
                onChangeText={setName}
                autoCorrect={false}
              />
            </View>

            <Text style={[styles.label, { color: colors.text }]}>{t.email}</Text>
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
              {t.phone || "Phone"} <Text style={styles.optional}>({t.optional || "Optional"})</Text>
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

            <Text style={[styles.label, { color: colors.text }]}>{t.password}</Text>
            <View style={[styles.inputContainer, { backgroundColor: colors.background, borderColor: colors.border }]}>
              <Ionicons name="lock-closed-outline" size={20} color={colors.textMuted} />
              <TextInput
                style={[styles.input, { color: colors.text }]}
                placeholder={t.password}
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

            <Text style={[styles.label, { color: colors.text }]}>{t.confirmPassword}</Text>
            <View style={[styles.inputContainer, { backgroundColor: colors.background, borderColor: colors.border }]}>
              <Ionicons name="lock-closed-outline" size={20} color={colors.textMuted} />
              <TextInput
                style={[styles.input, { color: colors.text }]}
                placeholder={t.confirmPassword}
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

            <Text style={[styles.label, { color: colors.text }]}>{t.selectCategory}</Text>
            <TouchableOpacity
              style={[styles.pickerButton, { backgroundColor: colors.background, borderColor: colors.border }]}
              onPress={() => setShowCategoryModal(true)}
              activeOpacity={0.7}
            >
              <Ionicons name="people-outline" size={20} color={colors.textMuted} />
              <Text style={[styles.pickerText, { color: category ? colors.text : colors.textMuted }]}>
                {category || t.selectCategory}
              </Text>
              <Ionicons name="chevron-down" size={20} color={colors.textMuted} />
            </TouchableOpacity>

            <Text style={[styles.label, { color: colors.text }]}>{t.yourAge}</Text>
            <View style={[styles.inputContainer, { backgroundColor: colors.background, borderColor: colors.border }]}>
              <Ionicons name="calendar-outline" size={20} color={colors.textMuted} />
              <TextInput
                style={[styles.input, { color: colors.text }]}
                placeholder={t.agePlaceholder}
                placeholderTextColor={colors.textMuted}
                value={age}
                onChangeText={setAge}
                keyboardType="numeric"
                maxLength={3}
              />
            </View>

            <Text style={[styles.label, { color: colors.text }]}>{t.yourState}</Text>
            <TouchableOpacity
              style={[styles.pickerButton, { backgroundColor: colors.background, borderColor: colors.border }]}
              onPress={() => setShowStateModal(true)}
              activeOpacity={0.7}
            >
              <Ionicons name="location-outline" size={20} color={colors.textMuted} />
              <Text style={[styles.pickerText, { color: state ? colors.text : colors.textMuted }]}>
                {state ? (t.states[state] || state) : t.statePlaceholder}
              </Text>
              <Ionicons name="chevron-down" size={20} color={colors.textMuted} />
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.signupButton, { opacity: loading ? 0.7 : 1 }]}
              onPress={handleSignup}
              disabled={loading}
              activeOpacity={0.8}
            >
              <LinearGradient
                colors={[colors.primary, colors.primaryLight]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.signupButtonGradient}
              >
                {loading ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <>
                    <Text style={styles.signupButtonText}>{t.signup}</Text>
                    <Ionicons name="person-add-outline" size={20} color="#FFFFFF" />
                  </>
                )}
              </LinearGradient>
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={styles.loginLink}
            onPress={() => navigation.navigate("Login")}
          >
            <Text style={[styles.loginText, { color: colors.textSecondary }]}>
              {t.alreadyAccount}
            </Text>
            <Text style={[styles.loginHighlight, { color: colors.primary }]}>
              {" "}{t.login}
            </Text>
          </TouchableOpacity>

          <Text style={[styles.version, { color: colors.textMuted }]}>
            {t.version}
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>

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
                {t.selectCategory}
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
                {t.yourState}
              </Text>
              <TouchableOpacity onPress={() => setShowStateModal(false)}>
                <Ionicons name="close" size={24} color={colors.textMuted} />
              </TouchableOpacity>
            </View>
            <FlatList
              data={INDIAN_STATES}
              renderItem={renderStateItem}
              keyExtractor={(item) => item}
              contentContainerStyle={styles.modalList}
            />
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  header: {
    paddingTop: 50,
    paddingBottom: 35,
    paddingHorizontal: 24,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  backButton: {
    position: "absolute",
    top: 48,
    left: 20,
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
  logoCircle: {
    width: 75,
    height: 75,
    borderRadius: 38,
    backgroundColor: "rgba(255,255,255,0.15)",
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
    fontSize: 15,
    color: "rgba(255,255,255,0.8)",
    marginTop: 4,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 30,
  },
  formCard: {
    borderRadius: 14,
    padding: 24,
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  formTitle: {
    fontSize: 22,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 4,
  },
  formSubtitle: {
    fontSize: 13,
    textAlign: "center",
    marginBottom: 24,
    lineHeight: 20,
  },
  label: {
    fontSize: 15,
    fontWeight: "bold",
    marginBottom: 8,
    marginTop: 4,
  },
  optional: {
    fontSize: 13,
    fontWeight: "normal",
    fontStyle: "italic",
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    marginBottom: 16,
    height: 52,
  },
  input: {
    flex: 1,
    fontSize: 15,
    marginLeft: 10,
  },
  pickerButton: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    marginBottom: 16,
    height: 52,
  },
  pickerText: {
    flex: 1,
    fontSize: 15,
    marginLeft: 10,
  },
  signupButton: {
    borderRadius: 14,
    overflow: "hidden",
    marginTop: 8,
    elevation: 3,
  },
  signupButtonGradient: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
    gap: 10,
  },
  signupButtonText: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "bold",
  },
  loginLink: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 24,
  },
  loginText: {
    fontSize: 15,
  },
  loginHighlight: {
    fontSize: 15,
    fontWeight: "bold",
  },
  version: {
    fontSize: 13,
    textAlign: "center",
    marginTop: 40,
  },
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
  modalTitle: {
    fontSize: 18,
    fontWeight: "bold",
  },
  modalList: {
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  modalItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
  },
  modalItemText: {
    fontSize: 15,
    fontWeight: "500",
  },
});
