import React from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { ThemeContext } from "../context/ThemeContext";
import { LanguageContext } from "../context/LanguageContext";

const APP_INFO = {
  sections: [
    {
      titleHi: "LabhGhar Kya Hai?",
      titleEn: "What is LabhGhar?",
      icon: "information-circle",
      colorKey: "saffron",
      contentHi: "LabhGhar ek aisi app hai jahan aapko sarkari yojanaon ki poori jaankari ek jagah mil jati hai. Aapki category, umar, aay aur anya details ke hisab se aapko jo bhi schemes eligible hain wo dikh jati hain.",
      contentEn: "LabhGhar is an app where you get complete information about government schemes in one place. Based on your category, age, income and other details, all schemes you are eligible for are shown to you.",
    },
    {
      titleHi: "Kaise Kaam Karta Hai?",
      titleEn: "How Does It Work?",
      icon: "settings",
      colorKey: "navyBlue",
      steps: [
        { hi: "1. Account banayein ya login karein", en: "1. Create account or login" },
        { hi: "2. Apni profile bharein (naam, umar, category, state)", en: "2. Fill your profile (name, age, category, state)" },
        { hi: "3. 13 filters lagake sahi schemes dhundhein", en: "3. Use 13 filters to find accurate schemes" },
        { hi: "4. Scheme ki details padhein aur apply karein", en: "4. Read scheme details and apply" },
        { hi: "5. Documents track karein aur results dekhein", en: "5. Track documents and view results" },
      ],
    },
    {
      titleHi: "13 Filters Kaunse Hain?",
      titleEn: "What Are The 13 Filters?",
      icon: "funnel",
      colorKey: "green",
      filters: [
        { hi: "Category (General, SC, ST, OBC)", en: "Category (General, SC, ST, OBC)" },
        { hi: "Umar (Age)", en: "Age" },
        { hi: "Rajya (State)", en: "State" },
        { hi: "Ling (Gender)", en: "Gender" },
        { hi: "Aay (Income)", en: "Income" },
        { hi: "Shiksha (Education)", en: "Education" },
        { hi: "Rojgar (Employment)", en: "Employment" },
        { hi: "Yojana ka Type (Scheme Type)", en: "Scheme Type" },
        { hi: "Alpsankhyak (Minority)", en: "Minority" },
        { hi: "Divyang (Disability)", en: "Disability" },
        { hi: "Vivah sthiti (Marital Status)", en: "Marital Status" },
        { hi: "Bacche (Children)", en: "Children" },
        { hi: "Parivar ki Aay (Family Income)", en: "Family Income" },
      ],
    },
    {
      titleHi: "Kaun Kaun Si Yojanaayein Hain?",
      titleEn: "What Schemes Are Available?",
      icon: "list",
      colorKey: "saffron",
      schemes: [
        { hi: "PM Yuva Scholarship - ₹10,000 yearly", en: "PM Yuva Scholarship - ₹10,000 yearly" },
        { hi: "Skill Dev Free Laptop - Free laptop for training", en: "Skill Dev Free Laptop - Free laptop for training" },
        { hi: "PM Awas Yojana - Free housing", en: "PM Awas Yojana - Free housing" },
        { hi: "Sukanya Samriddhi - Beti ke liye savings", en: "Sukanya Samriddhi - Savings for daughter" },
        { hi: "Kisan Credit Card - Kisanon ke liye loan", en: "Kisan Credit Card - Loan for farmers" },
        { hi: "PM Kisan Samman Nidhi - ₹6,000 yearly", en: "PM Kisan Samman Nidhi - ₹6,000 yearly" },
        { hi: "PM Mudra Loan - Business ke liye loan", en: "PM Mudra Loan - Loan for business" },
        { hi: "Beti Bachao Beti Padhao - Beti ke liye", en: "Beti Bachao Beti Padhao - For daughter" },
        { hi: "Atal Pension Yojana - Pension scheme", en: "Atal Pension Yojana - Pension scheme" },
        { hi: "PM Jan Dhan Yojana - Free bank account", en: "PM Jan Dhan Yojana - Free bank account" },
        { hi: "Ayushman Bharat - Free health insurance", en: "Ayushman Bharat - Free health insurance" },
        { hi: "PM Ujjwala Yojana - Free gas connection", en: "PM Ujjwala Yojana - Free gas connection" },
        { hi: "PM Rozgar Bima - Accident insurance", en: "PM Rozgar Bima - Accident insurance" },
        { hi: "PM Vishwakarma Yojana - Artisan training", en: "PM Vishwakarma Yojana - Artisan training" },
        { hi: "PM Fasal Bima Yojana - Crop insurance", en: "PM Fasal Bima Yojana - Crop insurance" },
        { hi: "National Literacy Mission - Siksha", en: "National Literacy Mission - Education" },
        { hi: "PM Garib Kalyan Anna Yojana - Muft anaaj", en: "PM Garib Kalyan Anna Yojana - Free grains" },
        { hi: "National Social Assistance - Pension", en: "National Social Assistance - Pension" },
        { hi: "One Nation One Ration Card - Ration", en: "One Nation One Ration Card - Ration" },
        { hi: "National Scholarship Portal - Scholarships", en: "National Scholarship Portal - Scholarships" },
        { hi: "Udyogini Scheme - Mahilaon ke liye loan", en: "Udyogini Scheme - Loan for women" },
        { hi: "Ladli Laxmi Yojana - Beti ke liye", en: "Ladli Laxmi Yojana - For daughter" },
        { hi: "Stand-Up India Loan - SC/ST/Women ke liye", en: "Stand-Up India Loan - For SC/ST/Women" },
      ],
    },
    {
      titleHi: "Documents Tracker Kya Hai?",
      titleEn: "What is Document Tracker?",
      icon: "folder-open",
      colorKey: "navyBlue",
      contentHi: "Ismein aap apne important documents add kar sakte hain - Aadhaar, PAN, Voter ID, Passport, Driving License, Income Certificate, Caste Certificate, Domicile, Ration Card, Bank Passbook, Photos, Marksheets. Har document ka status track kar sakte hain - Active hai ya expire hone wala hai.",
      contentEn: "You can add your important documents - Aadhaar, PAN, Voter ID, Passport, Driving License, Income Certificate, Caste Certificate, Domicile, Ration Card, Bank Passbook, Photos, Marksheets. Track status of each document - whether Active or about to expire.",
    },
    {
      titleHi: "Sarkari Updates Kya Hai?",
      titleEn: "What are Govt Updates?",
      icon: "newspaper",
      colorKey: "green",
      contentHi: "Ismein aapko latest sarkari results, admit cards, answer keys aur cut-off marks milte hain. SSC, RRB, UPSC, IBPS, BPSC, NTA - sab ke updates ek jagah. Official websites pe direct link milta hai.",
      contentEn: "Get latest government results, admit cards, answer keys and cut-off marks. Updates from SSC, RRB, UPSC, IBPS, BPSC, NTA - all in one place. Direct links to official websites.",
    },
    {
      titleHi: "Helpline & Support",
      titleEn: "Helpline & Support",
      icon: "call",
      colorKey: "saffron",
      contentHi: "Kisi bhi samasya ke liye 1800-11-0001 (Toll Free) par call karein. Aap apne nearest CSC (Common Service Center) bhi ja sakte hain. Email: support@labhghar.com",
      contentEn: "For any issues, call 1800-11-0001 (Toll Free). You can also visit your nearest CSC (Common Service Center). Email: support@labhghar.com",
    },
    {
      titleHi: "App Version & Credits",
      titleEn: "App Version & Credits",
      icon: "heart",
      colorKey: "saffron",
      contentHi: "LabhGhar v1.0.0 - Bharat ke nagrik ke liye banaya gaya hai. Sarkari yojanaon ki jaankari sabke liye accessible honi chahiye.",
      contentEn: "LabhGhar v1.0.0 - Made for citizens of India. Government scheme information should be accessible to everyone.",
    },
  ],
};

