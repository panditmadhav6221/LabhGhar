import React, { useState, useContext } from "react";
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import LinearGradient from "expo-linear-gradient";
import Ionicons from "@expo/vector-icons";
import { ThemeContext } from "../context/ThemeContext";
import { LanguageContext } from "../context/LanguageContext";

const CALCULATORS = [
  { id: 1, nameHi: "PM पेंशन कैलकुलेटर", nameEn: "PM Pension Calculator", icon: "wallet", color: "#4CAF50", descriptionHi: "अपनी अनुमानित पेंशन जानें", descriptionEn: "Know your estimated pension" },
  { id: 2, nameHi: "छात्रवृत्ति राशि", nameEn: "Scholarship Amount", icon: "school", color: "#9C27B0", descriptionHi: "छात्रवृत्ति की राशि जानें", descriptionEn: "Know scholarship amount" },
  { id: 3, nameHi: "सब्सिडी कैलकुलेटर", nameEn: "Subsidy Calculator", icon: "cash", color: "#FF9800", descriptionHi: "सब्सिडी की राशि जानें", descriptionEn: "Know subsidy amount" },
  { id: 4, nameHi: "लोन EMI", nameEn: "Loan EMI", icon: "calculator", color: "#3F51B5", descriptionHi: "मासिक EMI जानें", descriptionEn: "Know monthly EMI" },
  { id: 5, nameHi: "टैक्स कैलकुलेटर", nameEn: "Tax Calculator", icon: "receipt", color: "#F44336", descriptionHi: "अपना टैक्स जानें", descriptionEn: "Know your tax" },
  { id: 6, nameHi: "आयु कैलकुलेटर", nameEn: "Age Calculator", icon: "calendar", color: "#000080", descriptionHi: "सटीक आयु जानें", descriptionEn: "Know exact age" },
];

