import React, { useState, useContext, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Image,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { ThemeContext } from "../context/ThemeContext";
import { LanguageContext } from "../context/LanguageContext";
import { AuthContext } from "../context/AuthContext";
import * as api from "../api/client";
import CustomAlert from "../components/CustomAlert";

export default function ProfileScreen({ navigation, route }) {
  const { colors, isDark, toggleTheme } = useContext(ThemeContext);
  const { t, lang, toggleLanguage } = useContext(LanguageContext);
  const { user, token, logout, setUser } = useContext(AuthContext);

  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [editGender, setEditGender] = useState("");
  const [editAge, setEditAge] = useState("");
  const [editState, setEditState] = useState("");
  const [editCategory, setEditCategory] = useState("");
  const [editIncome, setEditIncome] = useState("");
  const [editEducation, setEditEducation] = useState("");
  const [editEmployment, setEditEmployment] = useState("");
  const [saving, setSaving] = useState(false);
  const [profilePhoto, setProfilePhoto] = useState(null);

  const [alertVisible, setAlertVisible] = useState(false);
  const [alertTitle, setAlertTitle] = useState("");
  const [alertMessage, setAlertMessage] = useState("");
  const [alertType, setAlertType] = useState("info");

  const showAlert = (title, message, type = "info") => {
    setAlertTitle(title);
    setAlertMessage(message);
    setAlertType(type);
    setAlertVisible(true);
  };

  useEffect(() => {
    AsyncStorage.getItem("profilePhoto").then((uri) => {
      if (uri) setProfilePhoto(uri);
    });
  }, []);

  useEffect(() => {
    if (user) {
      setEditName(user.name || "");
      setEditPhone(user.phone || "");
      setEditEmail(user.email || "");
      setEditGender(user.gender || "");
      setEditAge(user.age ? String(user.age) : "");
      setEditState(user.state || "");
      setEditCategory(user.category || "");
      setEditIncome(user.income || "");
      setEditEducation(user.education || "");
      setEditEmployment(user.employment || "");
    }
  }, [user]);

  useEffect(() => {
    if (route.params?.openEdit && user) {
      setEditing(true);
      navigation.setParams({ openEdit: false });
    }
  }, [route.params?.openEdit]);

  const handlePickProfilePhoto = () => {
    if (Platform.OS === "web") {
      pickFromGallery();
    } else {
      Alert.alert(
        lang === "hi" ? "फोटो कौन सी?" : "Choose Photo",
        lang === "hi" ? "फोटो कहां से लें?" : "Where to get photo from?",
        [
          { text: lang === "hi" ? "गैलरी" : "Gallery", onPress: () => pickFromGallery() },
          { text: lang === "hi" ? "कैमरा" : "Camera", onPress: () => takeFromCamera() },
          { text: lang === "hi" ? "नहीं" : "Cancel", style: "cancel" },
        ]
      );
    }
  };

  const pickFromGallery = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      showAlert(lang === "hi" ? "अनुमति चाहिए" : "Permission Required", lang === "hi" ? "फोटो गैलरी एक्सेस चाहिए" : "Gallery access is needed", "error");
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ["images"], quality: 0.8 });
    if (!result.canceled && result.assets?.[0]) {
      const uri = result.assets[0].uri;
      setProfilePhoto(uri);
      AsyncStorage.setItem("profilePhoto", uri);
      if (user) setUser({ ...user, profilePhoto: uri });
    }
  };

  const takeFromCamera = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== "granted") {
      showAlert(lang === "hi" ? "अनुमति चाहिए" : "Permission Required", lang === "hi" ? "कैमरा एक्सेस चाहिए" : "Camera access is needed", "error");
      return;
    }
    const result = await ImagePicker.launchCameraAsync({ quality: 0.8 });
    if (!result.canceled && result.assets?.[0]) {
      const uri = result.assets[0].uri;
      setProfilePhoto(uri);
      AsyncStorage.setItem("profilePhoto", uri);
      if (user) setUser({ ...user, profilePhoto: uri });
    }
  };

  const handleSaveProfile = async () => {
    if (!editName.trim()) {
      showAlert(
        lang === "hi" ? "नाम आवश्यक" : "Name Required",
        lang === "hi" ? "Naam darj karein" : "Please enter your name",
        "error"
      );
      return;
    }

    setSaving(true);
    try {
      const updated = await api.updateProfile(
        {
          name: editName.trim(),
          phone: editPhone.trim() || null,
          gender: editGender || null,
          age: editAge ? parseInt(editAge) : null,
          state: editState || null,
          category: editCategory || null,
          income: editIncome || null,
          education: editEducation || null,
          employment: editEmployment || null,
        },
        token
      );
      setUser(updated);
      await AsyncStorage.setItem("user", JSON.stringify(updated));
      setEditing(false);
      showAlert(
        lang === "hi" ? "प्रोफाइल अपडेट" : "Profile Updated",
        lang === "hi" ? "प्रोफाइल सफलतापूर्वक अपडेट हो गया!" : "Profile updated successfully!",
        "success"
      );
    } catch (err) {
      console.log("Profile save error:", err);
      showAlert(
        lang === "hi" ? "त्रुटि" : "Error",
        lang === "hi" ? "Profile update nahi ho paya. Server check karein." : "Could not update profile. Check server connection.",
        "error"
      );
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    if (Platform.OS === "web") {
      const confirm = window.confirm(
        lang === "hi" ? "क्या आप लॉगआउट करना चाहते हैं?" : "Do you want to logout?"
      );
      if (confirm) logout();
    } else {
      Alert.alert(
        lang === "hi" ? "लॉगआउट" : "Logout",
        lang === "hi" ? "क्या आप लॉगआउट करना चाहते हैं?" : "Do you want to logout?",
        [
          { text: lang === "hi" ? "नहीं" : "Cancel", style: "cancel" },
          {
            text: lang === "hi" ? "हाँ" : "Yes",
            style: "destructive",
            onPress: () => logout(),
          },
        ]
      );
    }
  };

  const handleFindSchemes = () => {
    if (!user) {
      logout();
      return;
    }
    navigation.navigate("SchemeList", {
      userName: user.name,
      userCategory: user.category || "",
      userAge: user.age || 0,
      userState: user.state || "national",
      userGender: user.gender || "All",
      userIncome: user.income || "",
      userEducation: user.education || "",
      userEmployment: user.employment || "",
      userSchemeType: user.scheme_type || "",
      userMinority: user.minority || "No",
      userDisability: user.disability || "No",
      userMaritalStatus: user.marital_status || "Any",
      userChildren: user.children || "Any",
      userFamilyIncome: user.family_income || "LIG",
      userUrbanRural: user.urban_rural || "Any",
      userFarmerType: user.farmer_type || "Any",
      userOccupation: user.occupation || "Any",
    });
  };

  // Edit Mode
  if (editing) {
    return (
      <SafeAreaView edges={['top']} style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Tricolor Strip */}
      <View style={styles.tricolorStrip}>
        <View style={[styles.stripPart, { backgroundColor: colors.saffron }]} />
        <View style={[styles.stripPart, { backgroundColor: colors.white }]} />
        <View style={[styles.stripPart, { backgroundColor: colors.green }]} />
      </View>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <LinearGradient colors={[colors.headerGradientStart, colors.headerGradientEnd]} style={styles.header}>
            <TouchableOpacity style={styles.backButton} onPress={() => setEditing(false)}>
              <Ionicons name="close" size={24} color="#FFFFFF" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>{lang === "hi" ? "प्रोफाइल संपादित करें" : "Edit Profile"}</Text>
          </LinearGradient>

          <View style={styles.section}>
            <Text style={[styles.label, { color: colors.text }]}>{t.yourName} *</Text>
            <View style={[styles.inputContainer, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Ionicons name="person" size={20} color={colors.textMuted} />
              <TextInput
                style={[styles.input, { color: colors.text }]}
                value={editName}
                onChangeText={setEditName}
                placeholder={lang === "hi" ? "Apna naam daalein" : "Enter your name"}
                placeholderTextColor={colors.textMuted}
              />
            </View>

            <Text style={[styles.label, { color: colors.text }]}>{t.email || "Email"}</Text>
            <View style={[styles.inputContainer, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Ionicons name="mail" size={20} color={colors.textMuted} />
              <TextInput
                style={[styles.input, { color: colors.text }]}
                value={editEmail}
                onChangeText={setEditEmail}
                placeholder={lang === "hi" ? "Email (editable nahi)" : "Email (not editable)"}
                placeholderTextColor={colors.textMuted}
                keyboardType="email-address"
                editable={false}
              />
            </View>

            <Text style={[styles.label, { color: colors.text }]}>{t.phone || "Phone"}</Text>
            <View style={[styles.inputContainer, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Ionicons name="call" size={20} color={colors.textMuted} />
              <TextInput
                style={[styles.input, { color: colors.text }]}
                value={editPhone}
                onChangeText={setEditPhone}
                placeholder="9876543210"
                placeholderTextColor={colors.textMuted}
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
                    styles.genderBtn,
                    {
                      backgroundColor: editGender === g ? colors.navyBlue : colors.card,
                      borderColor: editGender === g ? colors.navyBlue : colors.border,
                    },
                  ]}
                  onPress={() => setEditGender(g)}
                  activeOpacity={0.7}
                >
                  <Ionicons
                    name={editGender === g ? "checkmark-circle" : "ellipse-outline"}
                    size={18}
                    color={editGender === g ? "#FFF" : colors.textSecondary}
                  />
                  <Text style={[styles.genderText, { color: editGender === g ? "#FFF" : colors.text }]}>
                    {g === "Male" ? (t.male || "Male") : g === "Female" ? (t.female || "Female") : (t.other || "Other")}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={[styles.label, { color: colors.text }]}>{lang === "hi" ? "आयु" : "Age"}</Text>
            <View style={[styles.inputContainer, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Ionicons name="calendar" size={20} color={colors.textMuted} />
              <TextInput
                style={[styles.input, { color: colors.text }]}
                value={editAge}
                onChangeText={setEditAge}
                placeholder={lang === "hi" ? "आयु दर्ज करें" : "Enter age"}
                placeholderTextColor={colors.textMuted}
                keyboardType="numeric"
                maxLength={3}
              />
            </View>

            <Text style={[styles.label, { color: colors.text }]}>{lang === "hi" ? "राज्य" : "State"}</Text>
            <View style={styles.chipRow}>
              {["Delhi", "Uttar Pradesh", "Maharashtra", "Bihar", "Rajasthan", "Madhya Pradesh", "Tamil Nadu", "Gujarat", "Karnataka", "West Bengal", "Other"].map((s) => (
                <TouchableOpacity
                  key={s}
                  style={[styles.chip, {
                    backgroundColor: editState === s ? colors.navyBlue : colors.card,
                    borderColor: editState === s ? colors.navyBlue : colors.border,
                  }]}
                  onPress={() => setEditState(s)}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.chipText, { color: editState === s ? "#FFF" : colors.text }]} numberOfLines={1}>{s}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={[styles.label, { color: colors.text }]}>{lang === "hi" ? "श्रेणी" : "Category"}</Text>
            <View style={styles.chipRow}>
              {["General", "OBC", "SC", "ST", "Minority"].map((c) => (
                <TouchableOpacity
                  key={c}
                  style={[styles.chip, {
                    backgroundColor: editCategory === c ? colors.navyBlue : colors.card,
                    borderColor: editCategory === c ? colors.navyBlue : colors.border,
                  }]}
                  onPress={() => setEditCategory(c)}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.chipText, { color: editCategory === c ? "#FFF" : colors.text }]}>{c}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={[styles.label, { color: colors.text }]}>{lang === "hi" ? "वार्षिक आय" : "Annual Income"}</Text>
            <View style={styles.chipRow}>
              {["BPL", "LIG", "MIG", "HIG"].map((i) => (
                <TouchableOpacity
                  key={i}
                  style={[styles.chip, {
                    backgroundColor: editIncome === i ? colors.navyBlue : colors.card,
                    borderColor: editIncome === i ? colors.navyBlue : colors.border,
                  }]}
                  onPress={() => setEditIncome(i)}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.chipText, { color: editIncome === i ? "#FFF" : colors.text }]}>{i}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={[styles.label, { color: colors.text }]}>{lang === "hi" ? "शिक्षा" : "Education"}</Text>
            <View style={styles.chipRow}>
              {["10th", "12th", "Graduate", "Post Graduate", "PhD", "Diploma", "ITI"].map((e) => (
                <TouchableOpacity
                  key={e}
                  style={[styles.chip, {
                    backgroundColor: editEducation === e ? colors.navyBlue : colors.card,
                    borderColor: editEducation === e ? colors.navyBlue : colors.border,
                  }]}
                  onPress={() => setEditEducation(e)}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.chipText, { color: editEducation === e ? "#FFF" : colors.text }]}>{e}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={[styles.label, { color: colors.text }]}>{lang === "hi" ? "रोज़गार" : "Employment"}</Text>
            <View style={styles.chipRow}>
              {["Student", "Employed", "Self-Employed", "Unemployed", "Retired"].map((e) => (
                <TouchableOpacity
                  key={e}
                  style={[styles.chip, {
                    backgroundColor: editEmployment === e ? colors.navyBlue : colors.card,
                    borderColor: editEmployment === e ? colors.navyBlue : colors.border,
                  }]}
                  onPress={() => setEditEmployment(e)}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.chipText, { color: editEmployment === e ? "#FFF" : colors.text }]}>{e}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <TouchableOpacity
              style={[styles.saveButton, { backgroundColor: colors.navyBlue, opacity: saving ? 0.7 : 1 }]}
              onPress={handleSaveProfile}
              disabled={saving}
              activeOpacity={0.8}
            >
              {saving ? (
                <ActivityIndicator size="small" color="#FFF" />
              ) : (
                <Ionicons name="checkmark" size={20} color="#FFF" />
              )}
              <Text style={styles.saveButtonText}>{saving ? (lang === "hi" ? "सेव हो रहा है..." : "Saving...") : (lang === "hi" ? "सेव करें" : "Save Changes")}</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
      <CustomAlert
        visible={alertVisible}
        title={alertTitle}
        message={alertMessage}
        type={alertType}
        onClose={() => setAlertVisible(false)}
      />
      </SafeAreaView>
    );
  }

  // Profile View Mode
  return (
    <SafeAreaView edges={['top']} style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Tricolor Strip */}
      <View style={styles.tricolorStrip}>
        <View style={[styles.stripPart, { backgroundColor: colors.saffron }]} />
        <View style={[styles.stripPart, { backgroundColor: colors.white }]} />
        <View style={[styles.stripPart, { backgroundColor: colors.green }]} />
      </View>
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <LinearGradient colors={[colors.headerGradientStart, colors.headerGradientEnd]} style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.profilePhotoCircle} onPress={handlePickProfilePhoto} activeOpacity={0.7}>
            {profilePhoto ? (
              <Image source={{ uri: profilePhoto }} style={styles.profilePhotoImage} />
            ) : (
              <Text style={styles.profilePhotoInitial}>
                {user?.name ? user.name.charAt(0).toUpperCase() : "?"}
              </Text>
            )}
            <View style={styles.profilePhotoEditBadge}>
              <Ionicons name="camera" size={12} color="#FFF" />
            </View>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{user?.name || (lang === "hi" ? "उपयोगकर्ता" : "User")}</Text>
          <Text style={styles.headerSub}>{user?.email || ""}</Text>
        </LinearGradient>

        {/* Profile Info Cards */}
        <View style={styles.section}>
          {/* Personal Info Card */}
          <View style={[styles.infoCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.cardTitle, { color: colors.text }]}>
              {lang === "hi" ? "व्यक्तिगत जानकारी" : "Personal Information"}
            </Text>

            <View style={[styles.infoRow, { borderBottomColor: colors.border }]}>
              <View style={[styles.infoIconWrap, { backgroundColor: colors.navyBlue + "15" }]}>
                <Ionicons name="person" size={18} color={colors.navyBlue} />
              </View>
              <View style={styles.infoTextWrap}>
                <Text style={[styles.infoLabel, { color: colors.textMuted }]}>{t.yourName || "Name"}</Text>
                <Text style={[styles.infoValue, { color: colors.text }]}>{user?.name || "-"}</Text>
              </View>
            </View>

            <View style={[styles.infoRow, { borderBottomColor: colors.border }]}>
              <View style={[styles.infoIconWrap, { backgroundColor: colors.saffron + "15" }]}>
                <Ionicons name="mail" size={18} color={colors.saffron} />
              </View>
              <View style={styles.infoTextWrap}>
                <Text style={[styles.infoLabel, { color: colors.textMuted }]}>{t.email || "Email"}</Text>
                <Text style={[styles.infoValue, { color: colors.text }]}>{user?.email || "-"}</Text>
              </View>
            </View>

            <View style={[styles.infoRow, { borderBottomColor: colors.border }]}>
              <View style={[styles.infoIconWrap, { backgroundColor: colors.green + "15" }]}>
                <Ionicons name="call" size={18} color={colors.green} />
              </View>
              <View style={styles.infoTextWrap}>
                <Text style={[styles.infoLabel, { color: colors.textMuted }]}>{t.phone || "Phone"}</Text>
                <Text style={[styles.infoValue, { color: colors.text }]}>{user?.phone || "-"}</Text>
              </View>
            </View>

            <View style={[styles.infoRow, { borderBottomColor: colors.border }]}>
              <View style={[styles.infoIconWrap, { backgroundColor: colors.navyBlue + "15" }]}>
                <Ionicons name="people" size={18} color={colors.navyBlue} />
              </View>
              <View style={styles.infoTextWrap}>
                <Text style={[styles.infoLabel, { color: colors.textMuted }]}>{t.gender || "Gender"}</Text>
                <Text style={[styles.infoValue, { color: colors.text }]}>
                  {user?.gender === "Male" ? (t.male || "Male") : user?.gender === "Female" ? (t.female || "Female") : user?.gender || "-"}
                </Text>
              </View>
            </View>

            {user?.category && (
              <View style={[styles.infoRow, { borderBottomColor: colors.border, borderBottomWidth: 0 }]}>
                <View style={[styles.infoIconWrap, { backgroundColor: colors.saffron + "15" }]}>
                  <Ionicons name="ribbon" size={18} color={colors.saffron} />
                </View>
                <View style={styles.infoTextWrap}>
                  <Text style={[styles.infoLabel, { color: colors.textMuted }]}>{t.selectCategory || "Category"}</Text>
                  <Text style={[styles.infoValue, { color: colors.text }]}>{user.category}</Text>
                </View>
              </View>
            )}
          </View>

          {/* Personal Details Card */}
          <View style={[styles.infoCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.cardTitle, { color: colors.text }]}>
              {lang === "hi" ? "व्यक्तिगत विवरण" : "Personal Details"}
            </Text>

            <View style={[styles.infoRow, { borderBottomColor: colors.border }]}>
              <View style={[styles.infoIconWrap, { backgroundColor: "#FF980015" }]}>
                <Ionicons name="calendar" size={18} color="#FF9800" />
              </View>
              <View style={styles.infoTextWrap}>
                <Text style={[styles.infoLabel, { color: colors.textMuted }]}>{lang === "hi" ? "आयु" : "Age"}</Text>
                <Text style={[styles.infoValue, { color: colors.text }]}>{user?.age || "-"}</Text>
              </View>
            </View>

            <View style={[styles.infoRow, { borderBottomColor: colors.border }]}>
              <View style={[styles.infoIconWrap, { backgroundColor: "#00008015" }]}>
                <Ionicons name="location" size={18} color="#000080" />
              </View>
              <View style={styles.infoTextWrap}>
                <Text style={[styles.infoLabel, { color: colors.textMuted }]}>{lang === "hi" ? "राज्य" : "State"}</Text>
                <Text style={[styles.infoValue, { color: colors.text }]}>{user?.state || "-"}</Text>
              </View>
            </View>

            <View style={[styles.infoRow, { borderBottomColor: colors.border }]}>
              <View style={[styles.infoIconWrap, { backgroundColor: "#E91E6315" }]}>
                <Ionicons name="ribbon" size={18} color="#E91E63" />
              </View>
              <View style={styles.infoTextWrap}>
                <Text style={[styles.infoLabel, { color: colors.textMuted }]}>{lang === "hi" ? "श्रेणी" : "Category"}</Text>
                <Text style={[styles.infoValue, { color: colors.text }]}>{user?.category || "-"}</Text>
              </View>
            </View>

            <View style={[styles.infoRow, { borderBottomColor: colors.border }]}>
              <View style={[styles.infoIconWrap, { backgroundColor: "#4CAF5015" }]}>
                <Ionicons name="cash" size={18} color="#4CAF50" />
              </View>
              <View style={styles.infoTextWrap}>
                <Text style={[styles.infoLabel, { color: colors.textMuted }]}>{lang === "hi" ? "वार्षिक आय" : "Annual Income"}</Text>
                <Text style={[styles.infoValue, { color: colors.text }]}>{user?.income || "-"}</Text>
              </View>
            </View>

            <View style={[styles.infoRow, { borderBottomColor: colors.border }]}>
              <View style={[styles.infoIconWrap, { backgroundColor: "#9C27B015" }]}>
                <Ionicons name="school" size={18} color="#9C27B0" />
              </View>
              <View style={styles.infoTextWrap}>
                <Text style={[styles.infoLabel, { color: colors.textMuted }]}>{lang === "hi" ? "शिक्षा" : "Education"}</Text>
                <Text style={[styles.infoValue, { color: colors.text }]}>{user?.education || "-"}</Text>
              </View>
            </View>

            <View style={[styles.infoRow, { borderBottomColor: colors.border, borderBottomWidth: 0 }]}>
              <View style={[styles.infoIconWrap, { backgroundColor: "#3F51B515" }]}>
                <Ionicons name="briefcase" size={18} color="#3F51B5" />
              </View>
              <View style={styles.infoTextWrap}>
                <Text style={[styles.infoLabel, { color: colors.textMuted }]}>{lang === "hi" ? "रोज़गार" : "Employment"}</Text>
                <Text style={[styles.infoValue, { color: colors.text }]}>{user?.employment || "-"}</Text>
              </View>
            </View>
          </View>

          {/* Edit Profile Button */}
          <TouchableOpacity
            style={[styles.editButton, { backgroundColor: colors.navyBlue }]}
            onPress={() => setEditing(true)}
            activeOpacity={0.8}
          >
            <Ionicons name="create" size={20} color="#FFF" />
            <Text style={styles.editButtonText}>{lang === "hi" ? "प्रोफाइल संपादित करें" : "Edit Profile"}</Text>
          </TouchableOpacity>



          {/* Theme Toggle */}
          <View style={[styles.themeCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={styles.themeRow}>
              <View style={[styles.actionIconWrap, { backgroundColor: colors.navyBlue + "15" }]}>
                <Ionicons name={isDark ? "sunny" : "moon"} size={20} color={colors.navyBlue} />
              </View>
              <View style={styles.themeTextWrap}>
                <Text style={[styles.actionText, { color: colors.text }]}>
                  {isDark ? t.lightMode : t.darkMode}
                </Text>
              </View>
              <TouchableOpacity
                style={[styles.themeToggle, { backgroundColor: isDark ? colors.navyBlue : colors.border }]}
                onPress={toggleTheme}
                activeOpacity={0.7}
              >
                <View style={[styles.themeToggleDot, { backgroundColor: "#FFF", marginLeft: isDark ? 22 : 2 }]} />
              </TouchableOpacity>
            </View>
          </View>

          {/* Logout Button - Last */}
          <TouchableOpacity
            style={[styles.logoutButton, { backgroundColor: colors.danger + "15", borderColor: colors.danger + "30" }]}
            onPress={handleLogout}
            activeOpacity={0.7}
          >
            <Ionicons name="log-out" size={20} color={colors.danger} />
            <Text style={[styles.logoutText, { color: colors.danger }]}>{t.logout}</Text>
          </TouchableOpacity>

          <Text style={[styles.version, { color: colors.textMuted }]}>{t.version}</Text>
        </View>
      </ScrollView>
      <CustomAlert
        visible={alertVisible}
        title={alertTitle}
        message={alertMessage}
        type={alertType}
        onClose={() => setAlertVisible(false)}
      />

    </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { paddingBottom: 40 },

  // Header
  header: { paddingBottom: 24, alignItems: "center" },
  tricolorStrip: { flexDirection: "row", height: 24, alignSelf: "stretch" },
  stripPart: { flex: 1 },
  backButton: {
    position: "absolute",
    top: 16,
    left: 16,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.15)",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 10,
  },
  profilePhotoCircle: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 16,
    borderWidth: 3,
    borderColor: "rgba(255,255,255,0.4)",
  },
  profilePhotoImage: { width: 84, height: 84, borderRadius: 42 },
  profilePhotoInitial: { fontSize: 36, fontWeight: "700", color: "#FFF" },
  profilePhotoEditBadge: {
    position: "absolute",
    bottom: 0,
    right: 0,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "#FF9933",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#FFF",
  },
  headerTitle: { fontSize: 22, fontWeight: "bold", color: "#FFFFFF", marginTop: 12 },
  headerSub: { fontSize: 13, color: "rgba(255,255,255,0.7)", marginTop: 4 },

  // Section
  section: { padding: 20 },

  // Info Card
  infoCard: { borderRadius: 12, padding: 16, borderWidth: 1, elevation: 2, marginBottom: 16 },
  cardTitle: { fontSize: 16, fontWeight: "700", marginBottom: 12 },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    gap: 12,
  },
  infoIconWrap: { width: 36, height: 36, borderRadius: 8, alignItems: "center", justifyContent: "center" },
  infoTextWrap: { flex: 1 },
  infoLabel: { fontSize: 11, fontWeight: "600", marginBottom: 2 },
  infoValue: { fontSize: 14, fontWeight: "500" },

  // Edit Button
  editButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
    borderRadius: 10,
    gap: 8,
    marginBottom: 12,
    elevation: 2,
  },
  editButtonText: { color: "#FFF", fontSize: 15, fontWeight: "700" },

  // Find Button
  findButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
    borderRadius: 10,
    gap: 8,
    marginBottom: 16,
    elevation: 2,
  },
  findButtonText: { color: "#FFF", fontSize: 15, fontWeight: "700" },

  // Actions Card
  actionsCard: { borderRadius: 12, borderWidth: 1, elevation: 2, marginBottom: 16, overflow: "hidden" },
  actionRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    gap: 12,
  },
  actionIconWrap: { width: 36, height: 36, borderRadius: 8, alignItems: "center", justifyContent: "center" },
  actionText: { flex: 1, fontSize: 14, fontWeight: "600" },

  // Theme Card
  themeCard: { borderRadius: 12, borderWidth: 1, elevation: 2, marginBottom: 16, overflow: "hidden" },
  themeRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 16,
    paddingHorizontal: 16,
    gap: 12,
  },
  themeTextWrap: { flex: 1 },
  themeToggle: { width: 48, height: 26, borderRadius: 13, justifyContent: "center" },
  themeToggleDot: { width: 22, height: 22, borderRadius: 11 },

  // Logout Button (at end)
  logoutButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
    borderRadius: 12,
    borderWidth: 1,
    gap: 10,
    marginBottom: 16,
  },
  logoutText: { fontSize: 15, fontWeight: "700" },

  // Edit Mode
  label: { fontSize: 13, fontWeight: "600", marginBottom: 8, marginTop: 10 },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 14,
    marginBottom: 4,
    height: 50,
  },
  input: { flex: 1, fontSize: 14, marginLeft: 10 },
  genderRow: { flexDirection: "row", gap: 10, marginBottom: 10 },
  genderBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderRadius: 10,
    paddingVertical: 12,
    gap: 6,
  },
  genderText: { fontSize: 13, fontWeight: "600" },
  chipRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 10 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  chipText: { fontSize: 12, fontWeight: "600" },
  saveButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
    borderRadius: 10,
    gap: 8,
    marginTop: 20,
    elevation: 2,
  },
  saveButtonText: { color: "#FFF", fontSize: 16, fontWeight: "700" },

  version: { fontSize: 12, textAlign: "center", marginTop: 10 },
});
