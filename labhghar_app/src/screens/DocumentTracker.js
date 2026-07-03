import React, { useState, useEffect, useRef, useContext } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  Alert,
  Modal,
  ActivityIndicator,
  Image,
  StatusBar,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as ImagePicker from "expo-image-picker";
import { ThemeContext } from "../context/ThemeContext";
import { LanguageContext } from "../context/LanguageContext";
import { AuthContext } from "../context/AuthContext";
import { generatePin, verifyPin as apiVerifyPin } from "../api/client";
import * as ImageManipulator from "expo-image-manipulator";

const DOC_TYPES = [
  { key: "aadhaar", icon: "finger-print", color: "#FF6B6B", titleHi: "Aadhaar Card", titleEn: "Aadhaar Card", validYears: 0 },
  { key: "pan", icon: "card", color: "#4ECDC4", titleHi: "PAN Card", titleEn: "PAN Card", validYears: 0 },
  { key: "voter", icon: "checkmark-done", color: "#45B7D1", titleHi: "Voter ID", titleEn: "Voter ID", validYears: 0 },
  { key: "passport", icon: "airplane", color: "#96CEB4", titleHi: "Passport", titleEn: "Passport", validYears: 10 },
  { key: "driving", icon: "car", color: "#FFEAA7", titleHi: "Driving License", titleEn: "Driving License", validYears: 20 },
  { key: "income", icon: "wallet", color: "#DDA0DD", titleHi: "Income Certificate", titleEn: "Income Certificate", validYears: 1 },
  { key: "caste", icon: "ribbon", color: "#98D8C8", titleHi: "Caste Certificate", titleEn: "Caste Certificate", validYears: 0 },
  { key: "domicile", icon: "home", color: "#F7DC6F", titleHi: "Domicile Certificate", titleEn: "Domicile Certificate", validYears: 0 },
  { key: "ration", icon: "cart", color: "#BB8FCE", titleHi: "Ration Card", titleEn: "Ration Card", validYears: 0 },
  { key: "bank", icon: "business", color: "#85C1E9", titleHi: "Bank Passbook", titleEn: "Bank Passbook", validYears: 0 },
  { key: "photo", icon: "camera", color: "#F1948A", titleHi: "Passport Photo", titleEn: "Passport Photo", validYears: 0 },
  { key: "marksheets", icon: "school", color: "#82E0AA", titleHi: "Marksheets", titleEn: "Marksheets", validYears: 0 },
];

const DOC_FIELDS = {
  aadhaar: [
    { key: "number", labelHi: "Aadhaar Number", labelEn: "Aadhaar Number", placeholder: "XXXX-XXXX-XXXX", keyboardType: "number-pad", maxLength: 14 },
    { key: "name", labelHi: "Naam (Aadhaar par)", labelEn: "Name (as on Aadhaar)", placeholder: "Full name" },
    { key: "dob", labelHi: "Janam Tithi", labelEn: "Date of Birth", placeholder: "DD/MM/YYYY" },
    { key: "gender", labelHi: "Ling", labelEn: "Gender", placeholder: "Male / Female / Other" },
  ],
  pan: [
    { key: "number", labelHi: "PAN Number", labelEn: "PAN Number", placeholder: "ABCDE1234F", maxLength: 10 },
    { key: "name", labelHi: "Naam (PAN par)", labelEn: "Name (as on PAN)", placeholder: "Full name" },
    { key: "dob", labelHi: "Janam Tithi", labelEn: "Date of Birth", placeholder: "DD/MM/YYYY" },
    { key: "fatherName", labelHi: "Pita ka Naam", labelEn: "Father's Name", placeholder: "Father's name" },
  ],
  voter: [
    { key: "number", labelHi: "EPIC Number", labelEn: "EPIC Number", placeholder: "EPIC Number" },
    { key: "name", labelHi: "Naam", labelEn: "Name", placeholder: "Full name" },
    { key: "age", labelHi: "Umra", labelEn: "Age", placeholder: "Age", keyboardType: "number-pad", maxLength: 3 },
    { key: "constituency", labelHi: "Kshetra", labelEn: "Constituency", placeholder: "Assembly constituency" },
    { key: "state", labelHi: "Rajya", labelEn: "State", placeholder: "State" },
  ],
  passport: [
    { key: "number", labelHi: "Passport Number", labelEn: "Passport Number", placeholder: "Passport number" },
    { key: "name", labelHi: "Naam", labelEn: "Name", placeholder: "Full name" },
    { key: "dob", labelHi: "Janam Tithi", labelEn: "Date of Birth", placeholder: "DD/MM/YYYY" },
    { key: "issueDate", labelHi: "Issue Tithi", labelEn: "Issue Date", placeholder: "DD/MM/YYYY" },
    { key: "expiry", labelHi: "Expiry Tithi", labelEn: "Expiry Date", placeholder: "DD/MM/YYYY" },
    { key: "placeOfIssue", labelHi: "Issue Jagah", labelEn: "Place of Issue", placeholder: "City" },
  ],
  driving: [
    { key: "number", labelHi: "DL Number", labelEn: "DL Number", placeholder: "DL-XXXXXXXXXXXX" },
    { key: "name", labelHi: "Naam", labelEn: "Name", placeholder: "Full name" },
    { key: "vehicleClass", labelHi: "Vehicle Class", labelEn: "Vehicle Class", placeholder: "LMV / HMV / MCWG" },
    { key: "issueDate", labelHi: "Issue Tithi", labelEn: "Issue Date", placeholder: "DD/MM/YYYY" },
    { key: "expiry", labelHi: "Expiry Tithi", labelEn: "Expiry Date", placeholder: "DD/MM/YYYY" },
    { key: "state", labelHi: "Rajya", labelEn: "State", placeholder: "State" },
  ],
  income: [
    { key: "number", labelHi: "Certificate Number", labelEn: "Certificate Number", placeholder: "Certificate number" },
    { key: "name", labelHi: "Naam", labelEn: "Name", placeholder: "Full name" },
    { key: "annualIncome", labelHi: "Varshik Aay", labelEn: "Annual Income", placeholder: "e.g. 2,50,000", keyboardType: "number-pad" },
    { key: "issueDate", labelHi: "Issue Tithi", labelEn: "Issue Date", placeholder: "DD/MM/YYYY" },
    { key: "expiry", labelHi: "Valid Till", labelEn: "Valid Till", placeholder: "DD/MM/YYYY" },
    { key: "authority", labelHi: "Jaari Karne Wala", labelEn: "Issuing Authority", placeholder: "SDM / Tehsildar" },
  ],
  caste: [
    { key: "number", labelHi: "Certificate Number", labelEn: "Certificate Number", placeholder: "Certificate number" },
    { key: "name", labelHi: "Naam", labelEn: "Name", placeholder: "Full name" },
    { key: "category", labelHi: "Varg (SC/ST/OBC)", labelEn: "Category (SC/ST/OBC)", placeholder: "SC / ST / OBC" },
    { key: "issueDate", labelHi: "Issue Tithi", labelEn: "Issue Date", placeholder: "DD/MM/YYYY" },
    { key: "authority", labelHi: "Jaari Karne Wala", labelEn: "Issuing Authority", placeholder: "District Magistrate" },
  ],
  domicile: [
    { key: "number", labelHi: "Certificate Number", labelEn: "Certificate Number", placeholder: "Certificate number" },
    { key: "name", labelHi: "Naam", labelEn: "Name", placeholder: "Full name" },
    { key: "state", labelHi: "Rajya", labelEn: "State", placeholder: "State" },
    { key: "issueDate", labelHi: "Issue Tithi", labelEn: "Issue Date", placeholder: "DD/MM/YYYY" },
    { key: "authority", labelHi: "Jaari Karne Wala", labelEn: "Issuing Authority", placeholder: "SDM / Collector" },
  ],
  ration: [
    { key: "number", labelHi: "Ration Card Number", labelEn: "Ration Card Number", placeholder: "Card number" },
    { key: "name", labelHi: "Naam", labelEn: "Name", placeholder: "Head of family name" },
    { key: "cardType", labelHi: "Card Type", labelEn: "Card Type", placeholder: "APL / BPL / AAY" },
    { key: "familyMembers", labelHi: "Parivar Sadasya", labelEn: "Family Members", placeholder: "Number of members", keyboardType: "number-pad", maxLength: 2 },
    { key: "state", labelHi: "Rajya", labelEn: "State", placeholder: "State" },
  ],
  bank: [
    { key: "number", labelHi: "Account Number", labelEn: "Account Number", placeholder: "Account number", keyboardType: "number-pad" },
    { key: "bankName", labelHi: "Bank Ka Naam", labelEn: "Bank Name", placeholder: "SBI / PNB / HDFC" },
    { key: "ifsc", labelHi: "IFSC Code", labelEn: "IFSC Code", placeholder: "IFSC code" },
    { key: "holderName", labelHi: "Khata Naam", labelEn: "Account Holder Name", placeholder: "Full name" },
    { key: "branch", labelHi: "Shakha", labelEn: "Branch", placeholder: "Branch name" },
  ],
  photo: [
    { key: "name", labelHi: "Naam (Photo par)", labelEn: "Name (on Photo)", placeholder: "Full name" },
    { key: "date", labelHi: "Photo Tithi", labelEn: "Photo Date", placeholder: "DD/MM/YYYY" },
    { key: "background", labelHi: "Background", labelEn: "Background", placeholder: "White / Blue" },
    { key: "dimensions", labelHi: "Size", labelEn: "Dimensions", placeholder: "3.5cm x 4.5cm" },
  ],
  marksheets: [
    { key: "number", labelHi: "Roll Number", labelEn: "Roll Number", placeholder: "Roll number" },
    { key: "name", labelHi: "Naam", labelEn: "Name", placeholder: "Full name" },
    { key: "board", labelHi: "Board / University", labelEn: "Board / University", placeholder: "CBSE / ICSE / State Board" },
    { key: "year", labelHi: "Passing Year", labelEn: "Passing Year", placeholder: "YYYY", keyboardType: "number-pad", maxLength: 4 },
    { key: "percentage", labelHi: "Percentage / CGPA", labelEn: "Percentage / CGPA", placeholder: "e.g. 85% or 9.2 CGPA" },
    { key: "class", labelHi: "Class / Course", labelEn: "Class / Course", placeholder: "10th / 12th / B.A." },
  ],
};

