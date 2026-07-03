import React, { useState, useContext } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  TextInput,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { SafeAreaView } from "react-native-safe-area-context";
import { ThemeContext } from "../context/ThemeContext";
import { LanguageContext } from "../context/LanguageContext";

const GENDERS = ["Male", "Female", "Other"];
const CATEGORIES = ["General", "SC", "ST", "OBC", "Minority"];
const EDUCATIONS = ["Below 10th", "10th Pass", "12th Pass", "Graduate", "Post Graduate", "PhD"];
const EMPLOYMENTS = ["Student", "Worker", "Farmer", "Self Employed", "Unemployed", "Retired", "Homemaker"];
const INCOMES = ["BPL", "EWS", "LIG", "MIG", "HIG"];
const SCHEME_TYPES = ["Scholarship", "Loan", "Subsidy", "Pension", "Employment", "Health", "Housing", "Insurance", "Skill Development"];
const MARITAL_STATUSES = ["Single", "Married", "Divorced", "Widowed"];
const URBAN_RURALS = ["Urban", "Rural"];
const DISABILITY = ["Yes", "No"];
const MINORITY = ["Yes", "No"];
const FARMER_TYPES = ["Small", "Marginal", "Large", "Tenant", "Sharecropper"];
const OCCUPATIONS = ["Government", "Private", "Business", "Student", "Farmer", "Labor", "Retired", "Homemaker"];
const RELIGIONS = ["Hindu", "Muslim", "Sikh", "Christian", "Buddhist", "Jain", "Other"];
const STATES = ["Andhra Pradesh", "Bihar", "Chhattisgarh", "Delhi", "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jharkhand", "Karnataka", "Kerala", "Madhya Pradesh", "Maharashtra", "Odisha", "Punjab", "Rajasthan", "Tamil Nadu", "Telangana", "Uttar Pradesh", "West Bengal"];

const CITIES = {
  "Delhi": ["New Delhi", "Noida", "Gurgaon", "Faridabad", "Ghaziabad"],
  "Uttar Pradesh": ["Lucknow", "Kanpur", "Agra", "Varanasi", "Meerut", "Prayagraj"],
  "Maharashtra": ["Mumbai", "Pune", "Nagpur", "Thane", "Nashik"],
  "Bihar": ["Patna", "Gaya", "Muzaffarpur", "Bhagalpur", "Darbhanga"],
  "Rajasthan": ["Jaipur", "Jodhpur", "Udaipur", "Kota", "Ajmer"],
  "Madhya Pradesh": ["Bhopal", "Indore", "Jabalpur", "Gwalior", "Ujjain"],
  "Gujarat": ["Ahmedabad", "Surat", "Vadodara", "Rajkot", "Gandhinagar"],
  "West Bengal": ["Kolkata", "Howrah", "Durgapur", "Siliguri", "Asansol"],
  "Karnataka": ["Bengaluru", "Mysuru", "Hubli", "Mangaluru", "Belgaum"],
  "Tamil Nadu": ["Chennai", "Coimbatore", "Madurai", "Tiruchirappalli", "Salem"],
  "Kerala": ["Thiruvananthapuram", "Kochi", "Kozhikode", "Thrissur", "Kollam"],
  "Punjab": ["Ludhiana", "Amritsar", "Jalandhar", "Patiala", "Bathinda"],
  "Haryana": ["Faridabad", "Gurgaon", "Panipat", "Karnal", "Hisar"],
  "Jharkhand": ["Ranchi", "Jamshedpur", "Dhanbad", "Bokaro", "Deoghar"],
  "Odisha": ["Bhubaneswar", "Cuttack", "Rourkela", "Berhampur", "Sambalpur"],
  "Chhattisgarh": ["Raipur", "Bhilai", "Bilaspur", "Korba", "Durg"],
  "Telangana": ["Hyderabad", "Warangal", "Nizamabad", "Karimnagar", "Khammam"],
  "Andhra Pradesh": ["Visakhapatnam", "Vijayawada", "Guntur", "Tirupati", "Nellore"],
  "Goa": ["Panaji", "Vasco da Gama", "Margao", "Mapusa", "Ponda"],
  "Himachal Pradesh": ["Shimla", "Manali", "Dharamshala", "Mandi", "Kullu"],
};