const BenefitsCalculatorScreen = ({ navigation }) => {
  const { isDark } = useContext(ThemeContext);
  const { lang } = useContext(LanguageContext);

  const [selectedCalc, setSelectedCalc] = useState(null);
  const [result, setResult] = useState(null);
  const [showFormulas, setShowFormulas] = useState(false);

  const [pensionAge, setPensionAge] = useState("");
  const [pensionContribution, setPensionContribution] = useState("");

  const [scholarClass, setScholarClass] = useState("");
  const [scholarMarks, setScholarMarks] = useState("");
  const [scholarIncome, setScholarIncome] = useState("");

  const [subsidyScheme, setSubsidyScheme] = useState("");
  const [subsidyIncome, setSubsidyIncome] = useState("");

  const [loanPrincipal, setLoanPrincipal] = useState("");
  const [loanRate, setLoanRate] = useState("");
  const [loanTenure, setLoanTenure] = useState("");

  const [taxIncome, setTaxIncome] = useState("");

  const [ageDob, setAgeDob] = useState("");

  const bg = isDark ? "#121212" : "#F5F5F5";
  const cardBg = isDark ? "#1E1E1E" : "#FFFFFF";
  const textPrimary = isDark ? "#FFFFFF" : "#1A1A2E";
  const textSecondary = isDark ? "#AAAAAA" : "#666666";
  const inputBg = isDark ? "#2A2A2A" : "#F0F0F0";
  const borderColor = isDark ? "#333333" : "#E0E0E0";

  const resetForm = () => {
    setResult(null);
    setShowFormulas(false);
    setPensionAge("");
    setPensionContribution("");
    setScholarClass("");
    setScholarMarks("");
    setScholarIncome("");
    setSubsidyScheme("");
    setSubsidyIncome("");
    setLoanPrincipal("");
    setLoanRate("");
    setLoanTenure("");
    setTaxIncome("");
    setAgeDob("");
  };

  const handleBack = () => {
    if (selectedCalc) {
      resetForm();
      setSelectedCalc(null);
    } else {
      navigation.goBack();
    }
  };

  const calculatePension = () => {
    const age = parseFloat(pensionAge);
    const contrib = parseFloat(pensionContribution);
    if (isNaN(age) || isNaN(contrib) || age <= 0 || contrib <= 0) return;
    const years = Math.max(0, 60 - age);
    const totalContrib = contrib * 12 * years;
    const govtContrib = totalContrib * 0.5;
    const total = totalContrib + govtContrib;
    const monthlyPension = Math.round((total * 0.04) / 12);
    setResult({
      title: lang === "hi" ? "अनुमानित पेंशन" : "Estimated Pension",
      rows: [
        { label: lang === "hi" ? "शेष वर्ष" : "Years Left", value: `${years} ${lang === "hi" ? "वर्ष" : "Years"}` },
        { label: lang === "hi" ? "कुल योगदान" : "Total Contribution", value: `₹${totalContrib.toLocaleString("en-IN")}` },
        { label: lang === "hi" ? "सरकारी योगदान" : "Govt Contribution", value: `₹${govtContrib.toLocaleString("en-IN")}` },
        { label: lang === "hi" ? "कुल राशि" : "Total Amount", value: `₹${total.toLocaleString("en-IN")}` },
        { label: lang === "hi" ? "मासिक पेंशन" : "Monthly Pension", value: `₹${monthlyPension.toLocaleString("en-IN")}`, highlight: true },
      ],
    });
  };

  const calculateScholarship = () => {
    const cls = parseInt(scholarClass);
    const marks = parseFloat(scholarMarks);
    const income = parseFloat(scholarIncome);
    if (isNaN(cls) || isNaN(marks) || isNaN(income)) return;
    let base = 0;
    if (cls >= 1 && cls <= 5) base = 5000;
    else if (cls >= 6 && cls <= 8) base = 8000;
    else if (cls >= 9 && cls <= 10) base = 12000;
    else if (cls >= 11 && cls <= 12) base = 15000;
    else if (cls >= 13 && cls <= 15) base = 20000;
    const marksMultiplier = marks >= 90 ? 1.0 : marks >= 80 ? 0.85 : marks >= 70 ? 0.7 : marks >= 60 ? 0.5 : 0;
    const incomeMultiplier = income <= 100000 ? 1.0 : income <= 200000 ? 0.8 : income <= 300000 ? 0.6 : 0;
    const amount = Math.round(base * marksMultiplier * incomeMultiplier);
    setResult({
      title: lang === "hi" ? "छात्रवृत्ति अनुमान" : "Scholarship Estimate",
      rows: [
        { label: lang === "hi" ? "बेस राशि" : "Base Amount", value: `₹${base.toLocaleString("en-IN")}` },
        { label: lang === "hi" ? "अंक गुणक" : "Marks Multiplier", value: `${Math.round(marksMultiplier * 100)}%` },
        { label: lang === "hi" ? "आय गुणक" : "Income Multiplier", value: `${Math.round(incomeMultiplier * 100)}%` },
        { label: lang === "hi" ? "कुल छात्रवृत्ति" : "Total Scholarship", value: `₹${amount.toLocaleString("en-IN")}`, highlight: true },
      ],
    });
  };

  const calculateSubsidy = () => {
    const income = parseFloat(subsidyIncome);
    if (isNaN(income) || income <= 0) return;
    let rate = 0;
    if (income <= 100000) rate = 50;
    else if (income <= 200000) rate = 40;
    else if (income <= 300000) rate = 30;
    else if (income <= 500000) rate = 20;
    else rate = 0;
    const schemes = { lpg: 12000, housing: 250000, ration: 6000, kisan: 12000 };
    const base = schemes[subsidyScheme] || 12000;
    const subsidy = Math.round(base * rate / 100);
    setResult({
      title: lang === "hi" ? "सब्सिडी अनुमान" : "Subsidy Estimate",
      rows: [
        { label: lang === "hi" ? "योजना" : "Scheme", value: subsidyScheme.toUpperCase() },
        { label: lang === "hi" ? "दर" : "Rate", value: `${rate}%` },
        { label: lang === "hi" ? "बेस राशि" : "Base Amount", value: `₹${base.toLocaleString("en-IN")}` },
        { label: lang === "hi" ? "सब्सिडी राशि" : "Subsidy Amount", value: `₹${subsidy.toLocaleString("en-IN")}`, highlight: true },
      ],
    });
  };

  const calculateEMI = () => {
    const p = parseFloat(loanPrincipal);
    const r = parseFloat(loanRate) / 12 / 100;
    const n = parseFloat(loanTenure) * 12;
    if (isNaN(p) || isNaN(r) || isNaN(n) || p <= 0 || n <= 0) return;
    const emi = r === 0 ? Math.round(p / n) : Math.round((p * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1));
    const totalPayment = Math.round(emi * n);
    const totalInterest = Math.round(totalPayment - p);
    setResult({
      title: lang === "hi" ? "EMI विवरण" : "EMI Details",
      rows: [
        { label: lang === "hi" ? "ऋण राशि" : "Loan Amount", value: `₹${p.toLocaleString("en-IN")}` },
        { label: lang === "hi" ? "ब्याज दर" : "Interest Rate", value: `${parseFloat(loanRate).toFixed(1)}%` },
        { label: lang === "hi" ? "अवधि" : "Tenure", value: `${loanTenure} ${lang === "hi" ? "वर्ष" : "Years"}` },
        { label: lang === "hi" ? "कुल ब्याज" : "Total Interest", value: `₹${totalInterest.toLocaleString("en-IN")}` },
        { label: lang === "hi" ? "कुल भुगतान" : "Total Payment", value: `₹${totalPayment.toLocaleString("en-IN")}` },
        { label: lang === "hi" ? "मासिक EMI" : "Monthly EMI", value: `₹${emi.toLocaleString("en-IN")}`, highlight: true },
      ],
    });
  };

  const calculateTax = () => {
    const income = parseFloat(taxIncome);
    if (isNaN(income) || income <= 0) return;

    const calcOld = (inc) => {
      if (inc <= 250000) return 0;
      let tax = 0;
      if (inc > 250000) tax += Math.min(inc - 250000, 250000) * 0.05;
      if (inc > 500000) tax += Math.min(inc - 500000, 500000) * 0.2;
      if (inc > 1000000) tax += (inc - 1000000) * 0.3;
      return Math.round(tax);
    };

    const calcNew = (inc) => {
      if (inc <= 300000) return 0;
      let tax = 0;
      if (inc > 300000) tax += Math.min(inc - 300000, 300000) * 0.05;
      if (inc > 600000) tax += Math.min(inc - 600000, 300000) * 0.1;
      if (inc > 900000) tax += Math.min(inc - 900000, 300000) * 0.15;
      if (inc > 1200000) tax += Math.min(inc - 1200000, 300000) * 0.2;
      if (inc > 1500000) tax += (inc - 1500000) * 0.3;
      return Math.round(tax);
    };

    const oldTax = calcOld(income);
    const newTax = calcNew(income);
    const savings = Math.abs(oldTax - newTax);
    const better = oldTax <= newTax ? lang === "hi" ? "पुरानी व्यवस्था" : "Old Regime" : lang === "hi" ? "नई व्यवस्था" : "New Regime";

    setResult({
      title: lang === "hi" ? "टैक्स विवरण" : "Tax Details",
      rows: [
        { label: lang === "hi" ? "वार्षिक आय" : "Annual Income", value: `₹${income.toLocaleString("en-IN")}` },
        { label: lang === "hi" ? "पुरानी व्यवस्था" : "Old Regime", value: `₹${oldTax.toLocaleString("en-IN")}` },
        { label: lang === "hi" ? "नई व्यवस्था" : "New Regime", value: `₹${newTax.toLocaleString("en-IN")}` },
        { label: lang === "hi" ? "बचत" : "Savings", value: `₹${savings.toLocaleString("en-IN")}` },
        { label: lang === "hi" ? "बेहतर विकल्प" : "Better Option", value: better, highlight: true },
      ],
    });
  };

  const calculateAge = () => {
    if (!ageDob) return;
    const parts = ageDob.split("/");
    if (parts.length !== 3) return;
    const dob = new Date(parseInt(parts[2]), parseInt(parts[1]) - 1, parseInt(parts[0]));
    if (isNaN(dob.getTime())) return;
    const now = new Date();
    let years = now.getFullYear() - dob.getFullYear();
    let months = now.getMonth() - dob.getMonth();
    let days = now.getDate() - dob.getDate();
    if (days < 0) {
      months--;
      days += 30;
    }
    if (months < 0) {
      years--;
      months += 12;
    }
    const totalDays = Math.floor((now - dob) / (1000 * 60 * 60 * 24));
    const totalWeeks = Math.floor(totalDays / 7);
    setResult({
      title: lang === "hi" ? "आयु विवरण" : "Age Details",
      rows: [
        { label: lang === "hi" ? "वर्ष" : "Years", value: `${years}`, highlight: true },
        { label: lang === "hi" ? "महीने" : "Months", value: `${months}` },
        { label: lang === "hi" ? "दिन" : "Days", value: `${days}` },
        { label: lang === "hi" ? "कुल दिन" : "Total Days", value: `${totalDays.toLocaleString("en-IN")}` },
        { label: lang === "hi" ? "कुल सप्ताह" : "Total Weeks", value: `${totalWeeks.toLocaleString("en-IN")}` },
      ],
    });
  };

  const handleCalculate = () => {
    if (!selectedCalc) return;
    switch (selectedCalc.id) {
      case 1: calculatePension(); break;
      case 2: calculateScholarship(); break;
      case 3: calculateSubsidy(); break;
      case 4: calculateEMI(); break;
      case 5: calculateTax(); break;
      case 6: calculateAge(); break;
      default: break;
    }
  };

  const getFormula = () => {
    if (!selectedCalc) return "";
    switch (selectedCalc.id) {
      case 1: return lang === "hi" ? "कुल योगदान = मासिक योगदान × 12 × (60 - आयु)\nसरकार योगदान = कुल योगदान × 50%\nमासिक पेंशन = (कुल × 4%) / 12" : "Total Contribution = Monthly Contribution × 12 × (60 - Age)\nGovt Contribution = Total Contribution × 50%\nMonthly Pension = (Total × 4%) / 12";
      case 2: return lang === "hi" ? "छात्रवृत्ति = बेस × अंक गुणक × आय गुणक\nबेस कक्षा के अनुसार" : "Scholarship = Base × Marks Multiplier × Income Multiplier\nBase varies by class";
      case 3: return lang === "hi" ? "सब्सिडी = योजना राशि × आय दर%\nदर आय स्तर के अनुसार" : "Subsidy = Scheme Amount × Income Rate%\nRate varies by income level";
      case 4: return lang === "hi" ? "EMI = (P × r × (1+r)^n) / ((1+r)^n - 1)\nP = मूलधन, r = मासिक ब्याज, n = मासिक अवधि" : "EMI = (P × r × (1+r)^n) / ((1+r)^n - 1)\nP = Principal, r = Monthly Rate, n = Months";
      case 5: return lang === "hi" ? "पुरानी व्यवस्था: 2.5L तक शून्य, फिर 5%-30%\nनई व्यवस्था: 3L तक शून्य, फिर 5%-30%" : "Old Regime: 0 up to 2.5L, then 5%-30%\nNew Regime: 0 up to 3L, then 5%-30%";
      case 6: return lang === "hi" ? "आयु = आज की तारीख - जन्म तारीख\nवर्ष, महीने, दिन अलग-अलग गणना" : "Age = Current Date - Date of Birth\nYears, Months, Days calculated separately";
      default: return "";
    }
  };

  const renderInputForm = () => {
    if (!selectedCalc) return null;

    const inputProps = (placeholder, value, setter, keyboardType = "default") => ({
      placeholder,
      placeholderTextColor: textSecondary,
      value,
      onChangeText: setter,
      keyboardType,
      style: [styles.input, { backgroundColor: inputBg, color: textPrimary, borderColor }],
    });

    switch (selectedCalc.id) {
      case 1:
        return (
          <View style={styles.formContainer}>
            <Text style={[styles.formTitle, { color: textPrimary }]}>
              {lang === "hi" ? "विवरण दर्ज करें" : "Enter Details"}
            </Text>
            <TextInput {...inputProps(lang === "hi" ? "वर्तमान आयु (वर्ष)" : "Current Age (Years)", pensionAge, setPensionAge, "numeric")} />
            <TextInput {...inputProps(lang === "hi" ? "मासिक योगदान (₹)" : "Monthly Contribution (₹)", pensionContribution, setPensionContribution, "numeric")} />
            <TouchableOpacity
              style={[styles.calcBtn, { backgroundColor: selectedCalc.color }]}
              onPress={handleCalculate}
            >
              <Ionicons name="calculator" size={20} color="#FFF" />
              <Text style={styles.calcBtnText}>
                {lang === "hi" ? "गणना करें" : "Calculate"}
              </Text>
            </TouchableOpacity>
          </View>
        );
      case 2:
        return (
          <View style={styles.formContainer}>
            <Text style={[styles.formTitle, { color: textPrimary }]}>
              {lang === "hi" ? "विवरण दर्ज करें" : "Enter Details"}
            </Text>
            <TextInput {...inputProps(lang === "hi" ? "कक्षा (1-15)" : "Class (1-15)", scholarClass, setScholarClass, "numeric")} />
            <TextInput {...inputProps(lang === "hi" ? "प्रतिशत अंक" : "Marks (%)", scholarMarks, setScholarMarks, "numeric")} />
            <TextInput {...inputProps(lang === "hi" ? "वार्षिक पारिवारिक आय (₹)" : "Annual Family Income (₹)", scholarIncome, setScholarIncome, "numeric")} />
            <TouchableOpacity
              style={[styles.calcBtn, { backgroundColor: selectedCalc.color }]}
              onPress={handleCalculate}
            >
              <Ionicons name="calculator" size={20} color="#FFF" />
              <Text style={styles.calcBtnText}>
                {lang === "hi" ? "गणना करें" : "Calculate"}
              </Text>
            </TouchableOpacity>
          </View>
        );
      case 3:
        return (
          <View style={styles.formContainer}>
            <Text style={[styles.formTitle, { color: textPrimary }]}>
              {lang === "hi" ? "विवरण दर्ज करें" : "Enter Details"}
            </Text>
            <Text style={[styles.label, { color: textSecondary }]}>
              {lang === "hi" ? "योजना चुनें" : "Select Scheme"}
            </Text>
            <View style={styles.schemeRow}>
              {[
                { key: "lpg", label: "LPG", icon: "flame" },
                { key: "housing", label: lang === "hi" ? "आवास" : "Housing", icon: "home" },
                { key: "ration", label: lang === "hi" ? "राशन" : "Ration", icon: "cart" },
                { key: "kisan", label: "Kisan", icon: "leaf" },
              ].map((s) => (
                <TouchableOpacity
                  key={s.key}
                  style={[
                    styles.schemeBtn,
                    {
                      backgroundColor: subsidyScheme === s.key ? selectedCalc.color : inputBg,
                      borderColor: subsidyScheme === s.key ? selectedCalc.color : borderColor,
                    },
                  ]}
                  onPress={() => setSubsidyScheme(s.key)}
                >
                  <Ionicons name={s.icon} size={16} color={subsidyScheme === s.key ? "#FFF" : textSecondary} />
                  <Text style={[styles.schemeBtnText, { color: subsidyScheme === s.key ? "#FFF" : textPrimary }]}>{s.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <TextInput {...inputProps(lang === "hi" ? "वार्षिक आय (₹)" : "Annual Income (₹)", subsidyIncome, setSubsidyIncome, "numeric")} />
            <TouchableOpacity
              style={[styles.calcBtn, { backgroundColor: selectedCalc.color }]}
              onPress={handleCalculate}
            >
              <Ionicons name="calculator" size={20} color="#FFF" />
              <Text style={styles.calcBtnText}>
                {lang === "hi" ? "गणना करें" : "Calculate"}
              </Text>
            </TouchableOpacity>
          </View>
        );
      case 4:
        return (
          <View style={styles.formContainer}>
            <Text style={[styles.formTitle, { color: textPrimary }]}>
              {lang === "hi" ? "लोन विवरण" : "Loan Details"}
            </Text>
            <TextInput {...inputProps(lang === "hi" ? "ऋण राशि (₹)" : "Principal Amount (₹)", loanPrincipal, setLoanPrincipal, "numeric")} />
            <TextInput {...inputProps(lang === "hi" ? "ब्याज दर (% वार्षिक)" : "Interest Rate (% p.a.)", loanRate, setLoanRate, "numeric")} />
            <TextInput {...inputProps(lang === "hi" ? "अवधि (वर्ष)" : "Tenure (Years)", loanTenure, setLoanTenure, "numeric")} />
            <TouchableOpacity
              style={[styles.calcBtn, { backgroundColor: selectedCalc.color }]}
              onPress={handleCalculate}
            >
              <Ionicons name="calculator" size={20} color="#FFF" />
              <Text style={styles.calcBtnText}>
                {lang === "hi" ? "गणना करें" : "Calculate"}
              </Text>
            </TouchableOpacity>
          </View>
        );
      case 5:
        return (
          <View style={styles.formContainer}>
            <Text style={[styles.formTitle, { color: textPrimary }]}>
              {lang === "hi" ? "आय विवरण" : "Income Details"}
            </Text>
            <TextInput {...inputProps(lang === "hi" ? "वार्षिक आय (₹)" : "Annual Income (₹)", taxIncome, setTaxIncome, "numeric")} />
            <TouchableOpacity
              style={[styles.calcBtn, { backgroundColor: selectedCalc.color }]}
              onPress={handleCalculate}
            >
              <Ionicons name="calculator" size={20} color="#FFF" />
              <Text style={styles.calcBtnText}>
                {lang === "hi" ? "गणना करें" : "Calculate"}
              </Text>
            </TouchableOpacity>
          </View>
        );
      case 6:
        return (
          <View style={styles.formContainer}>
            <Text style={[styles.formTitle, { color: textPrimary }]}>
              {lang === "hi" ? "जन्म तिथि दर्ज करें" : "Enter Date of Birth"}
            </Text>
            <TextInput {...inputProps("DD/MM/YYYY", ageDob, setAgeDob)} />
            <TouchableOpacity
              style={[styles.calcBtn, { backgroundColor: selectedCalc.color }]}
              onPress={handleCalculate}
            >
              <Ionicons name="calculator" size={20} color="#FFF" />
              <Text style={styles.calcBtnText}>
                {lang === "hi" ? "गणना करें" : "Calculate"}
              </Text>
            </TouchableOpacity>
          </View>
        );
      default:
        return null;
    }
  };

  const renderResult = () => {
    if (!result) return null;
    return (
      <View style={[styles.resultCard, { backgroundColor: cardBg, borderColor }]}>
        <View style={styles.resultHeader}>
          <Ionicons name="checkmark-circle" size={24} color="#4CAF50" />
          <Text style={[styles.resultTitle, { color: textPrimary }]}>{result.title}</Text>
        </View>
        {result.rows.map((row, idx) => (
          <View
            key={idx}
            style={[
              styles.resultRow,
              row.highlight && { backgroundColor: isDark ? "rgba(76,175,80,0.15)" : "rgba(76,175,80,0.08)", borderRadius: 10 },
            ]}
          >
            <Text style={[styles.resultLabel, { color: textSecondary }]}>{row.label}</Text>
            <Text
              style={[
                styles.resultValue,
                { color: row.highlight ? "#4CAF50" : textPrimary },
                row.highlight && styles.resultHighlight,
              ]}
            >
              {row.value}
            </Text>
          </View>
        ))}
      </View>
    );
  };

  const renderFormulas = () => {
    if (!result) return null;
    return (
      <View style={[styles.formulaContainer, { backgroundColor: cardBg, borderColor }]}>
        <TouchableOpacity
          style={styles.formulaToggle}
          onPress={() => setShowFormulas(!showFormulas)}
        >
          <View style={styles.formulaToggleLeft}>
            <Ionicons name="bulb" size={20} color="#FF9800" />
            <Text style={[styles.formulaToggleText, { color: textPrimary }]}>
              {lang === "hi" ? "सूत्र देखें" : "View Formula"}
            </Text>
          </View>
          <Ionicons
            name={showFormulas ? "chevron-up" : "chevron-down"}
            size={20}
            color={textSecondary}
          />
        </TouchableOpacity>
        {showFormulas && (
          <View style={[styles.formulaContent, { borderTopColor: borderColor }]}>
            <Text style={[styles.formulaText, { color: textSecondary }]}>{getFormula()}</Text>
          </View>
        )}
      </View>
    );
  };

  const renderCalculator = () => (
    <View style={styles.calculatorView}>
      <View style={styles.grid}>
        {CALCULATORS.map((calc) => (
          <TouchableOpacity
            key={calc.id}
            style={[
              styles.calcCard,
              {
                backgroundColor: cardBg,
                borderColor: selectedCalc?.id === calc.id ? calc.color : borderColor,
                borderWidth: selectedCalc?.id === calc.id ? 2 : 1,
              },
            ]}
            onPress={() => {
              resetForm();
              setSelectedCalc(calc);
            }}
          >
            <View style={[styles.calcIconBg, { backgroundColor: `${calc.color}20` }]}>
              <Ionicons name={calc.icon} size={28} color={calc.color} />
            </View>
            <Text style={[styles.calcName, { color: textPrimary }]}>
              {lang === "hi" ? calc.nameHi : calc.nameEn}
            </Text>
            <Text style={[styles.calcDesc, { color: textSecondary }]}>
              {lang === "hi" ? calc.descriptionHi : calc.descriptionEn}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: bg }]}>
      <StatusBar barStyle={isDark ? "light-content" : "dark-content"} />
      <LinearGradient colors={["#4CAF50", "#2E7D32"]} style={styles.header}>
        <TouchableOpacity onPress={handleBack} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color="#FFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          {lang === "hi" ? "लाभ कैलकुलेटर" : "Benefits Calculator"}
        </Text>
        <View style={{ width: 40 }} />
      </LinearGradient>
      <ScrollView
        style={[styles.container, { backgroundColor: bg }]}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
      >
        {!selectedCalc && renderCalculator()}
        {selectedCalc && (
          <View>
            <View style={[styles.selectedHeader, { backgroundColor: `${selectedCalc.color}15` }]}>
              <Ionicons name={selectedCalc.icon} size={32} color={selectedCalc.color} />
              <View style={styles.selectedHeaderText}>
                <Text style={[styles.selectedTitle, { color: textPrimary }]}>
                  {lang === "hi" ? selectedCalc.nameHi : selectedCalc.nameEn}
                </Text>
                <Text style={[styles.selectedDesc, { color: textSecondary }]}>
                  {lang === "hi" ? selectedCalc.descriptionHi : selectedCalc.descriptionEn}
                </Text>
              </View>
            </View>
            {renderInputForm()}
            {renderResult()}
            {renderFormulas()}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#FFF",
  },
  container: {
    flex: 1,
  },
  contentContainer: {
    padding: 16,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  calcCard: {
    width: "48%",
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
    alignItems: "center",
  },
  calcIconBg: {
    width: 56,
    height: 56,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },
  calcName: {
    fontSize: 14,
    fontWeight: "600",
    textAlign: "center",
    marginBottom: 4,
  },
  calcDesc: {
    fontSize: 11,
    textAlign: "center",
  },
  selectedHeader: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderRadius: 14,
    marginBottom: 16,
  },
  selectedHeaderText: {
    marginLeft: 12,
    flex: 1,
  },
  selectedTitle: {
    fontSize: 18,
    fontWeight: "700",
  },
  selectedDesc: {
    fontSize: 13,
    marginTop: 2,
  },
  formContainer: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 16,
    marginBottom: 16,
  },
  formTitle: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 12,
  },
  label: {
    fontSize: 13,
    fontWeight: "500",
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    marginBottom: 12,
  },
  schemeRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginBottom: 12,
    gap: 8,
  },
  schemeBtn: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    gap: 6,
  },
  schemeBtnText: {
    fontSize: 13,
    fontWeight: "500",
  },
  calcBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
    borderRadius: 12,
    marginTop: 4,
    gap: 8,
  },
  calcBtnText: {
    color: "#FFF",
    fontSize: 16,
    fontWeight: "600",
  },
  resultCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
    marginBottom: 16,
  },
  resultHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
    gap: 8,
  },
  resultTitle: {
    fontSize: 16,
    fontWeight: "700",
  },
  resultRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 10,
    paddingHorizontal: 12,
    marginBottom: 4,
  },
  resultLabel: {
    fontSize: 14,
  },
  resultValue: {
    fontSize: 15,
    fontWeight: "600",
  },
  resultHighlight: {
    fontSize: 16,
    fontWeight: "700",
  },
  formulaContainer: {
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 16,
    overflow: "hidden",
  },
  formulaToggle: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 16,
  },
  formulaToggleLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  formulaToggleText: {
    fontSize: 15,
    fontWeight: "600",
  },
  formulaContent: {
    borderTopWidth: 1,
    padding: 16,
  },
  formulaText: {
    fontSize: 13,
    lineHeight: 20,
  },
});

export default BenefitsCalculatorScreen;