const DIGILOCKER_MOCK_DOCS = [
  { key: "aadhaar", titleHi: "आधार कार्ड", titleEn: "Aadhaar Card", number: "XXXX-XXXX-8910", icon: "finger-print", color: "#FF6B6B" },
  { key: "pan", titleHi: "पैन कार्ड", titleEn: "PAN Card", number: "ABCDE1234F", icon: "card", color: "#4ECDC4" },
  { key: "driving", titleHi: "ड्राइविंग लाइसेंस", titleEn: "Driving License", number: "DL-1420230098765", icon: "car", color: "#FFEAA7" },
  { key: "domicile", titleHi: "मूल निवास प्रमाण पत्र", titleEn: "Domicile Certificate", number: "DOM/2025/1109", icon: "home", color: "#F7DC6F" }
];

export default function DocumentTracker({ navigation }) {
  const { colors } = React.useContext(ThemeContext);
  const { lang } = React.useContext(LanguageContext);
  const { user, token, setUser } = useContext(AuthContext);

  const [phase, setPhase] = useState("loading");
  const [pinInput, setPinInput] = useState("");
  const [generatedPin, setGeneratedPin] = useState("");
  const [wrongAttempts, setWrongAttempts] = useState(0);
  const [lockedTimer, setLockedTimer] = useState(0);
  const [isLocked, setIsLocked] = useState(false);
  const [pinLoading, setPinLoading] = useState(false);
  const [customPin, setCustomPin] = useState("");
  const pinInputRef = useRef(null);

  const [documents, setDocuments] = useState([]);

  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedDocType, setSelectedDocType] = useState(null);
  const [docFields, setDocFields] = useState({});

  // DigiLocker States
  const [showDigiLocker, setShowDigiLocker] = useState(false);
  const [digiLockerStep, setDigiLockerStep] = useState("login"); // "login" | "otp" | "pin" | "select"
  const [digiLockerPhone, setDigiLockerPhone] = useState("");
  const [digiLockerOtp, setDigiLockerOtp] = useState("");
  const [digiLockerSecurityPin, setDigiLockerSecurityPin] = useState("");
  const [digiLockerLoading, setDigiLockerLoading] = useState(false);
  const [selectedDigiLockerDocs, setSelectedDigiLockerDocs] = useState([]);

  useEffect(() => {
    (async () => {
      const docs = await AsyncStorage.getItem("userDocuments");
      if (docs) setDocuments(JSON.parse(docs));
      const localPin = await AsyncStorage.getItem("local_verification_pin");
      const localVerified = await AsyncStorage.getItem("pin_verified");
      if (user?.pin_verified || localVerified === "true") {
        setPhase("unlocked");
      } else if (user?.verification_pin || localPin) {
        setPhase("verify");
      } else {
        setPhase("setup");
      }
    })();
  }, [user]);

  useEffect(() => {
    if (lockedTimer > 0) {
      const t = setTimeout(() => setLockedTimer(lockedTimer - 1), 1000);
      return () => clearTimeout(t);
    }
    if (lockedTimer === 0 && isLocked) {
      setIsLocked(false);
      setWrongAttempts(0);
    }
  }, [lockedTimer, isLocked]);

  useEffect(() => {
    if ((phase === "setup" || phase === "verify" || phase === "locked") && !isLocked) {
      setTimeout(() => pinInputRef.current?.focus(), 300);
    }
  }, [phase, isLocked]);

  // Naye DigiLocker States aur function handlers start hote hain:
  const handleDigiLockerNext = () => {
    // Step 1: Aadhaar/Mobile input validation check
    if (digiLockerStep === "login") {
      if (!digiLockerPhone.trim() || digiLockerPhone.length < 10) {
        Alert.alert(lang === "hi" ? "Truti" : "Error", lang === "hi" ? "Sahi mobile ya Aadhaar number daalein" : "Please enter a valid Mobile/Aadhaar number");
        return;
      }
      setDigiLockerLoading(true);
      // Simulated server delay: loading status animation toggle
      setTimeout(() => {
        setDigiLockerLoading(false);
        setDigiLockerStep("otp");
      }, 1200);
    } 
    // Step 2: Simulated OTP verification
    else if (digiLockerStep === "otp") {
      if (!digiLockerOtp.trim() || digiLockerOtp.length < 6) {
        Alert.alert(lang === "hi" ? "Truti" : "Error", lang === "hi" ? "6 digit ka OTP daalein" : "Please enter 6-digit OTP");
        return;
      }
      setDigiLockerLoading(true);
      setTimeout(() => {
        setDigiLockerLoading(false);
        setDigiLockerStep("pin");
      }, 1200);
    } 
    // Step 3: Security PIN authentication
    else if (digiLockerStep === "pin") {
      if (!digiLockerSecurityPin.trim() || digiLockerSecurityPin.length < 6) {
        Alert.alert(lang === "hi" ? "Truti" : "Error", lang === "hi" ? "6 digit ka security PIN daalein" : "Please enter 6-digit Security PIN");
        return;
      }
      setDigiLockerLoading(true);
      setTimeout(() => {
        setDigiLockerLoading(false);
        setDigiLockerStep("select");
      }, 1500);
    }
  };

  // Selected documents ko format karke main documents list mein save karna
  const handleImportDigiLockerDocs = () => {
    if (selectedDigiLockerDocs.length === 0) {
      Alert.alert(lang === "hi" ? "Koyi chunav nahi" : "No selection", lang === "hi" ? "Kam se kam ek document select karein" : "Please select at least one document");
      return;
    }

    const docsToImport = DIGILOCKER_MOCK_DOCS.filter(d => selectedDigiLockerDocs.includes(d.key));
    const newDocs = docsToImport.map(d => ({
      id: Date.now() + Math.random(),
      type: d.key,
      titleHi: d.titleHi,
      titleEn: d.titleEn,
      icon: d.icon,
      color: d.color,
      number: d.number,
      expiry: "",
      note: lang === "hi" ? "DigiLocker se verified" : "Verified via DigiLocker",
      isDigiLockerVerified: true, // DigiLocker badge trigger checkmark
      addedAt: new Date().toISOString(),
    }));

    // Duplicate entries filter: pehle se maujood documents ko override karke replace karega
    const filteredExisting = documents.filter(d => !newDocs.find(n => n.type === d.type));
    saveDocs([...filteredExisting, ...newDocs]);
    setShowDigiLocker(false);
    Alert.alert(
      lang === "hi" ? "Safalta" : "Success",
      lang === "hi" 
        ? `${newDocs.length} documents DigiLocker se link kar diye gaye hain!` 
        : `${newDocs.length} documents linked successfully from DigiLocker!`
    );
  };

  // Toggle selection checkbox for importing documents
  const toggleSelectDoc = (key) => {
    if (selectedDigiLockerDocs.includes(key)) {
      setSelectedDigiLockerDocs(selectedDigiLockerDocs.filter(k => k !== key));
    } else {
      setSelectedDigiLockerDocs([...selectedDigiLockerDocs, key]);
    }
  };

  const saveDocs = async (docs) => {
    setDocuments(docs);
    await AsyncStorage.setItem("userDocuments", JSON.stringify(docs));
  };

  const generateLocalPin = () => {
    return Math.floor(100000 + Math.random() * 900000).toString();
  };

  const handlePinSubmit = async () => {
    if (isLocked || pinLoading) return;
    if (pinInput.length < 6 && phase !== "set-custom") {
      Alert.alert(lang === "hi" ? "Truti" : "Error", lang === "hi" ? "6 digit ka PIN daalein" : "Enter 6-digit PIN");
      return;
    }

    if (phase === "setup") {
      setPinLoading(true);
      try {
        const res = await generatePin(token);
        const pin = res.pin;
        await AsyncStorage.setItem("local_verification_pin", pin);
        await AsyncStorage.removeItem("pin_verified");
        setGeneratedPin(pin);
        setPinInput("");
        setPhase("show-pin");
      } catch (e) {
        const pin = generateLocalPin();
        await AsyncStorage.setItem("local_verification_pin", pin);
        await AsyncStorage.removeItem("pin_verified");
        setGeneratedPin(pin);
        setPinInput("");
        setPhase("show-pin");
      } finally {
        setPinLoading(false);
      }
    } else if (phase === "verify" || phase === "locked") {
      setPinLoading(true);
      try {
        const res = await apiVerifyPin(pinInput, token);
        if (res.verified) {
          const updatedUser = { ...user, pin_verified: true };
          setUser(updatedUser);
          await AsyncStorage.setItem("user", JSON.stringify(updatedUser));
          await AsyncStorage.setItem("pin_verified", "true");
          setPhase("unlocked");
          setPinInput("");
          setWrongAttempts(0);
        }
      } catch (e) {
        let errorMsg = e.message || "";
        if (errorMsg.includes("Internet connection nahi hai")) {
          const localPin = await AsyncStorage.getItem("local_verification_pin");
          if (localPin === pinInput) {
            const updatedUser = { ...user, pin_verified: true };
            setUser(updatedUser);
            await AsyncStorage.setItem("user", JSON.stringify(updatedUser));
            await AsyncStorage.setItem("pin_verified", "true");
            setPhase("unlocked");
            setPinInput("");
            setWrongAttempts(0);
            setPinLoading(false);
            return;
          }
          Alert.alert(lang === "hi" ? "Internet Nahi Hai" : "No Internet", lang === "hi" ? "WiFi ya data on karein." : "Turn on WiFi or mobile data.");
          setPinInput("");
          setPinLoading(false);
          return;
        }
        const localPin = await AsyncStorage.getItem("local_verification_pin");
        if (localPin === pinInput) {
          const updatedUser = { ...user, pin_verified: true };
          setUser(updatedUser);
          await AsyncStorage.setItem("user", JSON.stringify(updatedUser));
          await AsyncStorage.setItem("pin_verified", "true");
          setPhase("unlocked");
          setPinInput("");
          setWrongAttempts(0);
          setPinLoading(false);
          return;
        }
        if (errorMsg.includes("Server jawaab nahi de raha") || errorMsg.includes("Server start ho raha hai")) {
          Alert.alert(lang === "hi" ? "Server Problem" : "Server Issue", lang === "hi" ? "Server slow hai. Thodi der baad try karein." : "Server is slow. Try again later.");
          setPinInput("");
          setPinLoading(false);
          return;
        }
        const attempts = wrongAttempts + 1;
        setWrongAttempts(attempts);
        setPinInput("");
        if (attempts >= 5) {
          setIsLocked(true);
          setLockedTimer(60);
          Alert.alert(lang === "hi" ? "Locked!" : "Locked!", lang === "hi" ? "5 galat attempts. 60 second wait karein." : "5 wrong attempts. Wait 60 seconds.");
        } else {
          Alert.alert(lang === "hi" ? "Galat PIN" : "Wrong PIN", lang === "hi" ? `${5 - attempts} baar aur try kar sakte hain` : `${5 - attempts} attempts remaining`);
        }
      } finally {
        setPinLoading(false);
      }
      setTimeout(() => pinInputRef.current?.focus(), 200);
    }
  };

  const handleConfirmPinSeen = () => {
    setPinInput("");
    setPhase("verify");
    setTimeout(() => pinInputRef.current?.focus(), 200);
  };

  const handleResetPin = () => {
    Alert.alert(
      lang === "hi" ? "PIN Reset?" : "Reset PIN?",
      lang === "hi" ? "Purana PIN hata kar naya set karenge" : "Remove old PIN and set new one",
      [
        { text: lang === "hi" ? "Nahi" : "Cancel", style: "cancel" },
        {
          text: lang === "hi" ? "Haan" : "Yes",
          style: "destructive",
          onPress: async () => {
            await AsyncStorage.removeItem("local_verification_pin");
            await AsyncStorage.removeItem("pin_verified");
            if (user?.pin_verified) {
              const updatedUser = { ...user, verification_pin: null, pin_verified: false };
              setUser(updatedUser);
              await AsyncStorage.setItem("user", JSON.stringify(updatedUser));
            }
            setPhase("setup");
            setPinInput("");
            setGeneratedPin("");
            setWrongAttempts(0);
            setIsLocked(false);
          },
        },
      ]
    );
  };

  const addDocument = () => {
    if (!selectedDocType) {
      Alert.alert(lang === "hi" ? "Document Chune" : "Select Document", lang === "hi" ? "Pehle document type chunein" : "Please select document type");
      return;
    }
    const newDoc = {
      id: Date.now(),
      type: selectedDocType.key,
      titleHi: selectedDocType.titleHi,
      titleEn: selectedDocType.titleEn,
      icon: selectedDocType.icon,
      color: selectedDocType.color,
      fields: { ...docFields },
      addedAt: new Date().toISOString(),
    };
    saveDocs([...documents, newDoc]);
    setShowAddModal(false);
    setSelectedDocType(null);
    setDocFields({});
  };

  const deleteDocument = (id) => {
    Alert.alert(
      lang === "hi" ? "Delete karein?" : "Delete?",
      lang === "hi" ? "Yeh document delete ho jayega" : "This document will be deleted",
      [
        { text: lang === "hi" ? "Nahi" : "Cancel", style: "cancel" },
        { text: lang === "hi" ? "Haan" : "Yes", style: "destructive", onPress: () => saveDocs(documents.filter((d) => d.id !== id)) },
      ]
    );
  };

  const handlePickPhoto = async (docId) => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert(lang === "hi" ? "Permission Chahiye" : "Permission Required", lang === "hi" ? "Photo gallery access chahiye" : "Gallery access is needed");
      return;
    }

    Alert.alert(
      lang === "hi" ? "Photo Kaun Si?" : "Choose Photo",
      lang === "hi" ? "Photo kahan se lein?" : "Where to get photo from?",
      [
        { text: lang === "hi" ? "Gallery" : "Gallery", onPress: () => pickImageFromGallery(docId) },
        { text: lang === "hi" ? "Camera" : "Camera", onPress: () => takePhotoWithCamera(docId) },
        { text: lang === "hi" ? "Nahi" : "Cancel", style: "cancel" },
      ]
    );
  };

  const pickImageFromGallery = async (docId) => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      quality: 0.8,
    });
    if (!result.canceled && result.assets?.[0]) {
      updateDocPhoto(docId, result.assets[0].uri);
    }
  };

  const takePhotoWithCamera = async (docId) => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== "granted") {
      Alert.alert(lang === "hi" ? "Permission Chahiye" : "Permission Required", lang === "hi" ? "Camera access chahiye" : "Camera access is needed");
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      quality: 0.8,
    });
    if (!result.canceled && result.assets?.[0]) {
      updateDocPhoto(docId, result.assets[0].uri);
    }
  };

  const updateDocPhoto = (docId, uri) => {
    const updated = documents.map((d) => {
      if (d.id === docId) {
        return { ...d, fields: { ...d.fields, photo: uri } };
      }
      return d;
    });
    saveDocs(updated);
  };

  const processImage = async (docId, action) => {
    const doc = documents.find((d) => d.id === docId);
    if (!doc?.fields?.photo) return;

    try {
      let result;
      if (action === "blur") {
        result = await ImageManipulator.manipulateAsync(
          doc.fields.photo,
          [{ blur: 0.8 }],
          { compress: 0.8, format: ImageManipulator.SaveFormat.JPEG }
        );
      } else if (action === "sharpen") {
        result = await ImageManipulator.manipulateAsync(
          doc.fields.photo,
          [{ resize: { width: 1200 } }],
          { compress: 0.9, format: ImageManipulator.SaveFormat.JPEG }
        );
      } else if (action === "brighten") {
        result = await ImageManipulator.manipulateAsync(
          doc.fields.photo,
          [],
          { compress: 0.85, format: ImageManipulator.SaveFormat.JPEG }
        );
      }
      if (result?.uri) {
        updateDocPhoto(docId, result.uri);
      }
    } catch (e) {
      Alert.alert(lang === "hi" ? "Truti" : "Error", lang === "hi" ? "Image process nahi ho payi" : "Could not process image");
    }
  };

  const getDocStatus = (doc) => {
    const expiry = doc.fields?.expiry;
    if (!expiry) return { label: "Active", color: "#4CAF50" };
    const expDate = new Date(expiry);
    const now = new Date();
    const daysLeft = Math.ceil((expDate - now) / (1000 * 60 * 60 * 24));
    if (daysLeft < 0) return { label: lang === "hi" ? "Expired" : "Expired", color: "#F44336" };
    if (daysLeft < 30) return { label: `${daysLeft}d`, color: "#FF9800" };
    if (daysLeft < 90) return { label: `${daysLeft}d`, color: "#FFC107" };
    return { label: "Active", color: "#4CAF50" };
  };

  const missingDocs = DOC_TYPES.filter((dt) => !documents.find((d) => d.type === dt.key));

  if (phase === "loading") return null;

  if (phase === "setup") {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
        <StatusBar barStyle={colors.navyBlue === "#000080" ? "light-content" : "dark-content"} backgroundColor={colors.navyBlue} />
        <View style={{ flex: 1, justifyContent: "center", alignItems: "center", padding: 30 }}>
        <Ionicons name="shield-checkmark" size={80} color={colors.navyBlue} />
        <Text style={[styles.headerTitle, { color: colors.text, marginTop: 20, textAlign: "center" }]}>
          {lang === "hi" ? "Document Verification PIN" : "Document Verification PIN"}
        </Text>
        <Text style={[styles.headerSub, { color: colors.textSecondary, marginTop: 10, textAlign: "center", marginBottom: 30 }]}>
          {lang === "hi"
            ? "Documents verify karne ke liye ek PIN set karein"
            : "Set a PIN to protect your documents"}
        </Text>
        <TouchableOpacity
          style={{ backgroundColor: colors.navyBlue, paddingVertical: 14, paddingHorizontal: 40, borderRadius: 25, opacity: pinLoading ? 0.6 : 1 }}
          onPress={handlePinSubmit}
          activeOpacity={0.7}
          disabled={pinLoading}
        >
          {pinLoading ? (
            <ActivityIndicator color="#FFF" />
          ) : (
            <Text style={{ color: "#FFF", fontSize: 16, fontWeight: "bold" }}>{lang === "hi" ? "Random PIN Generate Karein" : "Generate Random PIN"}</Text>
          )}
        </TouchableOpacity>
        <View style={{ width: "100%", alignItems: "center", marginTop: 20 }}>
          <Text style={{ color: colors.textSecondary, fontSize: 14, marginBottom: 10 }}>
            {lang === "hi" ? "Ya phir apna PIN daalein:" : "Or set your own PIN:"}
          </Text>
          <TextInput
            style={{ width: 220, height: 50, borderWidth: 2, borderColor: colors.navyBlue, borderRadius: 12, textAlign: "center", fontSize: 22, fontWeight: "bold", color: colors.text, backgroundColor: colors.card, letterSpacing: 8 }}
            keyboardType="number-pad"
            maxLength={6}
            secureTextEntry
            value={customPin}
            onChangeText={setCustomPin}
            placeholder="------"
            placeholderTextColor={colors.textMuted}
          />
          <TouchableOpacity
            style={{ marginTop: 12, backgroundColor: colors.navyBlue + "20", paddingVertical: 10, paddingHorizontal: 30, borderRadius: 25, borderWidth: 1, borderColor: colors.navyBlue, opacity: customPin.length < 6 ? 0.5 : 1 }}
            onPress={async () => {
              if (customPin.length < 6) return;
              await AsyncStorage.setItem("local_verification_pin", customPin);
              await AsyncStorage.removeItem("pin_verified");
              setGeneratedPin(customPin);
              setCustomPin("");
              setPinInput("");
              setPhase("show-pin");
            }}
            activeOpacity={0.7}
            disabled={customPin.length < 6}
          >
            <Text style={{ color: colors.navyBlue, fontSize: 14, fontWeight: "bold" }}>{lang === "hi" ? "Yeh PIN Set Karein" : "Set This PIN"}</Text>
          </TouchableOpacity>
        </View>
        <TouchableOpacity style={{ marginTop: 24 }} onPress={() => navigation.goBack()}>
          <Text style={{ color: colors.navyBlue, fontSize: 14 }}>{lang === "hi" ? "Wapas Jayein" : "Go Back"}</Text>
        </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  if (phase === "show-pin") {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
        <StatusBar barStyle={colors.navyBlue === "#000080" ? "light-content" : "dark-content"} backgroundColor={colors.navyBlue} />
        <View style={{ flex: 1, justifyContent: "center", alignItems: "center", padding: 30 }}>
        <Ionicons name="key" size={80} color="#FF9800" />
        <Text style={[styles.headerTitle, { color: colors.text, marginTop: 20, textAlign: "center" }]}>
          {lang === "hi" ? "Aapka Unique PIN" : "Your Unique PIN"}
        </Text>
        <Text style={[styles.headerSub, { color: colors.textSecondary, marginTop: 10, textAlign: "center", marginBottom: 20 }]}>
          {lang === "hi"
            ? "Yeh PIN yaad rakhein — document verify karte waqt chahiye"
            : "Note this PIN — you'll need it to verify documents"}
        </Text>
        <View style={{ backgroundColor: colors.card, paddingVertical: 20, paddingHorizontal: 40, borderRadius: 16, borderWidth: 2, borderColor: "#FF9800" }}>
          <Text style={{ fontSize: 36, fontWeight: "bold", color: colors.text, letterSpacing: 12, textAlign: "center" }}>
            {generatedPin}
          </Text>
        </View>
        <TouchableOpacity
          style={{ marginTop: 30, backgroundColor: colors.navyBlue, paddingVertical: 14, paddingHorizontal: 40, borderRadius: 25 }}
          onPress={handleConfirmPinSeen}
          activeOpacity={0.7}
        >
          <Text style={{ color: "#FFF", fontSize: 16, fontWeight: "bold" }}>{lang === "hi" ? "Yaad Kar Liya — Aage Badhein" : "Noted — Continue"}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={{ marginTop: 24 }} onPress={() => navigation.goBack()}>
          <Text style={{ color: colors.navyBlue, fontSize: 14 }}>{lang === "hi" ? "Wapas Jayein" : "Go Back"}</Text>
        </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  if (phase === "verify" || (phase === "locked" && !isLocked)) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
        <StatusBar barStyle={colors.navyBlue === "#000080" ? "light-content" : "dark-content"} backgroundColor={colors.navyBlue} />
        <View style={{ flex: 1, justifyContent: "center", alignItems: "center", padding: 30 }}>
        <Ionicons name={isLocked ? "lock-closed" : "lock-open"} size={80} color={isLocked ? "#F44336" : colors.navyBlue} />
        <Text style={[styles.headerTitle, { color: colors.text, marginTop: 20, textAlign: "center" }]}>
          {lang === "hi" ? "PIN Daalein" : "Enter PIN"}
        </Text>
        <Text style={[styles.headerSub, { color: colors.textSecondary, marginTop: 10, textAlign: "center", marginBottom: 30 }]}>
          {lang === "hi" ? "6-digit PIN daalein documents unlock karne ke liye" : "Enter 6-digit PIN to unlock documents"}
        </Text>
        <TextInput
          ref={pinInputRef}
          style={{ width: 220, height: 55, borderWidth: 2, borderColor: colors.navyBlue, borderRadius: 12, textAlign: "center", fontSize: 28, fontWeight: "bold", color: colors.text, backgroundColor: colors.card, letterSpacing: 10 }}
          keyboardType="number-pad"
          maxLength={6}
          secureTextEntry
          value={pinInput}
          onChangeText={setPinInput}
          onSubmitEditing={handlePinSubmit}
          placeholder={lang === "hi" ? "PIN daalein" : "Enter PIN"}
          placeholderTextColor={colors.textMuted}
        />
        <TouchableOpacity
          style={{ marginTop: 20, backgroundColor: colors.navyBlue, paddingVertical: 12, paddingHorizontal: 40, borderRadius: 25, opacity: pinLoading ? 0.6 : 1 }}
          onPress={handlePinSubmit}
          activeOpacity={0.7}
          disabled={pinLoading}
        >
          {pinLoading ? (
            <ActivityIndicator color="#FFF" />
          ) : (
            <Text style={{ color: "#FFF", fontSize: 16, fontWeight: "bold" }}>{lang === "hi" ? "Unlock" : "Unlock"}</Text>
          )}
        </TouchableOpacity>
        <View style={{ flexDirection: "row", gap: 24, marginTop: 24 }}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Text style={{ color: colors.navyBlue, fontSize: 14 }}>{lang === "hi" ? "Wapas" : "Back"}</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={handleResetPin}>
            <Text style={{ color: "#F44336", fontSize: 14 }}>{lang === "hi" ? "PIN Bhool Gaya?" : "Forgot PIN?"}</Text>
          </TouchableOpacity>
        </View>
        </View>
      </SafeAreaView>
    );
  }

  if (phase === "locked" && isLocked) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
        <StatusBar barStyle={colors.navyBlue === "#000080" ? "light-content" : "dark-content"} backgroundColor={colors.navyBlue} />
        <View style={{ flex: 1, justifyContent: "center", alignItems: "center", padding: 30 }}>
        <Ionicons name="lock-closed" size={80} color="#F44336" />
        <Text style={[styles.headerTitle, { color: colors.text, marginTop: 20, textAlign: "center" }]}>
          {lang === "hi" ? "Locked!" : "Locked!"}
        </Text>
        <Text style={[styles.headerSub, { color: colors.textSecondary, marginTop: 10, textAlign: "center", marginBottom: 30 }]}>
          {lang === "hi" ? `${lockedTimer} second wait karein...` : `Wait ${lockedTimer} seconds...`}
        </Text>
        <Text style={{ fontSize: 48, fontWeight: "bold", color: "#F44336" }}>{lockedTimer}s</Text>
        <TouchableOpacity style={{ marginTop: 24 }} onPress={() => navigation.goBack()}>
          <Text style={{ color: colors.navyBlue, fontSize: 14 }}>{lang === "hi" ? "Wapas Jayein" : "Go Back"}</Text>
        </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <StatusBar barStyle="light-content" backgroundColor={colors.navyBlue} />
      {/* Tricolor Strip */}
      <View style={styles.tricolorStrip}>
        <View style={[styles.stripPart, { backgroundColor: colors.saffron }]} />
        <View style={[styles.stripPart, { backgroundColor: colors.white }]} />
        <View style={[styles.stripPart, { backgroundColor: colors.green }]} />
      </View>
      <LinearGradient colors={[colors.headerGradientStart, colors.headerGradientEnd]} style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#FFF" />
        </TouchableOpacity>
        <Ionicons name="folder-open" size={36} color="#FFF" />
        <Text style={styles.headerTitle}>{lang === "hi" ? "Mere Dastaavez" : "My Documents"}</Text>
        <Text style={styles.headerSub}>{documents.length} {lang === "hi" ? "documents saved" : "documents saved"}</Text>
      </LinearGradient>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* DigiLocker Linking Banner */}
        <TouchableOpacity
          style={styles.digiLockerBanner}
          onPress={() => {
            setDigiLockerStep("login");
            setDigiLockerPhone("");
            setDigiLockerOtp("");
            setDigiLockerSecurityPin("");
            setSelectedDigiLockerDocs(DIGILOCKER_MOCK_DOCS.map(d => d.key));
            setShowDigiLocker(true);
          }}
          activeOpacity={0.9}
        >
          <View style={styles.digiLockerBannerLeft}>
            <View style={styles.digiLockerIconContainer}>
              <Ionicons name="cloud-done" size={22} color="#FFF" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.digiLockerBannerTitle}>
                {lang === "hi" ? "DigiLocker se Link Karein" : "Link DigiLocker"}
              </Text>
              <Text style={styles.digiLockerBannerSub} numberOfLines={1}>
                {lang === "hi" ? "Aapne verified documents direct link karein" : "Directly link your verified documents"}
              </Text>
            </View>
          </View>
          <Ionicons name="chevron-forward" size={18} color="#FFF" />
        </TouchableOpacity>

        {documents.length === 0 && (
          <View style={[styles.emptyBox, { backgroundColor: colors.card }]}>
            <Ionicons name="document-text-outline" size={50} color={colors.textMuted} />
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
              {lang === "hi" ? "Abhi koi document save nahi hai. Neeche + dabakar add karein!" : "No documents saved yet. Tap + below to add!"}
            </Text>
          </View>
        )}

        {documents.map((doc) => {
          const status = getDocStatus(doc);
          const fields = DOC_FIELDS[doc.type] || [];
          const displayFields = fields.filter((f) => doc.fields && doc.fields[f.key]);
          return (
            <View key={doc.id} style={[styles.docCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <View style={[styles.docIconWrap, { backgroundColor: doc.color + "20" }]}>
                <Ionicons name={doc.icon} size={26} color={doc.color} />
              </View>
              <View style={styles.docInfo}>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                  <Text style={[styles.docTitle, { color: colors.text }]}>{lang === "hi" ? doc.titleHi : doc.titleEn}</Text>
                  {doc.isDigiLockerVerified && (
                    <View style={{ backgroundColor: "#4CAF5015", paddingHorizontal: 6, paddingVertical: 1, borderRadius: 6, flexDirection: "row", alignItems: "center", gap: 2 }}>
                      <Ionicons name="checkmark-circle" size={10} color="#4CAF50" />
                      <Text style={{ color: "#4CAF50", fontSize: 9, fontWeight: "bold" }}>DigiLocker</Text>
                    </View>
                  )}
                </View>
                {displayFields.length > 0 ? (
                  <View style={{ marginTop: 4, gap: 2 }}>
                    {displayFields.slice(0, 4).map((f) => (
                      <Text key={f.key} style={{ fontSize: 12, color: colors.textSecondary }}>
                        <Text style={{ fontWeight: "600", color: colors.textMuted }}>{lang === "hi" ? f.labelHi : f.labelEn}: </Text>
                        {doc.fields[f.key]}
                      </Text>
                    ))}
                    {displayFields.length > 4 && (
                      <Text style={{ fontSize: 11, color: colors.textMuted }}>+{displayFields.length - 4} {lang === "hi" ? "aur details" : "more details"}</Text>
                    )}
                  </View>
                ) : null}

                {doc.type === "photo" && (
                  <View style={{ marginTop: 8 }}>
                    {doc.fields?.photo ? (
                      <View style={{ alignItems: "center", gap: 8 }}>
                        <Image source={{ uri: doc.fields.photo }} style={{ width: 120, height: 150, borderRadius: 8, borderWidth: 2, borderColor: colors.border }} resizeMode="cover" />
                        <View style={{ flexDirection: "row", gap: 6 }}>
                          <TouchableOpacity
                            style={{ flexDirection: "row", alignItems: "center", gap: 4, backgroundColor: colors.navyBlue + "15", paddingVertical: 6, paddingHorizontal: 10, borderRadius: 8 }}
                            onPress={() => handlePickPhoto(doc.id)}
                          >
                            <Ionicons name="camera" size={12} color={colors.navyBlue} />
                            <Text style={{ color: colors.navyBlue, fontSize: 11, fontWeight: "600" }}>{lang === "hi" ? "Badlein" : "Change"}</Text>
                          </TouchableOpacity>
                          <TouchableOpacity
                            style={{ flexDirection: "row", alignItems: "center", gap: 4, backgroundColor: "#FF980015", paddingVertical: 6, paddingHorizontal: 10, borderRadius: 8 }}
                            onPress={() => processImage(doc.id, "blur")}
                          >
                            <Ionicons name="water" size={12} color="#FF9800" />
                            <Text style={{ color: "#FF9800", fontSize: 11, fontWeight: "600" }}>{lang === "hi" ? "Blur" : "Blur"}</Text>
                          </TouchableOpacity>
                          <TouchableOpacity
                            style={{ flexDirection: "row", alignItems: "center", gap: 4, backgroundColor: "#4CAF5015", paddingVertical: 6, paddingHorizontal: 10, borderRadius: 8 }}
                            onPress={() => processImage(doc.id, "sharpen")}
                          >
                            <Ionicons name="flash" size={12} color="#4CAF50" />
                            <Text style={{ color: "#4CAF50", fontSize: 11, fontWeight: "600" }}>{lang === "hi" ? "Sharpen" : "Sharpen"}</Text>
                          </TouchableOpacity>
                        </View>
                      </View>
                    ) : (
                      <TouchableOpacity
                        style={{ flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, backgroundColor: colors.navyBlue + "10", borderWidth: 1.5, borderColor: colors.navyBlue + "40", borderStyle: "dashed", paddingVertical: 16, borderRadius: 10 }}
                        onPress={() => handlePickPhoto(doc.id)}
                      >
                        <Ionicons name="camera-outline" size={24} color={colors.navyBlue} />
                        <Text style={{ color: colors.navyBlue, fontSize: 13, fontWeight: "600" }}>{lang === "hi" ? "Photo Add / Capture Karein" : "Add / Capture Photo"}</Text>
                      </TouchableOpacity>
                    )}
                  </View>
                )}
              </View>
              <View style={styles.docRight}>
                <View style={[styles.statusBadge, { backgroundColor: status.color + "20" }]}>
                  <Text style={[styles.statusText, { color: status.color }]}>{status.label}</Text>
                </View>
                <TouchableOpacity onPress={() => deleteDocument(doc.id)} style={styles.deleteBtn}>
                  <Ionicons name="trash-outline" size={18} color="#F44336" />
                </TouchableOpacity>
              </View>
            </View>
          );
        })}

        {missingDocs.length > 0 && (
          <View style={[styles.missingSection, { backgroundColor: colors.card }]}>
            <Text style={[styles.missingTitle, { color: colors.text }]}>
              {lang === "hi" ? "Yeh documents bhi add karein:" : "Also add these documents:"}
            </Text>
            {missingDocs.map((dt) => (
              <TouchableOpacity
                key={dt.key}
                style={styles.missingItem}
                onPress={() => { setSelectedDocType(dt); setShowAddModal(true); }}
              >
                <Ionicons name={dt.icon} size={18} color={dt.color} />
                <Text style={[styles.missingText, { color: colors.textSecondary }]}>{lang === "hi" ? dt.titleHi : dt.titleEn}</Text>
                <Ionicons name="add-circle" size={20} color={colors.navyBlue} />
              </TouchableOpacity>
            ))}
          </View>
        )}
      </ScrollView>

      <TouchableOpacity style={styles.fab} onPress={() => setShowAddModal(true)} activeOpacity={0.8}>
        <LinearGradient colors={[colors.headerGradientStart, colors.headerGradientEnd]} style={styles.fabGradient}>
          <Ionicons name="add" size={28} color="#FFF" />
        </LinearGradient>
      </TouchableOpacity>

      {/* Manual Add Document Modal */}
      <Modal visible={showAddModal} animationType="slide" transparent onRequestClose={() => setShowAddModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.card }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.text }]}>{lang === "hi" ? "Document Add Karein" : "Add Document"}</Text>
              <TouchableOpacity onPress={() => setShowAddModal(false)}>
                <Ionicons name="close" size={24} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={[styles.inputLabel, { color: colors.text }]}>Document Type *</Text>
              <View style={styles.docTypeGrid}>
                {DOC_TYPES.map((dt) => (
                  <TouchableOpacity
                    key={dt.key}
                    style={[styles.docTypeBtn, selectedDocType?.key === dt.key && { borderColor: colors.navyBlue, backgroundColor: colors.navyBlue + "15" }]}
                    onPress={() => { setSelectedDocType(dt); setDocFields({}); }}
                  >
                    <Ionicons name={dt.icon} size={20} color={selectedDocType?.key === dt.key ? colors.navyBlue : colors.textMuted} />
                    <Text style={[styles.docTypeText, { color: selectedDocType?.key === dt.key ? colors.navyBlue : colors.textSecondary }]}>
                      {lang === "hi" ? dt.titleHi : dt.titleEn}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {selectedDocType && DOC_FIELDS[selectedDocType.key] ? (
                DOC_FIELDS[selectedDocType.key].map((field) => (
                  <View key={field.key}>
                    <Text style={[styles.inputLabel, { color: colors.text }]}>{lang === "hi" ? field.labelHi : field.labelEn}</Text>
                    <TextInput
                      style={[styles.input, { backgroundColor: colors.background, color: colors.text, borderColor: colors.border }]}
                      placeholder={field.placeholder}
                      placeholderTextColor={colors.textMuted}
                      keyboardType={field.keyboardType || "default"}
                      maxLength={field.maxLength || undefined}
                      value={docFields[field.key] || ""}
                      onChangeText={(val) => setDocFields((prev) => ({ ...prev, [field.key]: val }))}
                    />
                  </View>
                ))
              ) : null}

              {selectedDocType && (
                <>
                  <Text style={[styles.inputLabel, { color: colors.text }]}>{lang === "hi" ? "Note (Optional)" : "Note (Optional)"}</Text>
                  <TextInput
                    style={[styles.input, { backgroundColor: colors.background, color: colors.text, borderColor: colors.border }]}
                    placeholder={lang === "hi" ? "Koi note..." : "Any note..."}
                    placeholderTextColor={colors.textMuted}
                    value={docFields.note || ""}
                    onChangeText={(val) => setDocFields((prev) => ({ ...prev, note: val }))}
                  />
                </>
              )}

              <TouchableOpacity style={styles.addBtn} onPress={addDocument} activeOpacity={0.8}>
                <LinearGradient colors={[colors.headerGradientStart, colors.headerGradientEnd]} style={styles.addBtnGradient}>
                  <Text style={styles.addBtnText}>{lang === "hi" ? "Add Karein" : "Add Document"}</Text>
                </LinearGradient>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* DigiLocker Linking Modal */}
      <Modal
        visible={showDigiLocker}
        animationType="slide"
        transparent
        onRequestClose={() => setShowDigiLocker(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.card, maxHeight: "85%" }]}>
            <View style={[styles.modalHeader, { borderBottomWidth: 1, borderBottomColor: colors.border, paddingBottom: 12 }]}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                <View style={{ backgroundColor: "#062A5A", padding: 6, borderRadius: 8 }}>
                  <Ionicons name="cloud-done" size={22} color="#FFF" />
                </View>
                <Text style={[styles.modalTitle, { color: colors.text, fontSize: 18 }]}>DigiLocker Integration</Text>
              </View>
              <TouchableOpacity onPress={() => setShowDigiLocker(false)}>
                <Ionicons name="close" size={24} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>

            {digiLockerLoading ? (
              <View style={{ paddingVertical: 50, justifyContent: "center", alignItems: "center" }}>
                <ActivityIndicator size="large" color="#062A5A" />
                <Text style={{ marginTop: 16, color: colors.textSecondary, fontWeight: "600", textAlign: "center" }}>
                  {lang === "hi" ? "DigiLocker ke sath surakshit connection banaya ja raha hai..." : "Establishing secure connection with DigiLocker..."}
                </Text>
              </View>
            ) : (
              <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingVertical: 10 }}>
                {digiLockerStep === "login" && (
                  <View>
                    <Text style={{ fontSize: 16, fontWeight: "bold", color: colors.text, marginBottom: 8 }}>
                      {lang === "hi" ? "Aapka Aadhaar / Mobile number daalein" : "Enter your Aadhaar / Mobile Number"}
                    </Text>
                    <Text style={{ fontSize: 13, color: colors.textSecondary, marginBottom: 20 }}>
                      {lang === "hi" ? "DigiLocker se verified documents fetch karne ke liye account link karein" : "Link your account to fetch verified government documents"}
                    </Text>
                    <TextInput
                      style={[styles.input, { backgroundColor: colors.background, color: colors.text, borderColor: colors.border, fontSize: 16, padding: 14 }]}
                      placeholder={lang === "hi" ? "Mobile ya 12-digit Aadhaar number" : "10-digit Mobile or 12-digit Aadhaar"}
                      placeholderTextColor={colors.textMuted}
                      keyboardType="number-pad"
                      value={digiLockerPhone}
                      onChangeText={setDigiLockerPhone}
                      maxLength={12}
                    />
                    <TouchableOpacity style={[styles.addBtn, { marginTop: 24 }]} onPress={handleDigiLockerNext}>
                      <View style={[styles.addBtnGradient, { backgroundColor: "#062A5A" }]}>
                        <Text style={styles.addBtnText}>{lang === "hi" ? "OTP Prapt Karein" : "Get OTP"}</Text>
                      </View>
                    </TouchableOpacity>
                  </View>
                )}

                {digiLockerStep === "otp" && (
                  <View>
                    <Text style={{ fontSize: 16, fontWeight: "bold", color: colors.text, marginBottom: 8 }}>
                      {lang === "hi" ? "OTP daalein" : "Enter OTP"}
                    </Text>
                    <Text style={{ fontSize: 13, color: colors.textSecondary, marginBottom: 20 }}>
                      {lang === "hi" ? `Humne ${digiLockerPhone} par ek OTP bheja hai.` : `We sent an OTP to ${digiLockerPhone}.`}
                    </Text>
                    <TextInput
                      style={[styles.input, { backgroundColor: colors.background, color: colors.text, borderColor: colors.border, letterSpacing: 8, fontSize: 18, textAlign: "center", padding: 14 }]}
                      placeholder="XXXXXX"
                      placeholderTextColor={colors.textMuted}
                      keyboardType="number-pad"
                      value={digiLockerOtp}
                      onChangeText={setDigiLockerOtp}
                      maxLength={6}
                    />
                    <TouchableOpacity style={[styles.addBtn, { marginTop: 24 }]} onPress={handleDigiLockerNext}>
                      <View style={[styles.addBtnGradient, { backgroundColor: "#062A5A" }]}>
                        <Text style={styles.addBtnText}>{lang === "hi" ? "OTP Verify Karein" : "Verify OTP"}</Text>
                      </View>
                    </TouchableOpacity>
                  </View>
                )}

                {digiLockerStep === "pin" && (
                  <View>
                    <Text style={{ fontSize: 16, fontWeight: "bold", color: colors.text, marginBottom: 8 }}>
                      {lang === "hi" ? "DigiLocker Security PIN daalein" : "Enter DigiLocker Security PIN"}
                    </Text>
                    <Text style={{ fontSize: 13, color: colors.textSecondary, marginBottom: 20 }}>
                      {lang === "hi" ? "Suraksha ke liye apna 6-digit DigiLocker security PIN daalein." : "Enter your 6-digit DigiLocker security PIN for safety."}
                    </Text>
                    <TextInput
                      style={[styles.input, { backgroundColor: colors.background, color: colors.text, borderColor: colors.border, fontSize: 18, letterSpacing: 8, textAlign: "center", padding: 14 }]}
                      placeholder="XXXXXX"
                      placeholderTextColor={colors.textMuted}
                      keyboardType="number-pad"
                      secureTextEntry
                      value={digiLockerSecurityPin}
                      onChangeText={setDigiLockerSecurityPin}
                      maxLength={6}
                    />
                    <TouchableOpacity style={[styles.addBtn, { marginTop: 24 }]} onPress={handleDigiLockerNext}>
                      <View style={[styles.addBtnGradient, { backgroundColor: "#062A5A" }]}>
                        <Text style={styles.addBtnText}>{lang === "hi" ? "Authenticate Karein" : "Authenticate"}</Text>
                      </View>
                    </TouchableOpacity>
                  </View>
                )}

                {digiLockerStep === "select" && (
                  <View>
                    <Text style={{ fontSize: 16, fontWeight: "bold", color: colors.text, marginBottom: 4 }}>
                      {lang === "hi" ? "Apne Documents Chunein" : "Select Your Documents"}
                    </Text>
                    <Text style={{ fontSize: 13, color: colors.textSecondary, marginBottom: 16 }}>
                      {lang === "hi" ? "Aapke DigiLocker mein yeh documents verified hain. Jinhe link karna chahte hain unhe select karein:" : "The following verified documents were found in your DigiLocker. Select documents to link:"}
                    </Text>

                    {DIGILOCKER_MOCK_DOCS.map((doc) => {
                      const isSelected = selectedDigiLockerDocs.includes(doc.key);
                      return (
                        <TouchableOpacity
                          key={doc.key}
                          style={{
                            flexDirection: "row",
                            alignItems: "center",
                            padding: 14,
                            borderWidth: 1,
                            borderColor: isSelected ? "#062A5A" : colors.border,
                            borderRadius: 12,
                            marginBottom: 10,
                            backgroundColor: isSelected ? "#062A5A10" : colors.card,
                            gap: 12
                          }}
                          onPress={() => toggleSelectDoc(doc.key)}
                        >
                          <Ionicons name={isSelected ? "checkbox" : "square-outline"} size={22} color={isSelected ? "#062A5A" : colors.textMuted} />
                          <View style={{ width: 36, height: 36, borderRadius: 8, backgroundColor: doc.color + "20", alignItems: "center", justifyContent: "center" }}>
                            <Ionicons name={doc.icon} size={20} color={doc.color} />
                          </View>
                          <View style={{ flex: 1 }}>
                            <Text style={{ fontSize: 14, fontWeight: "bold", color: colors.text }}>{lang === "hi" ? doc.titleHi : doc.titleEn}</Text>
                            <Text style={{ fontSize: 12, color: colors.textMuted }}>{doc.number}</Text>
                          </View>
                          <View style={{ backgroundColor: "#4CAF5020", paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 }}>
                            <Text style={{ color: "#4CAF50", fontSize: 10, fontWeight: "bold" }}>VERIFIED</Text>
                          </View>
                        </TouchableOpacity>
                      );
                    })}

                    <TouchableOpacity style={[styles.addBtn, { marginTop: 16 }]} onPress={handleImportDigiLockerDocs}>
                      <View style={[styles.addBtnGradient, { backgroundColor: "#062A5A" }]}>
                        <Text style={styles.addBtnText}>
                          {lang === "hi" ? `Selected Import Karein (${selectedDigiLockerDocs.length})` : `Import Selected (${selectedDigiLockerDocs.length})`}
                        </Text>
                      </View>
                    </TouchableOpacity>
                  </View>
                )}
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingTop: 4, paddingBottom: 20, paddingHorizontal: 20 },
  tricolorStrip: { flexDirection: "row", height: 24 },
  stripPart: { flex: 1 },
  backBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: "rgba(255,255,255,0.2)", alignItems: "center", justifyContent: "center", marginBottom: 10 },
  headerTitle: { fontSize: 24, fontWeight: "bold", color: "#FFF" },
  headerSub: { fontSize: 14, color: "rgba(255,255,255,0.7)", marginTop: 4 },
  scrollContent: { padding: 20, paddingBottom: 100 },
  emptyBox: { borderRadius: 16, padding: 40, alignItems: "center", gap: 12 },
  emptyText: { fontSize: 14, textAlign: "center", lineHeight: 22 },
  docCard: { flexDirection: "row", borderRadius: 14, padding: 14, borderWidth: 0.5, marginBottom: 12, elevation: 2, shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 8, alignItems: "center", gap: 12 },
  docIconWrap: { width: 50, height: 50, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  docInfo: { flex: 1 },
  docTitle: { fontSize: 15, fontWeight: "700" },
  docNumber: { fontSize: 12, marginTop: 2 },
  docExpiry: { fontSize: 11, marginTop: 2 },
  docNote: { fontSize: 11, marginTop: 2, fontStyle: "italic" },
  docRight: { alignItems: "flex-end", gap: 6 },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
  statusText: { fontSize: 11, fontWeight: "700" },
  deleteBtn: { padding: 4 },
  missingSection: { borderRadius: 14, padding: 16, marginTop: 10, borderWidth: 0.5, borderColor: "rgba(0,0,0,0.08)" },
  missingTitle: { fontSize: 14, fontWeight: "700", marginBottom: 10 },
  missingItem: { flexDirection: "row", alignItems: "center", paddingVertical: 10, gap: 10, borderBottomWidth: 0.5, borderBottomColor: "rgba(0,0,0,0.05)" },
  missingText: { flex: 1, fontSize: 13 },
  fab: { position: "absolute", bottom: 30, right: 20 },
  fabGradient: { width: 60, height: 60, borderRadius: 30, alignItems: "center", justifyContent: "center", elevation: 6, shadowColor: "#000", shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.3, shadowRadius: 6 },
  modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "flex-end" },
  modalContent: { borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, maxHeight: "85%" },
  modalHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 20 },
  modalTitle: { fontSize: 20, fontWeight: "bold" },
  inputLabel: { fontSize: 14, fontWeight: "600", marginBottom: 8, marginTop: 10 },
  input: { borderWidth: 1, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, fontSize: 14, marginBottom: 4 },
  docTypeGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginBottom: 10 },
  docTypeBtn: { flexDirection: "row", alignItems: "center", borderWidth: 1.5, borderColor: "rgba(0,0,0,0.1)", borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10, gap: 8 },
  docTypeText: { fontSize: 12, fontWeight: "600" },
  addBtn: { marginTop: 16, borderRadius: 14, overflow: "hidden" },
  addBtnGradient: { paddingVertical: 14, alignItems: "center", borderRadius: 14 },
  addBtnText: { color: "#FFF", fontSize: 16, fontWeight: "bold" },
  // DigiLocker Styles
  digiLockerBanner: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#062A5A",
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
  },
  digiLockerBannerLeft: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  digiLockerIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: "rgba(255, 255, 255, 0.15)",
    alignItems: "center",
    justifyContent: "center",
  },
  digiLockerBannerTitle: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "bold",
  },
  digiLockerBannerSub: {
    color: "rgba(255, 255, 255, 0.75)",
    fontSize: 12,
    marginTop: 2,
  },
});