export default function FilterScreen({ navigation }) {
  const { colors } = useContext(ThemeContext);
  const { lang } = useContext(LanguageContext);

  // Personal Details
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [age, setAge] = useState("");
  const [gender, setGender] = useState("");
  const [category, setCategory] = useState("");
  const [religion, setReligion] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [pinCode, setPinCode] = useState("");

  // Scheme Filters
  const [education, setEducation] = useState("");
  const [employment, setEmployment] = useState("");
  const [income, setIncome] = useState("");
  const [familyIncome, setFamilyIncome] = useState("");
  const [schemeType, setSchemeType] = useState("");
  const [maritalStatus, setMaritalStatus] = useState("");
  const [urbanRural, setUrbanRural] = useState("");
  const [disability, setDisability] = useState("");
  const [minority, setMinority] = useState("");
  const [farmerType, setFarmerType] = useState("");
  const [occupation, setOccupation] = useState("");
  const [search, setSearch] = useState("");

  const citiesForState = CITIES[state] || [];

  const handleSearch = () => {
    const params = {
      userName: fullName || "User",
      userCategory: category,
      userAge: parseInt(age) || 0,
      userState: state || "national",
      userGender: gender || "All",
      userIncome: income,
      userEducation: education,
      userEmployment: employment,
      userSchemeType: schemeType,
      userMaritalStatus: maritalStatus || "Any",
      userUrbanRural: urbanRural || "Any",
      userFamilyIncome: familyIncome,
      userDisability: disability || "No",
      userMinority: minority || "No",
      userFarmerType: farmerType,
      userOccupation: occupation,
      search: search.trim() || undefined,
    };
    navigation.navigate("SchemeList", params);
  };

  const handleReset = () => {
    setFullName(""); setPhone(""); setAge(""); setGender(""); setCategory("");
    setReligion(""); setAddress(""); setCity(""); setState(""); setPinCode("");
    setEducation(""); setEmployment(""); setIncome(""); setFamilyIncome("");
    setSchemeType(""); setMaritalStatus(""); setUrbanRural(""); setDisability("");
    setMinority(""); setFarmerType(""); setOccupation(""); setSearch("");
  };

  const renderInput = (placeholder, value, onChangeText, keyboardType = "default", maxLength = 50) => (
    <TextInput
      style={[styles.input, { backgroundColor: colors.background, borderColor: colors.border, color: colors.text }]}
      value={value}
      onChangeText={onChangeText}
      placeholder={placeholder}
      placeholderTextColor={colors.textMuted}
      keyboardType={keyboardType}
      maxLength={maxLength}
    />
  );

  const renderChip = (options, selected, onSelect) => (
    <View style={styles.chipRow}>
      {options.map((opt) => {
        const isSelected = selected === opt;
        return (
          <TouchableOpacity
            key={opt}
            style={[styles.chip, { backgroundColor: isSelected ? colors.navyBlue : colors.card, borderColor: isSelected ? colors.navyBlue : colors.border }]}
            onPress={() => onSelect(isSelected ? "" : opt)}
            activeOpacity={0.7}
          >
            <Text style={[styles.chipText, { color: isSelected ? "#FFF" : colors.text }]}>{opt}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );

  const renderSection = (title, titleEn, icon, content, subtitle) => (
    <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <View style={styles.sectionHeader}>
        <Ionicons name={icon} size={18} color={colors.navyBlue} />
        <View style={{ flex: 1 }}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>{lang === "hi" ? title : titleEn}</Text>
          {subtitle && <Text style={[styles.sectionSub, { color: colors.textMuted }]}>{subtitle}</Text>}
        </View>
      </View>
      {content}
    </View>
  );

  return (
    <SafeAreaView edges={['top']} style={[styles.container, { backgroundColor: colors.background }]}>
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
        <Ionicons name="search" size={36} color="#FFF" />
        <Text style={styles.headerTitle}>{lang === "hi" ? "योजना खोजें" : "Find Schemes"}</Text>
        <Text style={styles.headerSub}>{lang === "hi" ? "व्यक्ति की जानकारी भरें, योजनाएं देखें" : "Fill person details, find schemes"}</Text>
      </LinearGradient>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

        {/* ===== PERSONAL DETAILS ===== */}
        {renderSection("व्यक्तिगत जानकारी", "Personal Details", "person", (
          <View style={{ gap: 10 }}>
            {renderInput(lang === "hi" ? "पूरा नाम" : "Full Name", fullName, setFullName)}
            {renderInput(lang === "hi" ? "मोबाइल नंबर" : "Mobile Number", phone, setPhone, "phone-pad", 10)}
            {renderInput(lang === "hi" ? "उम्र (जैसे 25)" : "Age (e.g. 25)", age, setAge, "number-pad", 3)}
            <Text style={[styles.labelText, { color: colors.textSecondary }]}>{lang === "hi" ? "लिंग" : "Gender"}</Text>
            {renderChip(GENDERS, gender, setGender)}
            <Text style={[styles.labelText, { color: colors.textSecondary }]}>{lang === "hi" ? "वर्ग" : "Category"}</Text>
            {renderChip(CATEGORIES, category, setCategory)}
            <Text style={[styles.labelText, { color: colors.textSecondary }]}>{lang === "hi" ? "धर्म" : "Religion"}</Text>
            {renderChip(RELIGIONS, religion, setReligion)}
          </View>
        ), lang === "hi" ? "Naam, mobile, umra, ling, varg, dharm" : "Name, mobile, age, gender, category, religion")}

        {/* ===== ADDRESS ===== */}
        {renderSection("पता", "Address", "location", (
          <View style={{ gap: 10 }}>
            {renderInput(lang === "hi" ? "पूरा पता" : "Full Address", address, setAddress)}
            {renderInput(lang === "hi" ? "पिन कोड" : "Pin Code", pinCode, setPinCode, "number-pad", 6)}
            <Text style={[styles.labelText, { color: colors.textSecondary }]}>{lang === "hi" ? "राज्य" : "State"}</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
              {STATES.map((s) => {
                const isSelected = state === s;
                return (
                  <TouchableOpacity
                    key={s}
                    style={[styles.chip, { backgroundColor: isSelected ? colors.navyBlue : colors.card, borderColor: isSelected ? colors.navyBlue : colors.border }]}
                    onPress={() => { setState(isSelected ? "" : s); setCity(""); }}
                    activeOpacity={0.7}
                  >
                    <Text style={[styles.chipText, { color: isSelected ? "#FFF" : colors.text, fontSize: 12 }]}>{s}</Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
            {citiesForState.length > 0 && (
              <>
                <Text style={[styles.labelText, { color: colors.textSecondary }]}>{lang === "hi" ? "शहर" : "City"}</Text>
                <View style={styles.chipRow}>
                  {citiesForState.map((c) => {
                    const isSelected = city === c;
                    return (
                      <TouchableOpacity
                        key={c}
                        style={[styles.chip, { backgroundColor: isSelected ? colors.navyBlue : colors.card, borderColor: isSelected ? colors.navyBlue : colors.border }]}
                        onPress={() => setCity(isSelected ? "" : c)}
                        activeOpacity={0.7}
                      >
                        <Text style={[styles.chipText, { color: isSelected ? "#FFF" : colors.text }]}>{c}</Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </>
            )}
          </View>
        ), lang === "hi" ? "Rajya, shahar, pin code" : "State, city, pin code")}

        {/* ===== EDUCATION & EMPLOYMENT ===== */}
        {renderSection("शिक्षा और रोज़गार", "Education & Employment", "school", (
          <View style={{ gap: 10 }}>
            <Text style={[styles.labelText, { color: colors.textSecondary }]}>{lang === "hi" ? "शिक्षा" : "Education"}</Text>
            {renderChip(EDUCATIONS, education, setEducation)}
            <Text style={[styles.labelText, { color: colors.textSecondary }]}>{lang === "hi" ? "रोज़गार" : "Employment"}</Text>
            {renderChip(EMPLOYMENTS, employment, setEmployment)}
            <Text style={[styles.labelText, { color: colors.textSecondary }]}>{lang === "hi" ? "व्यवसाय" : "Occupation"}</Text>
            {renderChip(OCCUPATIONS, occupation, setOccupation)}
          </View>
        ), lang === "hi" ? "Padhai, kaam, pesha" : "Study, job, profession")}

        {/* ===== INCOME ===== */}
        {renderSection("आय विवरण", "Income Details", "wallet", (
          <View style={{ gap: 10 }}>
            <Text style={[styles.labelText, { color: colors.textSecondary }]}>{lang === "hi" ? "व्यक्तिगत आय" : "Personal Income"}</Text>
            {renderChip(INCOMES, income, setIncome)}
            <Text style={[styles.labelText, { color: colors.textSecondary }]}>{lang === "hi" ? "पारिवारिक आय" : "Family Income"}</Text>
            {renderChip(INCOMES, familyIncome, setFamilyIncome)}
          </View>
        ), lang === "hi" ? "Apni aath, parivaar ki aath" : "Personal income, family income")}

        {/* ===== OTHER DETAILS ===== */}
        {renderSection("अन्य जानकारी", "Other Details", "information-circle", (
          <View style={{ gap: 10 }}>
            <Text style={[styles.labelText, { color: colors.textSecondary }]}>{lang === "hi" ? "वैवाहिक स्थिति" : "Marital Status"}</Text>
            {renderChip(MARITAL_STATUSES, maritalStatus, setMaritalStatus)}
            <Text style={[styles.labelText, { color: colors.textSecondary }]}>{lang === "hi" ? "शहरी / ग्रामीण" : "Urban / Rural"}</Text>
            {renderChip(URBAN_RURALS, urbanRural, setUrbanRural)}
            <Text style={[styles.labelText, { color: colors.textSecondary }]}>{lang === "hi" ? "दिव्यांगता" : "Disability"}</Text>
            {renderChip(DISABILITY, disability, setDisability)}
            <Text style={[styles.labelText, { color: colors.textSecondary }]}>{lang === "hi" ? "अल्पसंख्यक" : "Minority"}</Text>
            {renderChip(MINORITY, minority, setMinority)}
            <Text style={[styles.labelText, { color: colors.textSecondary }]}>{lang === "hi" ? "किसान का प्रकार" : "Farmer Type"}</Text>
            {renderChip(FARMER_TYPES, farmerType, setFarmerType)}
          </View>
        ), lang === "hi" ? "Shaadi, sheher/gaon, divyang, alpsankhyak, kisan" : "Marital, urban/rural, disability, minority, farmer")}

        {/* ===== SCHEME TYPE & SEARCH ===== */}
        {renderSection("योजना खोजें", "Find Scheme", "document-text", (
          <View style={{ gap: 10 }}>
            {renderInput(lang === "hi" ? "योजना का नाम खोजें..." : "Search scheme name...", search, setSearch)}
            <Text style={[styles.labelText, { color: colors.textSecondary }]}>{lang === "hi" ? "योजना का प्रकार" : "Scheme Type"}</Text>
            {renderChip(SCHEME_TYPES, schemeType, setSchemeType)}
          </View>
        ), lang === "hi" ? "Naam ya prakar se dhundhein" : "Search by name or type")}

        {/* ===== EXAMPLE CARD ===== */}
        <View style={[styles.exampleCard, { backgroundColor: colors.saffron + "10", borderColor: colors.saffron + "30" }]}>
          <View style={styles.exampleHeader}>
            <Ionicons name="bulb" size={18} color={colors.saffron} />
            <Text style={[styles.exampleTitle, { color: colors.saffron }]}>{lang === "hi" ? "उदाहरण" : "Example"}</Text>
          </View>
          <Text style={[styles.exampleText, { color: colors.textSecondary }]}>
            {lang === "hi"
              ? "नाम: राम कुमार | उम्र: 22 | वर्ग: OBC | राज्य: UP | शिक्षा: Graduate | आय: LIG\n→ Scholarship + Loan schemes milenge"
              : "Name: Ram Kumar | Age: 22 | Category: OBC | State: UP | Education: Graduate | Income: LIG\n→ Will find Scholarship + Loan schemes"}
          </Text>
        </View>

        {/* Buttons */}
        <View style={styles.buttonRow}>
          <TouchableOpacity
            style={[styles.resetBtn, { backgroundColor: colors.card, borderColor: colors.border }]}
            onPress={handleReset}
            activeOpacity={0.7}
          >
            <Ionicons name="refresh" size={18} color={colors.text} />
            <Text style={[styles.resetBtnText, { color: colors.text }]}>{lang === "hi" ? "रीसेट" : "Reset"}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.searchBtn, { backgroundColor: colors.navyBlue }]}
            onPress={handleSearch}
            activeOpacity={0.8}
          >
            <Ionicons name="search" size={18} color="#FFF" />
            <Text style={styles.searchBtnText}>{lang === "hi" ? "योजनाएं देखें" : "Find Schemes"}</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingTop: 4, paddingBottom: 28, paddingHorizontal: 24, alignItems: "center" },
  tricolorStrip: { flexDirection: "row", width: "100%", height: 24, borderRadius: 2, marginBottom: 10, overflow: "hidden" },
  stripPart: { flex: 1 },
  backBtn: { position: "absolute", top: 54, left: 20, zIndex: 10 },
  headerTitle: { fontSize: 22, fontWeight: "bold", color: "#FFF", marginTop: 8, textAlign: "center" },
  headerSub: { fontSize: 13, color: "rgba(255,255,255,0.8)", marginTop: 4, textAlign: "center" },
  scrollContent: { padding: 16, paddingBottom: 40 },
  section: { borderRadius: 12, borderWidth: 1, padding: 16, marginBottom: 12 },
  sectionHeader: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 12 },
  sectionTitle: { fontSize: 15, fontWeight: "700" },
  sectionSub: { fontSize: 11, marginTop: 2 },
  labelText: { fontSize: 12, fontWeight: "600", marginTop: 4 },
  chipRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: { paddingVertical: 8, paddingHorizontal: 14, borderRadius: 20, borderWidth: 1 },
  chipText: { fontSize: 13, fontWeight: "500" },
  input: { borderWidth: 1, borderRadius: 10, paddingHorizontal: 14, height: 44, fontSize: 14 },
  exampleCard: { borderRadius: 12, borderWidth: 1, padding: 14, marginBottom: 12 },
  exampleHeader: { flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 6 },
  exampleTitle: { fontSize: 13, fontWeight: "700" },
  exampleText: { fontSize: 12, lineHeight: 18 },
  buttonRow: { flexDirection: "row", gap: 12, marginTop: 8 },
  resetBtn: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", paddingVertical: 14, borderRadius: 12, borderWidth: 1, gap: 6 },
  resetBtnText: { fontSize: 15, fontWeight: "600" },
  searchBtn: { flex: 2, flexDirection: "row", alignItems: "center", justifyContent: "center", paddingVertical: 14, borderRadius: 12, gap: 6 },
  searchBtnText: { color: "#FFF", fontSize: 15, fontWeight: "700" },
});
