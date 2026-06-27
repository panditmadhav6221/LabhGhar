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
  Modal,
  FlatList,
  Image,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { CATEGORIES, GENDERS, INCOMES, EDUCATIONS, EMPLOYMENTS, SCHEME_TYPES, MARITAL_STATUSES, CHILDREN_OPTIONS, FAMILY_INCOMES, URBAN_RURAL, FARMER_TYPES, OCCUPATIONS } from "../data/schemes";
import { ThemeContext } from "../context/ThemeContext";
import { LanguageContext } from "../context/LanguageContext";
import { AuthContext } from "../context/AuthContext";
import * as api from "../api/client";

const STATES = [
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

export default function ProfileScreen({ navigation, route }) {
  const { colors, isDark, toggleTheme } = useContext(ThemeContext);
  const { t, lang, toggleLanguage } = useContext(LanguageContext);
  const { user, token, logout, setUser } = useContext(AuthContext);

  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [editCategory, setEditCategory] = useState("");
  const [editAge, setEditAge] = useState("");
  const [editState, setEditState] = useState("national");
  const [showStateModal, setShowStateModal] = useState(false);
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [saving, setSaving] = useState(false);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [age, setAge] = useState("");
  const [activeTab, setActiveTab] = useState("shuru");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedState, setSelectedState] = useState("national");
  const [selectedGender, setSelectedGender] = useState("All");
  const [selectedIncome, setSelectedIncome] = useState("LIG");
  const [selectedEducation, setSelectedEducation] = useState("");
  const [selectedEmployment, setSelectedEmployment] = useState("");
  const [selectedSchemeType, setSelectedSchemeType] = useState("");
  const [selectedMinority, setSelectedMinority] = useState("No");
  const [selectedDisability, setSelectedDisability] = useState("No");
  const [showGenderModal, setShowGenderModal] = useState(false);
  const [showIncomeModal, setShowIncomeModal] = useState(false);
  const [showEducationModal, setShowEducationModal] = useState(false);
  const [showEmploymentModal, setShowEmploymentModal] = useState(false);
  const [showSchemeTypeModal, setShowSchemeTypeModal] = useState(false);
  const [showMinorityModal, setShowMinorityModal] = useState(false);
  const [showDisabilityModal, setShowDisabilityModal] = useState(false);
  const [selectedMaritalStatus, setSelectedMaritalStatus] = useState("Any");
  const [selectedChildren, setSelectedChildren] = useState("Any");
  const [selectedFamilyIncome, setSelectedFamilyIncome] = useState("LIG");
  const [selectedUrbanRural, setSelectedUrbanRural] = useState("Any");
  const [selectedFarmerType, setSelectedFarmerType] = useState("Any");
  const [selectedOccupation, setSelectedOccupation] = useState("Any");
  const [showMaritalModal, setShowMaritalModal] = useState(false);
  const [showChildrenModal, setShowChildrenModal] = useState(false);
  const [showFamilyIncomeModal, setShowFamilyIncomeModal] = useState(false);
  const [showUrbanRuralModal, setShowUrbanRuralModal] = useState(false);
  const [showFarmerTypeModal, setShowFarmerTypeModal] = useState(false);
  const [showOccupationModal, setShowOccupationModal] = useState(false);
  const [profilePhoto, setProfilePhoto] = useState(null);

  useEffect(() => {
    AsyncStorage.getItem("profilePhoto").then((uri) => {
      if (uri) setProfilePhoto(uri);
    });
  }, []);

  const handlePickProfilePhoto = () => {
    Alert.alert(
      lang === "hi" ? "Photo Kaun Si?" : "Choose Photo",
      lang === "hi" ? "Photo kahan se lein?" : "Where to get photo from?",
      [
        { text: lang === "hi" ? "Gallery" : "Gallery", onPress: () => pickFromGallery() },
        { text: lang === "hi" ? "Camera" : "Camera", onPress: () => takeFromCamera() },
        { text: lang === "hi" ? "Nahi" : "Cancel", style: "cancel" },
      ]
    );
  };

  const pickFromGallery = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert(lang === "hi" ? "Permission Chahiye" : "Permission Required", lang === "hi" ? "Photo gallery access chahiye" : "Gallery access is needed");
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
      Alert.alert(lang === "hi" ? "Permission Chahiye" : "Permission Required", lang === "hi" ? "Camera access chahiye" : "Camera access is needed");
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

  useEffect(() => {
    if (route.params?.openEdit && user) {
      startEdit();
      navigation.setParams({ openEdit: false });
    }
  }, [route.params?.openEdit]);

  useEffect(() => {
    if (user && editing) {
      setEditName(user.name || "");
      setEditPhone(user.phone || "");
      setEditCategory(user.category || "");
      setEditAge(String(user.age || ""));
      setEditState(user.state || "national");
    }
  }, [user, editing]);

  useEffect(() => {
    if (user) {
    } else {
      AsyncStorage.getItem("guestProfile").then((data) => {
        if (data) {
          const p = JSON.parse(data);
          if (p.name) setName(p.name);
          if (p.category) setSelectedCategory(p.category);
          if (p.age) setAge(String(p.age));
          if (p.state) setSelectedState(p.state);
          if (p.gender) setSelectedGender(p.gender);
          if (p.income) setSelectedIncome(p.income);
          if (p.education) setSelectedEducation(p.education);
          if (p.employment) setSelectedEmployment(p.employment);
          if (p.scheme_type) setSelectedSchemeType(p.scheme_type);
          if (p.minority) setSelectedMinority(p.minority);
          if (p.disability) setSelectedDisability(p.disability);
          if (p.marital_status) setSelectedMaritalStatus(p.marital_status);
          if (p.children) setSelectedChildren(p.children);
          if (p.family_income) setSelectedFamilyIncome(p.family_income);
          if (p.urban_rural) setSelectedUrbanRural(p.urban_rural);
          if (p.farmer_type) setSelectedFarmerType(p.farmer_type);
          if (p.occupation) setSelectedOccupation(p.occupation);
        }
      });
    }
  }, [user]);

  const handleFindSchemes = async () => {
    if (!name.trim()) {
      Alert.alert(
        lang === "hi" ? "Naam Missing" : "Name Missing",
        lang === "hi" ? "Naam toh daalo yaar!" : "Please enter your name!"
      );
      return;
    }
    if (!selectedCategory) {
      Alert.alert(
        lang === "hi" ? "Category Missing" : "Category Missing",
        lang === "hi" ? "Pehle category chuno!" : "Please select a category first!"
      );
      return;
    }
    const userAge = parseInt(age);
    if (!age || isNaN(userAge) || userAge <= 0) {
      Alert.alert(
        lang === "hi" ? "Age Galat Hai" : "Wrong Age",
        lang === "hi" ? "Sahi age daalo (1-100)!" : "Enter valid age (1-100)!"
      );
      return;
    }
    if (userAge > 100) {
      Alert.alert(
        lang === "hi" ? "Age Galat Hai" : "Wrong Age",
        lang === "hi" ? "Age 100 se zyada nahi ho sakta!" : "Age cannot be more than 100!"
      );
      return;
    }
    if (phone.trim() && phone.trim().length !== 10) {
      Alert.alert(
        lang === "hi" ? "Phone Galat Hai" : "Wrong Phone",
        lang === "hi" ? "Phone 10 digit ka hona chahiye!" : "Phone must be 10 digits!"
      );
      return;
    }

    const detailsSummary = `${lang === "hi" ? "Naam" : "Name"}: ${name.trim()}\n${lang === "hi" ? "Category" : "Category"}: ${selectedCategory}\n${lang === "hi" ? "Age" : "Age"}: ${userAge}\n${lang === "hi" ? "State" : "State"}: ${t.states[selectedState]}`;

    Alert.alert(
      lang === "hi" ? "Details Sahi Hain?" : "Are Details Correct?",
      lang === "hi"
        ? `Aapne ye details bhari hain:\n\n${detailsSummary}\n\nKya ye sahi hai?`
        : `You entered:\n\n${detailsSummary}\n\nIs this correct?`,
      [
        {
          text: lang === "hi" ? "Nahi, Sudharu" : "No, Fix It",
          style: "cancel",
        },
        {
          text: lang === "hi" ? "Haan, Sahi Hai" : "Yes, Correct",
          onPress: () => proceedFindSchemes(userAge),
        },
      ]
    );
  };

  const proceedFindSchemes = async (userAge) => {
    if (user && token) {
      try {
        const updated = await api.updateProfile(
          {
            name: name.trim() || user.name,
            phone: phone.trim() || null,
            category: selectedCategory,
            age: userAge,
            state: selectedState,
            gender: selectedGender,
            income: selectedIncome,
            education: selectedEducation,
            employment: selectedEmployment,
            scheme_type: selectedSchemeType,
            minority: selectedMinority,
            disability: selectedDisability,
            marital_status: selectedMaritalStatus,
            children: selectedChildren,
            family_income: selectedFamilyIncome,
            urban_rural: selectedUrbanRural,
            farmer_type: selectedFarmerType,
            occupation: selectedOccupation,
          },
          token
        );
        setUser(updated);
        await AsyncStorage.setItem("user", JSON.stringify(updated));
      } catch (err) {
        Alert.alert(
          lang === "hi" ? "Save Mein Problem" : "Save Error",
          lang === "hi" ? "Profile save nahi ho payi. Dobara try karein." : "Could not save profile. Please try again."
        );
        return;
      }
    }

    const localProfile = {
      name: name.trim() || user?.name || "User",
      category: selectedCategory,
      age: userAge,
      state: selectedState,
      gender: selectedGender,
      income: selectedIncome,
      education: selectedEducation,
      employment: selectedEmployment,
      scheme_type: selectedSchemeType,
      minority: selectedMinority,
      disability: selectedDisability,
      marital_status: selectedMaritalStatus,
      children: selectedChildren,
      family_income: selectedFamilyIncome,
      urban_rural: selectedUrbanRural,
      farmer_type: selectedFarmerType,
      occupation: selectedOccupation,
    };
    await AsyncStorage.setItem("guestProfile", JSON.stringify(localProfile));

    navigation.navigate("SchemeList", {
      userName: name.trim() || user?.name || "User",
      userCategory: selectedCategory,
      userAge: userAge,
      userState: selectedState,
      userGender: selectedGender,
      userIncome: selectedIncome,
      userEducation: selectedEducation,
      userEmployment: selectedEmployment,
      userSchemeType: selectedSchemeType,
      userMinority: selectedMinority,
      userDisability: selectedDisability,
      userMaritalStatus: selectedMaritalStatus,
      userChildren: selectedChildren,
      userFamilyIncome: selectedFamilyIncome,
      userUrbanRural: selectedUrbanRural,
      userFarmerType: selectedFarmerType,
      userOccupation: selectedOccupation,
    });
  };

  const handleSearchMyself = () => {
    if (!user.category) {
      Alert.alert(t.selectCategory, (lang === "hi" ? "Pehle apni profile mein category bharein" : "Please fill category in your profile first"));
      return;
    }
    if (!user.age) {
      Alert.alert(t.yourAge, (lang === "hi" ? "Pehle apni profile mein age bharein" : "Please fill age in your profile first"));
      return;
    }
    navigation.navigate("SchemeList", {
      userName: user.name,
      userCategory: user.category,
      userAge: user.age,
      userState: user.state || "national",
      userGender: user.gender || "All",
      userIncome: user.income || "LIG",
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

  const handleSaveProfile = async () => {
    if (!editName.trim()) {
      Alert.alert(t.yourName, t.yourName + " darj karein");
      return;
    }
    if (!editCategory) {
      Alert.alert(t.selectCategory, t.selectCategory + "!");
      return;
    }
    const userAge = parseInt(editAge);
    if (!editAge || isNaN(userAge) || userAge <= 0) {
      Alert.alert(t.yourAge, t.agePlaceholder);
      return;
    }

    setSaving(true);
    try {
      const updated = await api.updateProfile(
        {
          name: editName.trim(),
          phone: editPhone.trim() || null,
          category: editCategory,
          age: userAge,
          state: editState,
          gender: selectedGender,
          income: selectedIncome,
          education: selectedEducation,
          employment: selectedEmployment,
          scheme_type: selectedSchemeType,
          minority: selectedMinority,
          disability: selectedDisability,
          marital_status: selectedMaritalStatus,
          children: selectedChildren,
          family_income: selectedFamilyIncome,
          urban_rural: selectedUrbanRural,
          farmer_type: selectedFarmerType,
          occupation: selectedOccupation,
        },
        token
      );
      setUser(updated);
      await AsyncStorage.setItem("user", JSON.stringify(updated));
      setEditing(false);
      Alert.alert(lang === "hi" ? "Profile Update" : "Profile Updated", lang === "hi" ? "Profile successfully update ho gaya!" : "Profile updated successfully!");
    } catch (err) {
      Alert.alert("Error", err.message || "Update failed");
    } finally {
      setSaving(false);
    }
  };

  const startEdit = () => {
    setEditName(user?.name || "");
    setEditPhone(user?.phone || "");
    setEditCategory(user?.category || "");
    setEditAge(String(user?.age || ""));
    setEditState(user?.state || "national");
    setEditing(true);
  };

  const handleLogout = () => {
    Alert.alert(
      lang === "hi" ? "Logout" : "Logout",
      lang === "hi" ? "Kya aap logout karna chahte hain?" : "Do you want to logout?",
      [
        { text: lang === "hi" ? "Nahi" : "Cancel", style: "cancel" },
        {
          text: lang === "hi" ? "Haan" : "Yes",
          style: "destructive",
          onPress: () => {
            logout();
          },
        },
      ]
    );
  };

  const styles = createStyles(colors);

  if (user && !editing) {
    return (
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <LinearGradient
            colors={[colors.primary, colors.primaryLight]}
            style={styles.header}
          >
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => navigation.goBack()}
            >
              <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
            </TouchableOpacity>
            <TouchableOpacity style={styles.profilePhotoCircle} onPress={handlePickProfilePhoto} activeOpacity={0.7}>
              {profilePhoto ? (
                <Image source={{ uri: profilePhoto }} style={styles.profilePhotoImage} />
              ) : (
                <Text style={styles.profilePhotoInitial}>
                  {user.name ? user.name.charAt(0).toUpperCase() : "?"}
                </Text>
              )}
              <View style={styles.profilePhotoEditBadge}>
                <Ionicons name="camera" size={12} color="#FFF" />
              </View>
            </TouchableOpacity>
            <Text style={styles.headerTitle}>{user.name}</Text>
            <Text style={styles.headerSub}>{user.email}</Text>
          </LinearGradient>

          <View style={{ flexDirection: "row", marginHorizontal: 20, marginTop: 16, borderRadius: 12, overflow: "hidden", borderWidth: 1.5, borderColor: colors.primary }}>
            <TouchableOpacity
              style={{ flex: 1, paddingVertical: 12, backgroundColor: activeTab === "shuru" ? colors.primary : colors.card, alignItems: "center" }}
              onPress={() => setActiveTab("shuru")}
              activeOpacity={0.7}
            >
              <Text style={{ color: activeTab === "shuru" ? "#FFF" : colors.text, fontWeight: "700", fontSize: 14 }}>
                {lang === "hi" ? "Shuru Karo" : "Get Started"}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={{ flex: 1, paddingVertical: 12, backgroundColor: activeTab === "dusron" ? colors.primary : colors.card, alignItems: "center" }}
              onPress={() => setActiveTab("dusron")}
              activeOpacity={0.7}
            >
              <Text style={{ color: activeTab === "dusron" ? "#FFF" : colors.text, fontWeight: "700", fontSize: 14 }}>
                {lang === "hi" ? "Dusron Ke Liye" : "For Others"}
              </Text>
            </TouchableOpacity>
          </View>

          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              {activeTab === "shuru"
                ? (lang === "hi" ? "Apne Liye Schemes" : "Schemes for You")
                : (lang === "hi" ? "Kisi Aur Ke Liye" : "Schemes for Someone Else")}
            </Text>

            <Text style={[styles.label, { color: colors.text }]}>{t.yourName}</Text>
            <View style={styles.inputContainer}>
              <Ionicons name="person" size={20} color={colors.textMuted} />
              <TextInput style={styles.input} placeholder={t.namePlaceholder} placeholderTextColor={colors.textMuted} value={name} onChangeText={setName} />
            </View>

            <Text style={[styles.label, { color: colors.text }]}>{t.phone}</Text>
            <View style={styles.inputContainer}>
              <Ionicons name="call" size={20} color={colors.textMuted} />
              <TextInput style={styles.input} placeholder={t.phonePlaceholder} placeholderTextColor={colors.textMuted} keyboardType="phone-pad" maxLength={10} value={phone} onChangeText={setPhone} />
            </View>

            <Text style={[styles.label, { color: colors.text }]}>{t.selectCategory} *</Text>
            <View style={styles.categoryGrid}>
              {CATEGORIES.map((cat) => (
                <TouchableOpacity key={cat} style={[styles.categoryButton, selectedCategory === cat && styles.categoryActive]} onPress={() => setSelectedCategory(cat)} activeOpacity={0.7}>
                  <Ionicons name={selectedCategory === cat ? "checkmark-circle" : "ellipse-outline"} size={18} color={selectedCategory === cat ? "#FFF" : colors.textSecondary} />
                  <Text style={[styles.categoryText, selectedCategory === cat && styles.categoryTextActive]}>{cat}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={[styles.label, { color: colors.text }]}>{t.yourAge} *</Text>
            <View style={styles.inputContainer}>
              <Ionicons name="calendar" size={20} color={colors.textMuted} />
              <TextInput style={styles.input} placeholder={t.agePlaceholder} placeholderTextColor={colors.textMuted} keyboardType="numeric" maxLength={3} value={age} onChangeText={setAge} />
            </View>

            <Text style={[styles.label, { color: colors.text }]}>{t.yourState} *</Text>
            <TouchableOpacity style={styles.stateSelector} onPress={() => setShowStateModal(true)} activeOpacity={0.7}>
              <Ionicons name="location" size={20} color={colors.textMuted} />
              <Text style={styles.stateText}>{t.states[selectedState]}</Text>
              <Ionicons name="chevron-down" size={20} color={colors.textMuted} />
            </TouchableOpacity>

            <Text style={[styles.label, { color: colors.text, marginTop: 10 }]}>{t.gender}</Text>
            <TouchableOpacity style={styles.stateSelector} onPress={() => setShowGenderModal(true)} activeOpacity={0.7}>
              <Ionicons name="people" size={20} color={colors.textMuted} />
              <Text style={styles.stateText}>{selectedGender === "All" ? t.all : selectedGender === "Male" ? t.male : selectedGender === "Female" ? t.female : t.other}</Text>
              <Ionicons name="chevron-down" size={20} color={colors.textMuted} />
            </TouchableOpacity>

            <Text style={[styles.label, { color: colors.text }]}>{t.income}</Text>
            <TouchableOpacity style={styles.stateSelector} onPress={() => setShowIncomeModal(true)} activeOpacity={0.7}>
              <Ionicons name="cash" size={20} color={colors.textMuted} />
              <Text style={styles.stateText}>{INCOMES.find(i => i.key === selectedIncome)?.label || selectedIncome}</Text>
              <Ionicons name="chevron-down" size={20} color={colors.textMuted} />
            </TouchableOpacity>

            <Text style={[styles.label, { color: colors.text }]}>{t.education}</Text>
            <TouchableOpacity style={styles.stateSelector} onPress={() => setShowEducationModal(true)} activeOpacity={0.7}>
              <Ionicons name="school" size={20} color={colors.textMuted} />
              <Text style={styles.stateText}>{selectedEducation || t.educationPlaceholder}</Text>
              <Ionicons name="chevron-down" size={20} color={colors.textMuted} />
            </TouchableOpacity>

            <Text style={[styles.label, { color: colors.text }]}>{t.employment}</Text>
            <TouchableOpacity style={styles.stateSelector} onPress={() => setShowEmploymentModal(true)} activeOpacity={0.7}>
              <Ionicons name="briefcase" size={20} color={colors.textMuted} />
              <Text style={styles.stateText}>{selectedEmployment || t.employmentPlaceholder}</Text>
              <Ionicons name="chevron-down" size={20} color={colors.textMuted} />
            </TouchableOpacity>

            <Text style={[styles.label, { color: colors.text }]}>{t.schemeType}</Text>
            <TouchableOpacity style={styles.stateSelector} onPress={() => setShowSchemeTypeModal(true)} activeOpacity={0.7}>
              <Ionicons name="folder-open" size={20} color={colors.textMuted} />
              <Text style={styles.stateText}>{selectedSchemeType || t.schemeTypePlaceholder}</Text>
              <Ionicons name="chevron-down" size={20} color={colors.textMuted} />
            </TouchableOpacity>

            <Text style={[styles.label, { color: colors.text }]}>{t.maritalStatus}</Text>
            <TouchableOpacity style={styles.stateSelector} onPress={() => setShowMaritalModal(true)} activeOpacity={0.7}>
              <Ionicons name="heart" size={20} color={colors.textMuted} />
              <Text style={styles.stateText}>{selectedMaritalStatus === "Any" ? t.all : selectedMaritalStatus}</Text>
              <Ionicons name="chevron-down" size={20} color={colors.textMuted} />
            </TouchableOpacity>

            <Text style={[styles.label, { color: colors.text }]}>{t.children}</Text>
            <TouchableOpacity style={styles.stateSelector} onPress={() => setShowChildrenModal(true)} activeOpacity={0.7}>
              <Ionicons name="people" size={20} color={colors.textMuted} />
              <Text style={styles.stateText}>{selectedChildren === "Any" ? t.all : selectedChildren}</Text>
              <Ionicons name="chevron-down" size={20} color={colors.textMuted} />
            </TouchableOpacity>

            <Text style={[styles.label, { color: colors.text }]}>{t.familyIncome}</Text>
            <TouchableOpacity style={styles.stateSelector} onPress={() => setShowFamilyIncomeModal(true)} activeOpacity={0.7}>
              <Ionicons name="wallet" size={20} color={colors.textMuted} />
              <Text style={styles.stateText}>{FAMILY_INCOMES.find(i => i.key === selectedFamilyIncome)?.label || selectedFamilyIncome}</Text>
              <Ionicons name="chevron-down" size={20} color={colors.textMuted} />
            </TouchableOpacity>

            <Text style={[styles.label, { color: colors.text }]}>{t.urbanRural}</Text>
            <TouchableOpacity style={styles.stateSelector} onPress={() => setShowUrbanRuralModal(true)} activeOpacity={0.7}>
              <Ionicons name="map" size={20} color={colors.textMuted} />
              <Text style={styles.stateText}>{selectedUrbanRural === "Any" ? t.all : selectedUrbanRural}</Text>
              <Ionicons name="chevron-down" size={20} color={colors.textMuted} />
            </TouchableOpacity>

            <Text style={[styles.label, { color: colors.text }]}>{t.farmerType}</Text>
            <TouchableOpacity style={styles.stateSelector} onPress={() => setShowFarmerTypeModal(true)} activeOpacity={0.7}>
              <Ionicons name="leaf" size={20} color={colors.textMuted} />
              <Text style={styles.stateText}>{selectedFarmerType === "Any" ? t.all : selectedFarmerType}</Text>
              <Ionicons name="chevron-down" size={20} color={colors.textMuted} />
            </TouchableOpacity>

            <Text style={[styles.label, { color: colors.text }]}>{t.occupation}</Text>
            <TouchableOpacity style={styles.stateSelector} onPress={() => setShowOccupationModal(true)} activeOpacity={0.7}>
              <Ionicons name="construct" size={20} color={colors.textMuted} />
              <Text style={styles.stateText}>{selectedOccupation === "Any" ? t.all : selectedOccupation}</Text>
              <Ionicons name="chevron-down" size={20} color={colors.textMuted} />
            </TouchableOpacity>

            <View style={{ flexDirection: "row", gap: 12 }}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.label, { color: colors.text }]}>{t.minority}</Text>
                <TouchableOpacity style={styles.stateSelector} onPress={() => setShowMinorityModal(true)} activeOpacity={0.7}>
                  <Ionicons name="people-circle" size={20} color={colors.textMuted} />
                  <Text style={styles.stateText}>{selectedMinority === "Yes" ? t.yes : t.no}</Text>
                  <Ionicons name="chevron-down" size={20} color={colors.textMuted} />
                </TouchableOpacity>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.label, { color: colors.text }]}>{t.disability}</Text>
                <TouchableOpacity style={styles.stateSelector} onPress={() => setShowDisabilityModal(true)} activeOpacity={0.7}>
                  <Ionicons name="accessibility" size={20} color={colors.textMuted} />
                  <Text style={styles.stateText}>{selectedDisability === "Yes" ? t.yes : t.no}</Text>
                  <Ionicons name="chevron-down" size={20} color={colors.textMuted} />
                </TouchableOpacity>
              </View>
            </View>

            <TouchableOpacity style={styles.submitButton} onPress={handleFindSchemes} activeOpacity={0.8}>
              <LinearGradient colors={[colors.primary, colors.primaryLight]} style={styles.submitGradient}>
                <Text style={styles.submitText}>{t.findSchemes}</Text>
                <Ionicons name="search" size={20} color={colors.accent} />
              </LinearGradient>
            </TouchableOpacity>
          </View>

          <TouchableOpacity style={[styles.logoutButton, { borderColor: colors.danger }]} onPress={handleLogout}>
            <Ionicons name="log-out-outline" size={20} color={colors.danger} />
            <Text style={[styles.logoutText, { color: colors.danger }]}>{t.logout}</Text>
          </TouchableOpacity>

          <Text style={[styles.version, { color: colors.textMuted }]}>{t.version}</Text>
        </ScrollView>

        <Modal visible={showStateModal} animationType="slide" transparent={true} onRequestClose={() => setShowStateModal(false)}>
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>{t.yourState}</Text>
                <TouchableOpacity onPress={() => setShowStateModal(false)}>
                  <Ionicons name="close" size={24} color={colors.textSecondary} />
                </TouchableOpacity>
              </View>
              <FlatList
                data={STATES}
                keyExtractor={(item) => item.key}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    style={[styles.stateItem, selectedState === item.key && styles.stateItemActive]}
                    onPress={() => { setSelectedState(item.key); setShowStateModal(false); }}
                  >
                    <Text style={[styles.stateItemText, selectedState === item.key && styles.stateItemTextActive]}>
                      {t.states[item.key]}
                    </Text>
                    {selectedState === item.key && <Ionicons name="checkmark-circle" size={22} color={colors.accent} />}
                  </TouchableOpacity>
                )}
              />
            </View>
          </View>
        </Modal>

        <Modal visible={showGenderModal} animationType="slide" transparent={true} onRequestClose={() => setShowGenderModal(false)}>
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>{t.gender}</Text>
                <TouchableOpacity onPress={() => setShowGenderModal(false)}>
                  <Ionicons name="close" size={24} color={colors.textSecondary} />
                </TouchableOpacity>
              </View>
              {GENDERS.map((g) => (
                <TouchableOpacity
                  key={g}
                  style={[styles.stateItem, selectedGender === g && styles.stateItemActive]}
                  onPress={() => { setSelectedGender(g); setShowGenderModal(false); }}
                >
                  <Text style={[styles.stateItemText, selectedGender === g && styles.stateItemTextActive]}>
                    {g === "All" ? t.all : g === "Male" ? t.male : g === "Female" ? t.female : t.other}
                  </Text>
                  {selectedGender === g && <Ionicons name="checkmark-circle" size={22} color={colors.accent} />}
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </Modal>

        <Modal visible={showIncomeModal} animationType="slide" transparent={true} onRequestClose={() => setShowIncomeModal(false)}>
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>{t.income}</Text>
                <TouchableOpacity onPress={() => setShowIncomeModal(false)}>
                  <Ionicons name="close" size={24} color={colors.textSecondary} />
                </TouchableOpacity>
              </View>
              {INCOMES.map((inc) => (
                <TouchableOpacity
                  key={inc.key}
                  style={[styles.stateItem, selectedIncome === inc.key && styles.stateItemActive]}
                  onPress={() => { setSelectedIncome(inc.key); setShowIncomeModal(false); }}
                >
                  <Text style={[styles.stateItemText, selectedIncome === inc.key && styles.stateItemTextActive]}>
                    {inc.label}
                  </Text>
                  {selectedIncome === inc.key && <Ionicons name="checkmark-circle" size={22} color={colors.accent} />}
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </Modal>

        <Modal visible={showEducationModal} animationType="slide" transparent={true} onRequestClose={() => setShowEducationModal(false)}>
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>{t.education}</Text>
                <TouchableOpacity onPress={() => setShowEducationModal(false)}>
                  <Ionicons name="close" size={24} color={colors.textSecondary} />
                </TouchableOpacity>
              </View>
              <TouchableOpacity
                style={[styles.stateItem, !selectedEducation && styles.stateItemActive]}
                onPress={() => { setSelectedEducation(""); setShowEducationModal(false); }}
              >
                <Text style={[styles.stateItemText, !selectedEducation && styles.stateItemTextActive]}>{t.all}</Text>
                {!selectedEducation && <Ionicons name="checkmark-circle" size={22} color={colors.accent} />}
              </TouchableOpacity>
              {EDUCATIONS.map((e) => (
                <TouchableOpacity
                  key={e}
                  style={[styles.stateItem, selectedEducation === e && styles.stateItemActive]}
                  onPress={() => { setSelectedEducation(e); setShowEducationModal(false); }}
                >
                  <Text style={[styles.stateItemText, selectedEducation === e && styles.stateItemTextActive]}>{e}</Text>
                  {selectedEducation === e && <Ionicons name="checkmark-circle" size={22} color={colors.accent} />}
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </Modal>

        <Modal visible={showEmploymentModal} animationType="slide" transparent={true} onRequestClose={() => setShowEmploymentModal(false)}>
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>{t.employment}</Text>
                <TouchableOpacity onPress={() => setShowEmploymentModal(false)}>
                  <Ionicons name="close" size={24} color={colors.textSecondary} />
                </TouchableOpacity>
              </View>
              <TouchableOpacity
                style={[styles.stateItem, !selectedEmployment && styles.stateItemActive]}
                onPress={() => { setSelectedEmployment(""); setShowEmploymentModal(false); }}
              >
                <Text style={[styles.stateItemText, !selectedEmployment && styles.stateItemTextActive]}>{t.all}</Text>
                {!selectedEmployment && <Ionicons name="checkmark-circle" size={22} color={colors.accent} />}
              </TouchableOpacity>
              {EMPLOYMENTS.map((e) => (
                <TouchableOpacity
                  key={e}
                  style={[styles.stateItem, selectedEmployment === e && styles.stateItemActive]}
                  onPress={() => { setSelectedEmployment(e); setShowEmploymentModal(false); }}
                >
                  <Text style={[styles.stateItemText, selectedEmployment === e && styles.stateItemTextActive]}>{e}</Text>
                  {selectedEmployment === e && <Ionicons name="checkmark-circle" size={22} color={colors.accent} />}
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </Modal>

        <Modal visible={showSchemeTypeModal} animationType="slide" transparent={true} onRequestClose={() => setShowSchemeTypeModal(false)}>
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>{t.schemeType}</Text>
                <TouchableOpacity onPress={() => setShowSchemeTypeModal(false)}>
                  <Ionicons name="close" size={24} color={colors.textSecondary} />
                </TouchableOpacity>
              </View>
              <TouchableOpacity
                style={[styles.stateItem, !selectedSchemeType && styles.stateItemActive]}
                onPress={() => { setSelectedSchemeType(""); setShowSchemeTypeModal(false); }}
              >
                <Text style={[styles.stateItemText, !selectedSchemeType && styles.stateItemTextActive]}>{t.all}</Text>
                {!selectedSchemeType && <Ionicons name="checkmark-circle" size={22} color={colors.accent} />}
              </TouchableOpacity>
              {SCHEME_TYPES.map((st) => (
                <TouchableOpacity
                  key={st}
                  style={[styles.stateItem, selectedSchemeType === st && styles.stateItemActive]}
                  onPress={() => { setSelectedSchemeType(st); setShowSchemeTypeModal(false); }}
                >
                  <Text style={[styles.stateItemText, selectedSchemeType === st && styles.stateItemTextActive]}>{st}</Text>
                  {selectedSchemeType === st && <Ionicons name="checkmark-circle" size={22} color={colors.accent} />}
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </Modal>

        <Modal visible={showMinorityModal} animationType="slide" transparent={true} onRequestClose={() => setShowMinorityModal(false)}>
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>{t.minority}</Text>
                <TouchableOpacity onPress={() => setShowMinorityModal(false)}>
                  <Ionicons name="close" size={24} color={colors.textSecondary} />
                </TouchableOpacity>
              </View>
              {["No", "Yes"].map((v) => (
                <TouchableOpacity
                  key={v}
                  style={[styles.stateItem, selectedMinority === v && styles.stateItemActive]}
                  onPress={() => { setSelectedMinority(v); setShowMinorityModal(false); }}
                >
                  <Text style={[styles.stateItemText, selectedMinority === v && styles.stateItemTextActive]}>
                    {v === "Yes" ? t.yes : t.no}
                  </Text>
                  {selectedMinority === v && <Ionicons name="checkmark-circle" size={22} color={colors.accent} />}
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </Modal>

        <Modal visible={showDisabilityModal} animationType="slide" transparent={true} onRequestClose={() => setShowDisabilityModal(false)}>
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>{t.disability}</Text>
                <TouchableOpacity onPress={() => setShowDisabilityModal(false)}>
                  <Ionicons name="close" size={24} color={colors.textSecondary} />
                </TouchableOpacity>
              </View>
              {["No", "Yes"].map((v) => (
                <TouchableOpacity
                  key={v}
                  style={[styles.stateItem, selectedDisability === v && styles.stateItemActive]}
                  onPress={() => { setSelectedDisability(v); setShowDisabilityModal(false); }}
                >
                  <Text style={[styles.stateItemText, selectedDisability === v && styles.stateItemTextActive]}>
                    {v === "Yes" ? t.yes : t.no}
                  </Text>
                  {selectedDisability === v && <Ionicons name="checkmark-circle" size={22} color={colors.accent} />}
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </Modal>

        <Modal visible={showMaritalModal} animationType="slide" transparent={true} onRequestClose={() => setShowMaritalModal(false)}>
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>{t.maritalStatus}</Text>
                <TouchableOpacity onPress={() => setShowMaritalModal(false)}>
                  <Ionicons name="close" size={24} color={colors.textSecondary} />
                </TouchableOpacity>
              </View>
              {MARITAL_STATUSES.map((v) => (
                <TouchableOpacity
                  key={v}
                  style={[styles.stateItem, selectedMaritalStatus === v && styles.stateItemActive]}
                  onPress={() => { setSelectedMaritalStatus(v); setShowMaritalModal(false); }}
                >
                  <Text style={[styles.stateItemText, selectedMaritalStatus === v && styles.stateItemTextActive]}>
                    {v === "Any" ? t.all : v}
                  </Text>
                  {selectedMaritalStatus === v && <Ionicons name="checkmark-circle" size={22} color={colors.accent} />}
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </Modal>

        <Modal visible={showChildrenModal} animationType="slide" transparent={true} onRequestClose={() => setShowChildrenModal(false)}>
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>{t.children}</Text>
                <TouchableOpacity onPress={() => setShowChildrenModal(false)}>
                  <Ionicons name="close" size={24} color={colors.textSecondary} />
                </TouchableOpacity>
              </View>
              {CHILDREN_OPTIONS.map((v) => (
                <TouchableOpacity
                  key={v}
                  style={[styles.stateItem, selectedChildren === v && styles.stateItemActive]}
                  onPress={() => { setSelectedChildren(v); setShowChildrenModal(false); }}
                >
                  <Text style={[styles.stateItemText, selectedChildren === v && styles.stateItemTextActive]}>
                    {v === "Any" ? t.all : v}
                  </Text>
                  {selectedChildren === v && <Ionicons name="checkmark-circle" size={22} color={colors.accent} />}
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </Modal>

        <Modal visible={showFamilyIncomeModal} animationType="slide" transparent={true} onRequestClose={() => setShowFamilyIncomeModal(false)}>
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>{t.familyIncome}</Text>
                <TouchableOpacity onPress={() => setShowFamilyIncomeModal(false)}>
                  <Ionicons name="close" size={24} color={colors.textSecondary} />
                </TouchableOpacity>
              </View>
              {FAMILY_INCOMES.map((item) => (
                <TouchableOpacity
                  key={item.key}
                  style={[styles.stateItem, selectedFamilyIncome === item.key && styles.stateItemActive]}
                  onPress={() => { setSelectedFamilyIncome(item.key); setShowFamilyIncomeModal(false); }}
                >
                  <Text style={[styles.stateItemText, selectedFamilyIncome === item.key && styles.stateItemTextActive]}>
                    {item.label}
                  </Text>
                  {selectedFamilyIncome === item.key && <Ionicons name="checkmark-circle" size={22} color={colors.accent} />}
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </Modal>

        <Modal visible={showUrbanRuralModal} animationType="slide" transparent={true} onRequestClose={() => setShowUrbanRuralModal(false)}>
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>{t.urbanRural}</Text>
                <TouchableOpacity onPress={() => setShowUrbanRuralModal(false)}>
                  <Ionicons name="close" size={24} color={colors.textSecondary} />
                </TouchableOpacity>
              </View>
              {URBAN_RURAL.map((v) => (
                <TouchableOpacity
                  key={v}
                  style={[styles.stateItem, selectedUrbanRural === v && styles.stateItemActive]}
                  onPress={() => { setSelectedUrbanRural(v); setShowUrbanRuralModal(false); }}
                >
                  <Text style={[styles.stateItemText, selectedUrbanRural === v && styles.stateItemTextActive]}>
                    {v === "Any" ? t.all : v}
                  </Text>
                  {selectedUrbanRural === v && <Ionicons name="checkmark-circle" size={22} color={colors.accent} />}
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </Modal>

        <Modal visible={showFarmerTypeModal} animationType="slide" transparent={true} onRequestClose={() => setShowFarmerTypeModal(false)}>
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>{t.farmerType}</Text>
                <TouchableOpacity onPress={() => setShowFarmerTypeModal(false)}>
                  <Ionicons name="close" size={24} color={colors.textSecondary} />
                </TouchableOpacity>
              </View>
              {FARMER_TYPES.map((v) => (
                <TouchableOpacity
                  key={v}
                  style={[styles.stateItem, selectedFarmerType === v && styles.stateItemActive]}
                  onPress={() => { setSelectedFarmerType(v); setShowFarmerTypeModal(false); }}
                >
                  <Text style={[styles.stateItemText, selectedFarmerType === v && styles.stateItemTextActive]}>
                    {v === "Any" ? t.all : v}
                  </Text>
                  {selectedFarmerType === v && <Ionicons name="checkmark-circle" size={22} color={colors.accent} />}
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </Modal>

        <Modal visible={showOccupationModal} animationType="slide" transparent={true} onRequestClose={() => setShowOccupationModal(false)}>
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>{t.occupation}</Text>
                <TouchableOpacity onPress={() => setShowOccupationModal(false)}>
                  <Ionicons name="close" size={24} color={colors.textSecondary} />
                </TouchableOpacity>
              </View>
              {OCCUPATIONS.map((v) => (
                <TouchableOpacity
                  key={v}
                  style={[styles.stateItem, selectedOccupation === v && styles.stateItemActive]}
                  onPress={() => { setSelectedOccupation(v); setShowOccupationModal(false); }}
                >
                  <Text style={[styles.stateItemText, selectedOccupation === v && styles.stateItemTextActive]}>
                    {v === "Any" ? t.all : v}
                  </Text>
                  {selectedOccupation === v && <Ionicons name="checkmark-circle" size={22} color={colors.accent} />}
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </Modal>
      </KeyboardAvoidingView>
    );
  }

  if (editing) {
    return (
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <LinearGradient colors={[colors.primary, colors.primaryLight]} style={styles.header}>
            <TouchableOpacity style={styles.backButton} onPress={() => setEditing(false)}>
              <Ionicons name="close" size={24} color="#FFFFFF" />
            </TouchableOpacity>
            <Ionicons name="create" size={50} color={colors.accent} />
            <Text style={styles.headerTitle}>{lang === "hi" ? "Profile Edit" : "Edit Profile"}</Text>
          </LinearGradient>

          <View style={styles.section}>
            <Text style={[styles.label, { color: colors.text }]}>{t.yourName} *</Text>
            <View style={styles.inputContainer}>
              <Ionicons name="person" size={20} color={colors.textMuted} />
              <TextInput style={styles.input} value={editName} onChangeText={setEditName} placeholderTextColor={colors.textMuted} />
            </View>

            <Text style={[styles.label, { color: colors.text }]}>{t.phone}</Text>
            <View style={styles.inputContainer}>
              <Ionicons name="call" size={20} color={colors.textMuted} />
              <TextInput style={styles.input} value={editPhone} onChangeText={setEditPhone} placeholder="9876543210" placeholderTextColor={colors.textMuted} keyboardType="phone-pad" maxLength={10} />
            </View>

            <Text style={[styles.label, { color: colors.text }]}>{t.selectCategory} *</Text>
            <View style={styles.categoryGrid}>
              {CATEGORIES.map((cat) => (
                <TouchableOpacity
                  key={cat}
                  style={[styles.categoryButton, editCategory === cat && styles.categoryActive]}
                  onPress={() => setEditCategory(cat)}
                  activeOpacity={0.7}
                >
                  <Ionicons name={editCategory === cat ? "checkmark-circle" : "ellipse-outline"} size={18} color={editCategory === cat ? "#FFF" : colors.textSecondary} />
                  <Text style={[styles.categoryText, editCategory === cat && styles.categoryTextActive]}>{cat}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={[styles.label, { color: colors.text }]}>{t.yourAge} *</Text>
            <View style={styles.inputContainer}>
              <Ionicons name="calendar" size={20} color={colors.textMuted} />
              <TextInput style={styles.input} value={editAge} onChangeText={setEditAge} placeholder={t.agePlaceholder} placeholderTextColor={colors.textMuted} keyboardType="numeric" maxLength={3} />
            </View>

            <Text style={[styles.label, { color: colors.text }]}>{t.yourState} *</Text>
            <TouchableOpacity style={styles.stateSelector} onPress={() => setShowStateModal(true)} activeOpacity={0.7}>
              <Ionicons name="location" size={20} color={colors.textMuted} />
              <Text style={styles.stateText}>{t.states[editState]}</Text>
              <Ionicons name="chevron-down" size={20} color={colors.textMuted} />
            </TouchableOpacity>

            <TouchableOpacity style={styles.submitButton} onPress={handleSaveProfile} activeOpacity={0.8}>
              <LinearGradient colors={[colors.primary, colors.primaryLight]} style={styles.submitGradient}>
                <Text style={styles.submitText}>{lang === "hi" ? "Save Karein" : "Save Changes"}</Text>
                <Ionicons name="checkmark" size={20} color={colors.accent} />
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </ScrollView>

        <Modal visible={showStateModal} animationType="slide" transparent={true} onRequestClose={() => setShowStateModal(false)}>
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>{t.yourState}</Text>
                <TouchableOpacity onPress={() => setShowStateModal(false)}>
                  <Ionicons name="close" size={24} color={colors.textSecondary} />
                </TouchableOpacity>
              </View>
              <FlatList
                data={STATES}
                keyExtractor={(item) => item.key}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    style={[styles.stateItem, editState === item.key && styles.stateItemActive]}
                    onPress={() => { setEditState(item.key); setShowStateModal(false); }}
                  >
                    <Text style={[styles.stateItemText, editState === item.key && styles.stateItemTextActive]}>
                      {t.states[item.key]}
                    </Text>
                    {editState === item.key && <Ionicons name="checkmark-circle" size={22} color={colors.accent} />}
                  </TouchableOpacity>
                )}
              />
            </View>
          </View>
        </Modal>
      </KeyboardAvoidingView>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <LinearGradient colors={[colors.primary, colors.primaryLight]} style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.profilePhotoCircle} onPress={handlePickProfilePhoto} activeOpacity={0.7}>
            {profilePhoto ? (
              <Image source={{ uri: profilePhoto }} style={styles.profilePhotoImage} />
            ) : (
              <Text style={styles.profilePhotoInitial}>?</Text>
            )}
            <View style={styles.profilePhotoEditBadge}>
              <Ionicons name="camera" size={12} color="#FFF" />
            </View>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{t.yourName}</Text>
          <Text style={styles.headerSub}>{t.findSchemes}</Text>
        </LinearGradient>

        <View style={styles.section}>
          <Text style={[styles.label, { color: colors.text }]}>{t.yourName}</Text>
          <View style={styles.inputContainer}>
            <Ionicons name="person" size={20} color={colors.textMuted} />
            <TextInput style={styles.input} placeholder={t.namePlaceholder} placeholderTextColor={colors.textMuted} value={name} onChangeText={setName} />
          </View>

          <Text style={[styles.label, { color: colors.text }]}>{t.selectCategory} *</Text>
          <View style={styles.categoryGrid}>
            {CATEGORIES.map((cat) => (
              <TouchableOpacity
                key={cat}
                style={[styles.categoryButton, selectedCategory === cat && styles.categoryActive]}
                onPress={() => setSelectedCategory(cat)}
                activeOpacity={0.7}
              >
                <Ionicons name={selectedCategory === cat ? "checkmark-circle" : "ellipse-outline"} size={20} color={selectedCategory === cat ? "#FFF" : colors.textSecondary} />
                <Text style={[styles.categoryText, selectedCategory === cat && styles.categoryTextActive]}>{cat}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={[styles.label, { color: colors.text }]}>{t.yourAge} *</Text>
          <View style={styles.inputContainer}>
            <Ionicons name="calendar" size={20} color={colors.textMuted} />
            <TextInput style={styles.input} placeholder={t.agePlaceholder} placeholderTextColor={colors.textMuted} keyboardType="numeric" maxLength={3} value={age} onChangeText={setAge} />
          </View>

          <Text style={[styles.label, { color: colors.text }]}>{t.yourState} *</Text>
          <TouchableOpacity style={styles.stateSelector} onPress={() => setShowStateModal(true)} activeOpacity={0.7}>
            <Ionicons name="location" size={20} color={colors.textMuted} />
            <Text style={styles.stateText}>{t.states[selectedState]}</Text>
            <Ionicons name="chevron-down" size={20} color={colors.textMuted} />
          </TouchableOpacity>

          <Text style={[styles.label, { color: colors.text, marginTop: 10 }]}>{t.gender}</Text>
          <TouchableOpacity style={styles.stateSelector} onPress={() => setShowGenderModal(true)} activeOpacity={0.7}>
            <Ionicons name="people" size={20} color={colors.textMuted} />
            <Text style={styles.stateText}>{selectedGender === "All" ? t.all : selectedGender === "Male" ? t.male : selectedGender === "Female" ? t.female : t.other}</Text>
            <Ionicons name="chevron-down" size={20} color={colors.textMuted} />
          </TouchableOpacity>

          <Text style={[styles.label, { color: colors.text }]}>{t.income}</Text>
          <TouchableOpacity style={styles.stateSelector} onPress={() => setShowIncomeModal(true)} activeOpacity={0.7}>
            <Ionicons name="cash" size={20} color={colors.textMuted} />
            <Text style={styles.stateText}>{INCOMES.find(i => i.key === selectedIncome)?.label || selectedIncome}</Text>
            <Ionicons name="chevron-down" size={20} color={colors.textMuted} />
          </TouchableOpacity>

          <Text style={[styles.label, { color: colors.text }]}>{t.education}</Text>
          <TouchableOpacity style={styles.stateSelector} onPress={() => setShowEducationModal(true)} activeOpacity={0.7}>
            <Ionicons name="school" size={20} color={colors.textMuted} />
            <Text style={styles.stateText}>{selectedEducation || t.educationPlaceholder}</Text>
            <Ionicons name="chevron-down" size={20} color={colors.textMuted} />
          </TouchableOpacity>

          <Text style={[styles.label, { color: colors.text }]}>{t.employment}</Text>
          <TouchableOpacity style={styles.stateSelector} onPress={() => setShowEmploymentModal(true)} activeOpacity={0.7}>
            <Ionicons name="briefcase" size={20} color={colors.textMuted} />
            <Text style={styles.stateText}>{selectedEmployment || t.employmentPlaceholder}</Text>
            <Ionicons name="chevron-down" size={20} color={colors.textMuted} />
          </TouchableOpacity>

          <Text style={[styles.label, { color: colors.text }]}>{t.schemeType}</Text>
          <TouchableOpacity style={styles.stateSelector} onPress={() => setShowSchemeTypeModal(true)} activeOpacity={0.7}>
            <Ionicons name="folder-open" size={20} color={colors.textMuted} />
            <Text style={styles.stateText}>{selectedSchemeType || t.schemeTypePlaceholder}</Text>
            <Ionicons name="chevron-down" size={20} color={colors.textMuted} />
          </TouchableOpacity>

          <Text style={[styles.label, { color: colors.text }]}>{t.maritalStatus}</Text>
          <TouchableOpacity style={styles.stateSelector} onPress={() => setShowMaritalModal(true)} activeOpacity={0.7}>
            <Ionicons name="heart" size={20} color={colors.textMuted} />
            <Text style={styles.stateText}>{selectedMaritalStatus === "Any" ? t.all : selectedMaritalStatus}</Text>
            <Ionicons name="chevron-down" size={20} color={colors.textMuted} />
          </TouchableOpacity>

          <Text style={[styles.label, { color: colors.text }]}>{t.children}</Text>
          <TouchableOpacity style={styles.stateSelector} onPress={() => setShowChildrenModal(true)} activeOpacity={0.7}>
            <Ionicons name="people" size={20} color={colors.textMuted} />
            <Text style={styles.stateText}>{selectedChildren === "Any" ? t.all : selectedChildren}</Text>
            <Ionicons name="chevron-down" size={20} color={colors.textMuted} />
          </TouchableOpacity>

          <Text style={[styles.label, { color: colors.text }]}>{t.familyIncome}</Text>
          <TouchableOpacity style={styles.stateSelector} onPress={() => setShowFamilyIncomeModal(true)} activeOpacity={0.7}>
            <Ionicons name="wallet" size={20} color={colors.textMuted} />
            <Text style={styles.stateText}>{FAMILY_INCOMES.find(i => i.key === selectedFamilyIncome)?.label || selectedFamilyIncome}</Text>
            <Ionicons name="chevron-down" size={20} color={colors.textMuted} />
          </TouchableOpacity>

          <Text style={[styles.label, { color: colors.text }]}>{t.urbanRural}</Text>
          <TouchableOpacity style={styles.stateSelector} onPress={() => setShowUrbanRuralModal(true)} activeOpacity={0.7}>
            <Ionicons name="map" size={20} color={colors.textMuted} />
            <Text style={styles.stateText}>{selectedUrbanRural === "Any" ? t.all : selectedUrbanRural}</Text>
            <Ionicons name="chevron-down" size={20} color={colors.textMuted} />
          </TouchableOpacity>

          <Text style={[styles.label, { color: colors.text }]}>{t.farmerType}</Text>
          <TouchableOpacity style={styles.stateSelector} onPress={() => setShowFarmerTypeModal(true)} activeOpacity={0.7}>
            <Ionicons name="leaf" size={20} color={colors.textMuted} />
            <Text style={styles.stateText}>{selectedFarmerType === "Any" ? t.all : selectedFarmerType}</Text>
            <Ionicons name="chevron-down" size={20} color={colors.textMuted} />
          </TouchableOpacity>

          <Text style={[styles.label, { color: colors.text }]}>{t.occupation}</Text>
          <TouchableOpacity style={styles.stateSelector} onPress={() => setShowOccupationModal(true)} activeOpacity={0.7}>
            <Ionicons name="construct" size={20} color={colors.textMuted} />
            <Text style={styles.stateText}>{selectedOccupation === "Any" ? t.all : selectedOccupation}</Text>
            <Ionicons name="chevron-down" size={20} color={colors.textMuted} />
          </TouchableOpacity>

          <View style={{ flexDirection: "row", gap: 12 }}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.label, { color: colors.text }]}>{t.minority}</Text>
              <TouchableOpacity style={styles.stateSelector} onPress={() => setShowMinorityModal(true)} activeOpacity={0.7}>
                <Ionicons name="people-circle" size={20} color={colors.textMuted} />
                <Text style={styles.stateText}>{selectedMinority === "Yes" ? t.yes : t.no}</Text>
                <Ionicons name="chevron-down" size={20} color={colors.textMuted} />
              </TouchableOpacity>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.label, { color: colors.text }]}>{t.disability}</Text>
              <TouchableOpacity style={styles.stateSelector} onPress={() => setShowDisabilityModal(true)} activeOpacity={0.7}>
                <Ionicons name="accessibility" size={20} color={colors.textMuted} />
                <Text style={styles.stateText}>{selectedDisability === "Yes" ? t.yes : t.no}</Text>
                <Ionicons name="chevron-down" size={20} color={colors.textMuted} />
              </TouchableOpacity>
            </View>
          </View>

          <TouchableOpacity style={styles.submitButton} onPress={handleFindSchemes} activeOpacity={0.8}>
            <LinearGradient colors={[colors.primary, colors.primaryLight]} style={styles.submitGradient}>
              <Text style={styles.submitText}>{t.findSchemes}</Text>
              <Ionicons name="search" size={20} color={colors.accent} />
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </ScrollView>

      <Modal visible={showStateModal} animationType="slide" transparent={true} onRequestClose={() => setShowStateModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{t.yourState}</Text>
              <TouchableOpacity onPress={() => setShowStateModal(false)}>
                <Ionicons name="close" size={24} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>
            <FlatList
              data={STATES}
              keyExtractor={(item) => item.key}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[styles.stateItem, selectedState === item.key && styles.stateItemActive]}
                  onPress={() => { setSelectedState(item.key); setShowStateModal(false); }}
                >
                  <Text style={[styles.stateItemText, selectedState === item.key && styles.stateItemTextActive]}>
                    {t.states[item.key]}
                  </Text>
                  {selectedState === item.key && <Ionicons name="checkmark-circle" size={22} color={colors.accent} />}
                </TouchableOpacity>
              )}
            />
          </View>
        </View>
      </Modal>

      <Modal visible={showGenderModal} animationType="slide" transparent={true} onRequestClose={() => setShowGenderModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{t.gender}</Text>
              <TouchableOpacity onPress={() => setShowGenderModal(false)}>
                <Ionicons name="close" size={24} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>
            {GENDERS.map((g) => (
              <TouchableOpacity
                key={g}
                style={[styles.stateItem, selectedGender === g && styles.stateItemActive]}
                onPress={() => { setSelectedGender(g); setShowGenderModal(false); }}
              >
                <Text style={[styles.stateItemText, selectedGender === g && styles.stateItemTextActive]}>
                  {g === "All" ? t.all : g === "Male" ? t.male : g === "Female" ? t.female : t.other}
                </Text>
                {selectedGender === g && <Ionicons name="checkmark-circle" size={22} color={colors.accent} />}
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </Modal>

      <Modal visible={showIncomeModal} animationType="slide" transparent={true} onRequestClose={() => setShowIncomeModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{t.income}</Text>
              <TouchableOpacity onPress={() => setShowIncomeModal(false)}>
                <Ionicons name="close" size={24} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>
            {INCOMES.map((inc) => (
              <TouchableOpacity
                key={inc.key}
                style={[styles.stateItem, selectedIncome === inc.key && styles.stateItemActive]}
                onPress={() => { setSelectedIncome(inc.key); setShowIncomeModal(false); }}
              >
                <Text style={[styles.stateItemText, selectedIncome === inc.key && styles.stateItemTextActive]}>
                  {inc.label}
                </Text>
                {selectedIncome === inc.key && <Ionicons name="checkmark-circle" size={22} color={colors.accent} />}
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </Modal>

      <Modal visible={showEducationModal} animationType="slide" transparent={true} onRequestClose={() => setShowEducationModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{t.education}</Text>
              <TouchableOpacity onPress={() => setShowEducationModal(false)}>
                <Ionicons name="close" size={24} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>
            <TouchableOpacity
              style={[styles.stateItem, !selectedEducation && styles.stateItemActive]}
              onPress={() => { setSelectedEducation(""); setShowEducationModal(false); }}
            >
              <Text style={[styles.stateItemText, !selectedEducation && styles.stateItemTextActive]}>{t.all}</Text>
              {!selectedEducation && <Ionicons name="checkmark-circle" size={22} color={colors.accent} />}
            </TouchableOpacity>
            {EDUCATIONS.map((e) => (
              <TouchableOpacity
                key={e}
                style={[styles.stateItem, selectedEducation === e && styles.stateItemActive]}
                onPress={() => { setSelectedEducation(e); setShowEducationModal(false); }}
              >
                <Text style={[styles.stateItemText, selectedEducation === e && styles.stateItemTextActive]}>{e}</Text>
                {selectedEducation === e && <Ionicons name="checkmark-circle" size={22} color={colors.accent} />}
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </Modal>

      <Modal visible={showEmploymentModal} animationType="slide" transparent={true} onRequestClose={() => setShowEmploymentModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{t.employment}</Text>
              <TouchableOpacity onPress={() => setShowEmploymentModal(false)}>
                <Ionicons name="close" size={24} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>
            <TouchableOpacity
              style={[styles.stateItem, !selectedEmployment && styles.stateItemActive]}
              onPress={() => { setSelectedEmployment(""); setShowEmploymentModal(false); }}
            >
              <Text style={[styles.stateItemText, !selectedEmployment && styles.stateItemTextActive]}>{t.all}</Text>
              {!selectedEmployment && <Ionicons name="checkmark-circle" size={22} color={colors.accent} />}
            </TouchableOpacity>
            {EMPLOYMENTS.map((e) => (
              <TouchableOpacity
                key={e}
                style={[styles.stateItem, selectedEmployment === e && styles.stateItemActive]}
                onPress={() => { setSelectedEmployment(e); setShowEmploymentModal(false); }}
              >
                <Text style={[styles.stateItemText, selectedEmployment === e && styles.stateItemTextActive]}>{e}</Text>
                {selectedEmployment === e && <Ionicons name="checkmark-circle" size={22} color={colors.accent} />}
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </Modal>

      <Modal visible={showSchemeTypeModal} animationType="slide" transparent={true} onRequestClose={() => setShowSchemeTypeModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{t.schemeType}</Text>
              <TouchableOpacity onPress={() => setShowSchemeTypeModal(false)}>
                <Ionicons name="close" size={24} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>
            <TouchableOpacity
              style={[styles.stateItem, !selectedSchemeType && styles.stateItemActive]}
              onPress={() => { setSelectedSchemeType(""); setShowSchemeTypeModal(false); }}
            >
              <Text style={[styles.stateItemText, !selectedSchemeType && styles.stateItemTextActive]}>{t.all}</Text>
              {!selectedSchemeType && <Ionicons name="checkmark-circle" size={22} color={colors.accent} />}
            </TouchableOpacity>
            {SCHEME_TYPES.map((st) => (
              <TouchableOpacity
                key={st}
                style={[styles.stateItem, selectedSchemeType === st && styles.stateItemActive]}
                onPress={() => { setSelectedSchemeType(st); setShowSchemeTypeModal(false); }}
              >
                <Text style={[styles.stateItemText, selectedSchemeType === st && styles.stateItemTextActive]}>{st}</Text>
                {selectedSchemeType === st && <Ionicons name="checkmark-circle" size={22} color={colors.accent} />}
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </Modal>

      <Modal visible={showMinorityModal} animationType="slide" transparent={true} onRequestClose={() => setShowMinorityModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{t.minority}</Text>
              <TouchableOpacity onPress={() => setShowMinorityModal(false)}>
                <Ionicons name="close" size={24} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>
            {["No", "Yes"].map((v) => (
              <TouchableOpacity
                key={v}
                style={[styles.stateItem, selectedMinority === v && styles.stateItemActive]}
                onPress={() => { setSelectedMinority(v); setShowMinorityModal(false); }}
              >
                <Text style={[styles.stateItemText, selectedMinority === v && styles.stateItemTextActive]}>
                  {v === "Yes" ? t.yes : t.no}
                </Text>
                {selectedMinority === v && <Ionicons name="checkmark-circle" size={22} color={colors.accent} />}
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </Modal>

      <Modal visible={showDisabilityModal} animationType="slide" transparent={true} onRequestClose={() => setShowDisabilityModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{t.disability}</Text>
              <TouchableOpacity onPress={() => setShowDisabilityModal(false)}>
                <Ionicons name="close" size={24} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>
            {["No", "Yes"].map((v) => (
              <TouchableOpacity
                key={v}
                style={[styles.stateItem, selectedDisability === v && styles.stateItemActive]}
                onPress={() => { setSelectedDisability(v); setShowDisabilityModal(false); }}
              >
                <Text style={[styles.stateItemText, selectedDisability === v && styles.stateItemTextActive]}>
                  {v === "Yes" ? t.yes : t.no}
                </Text>
                {selectedDisability === v && <Ionicons name="checkmark-circle" size={22} color={colors.accent} />}
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </Modal>

      <Modal visible={showMaritalModal} animationType="slide" transparent={true} onRequestClose={() => setShowMaritalModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{t.maritalStatus}</Text>
              <TouchableOpacity onPress={() => setShowMaritalModal(false)}>
                <Ionicons name="close" size={24} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>
            {MARITAL_STATUSES.map((v) => (
              <TouchableOpacity
                key={v}
                style={[styles.stateItem, selectedMaritalStatus === v && styles.stateItemActive]}
                onPress={() => { setSelectedMaritalStatus(v); setShowMaritalModal(false); }}
              >
                <Text style={[styles.stateItemText, selectedMaritalStatus === v && styles.stateItemTextActive]}>
                  {v === "Any" ? t.all : v}
                </Text>
                {selectedMaritalStatus === v && <Ionicons name="checkmark-circle" size={22} color={colors.accent} />}
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </Modal>

      <Modal visible={showChildrenModal} animationType="slide" transparent={true} onRequestClose={() => setShowChildrenModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{t.children}</Text>
              <TouchableOpacity onPress={() => setShowChildrenModal(false)}>
                <Ionicons name="close" size={24} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>
            {CHILDREN_OPTIONS.map((v) => (
              <TouchableOpacity
                key={v}
                style={[styles.stateItem, selectedChildren === v && styles.stateItemActive]}
                onPress={() => { setSelectedChildren(v); setShowChildrenModal(false); }}
              >
                <Text style={[styles.stateItemText, selectedChildren === v && styles.stateItemTextActive]}>
                  {v === "Any" ? t.all : v}
                </Text>
                {selectedChildren === v && <Ionicons name="checkmark-circle" size={22} color={colors.accent} />}
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </Modal>

      <Modal visible={showFamilyIncomeModal} animationType="slide" transparent={true} onRequestClose={() => setShowFamilyIncomeModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{t.familyIncome}</Text>
              <TouchableOpacity onPress={() => setShowFamilyIncomeModal(false)}>
                <Ionicons name="close" size={24} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>
            {FAMILY_INCOMES.map((item) => (
              <TouchableOpacity
                key={item.key}
                style={[styles.stateItem, selectedFamilyIncome === item.key && styles.stateItemActive]}
                onPress={() => { setSelectedFamilyIncome(item.key); setShowFamilyIncomeModal(false); }}
              >
                <Text style={[styles.stateItemText, selectedFamilyIncome === item.key && styles.stateItemTextActive]}>
                  {item.label}
                </Text>
                {selectedFamilyIncome === item.key && <Ionicons name="checkmark-circle" size={22} color={colors.accent} />}
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </Modal>

      <Modal visible={showUrbanRuralModal} animationType="slide" transparent={true} onRequestClose={() => setShowUrbanRuralModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{t.urbanRural}</Text>
              <TouchableOpacity onPress={() => setShowUrbanRuralModal(false)}>
                <Ionicons name="close" size={24} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>
            {URBAN_RURAL.map((v) => (
              <TouchableOpacity
                key={v}
                style={[styles.stateItem, selectedUrbanRural === v && styles.stateItemActive]}
                onPress={() => { setSelectedUrbanRural(v); setShowUrbanRuralModal(false); }}
              >
                <Text style={[styles.stateItemText, selectedUrbanRural === v && styles.stateItemTextActive]}>
                  {v === "Any" ? t.all : v}
                </Text>
                {selectedUrbanRural === v && <Ionicons name="checkmark-circle" size={22} color={colors.accent} />}
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </Modal>

      <Modal visible={showFarmerTypeModal} animationType="slide" transparent={true} onRequestClose={() => setShowFarmerTypeModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{t.farmerType}</Text>
              <TouchableOpacity onPress={() => setShowFarmerTypeModal(false)}>
                <Ionicons name="close" size={24} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>
            {FARMER_TYPES.map((v) => (
              <TouchableOpacity
                key={v}
                style={[styles.stateItem, selectedFarmerType === v && styles.stateItemActive]}
                onPress={() => { setSelectedFarmerType(v); setShowFarmerTypeModal(false); }}
              >
                <Text style={[styles.stateItemText, selectedFarmerType === v && styles.stateItemTextActive]}>
                  {v === "Any" ? t.all : v}
                </Text>
                {selectedFarmerType === v && <Ionicons name="checkmark-circle" size={22} color={colors.accent} />}
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </Modal>

      <Modal visible={showOccupationModal} animationType="slide" transparent={true} onRequestClose={() => setShowOccupationModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{t.occupation}</Text>
              <TouchableOpacity onPress={() => setShowOccupationModal(false)}>
                <Ionicons name="close" size={24} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>
            {OCCUPATIONS.map((v) => (
              <TouchableOpacity
                key={v}
                style={[styles.stateItem, selectedOccupation === v && styles.stateItemActive]}
                onPress={() => { setSelectedOccupation(v); setShowOccupationModal(false); }}
              >
                <Text style={[styles.stateItemText, selectedOccupation === v && styles.stateItemTextActive]}>
                  {v === "Any" ? t.all : v}
                </Text>
                {selectedOccupation === v && <Ionicons name="checkmark-circle" size={22} color={colors.accent} />}
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
}

function InfoRow({ icon, label, value, colors, styles }) {
  return (
    <View style={[styles.infoRow, { borderBottomColor: colors.border }]}>
      <Ionicons name={icon} size={20} color={colors.primary} />
      <View style={styles.infoTextWrap}>
        <Text style={[styles.infoLabel, { color: colors.textMuted }]}>{label}</Text>
        <Text style={[styles.infoValue, { color: colors.text }]}>{value}</Text>
      </View>
    </View>
  );
}

function createStyles(colors) {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    scrollContent: {
      paddingBottom: 40,
    },
    header: {
      padding: 30,
      paddingTop: 20,
      borderBottomLeftRadius: 25,
      borderBottomRightRadius: 25,
      alignItems: "center",
    },
    backButton: {
      position: "absolute",
      top: 20,
      left: 20,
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
      marginBottom: 12,
      borderWidth: 3,
      borderColor: "rgba(255,255,255,0.4)",
    },
    profilePhotoImage: {
      width: 84,
      height: 84,
      borderRadius: 42,
    },
    profilePhotoInitial: {
      fontSize: 36,
      fontWeight: "700",
      color: "#FFF",
    },
    profilePhotoEditBadge: {
      position: "absolute",
      bottom: 0,
      right: 0,
      width: 28,
      height: 28,
      borderRadius: 14,
      backgroundColor: colors.accent || "#e94560",
      alignItems: "center",
      justifyContent: "center",
      borderWidth: 2,
      borderColor: "#FFF",
    },
    headerTitle: {
      fontSize: 22,
      fontWeight: "bold",
      color: "#FFFFFF",
      marginTop: 12,
    },
    headerSub: {
      fontSize: 13,
      color: "rgba(255,255,255,0.7)",
      marginTop: 5,
    },
    section: {
      padding: 20,
    },
    sectionTitle: {
      fontSize: 18,
      fontWeight: "bold",
      marginBottom: 14,
    },
    label: {
      fontSize: 15,
      fontWeight: "bold",
      marginBottom: 10,
      marginTop: 10,
    },
    inputContainer: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: colors.card,
      borderRadius: 12,
      paddingHorizontal: 15,
      paddingVertical: 12,
      borderWidth: 1,
      borderColor: colors.border,
      gap: 10,
    },
    input: {
      flex: 1,
      fontSize: 15,
      color: colors.text,
    },
    categoryGrid: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 10,
    },
    categoryButton: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: colors.card,
      borderRadius: 12,
      paddingHorizontal: 18,
      paddingVertical: 14,
      borderWidth: 1.5,
      borderColor: colors.border,
      gap: 8,
      minWidth: "47%",
    },
    categoryActive: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
    },
    categoryText: {
      fontSize: 15,
      fontWeight: "bold",
      color: colors.textSecondary,
    },
    categoryTextActive: {
      color: "#FFFFFF",
    },
    stateSelector: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: colors.card,
      borderRadius: 12,
      paddingHorizontal: 15,
      paddingVertical: 14,
      borderWidth: 1,
      borderColor: colors.border,
      gap: 10,
    },
    stateText: {
      flex: 1,
      fontSize: 15,
      color: colors.text,
      fontWeight: "bold",
    },
    submitButton: {
      marginTop: 30,
      borderRadius: 14,
      overflow: "hidden",
      elevation: 4,
    },
    submitGradient: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      paddingVertical: 16,
      gap: 10,
    },
    submitText: {
      color: colors.accent,
      fontSize: 18,
      fontWeight: "bold",
    },
    infoRow: {
      flexDirection: "row",
      alignItems: "center",
      paddingVertical: 14,
      borderBottomWidth: 0.5,
      gap: 14,
    },
    infoTextWrap: {
      flex: 1,
    },
    infoLabel: {
      fontSize: 12,
      fontWeight: "600",
      marginBottom: 2,
    },
    infoValue: {
      fontSize: 15,
      fontWeight: "500",
    },
    logoutButton: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      paddingVertical: 14,
      borderRadius: 12,
      borderWidth: 1.5,
      marginTop: 20,
      gap: 8,
    },
    logoutText: {
      fontSize: 16,
      fontWeight: "bold",
    },
    version: {
      fontSize: 13,
      textAlign: "center",
      marginTop: 20,
      paddingBottom: 20,
    },
    modalOverlay: {
      flex: 1,
      backgroundColor: "rgba(0,0,0,0.5)",
      justifyContent: "flex-end",
    },
    modalContent: {
      backgroundColor: colors.card,
      borderTopLeftRadius: 25,
      borderTopRightRadius: 25,
      maxHeight: "70%",
      paddingBottom: 30,
    },
    modalHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      padding: 20,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    modalTitle: {
      fontSize: 18,
      fontWeight: "bold",
      color: colors.text,
    },
    stateItem: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingHorizontal: 20,
      paddingVertical: 16,
      borderBottomWidth: 0.5,
      borderBottomColor: colors.border,
    },
    stateItemActive: {
      backgroundColor: colors.primary + "15",
    },
    stateItemText: {
      fontSize: 16,
      color: colors.text,
    },
    stateItemTextActive: {
      color: colors.primary,
      fontWeight: "bold",
    },
  });
}