export default function AppInfoScreen({ navigation }) {
  const { colors } = React.useContext(ThemeContext);
  const { lang } = React.useContext(LanguageContext);

  const colorMap = {
    saffron: colors.saffron,
    navyBlue: colors.navyBlue,
    green: colors.green,
  };

  const getSectionColor = (section) => colorMap[section.colorKey] || colors.saffron;

  return (
    <SafeAreaView edges={['top']} style={[styles.container, { backgroundColor: colors.background }]}>
      <LinearGradient colors={[colors.headerGradientStart, colors.headerGradientEnd]} style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#FFF" />
        </TouchableOpacity>
        <View style={styles.headerContent}>
          <View style={styles.headerIconWrap}>
            <Ionicons name="information-circle" size={40} color="#FFF" />
          </View>
          <Text style={styles.headerTitle}>{lang === "hi" ? "App ki poori jankari" : "Complete App Info"}</Text>
          <Text style={styles.headerSub}>{lang === "hi" ? "LabhGhar ke baare mein sab jaanein" : "Know everything about LabhGhar"}</Text>
        </View>
      </LinearGradient>
      <View style={styles.tricolorStrip}>
        <View style={[styles.stripPart, { backgroundColor: colors.saffron }]} />
        <View style={[styles.stripPart, { backgroundColor: colors.white }]} />
        <View style={[styles.stripPart, { backgroundColor: colors.green }]} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {APP_INFO.sections.map((section, i) => (
          <View key={i} style={[styles.sectionCard, { backgroundColor: colors.card }]}>
            <View style={styles.sectionHeader}>
              <View style={[styles.sectionIconWrap, { backgroundColor: getSectionColor(section) + "15" }]}>
                <Ionicons name={section.icon} size={24} color={getSectionColor(section)} />
              </View>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>
                {lang === "hi" ? section.titleHi : section.titleEn}
              </Text>
            </View>

            {section.contentHi && (
              <Text style={[styles.sectionContent, { color: colors.textSecondary }]}>
                {lang === "hi" ? section.contentHi : section.contentEn}
              </Text>
            )}

            {section.steps && (
              <View style={styles.stepsContainer}>
                {section.steps.map((step, j) => (
                  <View key={j} style={styles.stepRow}>
                    <View style={[styles.stepDot, { backgroundColor: getSectionColor(section) }]} />
                    <Text style={[styles.stepText, { color: colors.textSecondary }]}>
                      {lang === "hi" ? step.hi : step.en}
                    </Text>
                  </View>
                ))}
              </View>
            )}

            {section.filters && (
              <View style={styles.filterGrid}>
                {section.filters.map((filter, j) => (
                  <View key={j} style={[styles.filterTag, { backgroundColor: getSectionColor(section) + "12", borderColor: getSectionColor(section) + "30" }]}>
                    <Text style={[styles.filterTagText, { color: getSectionColor(section) }]}>
                      {lang === "hi" ? filter.hi : filter.en}
                    </Text>
                  </View>
                ))}
              </View>
            )}

            {section.schemes && (
              <View style={styles.schemesList}>
                {section.schemes.map((scheme, j) => (
                  <View key={j} style={styles.schemeRow}>
                    <View style={[styles.schemeDot, { backgroundColor: getSectionColor(section) }]} />
                    <Text style={[styles.schemeText, { color: colors.textSecondary }]}>
                      {lang === "hi" ? scheme.hi : scheme.en}
                    </Text>
                  </View>
                ))}
              </View>
            )}
          </View>
        ))}

        <TouchableOpacity
          style={[styles.legalButton, { backgroundColor: colors.card }]}
          onPress={() => navigation.navigate("PrivacyPolicy")}
        >
          <Ionicons name="shield-checkmark" size={22} color={colors.navyBlue} />
          <Text style={[styles.legalButtonText, { color: colors.text }]}>
            {lang === "hi" ? "गोपनीयता नीति" : "Privacy Policy"}
          </Text>
          <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.legalButton, { backgroundColor: colors.card }]}
          onPress={() => navigation.navigate("TermsConditions")}
        >
          <Ionicons name="document-text" size={22} color={colors.saffron} />
          <Text style={[styles.legalButtonText, { color: colors.text }]}>
            {lang === "hi" ? "नियम और शर्तें" : "Terms & Conditions"}
          </Text>
          <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
        </TouchableOpacity>

        <View style={[styles.footerCard, { backgroundColor: colors.card }]}>
          <Ionicons name="shield-checkmark" size={30} color={colors.saffron} />
          <Text style={[styles.footerText, { color: colors.textSecondary }]}>
            {lang === "hi"
              ? "LabhGhar - Aapki Yojana, Aapka Haq. Sarkari yojanaon ki jaankari ab aapke haath mein."
              : "LabhGhar - Your Scheme, Your Right. Government scheme information now in your hands."}
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingTop: 4, paddingBottom: 30, paddingHorizontal: 24, borderBottomLeftRadius: 30, borderBottomRightRadius: 30 },
  backBtn: { width: 42, height: 42, borderRadius: 14, backgroundColor: "rgba(255,255,255,0.15)", alignItems: "center", justifyContent: "center", marginBottom: 16 },
  headerContent: { alignItems: "center" },
  headerIconWrap: { width: 72, height: 72, borderRadius: 22, backgroundColor: "rgba(255,255,255,0.12)", alignItems: "center", justifyContent: "center", marginBottom: 14 },
  headerTitle: { fontSize: 24, fontWeight: "800", color: "#FFF", textAlign: "center" },
  headerSub: { fontSize: 13, color: "rgba(255,255,255,0.6)", marginTop: 6, textAlign: "center" },

  scrollContent: { padding: 20, paddingBottom: 40 },
  sectionCard: { borderRadius: 18, padding: 20, marginBottom: 16, elevation: 3, shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8 },
  sectionHeader: { flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 14 },
  sectionIconWrap: { width: 44, height: 44, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  sectionTitle: { fontSize: 17, fontWeight: "800", flex: 1, letterSpacing: 0.3 },
  sectionContent: { fontSize: 14, lineHeight: 22, letterSpacing: 0.1 },

  stepsContainer: { gap: 10 },
  stepRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  stepDot: { width: 8, height: 8, borderRadius: 4 },
  stepText: { fontSize: 13, lineHeight: 20, flex: 1 },

  filterGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  filterTag: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 10, borderWidth: 1 },
  filterTagText: { fontSize: 12, fontWeight: "600" },

  schemesList: { gap: 8 },
  schemeRow: { flexDirection: "row", alignItems: "flex-start", gap: 10 },
  schemeDot: { width: 6, height: 6, borderRadius: 3, marginTop: 6 },
  schemeText: { fontSize: 13, lineHeight: 20, flex: 1 },

  footerCard: { borderRadius: 18, padding: 24, alignItems: "center", gap: 12, elevation: 3, shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8, marginTop: 16 },
  footerText: { fontSize: 14, lineHeight: 22, textAlign: "center", letterSpacing: 0.2 },
  legalButton: { flexDirection: "row", alignItems: "center", borderRadius: 14, padding: 16, marginBottom: 12, elevation: 2, shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 4, gap: 12 },
  legalButtonText: { fontSize: 15, fontWeight: "600", flex: 1 },
  tricolorStrip: { flexDirection: "row", height: 24 },
  stripPart: { flex: 1 },
});
