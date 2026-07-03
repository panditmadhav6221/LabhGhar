import React, { useContext } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { ThemeContext } from "../context/ThemeContext";
import { LanguageContext } from "../context/LanguageContext";

const SECTIONS = [
  {
    titleHi: "LabhGhar Kya Hai",
    titleEn: "About LabhGhar",
    icon: "information-circle",
    contentHi: "LabhGhar ek sarkari yojana ki jaankari dene wali app hai. Ismein aapko central aur state government ki schemes ki poori jaankari milti hai. Hum sirf jaankari dete hain, koi scheme apply karne ka kaam nahi karte.",
    contentEn: "LabhGhar is an information platform for government schemes. You get complete details about central and state government schemes. We only provide information; we do not process any scheme applications.",
  },
  {
    titleHi: "Kya Hum Nahi Karte",
    titleEn: "What We Do NOT Do",
    icon: "close-circle",
    contentHi: "LabhGhar ye kaam nahi karta:\n\n1. Sarkari schemes ke liye apply nahi karta\n2. Koi form fill nahi karta aapki jagah\n3. Koi paisa nahi leta kisi se\n4. Koi asurwaad ya guarantee nahi deta\n\nHum sirf jaankari ka ek zariya hain.",
    contentEn: "LabhGhar does NOT:\n\n1. Apply for government schemes on your behalf\n2. Fill any forms for you\n3. Charge any money from anyone\n4. Provide any insurance or guarantees\n\nWe are just a source of information.",
  },
  {
    titleHi: "Jaankari ki Satyata",
    titleEn: "Information Accuracy",
    icon: "checkmark-circle",
    contentHi: "Humari team sarkari websites se jaankari leti hai aur update karti hai. Lekin kabhi kabhi schemes ke rules badal jaate hain. Isliye hamesha official website pe jaake confirm karein. Hum galat jaankari ke liye zimmedaar nahi hain.",
    contentEn: "Our team collects information from government websites and updates regularly. However, scheme rules may change sometimes. Always verify on the official website. We are not responsible for any incorrect information.",
  },
  {
    titleHi: "Aapki Zimmedaari",
    titleEn: "Your Responsibilities",
    icon: "person",
    contentHi: "Jab aap LabhGhar use karte hain toh aap ye maan rahe hain:\n\n1. Aapki umar 13 saal se zyada hai\n2. Aap sahi jaankari dete hain\n3. Aap kisi dusre ka account nahi use karte\n4. Aap app ka galat istemaal nahi karte\n5. Aap scheme ki official website pe jaake apply karte hain",
    contentEn: "By using LabhGhar, you agree that:\n\n1. You are above 13 years of age\n2. You provide accurate information\n3. You do not use someone else's account\n4. You do not misuse the app\n5. You apply through the official scheme website",
  },
  {
    titleHi: "Intellectual Property",
    titleEn: "Intellectual Property",
    icon: "document-lock",
    contentHi: "LabhGhar ka design, logo, code aur content humari property hai. Aap ise copy, modify ya distribute nahi kar sakte bina hamari ijazat ke.\n\nSarkari schemes ki jaankari sarkari websites se li gayi hai aur public domain mein hai.",
    contentEn: "LabhGhar's design, logo, code and content are our property. You cannot copy, modify or distribute without our permission.\n\nGovernment scheme information is taken from official websites and is in the public domain.",
  },
  {
    titleHi: "Limitation of Liability",
    titleEn: "Limitation of Liability",
    icon: "warning",
    contentHi: "LabhGhar ki jaankari par aap bharosa karke koi bhi faisla lete hain toh aapki apni zimmedaari hai. Hum iske liye zimmedaar nahi hain.\n\nAgar kisi scheme ke liye apply karne pe koi nuksan hota hai toh hum uske liye zimmedaar nahi hain.",
    contentEn: "Any decisions you make based on LabhGhar's information are your own responsibility. We are not liable for the same.\n\nWe are not responsible for any loss arising from applying to any scheme.",
  },
  {
    titleHi: "Service Availability",
    titleEn: "Service Availability",
    icon: "wifi",
    contentHi: "Hum hamesha app chalu rakhne ki koshish karte hain, lekin kabhi kabhi maintenance ya technical samasya ki wajah se app band ho sakta hai. Hum iski guarantee nahi dete ki app hamesha chalega.",
    contentEn: "We try to keep the app running always, but it may occasionally be unavailable due to maintenance or technical issues. We do not guarantee uninterrupted service.",
  },
  {
    titleHi: "External Links",
    titleEn: "External Links",
    icon: "link",
    contentHi: "LabhGhar mein sarkari websites ke links hote hain. Jab aap un links pe click karte hain toh aap sarkari website pe jaate hain. Un websites ki apni privacy policy aur rules hote hain. Hum unki zimmedaari nahi lete.",
    contentEn: "LabhGhar contains links to government websites. When you click these links, you visit those websites which have their own privacy policies and terms. We are not responsible for them.",
  },
  {
    titleHi: "Account Cancel",
    titleEn: "Account Termination",
    icon: "trash",
    contentHi: "Aap kabhi bhi apna account delete kar sakte hain. Hum aapka data delete kar denge. Agar humein lage ki koi account galat tarike se use ho raha hai toh hum bhi band kar sakte hain.",
    contentEn: "You can delete your account anytime. We will delete your data. If we find any account being misused, we may terminate it as well.",
  },
  {
    titleHi: "Terms Badalne Ka Haq",
    titleEn: "Changes to Terms",
    icon: "refresh",
    contentHi: "Hum kabhi kabhi terms and conditions update karte hain. Agar bada change hoga toh hum aapko app ke andar batayenge. App use karte rahne ka matlab hai aap naye terms se sehmat hain.",
    contentEn: "We may update these terms and conditions occasionally. For significant changes, we will notify you through the app. Continued use of the app means you agree to the updated terms.",
  },
  {
    titleHi: "Governing Law",
    titleEn: "Governing Law",
    icon: "school",
    contentHi: "Ye terms Bharat ke laws ke according chalenge. Koi bhi vivad Bharat ke courts mein solve hoga.",
    contentEn: "These terms are governed by the laws of India. Any disputes will be resolved in Indian courts.",
  },
  {
    titleHi: "Humse Sampark Karein",
    titleEn: "Contact Us",
    icon: "mail",
    contentHi: "Terms and conditions ke baare mein koi sawaal ho toh humse contact karein:\n\nEmail: legal@labhghar.com\nPhone: 1800-11-0001 (Toll Free)",
    contentEn: "If you have any questions about these terms, please contact us:\n\nEmail: legal@labhghar.com\nPhone: 1800-11-0001 (Toll Free)",
  },
];

