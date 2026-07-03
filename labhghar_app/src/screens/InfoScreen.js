import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { ThemeContext } from "../context/ThemeContext";
import { LanguageContext } from "../context/LanguageContext";

const INFO_DATA = {
  categories: {
    icon: "people",
    gradientKey: "navy",
    items: [
      { icon: "woman", titleHi: "Mahila Yojanaayein", titleEn: "Women Schemes", descHi: "Mahilaon ke liye Beti Bachao, Udyogini, Sukanya Samriddhi aur bhi bahut kuch.", descEn: "Beti Bachao, Udyogini, Sukanya Samriddhi and more for women.", nav: { userGender: "Female" }, count: "4+" },
      { icon: "man", titleHi: "General Varg", titleEn: "General Category", descHi: "Sabhi nagrik ke liye PM Kisan, Mudra Loan, Jan Dhan aur anya.", descEn: "PM Kisan, Mudra Loan, Jan Dhan and more for all citizens.", nav: { userCategory: "General" }, count: "10+" },
      { icon: "leaf", titleHi: "Kisan Yojanaayein", titleEn: "Farmer Schemes", descHi: "PM Kisan Samman Nidhi, Kisan Credit Card, Fasal Bima Yojana.", descEn: "PM Kisan Samman Nidhi, Kisan Credit Card, Fasal Bima Yojana.", nav: { userOccupation: "Farmer" }, count: "3+" },
      { icon: "school", titleHi: "Chhatra Yojanaayein", titleEn: "Student Schemes", descHi: "Scholarship, Free Laptop, PM Yuva Scholarship aur Skill Dev.", descEn: "Scholarship, Free Laptop, PM Yuva Scholarship and Skill Dev.", nav: { userEmployment: "Student" }, count: "4+" },
      { icon: "accessibility", titleHi: "Divyang Yojanaayein", titleEn: "Disability Schemes", descHi: "Divyang nagrikon ke liye vishesh sahayata, pension aur rojgar.", descEn: "Special assistance, pension and employment for differently-abled.", nav: { userDisability: "Yes" }, count: "2+" },
      { icon: "people-circle", titleHi: "Alpsankhyak Yojanaayein", titleEn: "Minority Schemes", descHi: "Alpsankhyak samudaay ke liye scholarship, loan aur training.", descEn: "Scholarship, loan and training for minority communities.", nav: { userMinority: "Yes" }, count: "2+" },
      { icon: "person", titleHi: "Senior Citizen Yojanaayein", titleEn: "Senior Citizen Schemes", descHi: "60+ nagrik ke liye pension, health aur social assistance.", descEn: "Pension, health and social assistance for citizens above 60.", nav: { userAge: 60 }, count: "2+" },
      { icon: "briefcase", titleHi: "Rojgar Yojanaayein", titleEn: "Employment Schemes", descHi: "PM Rozgar Bima, Skill India, Atal Pension.", descEn: "PM Rozgar Bima, Skill India, Atal Pension.", nav: { userEmployment: "Worker" }, count: "3+" },
      { icon: "ribbon", titleHi: "SC Varg Yojanaayein", titleEn: "SC Category Schemes", descHi: "Anusuchit Jati ke liye vishesh scholarship, loan aur rojgar.", descEn: "Special scholarship, loan and employment for Scheduled Castes.", nav: { userCategory: "SC" }, count: "3+" },
      { icon: "ribbon-outline", titleHi: "ST Varg Yojanaayein", titleEn: "ST Category Schemes", descHi: "Anusuchit Janjati ke liye vishesh yojanaayein.", descEn: "Special schemes for Scheduled Tribes.", nav: { userCategory: "ST" }, count: "3+" },
      { icon: "bandage", titleHi: "OBC Varg Yojanaayein", titleEn: "OBC Category Schemes", descHi: "Pichhde Varg ke liye scholarship, loan aur training.", descEn: "Scholarship, loan and training for Other Backward Classes.", nav: { userCategory: "OBC" }, count: "4+" },
    ],
  },
  documents: {
    icon: "document-text",
    gradientKey: "saffron",
    items: [
      { icon: "card", titleHi: "Pehchaan Patra", titleEn: "Identity Proof", descHi: "Aadhaar Card, PAN Card, Voter ID, Passport - yeh sab zaroori hain.", descEn: "Aadhaar Card, PAN Card, Voter ID, Passport - all are essential." },
      { icon: "wallet", titleHi: "Aay Praman Patra", titleEn: "Income Certificate", descHi: "Garib varg ke liye BPL Card, EWS Certificate zaroori hai bahut si yojanaaon mein.", descEn: "BPL Card, EWS Certificate needed for many schemes for economically weaker sections." },
      { icon: "home", titleHi: "Nivas Praman", titleEn: "Address Proof", descHi: "Ration Card, Electricity Bill, Rental Agreement - ghar ke proof ke liye.", descEn: "Ration Card, Electricity Bill, Rental Agreement - for address proof." },
      { icon: "book", titleHi: "Shiksha Praman", titleEn: "Education Certificates", descHi: "Marksheet, Degree Certificate, College Admission Receipt - scholarship ke liye.", descEn: "Marksheet, Degree Certificate, College Admission Receipt - for scholarships." },
      { icon: "camera", titleHi: "Photo", titleEn: "Photographs", descHi: "Passport size photo ki zaroorat hoti hai har form mein. 2-4 copy rakhein.", descEn: "Passport size photos needed in every form. Keep 2-4 copies." },
      { icon: "document-lock", titleHi: "Jaat Praman", titleEn: "Caste Certificate", descHi: "SC/ST/OBC Certificate - aarakshan ki yojanaon ke liye zaroori.", descEn: "SC/ST/OBC Certificate - essential for reservation schemes." },
    ],
  },
  howtoapply: {
    icon: "rocket",
    gradientKey: "green",
    items: [
      { icon: "person-add", titleHi: "Profile Banaayein", titleEn: "Create Profile", descHi: "Sabse pehle apna account banayein ya login karein. Apna naam, umar, category, state aur baaki details bharein.", descEn: "First create your account or login. Fill your name, age, category, state and other details.", tip: "Tip: Sahi details bharo taaki sahi schemes dikhein!", tipEn: "Tip: Fill correct details to see right schemes!" },
      { icon: "search", titleHi: "Yojana Dhundhein", titleEn: "Find Schemes", descHi: "Profile banane ke baad 'Find Schemes' pe click karein. Aapke liye jo bhi schemes eligible hain wo dikhengi.", descEn: "After profile, click 'Find Schemes'. All eligible schemes for you will appear.", tip: "13 filters lagake sahi results paayein!", tipEn: "Use 13 filters for accurate results!" },
      { icon: "checkmark-done-circle", titleHi: "Paatraata Jaanchein", titleEn: "Check Eligibility", descHi: "Har scheme ki eligibility padhein - umar, aay, jaati, shiksha - sab check karein ki aap eligible ho ya nahi.", descEn: "Read eligibility of each scheme - age, income, caste, education - check if you are eligible.", tip: "Sabhi schemes optional hain, koi bhi chun sakte ho!", tipEn: "All schemes are optional, choose any!" },
      { icon: "document-text", titleHi: "Documents Taiyaar", titleEn: "Prepare Documents", descHi: "Aadhaar, Income Certificate, Caste Certificate, Bank Passbook, Photos - sab pehle se ready rakhein.", descEn: "Aadhaar, Income Certificate, Caste Certificate, Bank Passbook, Photos - keep all ready beforehand.", tip: "Document Tracker mein apne papers save karo!", tipEn: "Save your papers in Document Tracker!" },
      { icon: "globe", titleHi: "Online Aavedan", titleEn: "Apply Online", descHi: "Adhiktar schemes ka aavedan online hota hai - UMANG, scholarships.gov.in, SSC, IBPS websites par jaayein.", descEn: "Most schemes are applied online - visit UMANG, scholarships.gov.in, SSC, IBPS websites.", tip: "Sarkari Updates section mein latest links milenge!", tipEn: "Find latest links in Govt Updates section!" },
      { icon: "call", titleHi: "Madad Lein", titleEn: "Get Help", descHi: "Koi problem aaye toh 1800-11-0001 (Toll Free) par call karein ya apne nearest CSC center jaayein.", descEn: "If any issue, call 1800-11-0001 (Toll Free) or visit your nearest CSC center.", tip: "Toll Free number hamesha kaam aata hai!", tipEn: "Toll Free number is always helpful!" },
      { icon: "trophy", titleHi: "Labh Lein!", titleEn: "Get Benefits!", descHi: "Application ke baad status check karein. Approved hone pe sarkari yojana ka poora faayda uthayein!", descEn: "Check status after application. Once approved, enjoy full benefits of government scheme!", tip: "Har scheme ka status track karte raho!", tipEn: "Keep tracking status of every scheme!" },
    ],
  },
};

