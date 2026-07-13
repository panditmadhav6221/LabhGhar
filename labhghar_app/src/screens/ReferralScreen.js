import React, { useState, useEffect, useContext } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  Share,
  Alert,
  Clipboard,
  Dimensions,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { ThemeContext } from "../context/ThemeContext";
import { LanguageContext } from "../context/LanguageContext";
import { AuthContext } from "../context/AuthContext";
import { getReferral } from "../api/client";

const { width } = Dimensions.get("window");

const MILESTONES = [
  { referrals: 1, reward: "Premium Access 1 Week", rewardHi: "Premium 1 Saptah", icon: "star" },
  { referrals: 5, reward: "Premium Access 1 Month", rewardHi: "Premium 1 Mahina", icon: "trophy" },
  { referrals: 10, reward: "Premium Access 3 Months", rewardHi: "Premium 3 Mahine", icon: "ribbon" },
];

const HOW_IT_WORKS = [
  { step: 1, icon: "share-social", titleEn: "Share Code", titleHi: "Code Share Karein", descEn: "Share your referral code with friends", descHi: "Apna referral code doston ke sath share karein" },
  { step: 2, icon: "person-add", titleEn: "Friend Joins", titleHi: "Dost Judta Hai", descEn: "Your friend downloads & signs up", descHi: "Aapka dost app download karke sign up karta hai" },
  { step: 3, icon: "gift", titleEn: "Earn Reward", titleHi: "Inaam Kamayein", descEn: "Both of you earn premium rewards", descHi: "Dono ko premium inaam milta hai" },
];