export default function TermsConditionsScreen({ navigation }) {
  const { colors } = useContext(ThemeContext);
  const { lang } = useContext(LanguageContext);

  return (
    <SafeAreaView edges={['top']} style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Tricolor Strip */}
      <View style={styles.tricolorStrip}>
        <View style={[styles.stripPart, { backgroundColor: colors.saffron }]} />
        <View style={[styles.stripPart, { backgroundColor: colors.white }]} />
        <View style={[styles.stripPart, { backgroundColor: colors.green }]} />
      </View>
      <LinearGradient
        colors={[colors.headerGradientStart, colors.headerGradientEnd]}
        style={styles.header}
      >
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#FFF" />
        </TouchableOpacity>
        <View style={styles.headerContent}>
          <View style={[styles.headerIconWrap, { backgroundColor: "rgba(255,255,255,0.12)" }]}>
            <Ionicons name="document-text" size={40} color="#FFF" />
          </View>
          <Text style={styles.headerTitle}>
            {lang === "hi" ? "नियम और शर्तें" : "Terms & Conditions"}
          </Text>
          <Text style={styles.headerSub}>
            {lang === "hi" ? "LabhGhar use karne ke niyam" : "Rules for using LabhGhar"}
          </Text>
        </View>
      </LinearGradient>
      <View style={styles.tricolorStrip}>
        <View style={[styles.stripPart, { backgroundColor: colors.saffron }]} />
        <View style={[styles.stripPart, { backgroundColor: colors.white }]} />
        <View style={[styles.stripPart, { backgroundColor: colors.green }]} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {SECTIONS.map((section, i) => (
          <View key={i} style={[styles.sectionCard, { backgroundColor: colors.card }]}>
            <View style={styles.sectionHeader}>
              <View style={[styles.sectionIconWrap, { backgroundColor: colors.saffron + "15" }]}>
                <Ionicons name={section.icon} size={22} color={colors.saffron} />
              </View>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>
                {lang === "hi" ? section.titleHi : section.titleEn}
              </Text>
            </View>
            <Text style={[styles.sectionContent, { color: colors.textSecondary }]}>
              {lang === "hi" ? section.contentHi : section.contentEn}
            </Text>
          </View>
        ))}

        <View style={[styles.footerCard, { backgroundColor: colors.card }]}>
          <Ionicons name="shield-checkmark" size={28} color={colors.green} />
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
  headerIconWrap: { width: 72, height: 72, borderRadius: 22, alignItems: "center", justifyContent: "center", marginBottom: 14 },
  headerTitle: { fontSize: 24, fontWeight: "800", color: "#FFF", textAlign: "center" },
  headerSub: { fontSize: 13, color: "rgba(255,255,255,0.6)", marginTop: 6, textAlign: "center" },

  scrollContent: { padding: 20, paddingBottom: 40 },
  sectionCard: { borderRadius: 18, padding: 20, marginBottom: 16, elevation: 3, shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8 },
  sectionHeader: { flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 14 },
  sectionIconWrap: { width: 44, height: 44, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  sectionTitle: { fontSize: 17, fontWeight: "800", flex: 1, letterSpacing: 0.3 },
  sectionContent: { fontSize: 14, lineHeight: 22, letterSpacing: 0.1 },

  footerCard: { borderRadius: 18, padding: 24, alignItems: "center", gap: 12, elevation: 3, shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8, marginTop: 4 },
  footerText: { fontSize: 14, lineHeight: 22, textAlign: "center", letterSpacing: 0.2 },
  tricolorStrip: { flexDirection: "row", height: 24 },
  stripPart: { flex: 1 },
});