export default function InfoScreen({ route, navigation }) {
  const { colors } = React.useContext(ThemeContext);
  const { lang } = React.useContext(LanguageContext);
  const type = route.params?.type || "categories";
  const data = INFO_DATA[type];

  const gradientMap = {
    navy: [colors.navyBlue, colors.headerGradientEnd],
    saffron: [colors.saffron, colors.headerGradientEnd],
    green: [colors.green, colors.headerGradientEnd],
  };
  const gradient = gradientMap[data.gradientKey] || gradientMap.navy;

  const getTitle = () => {
    if (type === "categories") return lang === "hi" ? "Sabhi Varg" : "All Categories";
    if (type === "documents") return lang === "hi" ? "Zaroori Dastaavez" : "Required Documents";
    return lang === "hi" ? "Aavedan Kaise Karein" : "How to Apply";
  };

  return (
    <SafeAreaView edges={['top']} style={[styles.container, { backgroundColor: colors.background }]}>
      <LinearGradient colors={gradient} style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#FFF" />
        </TouchableOpacity>
        <Ionicons name={data.icon} size={40} color="#FFF" />
        <Text style={styles.headerTitle}>{getTitle()}</Text>
      </LinearGradient>
      <View style={styles.tricolorStrip}>
        <View style={[styles.stripPart, { backgroundColor: colors.saffron }]} />
        <View style={[styles.stripPart, { backgroundColor: colors.white }]} />
        <View style={[styles.stripPart, { backgroundColor: colors.green }]} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {type === "documents" && (
          <TouchableOpacity
            style={[styles.trackBtn, { backgroundColor: gradient[0] }]}
            activeOpacity={0.8}
            onPress={() => navigation.navigate("DocumentTracker")}
          >
            <Ionicons name="folder-open" size={22} color="#FFF" />
            <Text style={styles.trackBtnText}>{lang === "hi" ? "Apne Documents Track Karein" : "Track Your Documents"}</Text>
            <Ionicons name="arrow-forward" size={20} color="#FFF" />
          </TouchableOpacity>
        )}
        {type === "howtoapply" ? (
          <View style={styles.timelineContainer}>
            {data.items.map((item, i) => {
              const stepColors = ["#FF6B6B", "#4ECDC4", "#45B7D1", "#96CEB4", "#FFEAA7", "#DDA0DD", "#4FACFE"];
              const stepColor = stepColors[i % stepColors.length];
              const isLast = i === data.items.length - 1;
              return (
                <View key={i} style={styles.timelineRow}>
                  <View style={styles.timelineLeft}>
                    <View style={[styles.stepCircle, { backgroundColor: stepColor }]}>
                      <Text style={styles.stepNumber}>{i + 1}</Text>
                    </View>
                    {!isLast && <View style={[styles.timelineLine, { backgroundColor: stepColor + "40" }]} />}
                  </View>
                  <View style={[styles.timelineCard, { backgroundColor: colors.card, borderLeftColor: stepColor }]}>
                    <View style={[styles.timelineIconWrap, { backgroundColor: stepColor + "15" }]}>
                      <Ionicons name={item.icon} size={24} color={stepColor} />
                    </View>
                    <Text style={[styles.timelineTitle, { color: colors.text }]}>
                      {lang === "hi" ? item.titleHi : item.titleEn}
                    </Text>
                    <Text style={[styles.timelineDesc, { color: colors.textSecondary }]}>
                      {lang === "hi" ? item.descHi : item.descEn}
                    </Text>
                    {item.tip && (
                      <View style={[styles.tipBox, { backgroundColor: stepColor + "10", borderLeftColor: stepColor }]}>
                        <Ionicons name="bulb" size={14} color={stepColor} />
                        <Text style={[styles.tipText, { color: stepColor }]}>{lang === "hi" ? item.tip : item.tipEn}</Text>
                      </View>
                    )}
                  </View>
                </View>
              );
            })}
          </View>
        ) : (
          data.items.map((item, i) => (
          <TouchableOpacity
            key={i}
            style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}
            activeOpacity={0.7}
            onPress={() => {
              if (type === "categories" && item.nav) {
                navigation.navigate("SchemeList", {
                  userName: "User",
                  userCategory: item.nav.userCategory || "",
                  userGender: item.nav.userGender || "All",
                  userOccupation: item.nav.userOccupation || "Any",
                  userEmployment: item.nav.userEmployment || "",
                  userDisability: item.nav.userDisability || "No",
                  userMinority: item.nav.userMinority || "No",
                  userAge: item.nav.userAge || 0,
                });
              }
            }}
          >
            <View style={[styles.cardIconWrap, { backgroundColor: gradient[0] + "20" }]}>
              <Ionicons name={item.icon} size={24} color={gradient[0]} />
            </View>
            <View style={styles.cardContent}>
              <View style={styles.cardTitleRow}>
                <Text style={[styles.cardTitle, { color: colors.text }]}>
                  {lang === "hi" ? item.titleHi : item.titleEn}
                </Text>
                {item.count && (
                  <View style={[styles.countBadge, { backgroundColor: gradient[0] + "20" }]}>
                    <Text style={[styles.countText, { color: gradient[0] }]}>{item.count}</Text>
                  </View>
                )}
              </View>
              <Text style={[styles.cardDesc, { color: colors.textSecondary }]}>
                {lang === "hi" ? item.descHi : item.descEn}
              </Text>
              {type === "categories" && item.nav && (
                <View style={styles.cardAction}>
                  <Text style={[styles.cardActionText, { color: gradient[0] }]}>
                    {lang === "hi" ? "Yojanaayein dekhein →" : "View Schemes →"}
                  </Text>
                </View>
              )}
            </View>
          </TouchableOpacity>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f5f6fa" },
  header: {
    paddingTop: 4,
    paddingBottom: 28,
    paddingHorizontal: 24,
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  backBtn: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: "800",
    color: "#FFF",
    flex: 1,
    letterSpacing: 0.5,
  },
  scrollContent: {
    padding: 20,
    gap: 14,
    paddingBottom: 40,
  },
  trackBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 18,
    borderRadius: 18,
    gap: 10,
    marginBottom: 6,
    elevation: 5,
  },
  trackBtnText: {
    color: "#FFF",
    fontSize: 16,
    fontWeight: "700",
    flex: 1,
  },
  card: {
    flexDirection: "row",
    borderRadius: 18,
    padding: 18,
    borderWidth: 0.5,
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    gap: 14,
    alignItems: "flex-start",
  },
  cardIconWrap: {
    width: 52,
    height: 52,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  cardContent: { flex: 1 },
  cardTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 6,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: "700",
    flex: 1,
    letterSpacing: 0.3,
  },
  countBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  countText: {
    fontSize: 11,
    fontWeight: "800",
  },
  cardDesc: {
    fontSize: 13,
    lineHeight: 20,
    letterSpacing: 0.1,
  },
  cardAction: {
    marginTop: 10,
  },
  cardActionText: {
    fontSize: 13,
    fontWeight: "700",
    letterSpacing: 0.3,
  },
  timelineContainer: {
    gap: 0,
    paddingBottom: 10,
  },
  timelineRow: {
    flexDirection: "row",
    gap: 14,
  },
  timelineLeft: {
    alignItems: "center",
    width: 44,
  },
  stepCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    elevation: 4,
  },
  stepNumber: {
    color: "#FFF",
    fontSize: 17,
    fontWeight: "800",
  },
  timelineLine: {
    width: 3,
    flex: 1,
    minHeight: 24,
    borderRadius: 2,
  },
  timelineCard: {
    flex: 1,
    borderRadius: 18,
    padding: 18,
    borderLeftWidth: 4,
    marginBottom: 14,
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
  },
  timelineIconWrap: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  timelineTitle: {
    fontSize: 16,
    fontWeight: "800",
    marginBottom: 6,
    letterSpacing: 0.3,
  },
  timelineDesc: {
    fontSize: 13,
    lineHeight: 21,
    marginBottom: 12,
    letterSpacing: 0.1,
  },
  tipBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 12,
    borderRadius: 12,
    borderLeftWidth: 3,
  },
  tipText: {
    fontSize: 12,
    fontWeight: "600",
    flex: 1,
    lineHeight: 18,
    letterSpacing: 0.2,
  },
  tricolorStrip: { flexDirection: "row", height: 24 },
  stripPart: { flex: 1 },
});