export default function ReferralScreen({ navigation }) {
  const { colors } = useContext(ThemeContext);
  const { lang } = useContext(LanguageContext);
  const { token } = useContext(AuthContext);
  const [referralCode, setReferralCode] = useState("LABH" + Math.random().toString(36).substring(2, 8).toUpperCase());
  const [referralCount, setReferralCount] = useState(0);
  const [rewards, setRewards] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadReferralData(); }, []);

  const loadReferralData = async () => {
    try {
      setLoading(true);
      const data = await getReferral(token);
      setReferralCode(data.referral_code || "LABH" + Math.random().toString(36).substring(2, 8).toUpperCase());
      setReferralCount(data.referral_count || 0);
      setRewards(data.rewards || []);
    } catch (e) {
      console.log("Load referral error:", e);
      try {
        const code = await AsyncStorage.getItem("referralCode");
        const count = await AsyncStorage.getItem("referralCount");
        if (code) setReferralCode(code);
        else await AsyncStorage.setItem("referralCode", referralCode);
        if (count) {
          const parsedCount = parseInt(count);
          setReferralCount(parsedCount);
          const r = [];
          for (let i = 1; i <= parsedCount; i++) {
            r.push({ id: i, reward: "Premium Access 1 Week", status: "Claimed" });
          }
          setRewards(r);
        }
      } catch (e2) {}
    } finally {
      setLoading(false);
    }
  };

  const handleShare = async () => {
    try {
      await Share.share({
        message: "Join LabhGhar - India's #1 Government Schemes App!\n\nUse my referral code: " + referralCode + "\nDownload: https://play.google.com/store/apps/details?id=com.labhghar.app",
      });
      const newCount = referralCount + 1;
      setReferralCount(newCount);
      await AsyncStorage.setItem("referralCount", newCount.toString());
      const updatedRewards = [...rewards, { id: newCount, reward: "Premium Access 1 Week", status: "Pending" }];
      setRewards(updatedRewards);
    } catch (e) {}
  };

  const handleShareVia = async (platform) => {
    try {
      const message = "Join LabhGhar - India's #1 Government Schemes App!\n\nUse my referral code: " + referralCode + "\nDownload: https://play.google.com/store/apps/details?id=com.labhghar.app";
      await Share.share({ message });
    } catch (e) {}
  };

  const copyCode = () => {
    Clipboard.setString(referralCode);
    Alert.alert(
      lang === "hi" ? "Code Copied" : "Code Copied",
      lang === "hi" ? "Referral code clipboard par copy ho gaya" : "Referral code copied to clipboard"
    );
  };

  const getMilestoneStatus = (milestone) => {
    return referralCount >= milestone.referrals ? "completed" : "locked";
  };

  const getCurrentMilestone = () => {
    for (let i = MILESTONES.length - 1; i >= 0; i--) {
      if (referralCount >= MILESTONES[i].referrals) return MILESTONES[i];
    }
    return null;
  };

  const getNextMilestone = () => {
    for (let i = 0; i < MILESTONES.length; i++) {
      if (referralCount < MILESTONES[i].referrals) return MILESTONES[i];
    }
    return null;
  };

  const currentMilestone = getCurrentMilestone();
  const nextMilestone = getNextMilestone();

  return (
    <SafeAreaView edges={["top"]} style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar barStyle="light-content" backgroundColor={colors.navyBlue} />

      <View style={styles.tricolorStrip}>
        <View style={[styles.stripPart, { backgroundColor: colors.saffron }]} />
        <View style={[styles.stripPart, { backgroundColor: colors.white || "#FFFFFF" }]} />
        <View style={[styles.stripPart, { backgroundColor: colors.green }]} />
      </View>

      <LinearGradient colors={[colors.headerGradientStart, colors.headerGradientEnd]} style={styles.header}>
        <View style={styles.headerRow}>
          <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={22} color="#FFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{lang === "hi" ? "Refer & Earn" : "Refer & Earn"}</Text>
          <View style={{ width: 40 }} />
        </View>
      </LinearGradient>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <LinearGradient colors={[colors.navyBlue, colors.primary || "#000080", colors.saffron]} style={styles.heroCard}>
          <View style={styles.heroIconWrap}>
            <Ionicons name="people" size={36} color="#FFF" />
          </View>
          <Text style={styles.heroTitle}>{lang === "hi" ? "Doston Ko Refer Karein" : "Refer Friends & Earn"}</Text>
          <Text style={styles.heroSubtitle}>{lang === "hi" ? "Har referral par inaam paayein" : "Get rewards for every referral"}</Text>
        </LinearGradient>

        <View style={[styles.codeCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.codeLabel, { color: colors.textSecondary }]}>
            {lang === "hi" ? "Aapka Referral Code" : "Your Referral Code"}
          </Text>
          <View style={styles.codeRow}>
            <View style={[styles.codeBox, { backgroundColor: colors.navyBlue + "10", borderColor: colors.navyBlue + "30" }]}>
              <Text style={[styles.codeText, { color: colors.navyBlue }]}>{referralCode}</Text>
            </View>
            <TouchableOpacity style={[styles.copyBtn, { backgroundColor: colors.navyBlue }]} onPress={copyCode} activeOpacity={0.7}>
              <Ionicons name="copy" size={18} color="#FFF" />
              <Text style={styles.copyBtnText}>{lang === "hi" ? "Copy" : "Copy"}</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.statsRow}>
          <View style={[styles.statBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Ionicons name="people" size={22} color={colors.navyBlue} />
            <Text style={[styles.statValue, { color: colors.navyBlue }]}>{referralCount}</Text>
            <Text style={[styles.statLabel, { color: colors.textMuted }]}>{lang === "hi" ? "Total Referrals" : "Total Referrals"}</Text>
          </View>
          <View style={[styles.statBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Ionicons name="gift" size={22} color={colors.green} />
            <Text style={[styles.statValue, { color: colors.green }]}>{rewards.length}</Text>
            <Text style={[styles.statLabel, { color: colors.textMuted }]}>{lang === "hi" ? "Inaam Kamaye" : "Rewards Earned"}</Text>
          </View>
          <View style={[styles.statBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Ionicons name={currentMilestone ? "trophy" : "lock-closed"} size={22} color={colors.saffron} />
            <Text style={[styles.statValue, { color: colors.saffron }]} numberOfLines={1}>
              {currentMilestone ? currentMilestone.reward.split(" ").slice(0, 2).join(" ") : "---"}
            </Text>
            <Text style={[styles.statLabel, { color: colors.textMuted }]}>{lang === "hi" ? "Vartaman Inaam" : "Current Reward"}</Text>
          </View>
        </View>

        {nextMilestone && (
          <View style={[styles.progressCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={styles.progressHeader}>
              <Ionicons name="flag" size={18} color={colors.saffron} />
              <Text style={[styles.progressTitle, { color: colors.text }]}>{lang === "hi" ? "Agla Inaam" : "Next Reward"}</Text>
            </View>
            <Text style={[styles.progressReward, { color: colors.saffron }]}>{nextMilestone.reward}</Text>
            <View style={styles.progressBarBg}>
              <View style={[styles.progressBarFill, { backgroundColor: colors.saffron, width: Math.min((referralCount / nextMilestone.referrals) * 100, 100) + "%" }]} />
            </View>
            <Text style={[styles.progressText, { color: colors.textSecondary }]}>
              {referralCount} / {nextMilestone.referrals} {lang === "hi" ? "Referrals" : "Referrals"}
            </Text>
          </View>
        )}

        <View style={styles.shareSection}>
          <TouchableOpacity style={[styles.shareBtn, { backgroundColor: colors.navyBlue }]} onPress={handleShare} activeOpacity={0.8}>
            <Ionicons name="share-social" size={20} color="#FFF" />
            <Text style={styles.shareBtnText}>{lang === "hi" ? "Referral Share Karein" : "Share Referral"}</Text>
          </TouchableOpacity>

          <View style={styles.sharePlatforms}>
            <TouchableOpacity style={[styles.platformBtn, { backgroundColor: "#25D366" }]} onPress={() => handleShareVia("whatsapp")} activeOpacity={0.7}>
              <Ionicons name="logo-whatsapp" size={20} color="#FFF" />
              <Text style={styles.platformText}>WhatsApp</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.platformBtn, { backgroundColor: "#0088CC" }]} onPress={() => handleShareVia("telegram")} activeOpacity={0.7}>
              <Ionicons name="paper-plane" size={20} color="#FFF" />
              <Text style={styles.platformText}>Telegram</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.platformBtn, { backgroundColor: "#FF6B35" }]} onPress={() => handleShareVia("sms")} activeOpacity={0.7}>
              <Ionicons name="chatbubble-ellipses" size={20} color="#FFF" />
              <Text style={styles.platformText}>SMS</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.sectionHeader}>
          <View style={styles.sectionTitleRow}>
            <View style={[styles.sectionDot, { backgroundColor: colors.saffron }]} />
            <Text style={[styles.sectionTitle, { color: colors.text }]}>{lang === "hi" ? "Kaise Kaam Karta Hai" : "How It Works"}</Text>
          </View>
        </View>

        <View style={styles.stepsContainer}>
          {HOW_IT_WORKS.map((item, index) => (
            <View key={item.step} style={[styles.stepCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <View style={[styles.stepIconWrap, { backgroundColor: colors.navyBlue + "15" }]}>
                <Ionicons name={item.icon} size={24} color={colors.navyBlue} />
              </View>
              <View style={styles.stepInfo}>
                <Text style={[styles.stepNumber, { color: colors.saffron }]}>{lang === "hi" ? "Step " + item.step : "Step " + item.step}</Text>
                <Text style={[styles.stepTitle, { color: colors.text }]}>{lang === "hi" ? item.titleHi : item.titleEn}</Text>
                <Text style={[styles.stepDesc, { color: colors.textSecondary }]}>{lang === "hi" ? item.descHi : item.descEn}</Text>
              </View>
              {index < HOW_IT_WORKS.length - 1 && <View style={[styles.stepConnector, { backgroundColor: colors.navyBlue + "20" }]} />}
            </View>
          ))}
        </View>

        <View style={styles.sectionHeader}>
          <View style={styles.sectionTitleRow}>
            <View style={[styles.sectionDot, { backgroundColor: colors.green }]} />
            <Text style={[styles.sectionTitle, { color: colors.text }]}>{lang === "hi" ? "Milestone Inaam" : "Milestone Rewards"}</Text>
          </View>
        </View>

        {MILESTONES.map((milestone) => {
          const status = getMilestoneStatus(milestone);
          return (
            <View key={milestone.referrals} style={[styles.milestoneCard, { backgroundColor: colors.card, borderColor: status === "completed" ? colors.green : colors.border, borderLeftColor: status === "completed" ? colors.green : colors.saffron, borderLeftWidth: 4 }]}>
              <View style={[styles.milestoneIconWrap, { backgroundColor: status === "completed" ? colors.green + "15" : colors.saffron + "15" }]}>
                <Ionicons name={status === "completed" ? "checkmark-circle" : "lock-closed"} size={24} color={status === "completed" ? colors.green : colors.saffron} />
              </View>
              <View style={styles.milestoneInfo}>
                <Text style={[styles.milestoneReward, { color: colors.text }]}>{milestone.reward}</Text>
                <Text style={[styles.milestoneReq, { color: colors.textSecondary }]}>{milestone.referrals} {lang === "hi" ? "Referrals Zaroori" : "Referrals Required"}</Text>
              </View>
              <View style={[styles.milestoneBadge, { backgroundColor: status === "completed" ? colors.green + "15" : colors.saffron + "10" }]}>
                <Text style={[styles.milestoneBadgeText, { color: status === "completed" ? colors.green : colors.saffron }]}>
                  {status === "completed" ? "Done" : milestone.referrals + "x"}
                </Text>
              </View>
            </View>
          );
        })}

        {rewards.length > 0 && (
          <React.Fragment>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionTitleRow}>
                <View style={[styles.sectionDot, { backgroundColor: colors.navyBlue }]} />
                <Text style={[styles.sectionTitle, { color: colors.text }]}>{lang === "hi" ? "Aapke Inaam" : "Your Rewards"}</Text>
              </View>
            </View>
            {rewards.map((reward) => (
              <View key={reward.id} style={[styles.rewardCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <View style={[styles.rewardIconWrap, { backgroundColor: reward.status === "Claimed" ? colors.green + "15" : colors.saffron + "15" }]}>
                  <Ionicons name={reward.status === "Claimed" ? "checkmark-circle" : "time"} size={20} color={reward.status === "Claimed" ? colors.green : colors.saffron} />
                </View>
                <View style={styles.rewardInfo}>
                  <Text style={[styles.rewardTitle, { color: colors.text }]}>{reward.reward}</Text>
                  <Text style={[styles.rewardDate, { color: colors.textMuted }]}>{"Referral #" + reward.id}</Text>
                </View>
                <View style={[styles.rewardStatusBadge, { backgroundColor: reward.status === "Claimed" ? colors.green + "15" : colors.saffron + "10" }]}>
                  <Text style={[styles.rewardStatusText, { color: reward.status === "Claimed" ? colors.green : colors.saffron }]}>
                    {reward.status === "Claimed" ? (lang === "hi" ? "Claimed" : "Claimed") : (lang === "hi" ? "Pending" : "Pending")}
                  </Text>
                </View>
              </View>
            ))}
          </React.Fragment>
        )}

        {rewards.length === 0 && (
          <View style={[styles.emptyCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Ionicons name="gift-outline" size={48} color={colors.textMuted} />
            <Text style={[styles.emptyTitle, { color: colors.text }]}>{lang === "hi" ? "Abhi Tak Koi Inaam Nahi" : "No Rewards Yet"}</Text>
            <Text style={[styles.emptyDesc, { color: colors.textSecondary }]}>{lang === "hi" ? "Pehle dost ko refer karein aur inaam kamayein" : "Refer your first friend to start earning rewards"}</Text>
          </View>
        )}

        <View style={[styles.infoCard, { backgroundColor: colors.navyBlue + "08", borderColor: colors.navyBlue + "20" }]}>
          <Ionicons name="information-circle" size={20} color={colors.navyBlue} />
          <Text style={[styles.infoText, { color: colors.textSecondary }]}>
            {lang === "hi" ? "Aapka referral code unique hai. Ise apne doston ke sath share karein aur har successful referral par premium access kamayein." : "Your referral code is unique. Share it with friends and earn premium access for every successful referral."}
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  tricolorStrip: { flexDirection: "row", height: 24 },
  stripPart: { flex: 1 },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 16, paddingVertical: 14 },
  headerRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", width: "100%" },
  backBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: "rgba(255,255,255,0.2)", alignItems: "center", justifyContent: "center" },
  headerTitle: { fontSize: 18, fontWeight: "bold", color: "#FFF" },
  scrollContent: { paddingHorizontal: 16, paddingBottom: 40 },
  heroCard: { borderRadius: 14, padding: 24, marginTop: 16, alignItems: "center" },
  heroIconWrap: { width: 64, height: 64, borderRadius: 32, backgroundColor: "rgba(255,255,255,0.2)", alignItems: "center", justifyContent: "center", marginBottom: 12 },
  heroTitle: { fontSize: 20, fontWeight: "800", color: "#FFF", marginBottom: 4 },
  heroSubtitle: { fontSize: 13, color: "rgba(255,255,255,0.8)", textAlign: "center" },
  codeCard: { borderRadius: 14, padding: 16, marginTop: 16, borderWidth: 1, elevation: 2 },
  codeLabel: { fontSize: 12, fontWeight: "600", marginBottom: 10, textAlign: "center" },
  codeRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  codeBox: { flex: 1, borderRadius: 12, paddingVertical: 14, paddingHorizontal: 16, borderWidth: 1, alignItems: "center" },
  codeText: { fontSize: 22, fontWeight: "800", letterSpacing: 3 },
  copyBtn: { flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 16, paddingVertical: 14, borderRadius: 12 },
  copyBtnText: { fontSize: 14, fontWeight: "700", color: "#FFF" },
  statsRow: { flexDirection: "row", gap: 10, marginTop: 16 },
  statBox: { flex: 1, alignItems: "center", paddingVertical: 14, borderRadius: 12, borderWidth: 1, gap: 6 },
  statValue: { fontSize: 20, fontWeight: "800" },
  statLabel: { fontSize: 10, fontWeight: "600" },
  progressCard: { borderRadius: 14, padding: 16, marginTop: 16, borderWidth: 1, elevation: 2 },
  progressHeader: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 8 },
  progressTitle: { fontSize: 14, fontWeight: "700" },
  progressReward: { fontSize: 15, fontWeight: "800", marginBottom: 12 },
  progressBarBg: { height: 8, borderRadius: 4, backgroundColor: "#E0E0E0", overflow: "hidden", marginBottom: 6 },
  progressBarFill: { height: "100%", borderRadius: 4 },
  progressText: { fontSize: 12, fontWeight: "600", textAlign: "right" },
  shareSection: { marginTop: 20 },
  shareBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10, paddingVertical: 16, borderRadius: 14, elevation: 3 },
  shareBtnText: { fontSize: 16, fontWeight: "700", color: "#FFF" },
  sharePlatforms: { flexDirection: "row", gap: 10, marginTop: 12 },
  platformBtn: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, paddingVertical: 12, borderRadius: 12 },
  platformText: { fontSize: 13, fontWeight: "700", color: "#FFF" },
  sectionHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 24, marginBottom: 12 },
  sectionTitleRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  sectionDot: { width: 6, height: 6, borderRadius: 3 },
  sectionTitle: { fontSize: 16, fontWeight: "700" },
  stepsContainer: { gap: 10 },
  stepCard: { flexDirection: "row", alignItems: "center", borderRadius: 14, padding: 14, borderWidth: 1, elevation: 2, gap: 12, position: "relative" },
  stepIconWrap: { width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center" },
  stepInfo: { flex: 1 },
  stepNumber: { fontSize: 11, fontWeight: "700", marginBottom: 2 },
  stepTitle: { fontSize: 14, fontWeight: "700", marginBottom: 2 },
  stepDesc: { fontSize: 12, lineHeight: 16 },
  stepConnector: { position: "absolute", bottom: -8, left: 35, width: 2, height: 14 },
  milestoneCard: { flexDirection: "row", alignItems: "center", borderRadius: 14, padding: 14, marginBottom: 10, borderWidth: 1, elevation: 2, gap: 12 },
  milestoneIconWrap: { width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center" },
  milestoneInfo: { flex: 1 },
  milestoneReward: { fontSize: 14, fontWeight: "700", marginBottom: 2 },
  milestoneReq: { fontSize: 12 },
  milestoneBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  milestoneBadgeText: { fontSize: 12, fontWeight: "700" },
  rewardCard: { flexDirection: "row", alignItems: "center", borderRadius: 14, padding: 14, marginBottom: 10, borderWidth: 1, elevation: 2, gap: 12 },
  rewardIconWrap: { width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center" },
  rewardInfo: { flex: 1 },
  rewardTitle: { fontSize: 14, fontWeight: "700", marginBottom: 2 },
  rewardDate: { fontSize: 12 },
  rewardStatusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  rewardStatusText: { fontSize: 12, fontWeight: "700" },
  emptyCard: { alignItems: "center", gap: 12, paddingVertical: 40, borderRadius: 14, borderWidth: 1, marginTop: 10 },
  emptyTitle: { fontSize: 18, fontWeight: "bold" },
  emptyDesc: { fontSize: 14, textAlign: "center", lineHeight: 20, paddingHorizontal: 20 },
  infoCard: { flexDirection: "row", alignItems: "center", gap: 10, borderRadius: 14, padding: 14, marginTop: 20, borderWidth: 1 },
  infoText: { flex: 1, fontSize: 12, lineHeight: 18 },
});
