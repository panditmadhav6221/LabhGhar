import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  ScrollView,
  Modal,
  Alert,
  Linking,
  Share,
  Dimensions,
  Image,
  Platform,
  Animated,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { ThemeContext } from "../context/ThemeContext";
import { LanguageContext } from "../context/LanguageContext";
import { AuthContext } from "../context/AuthContext";
import { NotificationsContext } from "../context/NotificationsContext";

const { width } = Dimensions.get("window");

export default function HomeScreen({ navigation }) {
  const { colors, isDark, toggleTheme } = React.useContext(ThemeContext);
  const { t, lang, toggleLanguage } = React.useContext(LanguageContext);
  const { user, logout } = React.useContext(AuthContext);
  const { unreadCount } = React.useContext(NotificationsContext);
  const [menuVisible, setMenuVisible] = useState(false);
  const [quickMenuVisible, setQuickMenuVisible] = useState(false);
  const [visitorCount, setVisitorCount] = useState(0);
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.4, duration: 1000, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 1000, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const count = await AsyncStorage.getItem("visitorCount");
        const newCount = (parseInt(count || "0") + 1);
        await AsyncStorage.setItem("visitorCount", String(newCount));
        setVisitorCount(newCount);
      } catch (e) {
        setVisitorCount(1);
      }
    })();
  }, []);

  const handleShare = () => {
    setMenuVisible(false);
    Share.share({
      message:
        lang === "hi"
          ? "LabhGhar App - Sarkari yojanaon ki jaankari ek jagah. Abhi download karein!"
          : "LabhGhar App - Government schemes info in one place. Download now!",
    });
  };

  const handleLogout = () => {
    setMenuVisible(false);
    if (Platform.OS === "web") {
      const confirm = window.confirm(
        lang === "hi"
          ? "Kya aap logout karna chahte hain?"
          : "Do you want to logout?"
      );
      if (confirm) logout();
    } else {
      Alert.alert(
        lang === "hi" ? "Logout" : "Logout",
        lang === "hi"
          ? "Kya aap logout karna chahte hain?"
          : "Do you want to logout?",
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
    }
  };

  return (
    <SafeAreaView edges={['top']} style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar barStyle="light-content" backgroundColor={colors.navyBlue} />

      {/* Tricolor Strip at Top */}
      <View style={styles.tricolorStrip}>
        <View style={[styles.stripPart, { backgroundColor: colors.saffron }]} />
        <View style={[styles.stripPart, { backgroundColor: colors.white }]} />
        <View style={[styles.stripPart, { backgroundColor: colors.green }]} />
      </View>

      {/* Government-style Header with Navy Blue */}
      <LinearGradient
        colors={[colors.headerGradientStart, colors.headerGradientEnd]}
        style={styles.headerBg}
      >
        {/* Government Emblem Style Header */}
        <View style={styles.headerBar}>
          <TouchableOpacity
            style={styles.headerActionBtn}
            onPress={() => setQuickMenuVisible(!quickMenuVisible)}
          >
            <Ionicons name="menu" size={22} color="#FFF" />
          </TouchableOpacity>
          <View style={styles.emblemContainer}>
            <View style={[styles.emblemCircle, { backgroundColor: colors.saffron }]}>
              <Ionicons name="shield-checkmark" size={28} color={colors.white} />
            </View>
            <View style={styles.headerTextContainer}>
              <Text style={styles.headerTitle}>{t.appName || "LabhGhar"}</Text>
              <Text style={styles.headerSubtitle}>{lang === "hi" ? "भारत सरकार की योजनाएं" : "Government of India Schemes"}</Text>
            </View>
          </View>
          <View style={styles.headerActions}>
            <TouchableOpacity
              style={styles.headerActionBtn}
              onPress={() => navigation.navigate("Notifications")}
            >
              <Ionicons name="notifications" size={22} color="#FFF" />
              {unreadCount > 0 && (
                <View style={styles.headerBadge}>
                  <Text style={styles.headerBadgeText}>{unreadCount > 9 ? "9+" : unreadCount}</Text>
                </View>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </LinearGradient>

      {/* Quick Menu Dropdown */}
      {quickMenuVisible && (
        <View
          style={[styles.quickMenuDropdown, { backgroundColor: colors.card, borderColor: colors.border }]}
          onTouchStart={(e) => e.stopPropagation()}
        >
          <ScrollView
            style={styles.quickMenuScroll}
            showsVerticalScrollIndicator={true}
            indicatorStyle={Platform.OS === "ios" ? "white" : undefined}
          >
            <TouchableOpacity
              style={[styles.quickMenuItem, { borderBottomColor: colors.border }]}
              onPress={() => { setQuickMenuVisible(false); navigation.navigate("StateDashboard"); }}
              delayPressIn={0}
            >
              <Ionicons name="location" size={18} color="#000080" />
              <Text style={[styles.quickMenuText, { color: colors.text }]}>{lang === "hi" ? "राज्य डैशबोर्ड" : "State Dashboard"}</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.quickMenuItem, { borderBottomColor: colors.border }]}
              onPress={() => { setQuickMenuVisible(false); navigation.navigate("ScholarshipList"); }}
              delayPressIn={0}
            >
              <Ionicons name="school" size={18} color="#00BCD4" />
              <Text style={[styles.quickMenuText, { color: colors.text }]}>{lang === "hi" ? "छात्रवृत्ति" : "Scholarships"}</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.quickMenuItem, { borderBottomColor: colors.border }]}
              onPress={() => { setQuickMenuVisible(false); navigation.navigate("DownloadCenter"); }}
              delayPressIn={0}
            >
              <Ionicons name="download" size={18} color="#607D8B" />
              <Text style={[styles.quickMenuText, { color: colors.text }]}>{lang === "hi" ? "डाउनलोड" : "Downloads"}</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.quickMenuItem, { borderBottomColor: colors.border }]}
              onPress={() => { setQuickMenuVisible(false); navigation.navigate("ExamPreparation"); }}
              delayPressIn={0}
            >
              <Ionicons name="school-outline" size={18} color="#FF9800" />
              <Text style={[styles.quickMenuText, { color: colors.text }]}>{lang === "hi" ? "परीक्षा तैयारी" : "Exam Prep"}</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.quickMenuItem, { borderBottomColor: colors.border }]}
              onPress={() => { setQuickMenuVisible(false); navigation.navigate("CertificateGuide"); }}
              delayPressIn={0}
            >
              <Ionicons name="document-lock-outline" size={18} color="#3F51B5" />
              <Text style={[styles.quickMenuText, { color: colors.text }]}>{lang === "hi" ? "प्रमाणपत्र" : "Certificates"}</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.quickMenuItem, { borderBottomColor: colors.border }]}
              onPress={() => { setQuickMenuVisible(false); navigation.navigate("Calendar"); }}
              delayPressIn={0}
            >
              <Ionicons name="calendar-outline" size={18} color="#E91E63" />
              <Text style={[styles.quickMenuText, { color: colors.text }]}>{lang === "hi" ? "कैलेंडर" : "Calendar"}</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.quickMenuItem, { borderBottomColor: colors.border }]}
              onPress={() => { setQuickMenuVisible(false); navigation.navigate("NearbyServices"); }}
              delayPressIn={0}
            >
              <Ionicons name="location-outline" size={18} color="#4CAF50" />
              <Text style={[styles.quickMenuText, { color: colors.text }]}>{lang === "hi" ? "नज़दीकी सेवाएं" : "Nearby Services"}</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.quickMenuItem}
              onPress={() => { setQuickMenuVisible(false); navigation.navigate("Dashboard"); }}
              delayPressIn={0}
            >
              <Ionicons name="grid-outline" size={18} color="#009688" />
              <Text style={[styles.quickMenuText, { color: colors.text }]}>{lang === "hi" ? "डैशबोर्ड" : "Dashboard"}</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      )}

      {/* Dropdown Menu */}
      <Modal
        visible={menuVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setMenuVisible(false)}
      >
        <TouchableOpacity
          style={styles.menuOverlay}
          activeOpacity={1}
          onPress={() => setMenuVisible(false)}
        >
          <View style={[styles.menuDropdown, { backgroundColor: colors.card, borderColor: colors.border }]}>
            {user && (
              <MenuItem
                icon="create-outline"
                label={lang === "hi" ? "Profile Edit" : "Edit Profile"}
                colors={colors}
                onPress={() => {
                  setMenuVisible(false);
                  navigation.navigate("Profile", { openEdit: true });
                }}
              />
            )}
            <MenuItem
              icon="notifications-outline"
              label={lang === "hi" ? "Notifications" : "Notifications"}
              colors={colors}
              onPress={() => {
                setMenuVisible(false);
                navigation.navigate("Notifications");
              }}
            />
            <MenuItem
              icon="settings-outline"
              label={lang === "hi" ? "Settings" : "Settings"}
              colors={colors}
              onPress={() => {
                setMenuVisible(false);
                navigation.navigate("Settings");
              }}
            />
            <MenuItem
              icon="globe-outline"
              label={lang === "hi" ? "Bhasha" : "Language"}
              value={lang === "hi" ? "Hindi" : "English"}
              colors={colors}
              onPress={() => {
                toggleLanguage();
                setMenuVisible(false);
              }}
            />
            <MenuItem
              icon={isDark ? "sunny" : "moon"}
              label={isDark ? t.lightMode : t.darkMode}
              colors={colors}
              onPress={() => {
                toggleTheme();
                setMenuVisible(false);
              }}
            />
            <MenuItem
              icon="share-social-outline"
              label={lang === "hi" ? "App Share" : "Share App"}
              colors={colors}
              onPress={handleShare}
            />
            <MenuItem
              icon="star-outline"
              label={lang === "hi" ? "App ko Rate karein" : "Rate App"}
              colors={colors}
              onPress={() => {
                setMenuVisible(false);
                Linking.openURL("https://play.google.com/store");
              }}
            />
            <MenuItem
              icon="help-circle-outline"
              label={lang === "hi" ? "Madad aur Support" : "Help & Support"}
              colors={colors}
              onPress={() => {
                setMenuVisible(false);
                Linking.openURL("mailto:support@labhghar.com");
              }}
            />
            <MenuItem
              icon="star"
              label={lang === "hi" ? "रेफर और कमाएं" : "Refer & Earn"}
              colors={colors}
              onPress={() => {
                setMenuVisible(false);
                navigation.navigate("Referral");
              }}
            />
            <MenuItem
              icon="chatbubble"
              label={lang === "hi" ? "फीडबैक" : "Feedback"}
              colors={colors}
              onPress={() => {
                setMenuVisible(false);
                navigation.navigate("Feedback");
              }}
            />
            <MenuItem
              icon="calendar"
              label={lang === "hi" ? "कैलेंडर" : "Calendar"}
              colors={colors}
              onPress={() => {
                setMenuVisible(false);
                navigation.navigate("Calendar");
              }}
            />
            {user && (
              <MenuItem
                icon="log-out-outline"
                label={t.logout}
                colors={colors}
                danger
                onPress={handleLogout}
              />
            )}
          </View>
        </TouchableOpacity>
      </Modal>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        onTouchStart={() => quickMenuVisible && setQuickMenuVisible(false)}
      >
        {/* Welcome Section - Government Style */}
        <View style={[styles.welcomeCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.welcomeRow}>
            <View style={[styles.welcomeIconWrap, { backgroundColor: colors.saffron + "20" }]}>
              <Ionicons name="hand-right" size={24} color={colors.saffron} />
            </View>
            <View style={styles.welcomeTextContainer}>
              <Text style={[styles.welcomeText, { color: colors.text }]}>
                {lang === "hi" ? "नमस्ते" : "Welcome"}, {user ? (user.name || "").split(" ")[0] : lang === "hi" ? "नागरिक" : "Citizen"}!
              </Text>
              <Text style={[styles.welcomeSub, { color: colors.textSecondary }]}>
                {t.tagline || (lang === "hi" ? "सरकारी योजनाओं की जानकारी एक जगह" : "Government schemes info in one place")}
              </Text>
            </View>
          </View>
          <View style={[styles.trustBadge, { backgroundColor: colors.green + "15", borderColor: colors.green + "30" }]}>
            <Ionicons name="shield-checkmark" size={14} color={colors.green} />
            <Text style={[styles.trustBadgeText, { color: colors.green }]}>
              {lang === "hi" ? "विश्वसनीय स्रोत" : "Trusted Source"}
            </Text>
          </View>
        </View>

        {/* Quick Access Section */}
        <View style={styles.sectionHeader}>
          <View style={[styles.sectionLine, { backgroundColor: colors.saffron }]} />
          <Text style={[styles.sectionTitle, { color: colors.text }]}>{lang === "hi" ? "त्वरित पहुंच" : "Quick Access"}</Text>
          <View style={[styles.sectionLine, { backgroundColor: colors.green }]} />
        </View>

        {/* Feature Grid - All Features in Pairs */}
        <View style={styles.featureGrid}>
          {/* 1. Categories */}
          <TouchableOpacity
            style={[styles.featureCard, { backgroundColor: colors.card, borderColor: colors.border }]}
            activeOpacity={0.7}
            onPress={() => navigation.navigate("InfoScreen", { type: "categories" })}
          >
            <View style={[styles.featureIconWrap, { backgroundColor: colors.navyBlue + "15" }]}>
              <Ionicons name="people" size={24} color={colors.navyBlue} />
            </View>
            <Text style={[styles.featureTitle, { color: colors.text }]}>{t.categories || "Categories"}</Text>
            <Text style={[styles.featureSub, { color: colors.textMuted }]}>{lang === "hi" ? "सभी वर्ग" : "All groups"}</Text>
          </TouchableOpacity>

          {/* 2. Documents */}
          <TouchableOpacity
            style={[styles.featureCard, { backgroundColor: colors.card, borderColor: colors.border }]}
            activeOpacity={0.7}
            onPress={() => navigation.navigate("InfoScreen", { type: "documents" })}
          >
            <View style={[styles.featureIconWrap, { backgroundColor: colors.saffron + "15" }]}>
              <Ionicons name="document-text" size={24} color={colors.saffron} />
            </View>
            <Text style={[styles.featureTitle, { color: colors.text }]}>{lang === "hi" ? "दस्तावेज़" : "Documents"}</Text>
            <Text style={[styles.featureSub, { color: colors.textMuted }]}>{lang === "hi" ? "ज़रूरी पेपर" : "Required papers"}</Text>
          </TouchableOpacity>

          {/* 3. Trending */}
          <TouchableOpacity
            style={[styles.featureCard, { backgroundColor: colors.card, borderColor: colors.border }]}
            activeOpacity={0.7}
            onPress={() => navigation.navigate("Dashboard")}
          >
            <View style={[styles.featureIconWrap, { backgroundColor: "#FF980015" }]}>
              <Ionicons name="trending-up" size={24} color="#FF9800" />
            </View>
            <Text style={[styles.featureTitle, { color: colors.text }]}>{lang === "hi" ? "ट्रेंडिंग" : "Trending"}</Text>
            <Text style={[styles.featureSub, { color: colors.textMuted }]}>{lang === "hi" ? "लोकप्रिय योजनाएं" : "Popular Schemes"}</Text>
          </TouchableOpacity>

          {/* 4. Eligibility */}
          <TouchableOpacity
            style={[styles.featureCard, { backgroundColor: colors.card, borderColor: colors.border }]}
            activeOpacity={0.7}
            onPress={() => navigation.navigate("EligibilityChecker")}
          >
            <View style={[styles.featureIconWrap, { backgroundColor: "#4CAF5015" }]}>
              <Ionicons name="shield-checkmark" size={24} color="#4CAF50" />
            </View>
            <Text style={[styles.featureTitle, { color: colors.text }]}>{lang === "hi" ? "पात्रता जांच" : "Eligibility"}</Text>
            <Text style={[styles.featureSub, { color: colors.textMuted }]}>{lang === "hi" ? "कौन सी योजना" : "Check schemes"}</Text>
          </TouchableOpacity>

          {/* 5. Compare */}
          <TouchableOpacity
            style={[styles.featureCard, { backgroundColor: colors.card, borderColor: colors.border }]}
            activeOpacity={0.7}
            onPress={() => navigation.navigate("SchemeComparison")}
          >
            <View style={[styles.featureIconWrap, { backgroundColor: "#E91E6315" }]}>
              <Ionicons name="git-compare" size={24} color="#E91E63" />
            </View>
            <Text style={[styles.featureTitle, { color: colors.text }]}>{lang === "hi" ? "तुलना करें" : "Compare"}</Text>
            <Text style={[styles.featureSub, { color: colors.textMuted }]}>{lang === "hi" ? "योजना तुलना" : "Compare Schemes"}</Text>
          </TouchableOpacity>

          {/* 6. Life Events */}
          <TouchableOpacity
            style={[styles.featureCard, { backgroundColor: colors.card, borderColor: colors.border }]}
            activeOpacity={0.7}
            onPress={() => navigation.navigate("LifeEvent")}
          >
            <View style={[styles.featureIconWrap, { backgroundColor: "#79554815" }]}>
              <Ionicons name="people" size={24} color="#795548" />
            </View>
            <Text style={[styles.featureTitle, { color: colors.text }]}>{lang === "hi" ? "जीवन घटना" : "Life Events"}</Text>
            <Text style={[styles.featureSub, { color: colors.textMuted }]}>{lang === "hi" ? "योजना खोजें" : "Find Schemes"}</Text>
          </TouchableOpacity>

          {/* 7. Calendar */}
          <TouchableOpacity
            style={[styles.featureCard, { backgroundColor: colors.card, borderColor: colors.border }]}
            activeOpacity={0.7}
            onPress={() => navigation.navigate("Calendar")}
          >
            <View style={[styles.featureIconWrap, { backgroundColor: "#4CAF5015" }]}>
              <Ionicons name="calendar" size={24} color="#4CAF50" />
            </View>
            <Text style={[styles.featureTitle, { color: colors.text }]}>{lang === "hi" ? "कैलेंडर" : "Calendar"}</Text>
            <Text style={[styles.featureSub, { color: colors.textMuted }]}>{lang === "hi" ? "परीक्षा तिथि" : "Exam Dates"}</Text>
          </TouchableOpacity>

          {/* 8. Apply Track */}
          <TouchableOpacity
            style={[styles.featureCard, { backgroundColor: colors.card, borderColor: colors.border }]}
            activeOpacity={0.7}
            onPress={() => navigation.navigate("ApplyTracking")}
          >
            <View style={[styles.featureIconWrap, { backgroundColor: "#3F51B515" }]}>
              <Ionicons name="clipboard" size={24} color="#3F51B5" />
            </View>
            <Text style={[styles.featureTitle, { color: colors.text }]}>{lang === "hi" ? "आवेदन ट्रैक" : "Apply Track"}</Text>
            <Text style={[styles.featureSub, { color: colors.textMuted }]}>{lang === "hi" ? "स्थिति देखें" : "Track status"}</Text>
          </TouchableOpacity>

          {/* 9. Nearby */}
          <TouchableOpacity
            style={[styles.featureCard, { backgroundColor: colors.card, borderColor: colors.border }]}
            activeOpacity={0.7}
            onPress={() => navigation.navigate("NearbyServices")}
          >
            <View style={[styles.featureIconWrap, { backgroundColor: "#00008015" }]}>
              <Ionicons name="compass" size={24} color="#000080" />
            </View>
            <Text style={[styles.featureTitle, { color: colors.text }]}>{lang === "hi" ? "नज़दीकी सेवाएं" : "Nearby"}</Text>
            <Text style={[styles.featureSub, { color: colors.textMuted }]}>{lang === "hi" ? "कार्यालय/अस्पताल" : "Offices/Hospitals"}</Text>
          </TouchableOpacity>

          {/* 10. How to Apply */}
          <TouchableOpacity
            style={[styles.featureCard, { backgroundColor: colors.card, borderColor: colors.border }]}
            activeOpacity={0.7}
            onPress={() => navigation.navigate("InfoScreen", { type: "howtoapply" })}
          >
            <View style={[styles.featureIconWrap, { backgroundColor: colors.green + "15" }]}>
              <Ionicons name="rocket" size={24} color={colors.green} />
            </View>
            <Text style={[styles.featureTitle, { color: colors.text }]}>{lang === "hi" ? "आवेदन" : "How to Apply"}</Text>
            <Text style={[styles.featureSub, { color: colors.textMuted }]}>{lang === "hi" ? "चरण दर चरण" : "Step by step"}</Text>
          </TouchableOpacity>

          {/* 11. Exam Results */}
          <TouchableOpacity
            style={[styles.featureCard, { backgroundColor: colors.card, borderColor: colors.border }]}
            activeOpacity={0.7}
            onPress={() => navigation.navigate("ExamPreparation")}
          >
            <View style={[styles.featureIconWrap, { backgroundColor: "#9C27B015" }]}>
              <Ionicons name="school" size={24} color="#9C27B0" />
            </View>
            <Text style={[styles.featureTitle, { color: colors.text }]}>{lang === "hi" ? "परीक्षा हब" : "Exam Hub"}</Text>
            <Text style={[styles.featureSub, { color: colors.textMuted }]}>{lang === "hi" ? "SSC/UPSC/IBPS" : "SSC/UPSC/IBPS"}</Text>
          </TouchableOpacity>

          {/* 12. Certificates */}
          <TouchableOpacity
            style={[styles.featureCard, { backgroundColor: colors.card, borderColor: colors.border }]}
            activeOpacity={0.7}
            onPress={() => navigation.navigate("CertificateGuide")}
          >
            <View style={[styles.featureIconWrap, { backgroundColor: "#4CAF5015" }]}>
              <Ionicons name="document-lock" size={24} color="#4CAF50" />
            </View>
            <Text style={[styles.featureTitle, { color: colors.text }]}>{lang === "hi" ? "प्रमाणपत्र" : "Certificates"}</Text>
            <Text style={[styles.featureSub, { color: colors.textMuted }]}>{lang === "hi" ? "SC/ST/OBC/EWS" : "SC/ST/OBC/EWS"}</Text>
          </TouchableOpacity>

        </View>

        {/* Two Main Buttons - Profile & Filter */}
        <View style={styles.twoButtonRow}>
          <TouchableOpacity
            style={[styles.halfButton, { backgroundColor: colors.navyBlue }]}
            onPress={() => navigation.navigate("Profile")}
            activeOpacity={0.8}
          >
            <Ionicons name="person" size={20} color="#FFF" />
            <Text style={styles.halfButtonText}>{lang === "hi" ? "मेरी प्रोफाइल" : "My Profile"}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.halfButton, { backgroundColor: colors.saffron }]}
            onPress={() => navigation.navigate("FilterScreen")}
            activeOpacity={0.8}
          >
            <Ionicons name="search" size={20} color="#FFF" />
            <Text style={styles.halfButtonText}>{lang === "hi" ? "शुरू करो" : "Find Schemes"}</Text>
          </TouchableOpacity>
        </View>

        {/* Service Cards - Government Bulletin Style */}
        <TouchableOpacity
          style={[styles.serviceCard, { backgroundColor: colors.card, borderColor: colors.border }]}
          activeOpacity={0.8}
          onPress={() => navigation.navigate("GovtUpdates")}
        >
          <View style={[styles.serviceIconWrap, { backgroundColor: colors.green + "15" }]}>
            <Ionicons name="newspaper" size={24} color={colors.green} />
          </View>
          <View style={styles.serviceInfo}>
            <Text style={[styles.serviceTitle, { color: colors.text }]}>{lang === "hi" ? "सरकारी अपडेट" : "Govt Updates"}</Text>
            <Text style={[styles.serviceSub, { color: colors.textMuted }]}>{lang === "hi" ? "परिणाम, प्रवेश पत्र, उत्तर कुंजी" : "Results, Admit Cards, Answer Keys"}</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.serviceCard, { backgroundColor: colors.card, borderColor: colors.border }]}
          activeOpacity={0.8}
          onPress={() => navigation.navigate("DocumentTracker")}
        >
          <View style={[styles.serviceIconWrap, { backgroundColor: colors.navyBlue + "15" }]}>
            <Ionicons name="folder-open" size={24} color={colors.navyBlue} />
          </View>
          <View style={styles.serviceInfo}>
            <Text style={[styles.serviceTitle, { color: colors.text }]}>{lang === "hi" ? "मेरे दस्तावेज़" : "My Documents"}</Text>
            <Text style={[styles.serviceSub, { color: colors.textMuted }]}>{lang === "hi" ? "ट्रैक और सत्यापित करें" : "Track & Verify"}</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.serviceCard, { backgroundColor: colors.card, borderColor: colors.border }]}
          activeOpacity={0.8}
          onPress={() => navigation.navigate("AppInfo")}
        >
          <View style={[styles.serviceIconWrap, { backgroundColor: colors.saffron + "15" }]}>
            <Ionicons name="help-circle" size={24} color={colors.saffron} />
          </View>
          <View style={styles.serviceInfo}>
            <Text style={[styles.serviceTitle, { color: colors.text }]}>{lang === "hi" ? "ऐप की पूरी जानकारी" : "Complete App Info"}</Text>
            <Text style={[styles.serviceSub, { color: colors.textMuted }]}>{lang === "hi" ? "सब कुछ जानें" : "Know everything"}</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.serviceCard, { backgroundColor: colors.card, borderColor: colors.border }]}
          activeOpacity={0.8}
          onPress={() => navigation.navigate("ProfileCompletion")}
        >
          <View style={[styles.serviceIconWrap, { backgroundColor: "#00BCD415" }]}>
            <Ionicons name="person-circle" size={24} color="#00BCD4" />
          </View>
          <View style={styles.serviceInfo}>
            <Text style={[styles.serviceTitle, { color: colors.text }]}>{lang === "hi" ? "प्रोफाइल कम्प्लीट" : "Complete Profile"}</Text>
            <Text style={[styles.serviceSub, { color: colors.textMuted }]}>{lang === "hi" ? "अपनी प्रोफाइल पूरी करें" : "Fill your profile for better matches"}</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
        </TouchableOpacity>

        {/* Welcome Section removed from here (moved to top) */}

        {/* Info Card - Government Notice Style */}
        <View style={[styles.infoCard, { backgroundColor: colors.card, borderLeftColor: colors.navyBlue }]}>
          <View style={[styles.infoIconWrap, { backgroundColor: colors.navyBlue + "15" }]}>
            <Ionicons name="information-circle" size={22} color={colors.navyBlue} />
          </View>
          <Text style={[styles.infoText, { color: colors.textSecondary }]}>{t.description}</Text>
        </View>



        {/* Footer - Government Style */}
        <View style={styles.footer}>
          <Text style={[styles.version, { color: colors.textMuted }]}>{t.version}</Text>
          <Text style={[styles.footerText, { color: colors.textMuted }]}>
            {lang === "hi" ? "भारत सरकार की योजनाएं" : "Government of India Schemes Portal"}
          </Text>
        </View>

        {/* Visitor Info - Bottom */}
        <View style={[styles.visitorCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Ionicons name="eye" size={16} color={colors.navyBlue} />
          <Text style={[styles.visitorText, { color: colors.textSecondary }]}>
            {lang === "hi"
              ? `ऐप को ${visitorCount.toLocaleString("en-IN")} बार देखा गया`
              : `App viewed ${visitorCount.toLocaleString("en-IN")} times`}
          </Text>
        </View>
      </ScrollView>

      {/* Floating Bottom Actions */}
      <View style={styles.floatingActions}>
        <TouchableOpacity
          style={[styles.floatingActionBtn, { backgroundColor: colors.navyBlue }]}
          onPress={() => navigation.navigate("Profile")}
          activeOpacity={0.7}
        >
          {user?.profilePhoto ? (
            <Image source={{ uri: user.profilePhoto }} style={styles.profileImageFloating} />
          ) : (
            <Ionicons name="person" size={20} color="#FFF" />
          )}
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.floatingActionBtn, { backgroundColor: colors.navyBlue }]}
          onPress={() => setMenuVisible(true)}
          activeOpacity={0.7}
        >
          <Ionicons name="ellipsis-vertical" size={20} color="#FFF" />
        </TouchableOpacity>
      </View>

      {/* Floating AI Assistant Circle */}
      <TouchableOpacity
        style={styles.floatingAI}
        onPress={() => navigation.navigate("AIChat")}
        activeOpacity={0.8}
      >
        <Animated.View style={[styles.floatingAIPulse, { transform: [{ scale: pulseAnim }] }]} />
        <View style={styles.floatingAIBubble}>
          <Text style={styles.floatingAILetters}>LG</Text>
        </View>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

