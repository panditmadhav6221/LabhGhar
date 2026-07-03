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
    titleHi: "Humari Soch",
    titleEn: "Our Commitment",
    icon: "shield-checkmark",
    contentHi: "LabhGhar mein aapki privacy ka poora khayal rakha jaata hai. Hum aapka data surakshit rakhte hain aur kisi third party ko nahi dete.",
    contentEn: "At LabhGhar, your privacy is our top priority. We keep your data secure and never share it with any third party.",
  },
  {
    titleHi: "Hum Kya Data Lehte Hain",
    titleEn: "What Data We Collect",
    icon: "document-text",
    contentHi: "Hum sirf woh data lehte hain jo scheme dikhane ke liye zaroori hai:\n\n1. Naam, email, phone (sirf account banane ke liye)\n2. Umar, category, rajya (schemes filter karne ke liye)\n3. Profile ki baaki jaankari (gender, income, education wagera)\n\nHum koi bhi sensitive jaankari nahi lete jaise Aadhaar number, PAN, bank details.",
    contentEn: "We only collect the data necessary to show you relevant schemes:\n\n1. Name, email, phone (only for account creation)\n2. Age, category, state (for filtering schemes)\n3. Other profile info (gender, income, education etc.)\n\nWe do not collect any sensitive information like Aadhaar number, PAN, bank details.",
  },
  {
    titleHi: "Data Kahan Use Hota Hai",
    titleEn: "How We Use Your Data",
    icon: "analytics",
    contentHi: "Aapka data sirf in kaamon ke liye use hota hai:\n\n1. Aapke liye sahi schemes dikhane ke liye\n2. Aapke account ko manage karne ke liye\n3. Aapko scheme ki notification bhejne ke liye\n\nHum aapka data kabhi bechte nahi ya share nahi karte.",
    contentEn: "Your data is used only for:\n\n1. Showing you relevant schemes\n2. Managing your account\n3. Sending you scheme notifications\n\nWe never sell or share your data with anyone.",
  },
  {
    titleHi: "Data Suraksha",
    titleEn: "Data Security",
    icon: "lock-closed",
    contentHi: "Hum aapke data ko surakshit rakhne ke liye ye karte hain:\n\n1. Encrypted connection (SSL/TLS)\n2. Password hash hota hai (plain text nahi hota)\n3. Server pe secure database use hota hai\n4. Sirf authorized log hi data dekh sakte hain",
    contentEn: "We protect your data with:\n\n1. Encrypted connections (SSL/TLS)\n2. Passwords are hashed (never stored as plain text)\n3. Secure database on the server\n4. Only authorized personnel can access data",
  },
  {
    titleHi: "Third Party Sharing",
    titleEn: "Third Party Sharing",
    icon: "people",
    contentHi: "Hum aapka data kisi third party ke saath share nahi karte. Sirf Supabase (humara database provider) ke paas data hota hai jo woh bhi secure rakhta hai.\n\nHum Google Analytics ya koi tracking tool nahi use karte.",
    contentEn: "We do not share your data with any third party. Only Supabase (our database provider) stores the data securely.\n\nWe do not use Google Analytics or any tracking tools.",
  },
  {
    titleHi: "Cookies",
    titleEn: "Cookies & Local Storage",
    icon: "finger-print",
    contentHi: "Hum cookies nahi use karte. Hum sirf local storage mein aapka token aur preferences store karte hain jo sirf aapke phone mein rehte hain.",
    contentEn: "We do not use cookies. We only store your token and preferences in local storage, which stays on your phone only.",
  },
  {
    titleHi: "Aapke Rights",
    titleEn: "Your Rights",
    icon: "checkmark-circle",
    contentHi: "Aapke paas ye rights hain:\n\n1. Apna data dekhne ka haq hai\n2. Account delete karne ka haq hai\n3. Profile update karne ka haq hai\n4. Data download karne ka haq hai\n\nYe sab karne ke liye humse contact karein.",
    contentEn: "You have the following rights:\n\n1. Right to view your data\n2. Right to delete your account\n3. Right to update your profile\n4. Right to download your data\n\nContact us to exercise these rights.",
  },
  {
    titleHi: "Children's Privacy",
    titleEn: "Children's Privacy",
    icon: "people-outline",
    contentHi: "Ye app 13 saal se zyada umar ke logon ke liye hai. Agar koi 13 saal se kam ka hai toh usse apne parent ke saath account banana chahiye.",
    contentEn: "This app is intended for users above 13 years of age. If you are under 13, please create an account with your parent or guardian.",
  },
  {
    titleHi: "Policy Badalne Ka Haq",
    titleEn: "Policy Updates",
    icon: "refresh",
    contentHi: "Hum kabhi kabhi privacy policy update karte hain. Agar bada change hoga toh hum aapko app ke andar batayenge. Isliye app regularly update karte rahiye.",
    contentEn: "We may update our privacy policy from time to time. If there are significant changes, we will notify you through the app. Please keep your app updated.",
  },
  {
    titleHi: "Humse Sampark Karein",
    titleEn: "Contact Us",
    icon: "mail",
    contentHi: "Privacy policy ke baare mein koi sawaal ho toh humse contact karein:\n\nEmail: privacy@labhghar.com\nPhone: 1800-11-0001 (Toll Free)\n\nHum 48 ghante ke andar jawaab denge.",
    contentEn: "If you have any questions about our privacy policy, please contact us:\n\nEmail: privacy@labhghar.com\nPhone: 1800-11-0001 (Toll Free)\n\nWe will respond within 48 hours.",
  },
];

export default function PrivacyPolicyScreen({ navigation }) {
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
            <Ionicons name="shield-checkmark" size={40} color="#FFF" />
          </View>
          <Text style={styles.headerTitle}>
            {lang === "hi" ? "गोपनीयता नीति" : "Privacy Policy"}
          </Text>
          <Text style={styles.headerSub}>
            {lang === "hi" ? "आपकी जानकारी हमारी जिम्मेदारी" : "Your Data, Our Responsibility"}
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
              <View style={[styles.sectionIconWrap, { backgroundColor: colors.navyBlue + "15" }]}>
                <Ionicons name={section.icon} size={22} color={colors.navyBlue} />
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
          <Ionicons name="heart" size={28} color={colors.saffron} />
          <Text style={[styles.footerText, { color: colors.textSecondary }]}>
            {lang === "hi"
              ? "Aapki suraksha hamari zimmedaari hai. LabhGhar par aapka data surakshit hai."
              : "Your safety is our responsibility. Your data is secure on LabhGhar."}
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