function MenuItem({ icon, label, value, colors, danger, onPress }) {
  return (
    <TouchableOpacity style={styles.menuItem} onPress={onPress} activeOpacity={0.6}>
      <View style={[styles.menuIconWrap, danger ? { backgroundColor: colors.danger + "15" } : { backgroundColor: colors.primary + "15" }]}>
        <Ionicons name={icon} size={18} color={danger ? colors.danger : colors.primary} />
      </View>
      <Text style={[styles.menuItemLabel, { color: danger ? colors.danger : colors.text }]}>{label}</Text>
      <View style={styles.menuItemRight}>
        {value && <Text style={[styles.menuItemValue, { color: colors.textMuted }]}>{value}</Text>}
        <Ionicons name="chevron-forward" size={14} color={colors.textMuted} />
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },

  // Header - Government Style
  headerBg: { paddingTop: 0 },
  tricolorStrip: { flexDirection: "row", height: 24 },
  stripPart: { flex: 1 },
  headerBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 16,
  },
  emblemContainer: { flexDirection: "row", alignItems: "center", gap: 12 },
  emblemCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTextContainer: { flex: 1 },
  headerTitle: { fontSize: 20, fontWeight: "800", color: "#FFFFFF", letterSpacing: 0.5 },
  headerSubtitle: { fontSize: 11, color: "rgba(255,255,255,0.7)", marginTop: 2 },
  headerActions: { flexDirection: "row", alignItems: "center", gap: 8 },
  headerActionBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.15)",
    alignItems: "center",
    justifyContent: "center",
  },
  headerBadge: {
    position: "absolute",
    top: -2,
    right: -2,
    backgroundColor: "#F44336",
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 4,
  },
  headerBadgeText: { fontSize: 10, fontWeight: "bold", color: "#FFF" },
  profileImage: { width: 36, height: 36, borderRadius: 18 },

  // Menu
  menuOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "flex-start", alignItems: "flex-end", paddingTop: 100, paddingRight: 16 },
  menuDropdown: { width: 260, borderRadius: 12, overflow: "hidden", elevation: 12, borderWidth: 1 },
  quickMenuDropdown: {
    position: "absolute",
    top: 100,
    left: 16,
    width: 220,
    maxHeight: 340,
    borderRadius: 12,
    overflow: "hidden",
    elevation: 12,
    borderWidth: 1,
    zIndex: 100,
  },
  quickMenuScroll: {
    flexGrow: 0,
  },
  quickMenuItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  quickMenuText: { fontSize: 14, fontWeight: "500" },
  menuItem: { flexDirection: "row", alignItems: "center", paddingVertical: 14, paddingHorizontal: 16, gap: 12 },
  menuIconWrap: { width: 32, height: 32, borderRadius: 8, alignItems: "center", justifyContent: "center" },
  menuItemLabel: { flex: 1, fontSize: 14, fontWeight: "600" },
  menuItemRight: { flexDirection: "row", alignItems: "center", gap: 6 },
  menuItemValue: { fontSize: 12 },

  // Content
  scrollContent: { paddingHorizontal: 20, paddingBottom: 40 },

  // Welcome Card
  welcomeCard: {
    borderRadius: 12,
    padding: 16,
    marginTop: 16,
    borderWidth: 1,
    elevation: 2,
  },
  welcomeRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  welcomeIconWrap: { width: 44, height: 44, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  welcomeTextContainer: { flex: 1 },
  welcomeText: { fontSize: 18, fontWeight: "700" },
  welcomeSub: { fontSize: 12, marginTop: 2 },
  trustBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    marginTop: 12,
    borderWidth: 1,
  },
  trustBadgeText: { fontSize: 11, fontWeight: "600" },

  // Info Card
  infoCard: {
    flexDirection: "row",
    borderRadius: 12,
    padding: 14,
    gap: 12,
    alignItems: "flex-start",
    borderLeftWidth: 4,
    marginTop: 16,
    borderWidth: 1,
    elevation: 1,
  },
  infoIconWrap: { width: 36, height: 36, borderRadius: 8, alignItems: "center", justifyContent: "center" },
  infoText: { flex: 1, fontSize: 12, lineHeight: 18 },

  // Section Header
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 24,
    marginBottom: 16,
    gap: 12,
  },
  sectionLine: { flex: 1, height: 2 },
  sectionTitle: { fontSize: 16, fontWeight: "700" },

  // Feature Grid
  featureGrid: { flexDirection: "row", flexWrap: "wrap", gap: 12, marginBottom: 20 },
  featureCard: {
    flexBasis: "47%",
    borderRadius: 12,
    padding: 14,
    alignItems: "center",
    borderWidth: 1,
    elevation: 2,
  },
  featureIconWrap: { width: 48, height: 48, borderRadius: 12, alignItems: "center", justifyContent: "center", marginBottom: 8 },
  featureTitle: { fontSize: 11, fontWeight: "700", textAlign: "center" },
  featureSub: { fontSize: 9, marginTop: 2, textAlign: "center" },

  // Main Button
  mainButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
    borderRadius: 12,
    gap: 10,
    marginBottom: 20,
    elevation: 4,
  },
  mainButtonText: { fontSize: 16, fontWeight: "700" },

  // Two Buttons Row
  twoButtonRow: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 20,
  },
  halfButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
    borderRadius: 12,
    gap: 8,
    elevation: 4,
  },
  halfButtonText: { color: "#FFF", fontSize: 14, fontWeight: "700" },

  // Service Cards
  serviceCard: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    elevation: 2,
  },
  serviceIconWrap: { width: 44, height: 44, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  serviceInfo: { flex: 1, marginLeft: 12 },
  serviceTitle: { fontSize: 14, fontWeight: "700" },
  serviceSub: { fontSize: 11, marginTop: 2 },

  // User Card
  userCard: { borderRadius: 12, padding: 16, marginTop: 8, borderWidth: 1, elevation: 2 },
  userRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  userAvatar: { width: 44, height: 44, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  userAvatarText: { fontSize: 18, fontWeight: "800" },
  userInfo: { flex: 1 },
  userName: { fontSize: 14, fontWeight: "700" },
  userEmail: { fontSize: 11, marginTop: 1 },
  logoutBtn: { width: 36, height: 36, borderRadius: 8, alignItems: "center", justifyContent: "center" },
  loginRow: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10, paddingVertical: 8 },
  loginText: { fontSize: 14, fontWeight: "700" },

  // Visitor Count
  visitorCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 10,
    borderWidth: 1,
    marginTop: 16,
    gap: 8,
  },
  visitorText: { fontSize: 13, fontWeight: "500" },

  // Footer
  footer: { marginTop: 24, alignItems: "center" },
  version: { fontSize: 11, textAlign: "center" },
  footerText: { fontSize: 10, marginTop: 4, textAlign: "center" },

  // Floating Actions
  floatingActions: {
    position: "absolute",
    bottom: 16,
    right: 16,
    flexDirection: "row",
    gap: 10,
    zIndex: 999,
  },
  floatingActionBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center",
    elevation: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
  },
  profileImageFloating: {
    width: 32,
    height: 32,
    borderRadius: 16,
  },

  // Floating AI Assistant
  floatingAI: {
    position: "absolute",
    bottom: 80,
    right: 20,
    zIndex: 999,
  },
  floatingAIBubble: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#E91E63",
    alignItems: "center",
    justifyContent: "center",
    elevation: 8,
    shadowColor: "#E91E63",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    zIndex: 2,
  },
  floatingAILetters: {
    color: "#FFF",
    fontSize: 18,
    fontWeight: "800",
  },
  floatingAIPulse: {
    position: "absolute",
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#E91E63",
    opacity: 0.3,
    zIndex: 1,
  },
});
