import React, { useState } from "react";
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
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { ThemeContext } from "../context/ThemeContext";
import { LanguageContext } from "../context/LanguageContext";
import { AuthContext } from "../context/AuthContext";

const { width } = Dimensions.get("window");

export default function HomeScreen({ navigation }) {
  const { colors, isDark, toggleTheme } = React.useContext(ThemeContext);
  const { t, lang, toggleLanguage } = React.useContext(LanguageContext);
  const { user, logout } = React.useContext(AuthContext);
  const [menuVisible, setMenuVisible] = useState(false);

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
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <LinearGradient
        colors={["#1a1a2e", "#16213e", "#0f3460"]}
        style={styles.headerBg}
      >
        <View style={styles.headerDecor1} />
        <View style={styles.headerDecor2} />
      </LinearGradient>

      <View style={styles.headerBar}>
        <View style={{ flex: 1 }}>
          <Text style={styles.greeting}>{lang === "hi" ? "Namaste" : "Hello"} {user ? (user.name || "").split(" ")[0] : ""} </Text>
          <Text style={styles.greetingSub}>{lang === "hi" ? "Aapki seva mein" : "At your service"}</Text>
        </View>
        <TouchableOpacity
          style={styles.profileCircle}
          onPress={() => navigation.navigate("Profile")}
          activeOpacity={0.7}
        >
          {user?.profilePhoto ? (
            <Image source={{ uri: user.profilePhoto }} style={styles.profileImage} />
          ) : (
            <Text style={styles.profileInitial}>
              {user?.name ? user.name.charAt(0).toUpperCase() : "?"}
            </Text>
          )}
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.menuDots}
          onPress={() => setMenuVisible(true)}
          activeOpacity={0.7}
        >
          <Ionicons name="ellipsis-vertical" size={20} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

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
          <View style={[styles.menuDropdown, { backgroundColor: colors.card }]}>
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
      >
        <View style={styles.heroSection}>
          <View style={styles.heroIconRow}>
            <View style={styles.heroIconWrap}>
              <LinearGradient colors={["#e94560", "#c23152"]} style={styles.heroIconGradient}>
                <Ionicons name="shield-checkmark" size={36} color="#FFF" />
              </LinearGradient>
            </View>
          </View>
          <Text style={styles.heroTitle}>{t.appName}</Text>
          <Text style={styles.heroSubtitle}>{t.tagline}</Text>
          <View style={styles.heroBadge}>
            <Ionicons name="checkmark-circle" size={14} color="#4CAF50" />
            <Text style={styles.heroBadgeText}>{lang === "hi" ? "23+ Yojanaayein Available" : "23+ Schemes Available"}</Text>
          </View>
        </View>

        <View style={[styles.infoCard, { backgroundColor: colors.card }]}>
          <View style={[styles.infoIconWrap, { backgroundColor: "#e9456015" }]}>
            <Ionicons name="information-circle" size={22} color="#e94560" />
          </View>
          <Text style={[styles.infoText, { color: colors.textSecondary }]}>{t.description}</Text>
        </View>

        <Text style={[styles.sectionTitle, { color: colors.text }]}>{lang === "hi" ? "Quick Access" : "Quick Access"}</Text>

        <View style={styles.featureGrid}>
          <TouchableOpacity
            style={[styles.featureCardNew, { backgroundColor: colors.card }]}
            activeOpacity={0.7}
            onPress={() => navigation.navigate("InfoScreen", { type: "categories" })}
          >
            <LinearGradient colors={["#6C63FF", "#4834d4"]} style={styles.featureIconNew}>
              <Ionicons name="people" size={26} color="#FFF" />
            </LinearGradient>
            <Text style={[styles.featureTitleNew, { color: colors.text }]}>{t.categories || "Categories"}</Text>
            <Text style={[styles.featureSubNew, { color: colors.textMuted }]}>{lang === "hi" ? "Sabhi varg" : "All groups"}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.featureCardNew, { backgroundColor: colors.card }]}
            activeOpacity={0.7}
            onPress={() => navigation.navigate("InfoScreen", { type: "documents" })}
          >
            <LinearGradient colors={["#F093FB", "#c44dff"]} style={styles.featureIconNew}>
              <Ionicons name="document-text" size={26} color="#FFF" />
            </LinearGradient>
            <Text style={[styles.featureTitleNew, { color: colors.text }]}>{lang === "hi" ? "Dastaavez" : "Documents"}</Text>
            <Text style={[styles.featureSubNew, { color: colors.textMuted }]}>{lang === "hi" ? "Zaroori papers" : "Required papers"}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.featureCardNew, { backgroundColor: colors.card }]}
            activeOpacity={0.7}
            onPress={() => navigation.navigate("InfoScreen", { type: "howtoapply" })}
          >
            <LinearGradient colors={["#4FACFE", "#0093E9"]} style={styles.featureIconNew}>
              <Ionicons name="rocket" size={26} color="#FFF" />
            </LinearGradient>
            <Text style={[styles.featureTitleNew, { color: colors.text }]}>{lang === "hi" ? "Aavedan" : "How to Apply"}</Text>
            <Text style={[styles.featureSubNew, { color: colors.textMuted }]}>{lang === "hi" ? "Step by step" : "Step by step"}</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={styles.govtUpdateCard}
          activeOpacity={0.8}
          onPress={() => navigation.navigate("GovtUpdates")}
        >
          <LinearGradient colors={["#11998e", "#38ef7d"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.govtGradient}>
            <View style={styles.govtLeft}>
              <View style={styles.govtIconWrap}>
                <Ionicons name="newspaper" size={24} color="#FFF" />
              </View>
              <View>
                <Text style={styles.govtTitle}>{lang === "hi" ? "Sarkari Updates" : "Govt Updates"}</Text>
                <Text style={styles.govtSub}>{lang === "hi" ? "Results, Admit Cards, Answer Keys" : "Results, Admit Cards, Answer Keys"}</Text>
              </View>
            </View>
            <Ionicons name="arrow-forward-circle" size={28} color="#FFF" />
          </LinearGradient>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.docTrackerCard}
          activeOpacity={0.8}
          onPress={() => navigation.navigate("DocumentTracker")}
        >
          <LinearGradient colors={["#667eea", "#764ba2"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.docGradient}>
            <View style={styles.govtLeft}>
              <View style={styles.govtIconWrap}>
                <Ionicons name="folder-open" size={24} color="#FFF" />
              </View>
              <View>
                <Text style={styles.govtTitle}>{lang === "hi" ? "Mere Documents" : "My Documents"}</Text>
                <Text style={styles.govtSub}>{lang === "hi" ? "Track & Verify karein" : "Track & Verify"}</Text>
              </View>
            </View>
            <Ionicons name="arrow-forward-circle" size={28} color="#FFF" />
          </LinearGradient>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.appInfoCard}
          activeOpacity={0.8}
          onPress={() => navigation.navigate("AppInfo")}
        >
          <LinearGradient colors={["#f093fb", "#f5576c"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.appInfoGradient}>
            <View style={styles.govtLeft}>
              <View style={styles.govtIconWrap}>
                <Ionicons name="help-circle" size={24} color="#FFF" />
              </View>
              <View>
                <Text style={styles.govtTitle}>{lang === "hi" ? "App ki Poori Jankari" : "Complete App Info"}</Text>
                <Text style={styles.govtSub}>{lang === "hi" ? "Sab kuch jaanein" : "Know everything"}</Text>
              </View>
            </View>
            <Ionicons name="arrow-forward-circle" size={28} color="#FFF" />
          </LinearGradient>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.mainButton}
          onPress={() => navigation.navigate("Profile")}
          activeOpacity={0.8}
        >
          <LinearGradient
            colors={["#e94560", "#c23152"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.mainButtonGradient}
          >
            <Ionicons name="search" size={22} color="#FFF" />
            <Text style={styles.mainButtonText}>{t.startButton}</Text>
            <Ionicons name="arrow-forward" size={20} color="#FFF" />
          </LinearGradient>
        </TouchableOpacity>

        <View style={[styles.userCard, { backgroundColor: colors.card }]}>
          {user ? (
            <View style={styles.userRow}>
              <View style={[styles.userAvatar, { backgroundColor: colors.primary + "20" }]}>
                <Text style={[styles.userAvatarText, { color: colors.primary }]}>{(user.name || "U")[0].toUpperCase()}</Text>
              </View>
              <View style={styles.userInfo}>
                <Text style={[styles.userNameNew, { color: colors.text }]}>{user.name || user.email}</Text>
                <Text style={[styles.userEmail, { color: colors.textMuted }]}>{user.email}</Text>
              </View>
              <TouchableOpacity style={[styles.logoutBtnNew, { backgroundColor: "#FF444415" }]} onPress={logout} activeOpacity={0.7}>
                <Ionicons name="log-out-outline" size={18} color="#FF4444" />
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity style={styles.loginRow} onPress={() => navigation.navigate("Login")} activeOpacity={0.7}>
              <Ionicons name="log-in-outline" size={20} color={colors.primary} />
              <Text style={[styles.loginTextNew, { color: colors.primary }]}>{t.login}</Text>
            </TouchableOpacity>
          )}
        </View>

        <Text style={styles.version}>{t.version}</Text>
      </ScrollView>
    </View>
  );
}

function MenuItem({ icon, label, value, colors, danger, onPress }) {
  return (
    <TouchableOpacity style={styles.menuItem} onPress={onPress} activeOpacity={0.6}>
      <View style={[styles.menuIconWrap, danger ? { backgroundColor: "#FF444415" } : { backgroundColor: colors.primary + "15" }]}>
        <Ionicons name={icon} size={18} color={danger ? "#FF4444" : colors.primary} />
      </View>
      <Text style={[styles.menuItemLabel, { color: danger ? "#FF4444" : colors.text }]}>{label}</Text>
      <View style={styles.menuItemRight}>
        {value && <Text style={[styles.menuItemValue, { color: colors.textMuted }]}>{value}</Text>}
        <Ionicons name="chevron-forward" size={14} color={colors.textMuted} />
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f5f6fa" },
  headerBg: { position: "absolute", top: 0, left: 0, right: 0, height: 280, borderBottomLeftRadius: 30, borderBottomRightRadius: 30 },
  headerDecor1: { position: "absolute", top: -50, right: -30, width: 150, height: 150, borderRadius: 75, backgroundColor: "rgba(233,69,96,0.15)" },
  headerDecor2: { position: "absolute", top: 30, left: -40, width: 100, height: 100, borderRadius: 50, backgroundColor: "rgba(255,255,255,0.05)" },

  headerBar: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 24, paddingTop: 56, paddingBottom: 16 },
  greeting: { fontSize: 26, fontWeight: "800", color: "#FFF", letterSpacing: 0.5 },
  greetingSub: { fontSize: 13, color: "rgba(255,255,255,0.6)", marginTop: 2 },
  menuDots: { width: 42, height: 42, borderRadius: 14, backgroundColor: "rgba(255,255,255,0.12)", alignItems: "center", justifyContent: "center" },
  profileCircle: { width: 42, height: 42, borderRadius: 21, backgroundColor: "rgba(255,255,255,0.2)", alignItems: "center", justifyContent: "center", marginLeft: 10, borderWidth: 2, borderColor: "rgba(255,255,255,0.3)" },
  profileImage: { width: 38, height: 38, borderRadius: 19 },
  profileInitial: { fontSize: 18, fontWeight: "700", color: "#FFF" },
  menuOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "flex-start", alignItems: "flex-end", paddingTop: 100, paddingRight: 20 },
  menuDropdown: { width: 260, borderRadius: 16, overflow: "hidden", elevation: 12, shadowColor: "#000", shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.3, shadowRadius: 12 },
  menuItem: { flexDirection: "row", alignItems: "center", paddingVertical: 14, paddingHorizontal: 16, gap: 12 },
  menuIconWrap: { width: 32, height: 32, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  menuItemLabel: { flex: 1, fontSize: 14, fontWeight: "600" },
  menuItemRight: { flexDirection: "row", alignItems: "center", gap: 6 },
  menuItemValue: { fontSize: 12 },

  scrollContent: { paddingHorizontal: 20, paddingBottom: 40 },
  heroSection: { alignItems: "center", paddingTop: 10, paddingBottom: 24 },
  heroIconRow: { marginBottom: 14 },
  heroIconWrap: { elevation: 8, shadowColor: "#e94560", shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8 },
  heroIconGradient: { width: 68, height: 68, borderRadius: 22, alignItems: "center", justifyContent: "center" },
  heroTitle: { fontSize: 34, fontWeight: "900", color: "#FFF", letterSpacing: 1 },
  heroSubtitle: { fontSize: 14, color: "rgba(255,255,255,0.65)", marginTop: 6 },
  heroBadge: { flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: "rgba(255,255,255,0.12)", paddingHorizontal: 14, paddingVertical: 6, borderRadius: 20, marginTop: 14, borderWidth: 1, borderColor: "rgba(255,255,255,0.15)" },
  heroBadgeText: { color: "#FFF", fontSize: 12, fontWeight: "600" },

  infoCard: { flexDirection: "row", borderRadius: 16, padding: 16, gap: 12, alignItems: "flex-start", elevation: 3, shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8, marginBottom: 28 },
  infoIconWrap: { width: 40, height: 40, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  infoText: { flex: 1, fontSize: 13, lineHeight: 20 },

  sectionTitle: { fontSize: 18, fontWeight: "800", marginBottom: 14 },
  featureGrid: { flexDirection: "row", gap: 12, marginBottom: 16 },
  featureCardNew: { flex: 1, borderRadius: 18, padding: 16, alignItems: "center", elevation: 3, shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8 },
  featureIconNew: { width: 52, height: 52, borderRadius: 16, alignItems: "center", justifyContent: "center", marginBottom: 10 },
  featureTitleNew: { fontSize: 12, fontWeight: "700", textAlign: "center" },
  featureSubNew: { fontSize: 10, marginTop: 2, textAlign: "center" },

  govtUpdateCard: { borderRadius: 18, overflow: "hidden", marginBottom: 12, elevation: 5, shadowColor: "#11998e", shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.25, shadowRadius: 8 },
  govtGradient: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", padding: 18 },
  govtLeft: { flexDirection: "row", alignItems: "center", gap: 14 },
  govtIconWrap: { width: 46, height: 46, borderRadius: 14, backgroundColor: "rgba(255,255,255,0.2)", alignItems: "center", justifyContent: "center" },
  govtTitle: { fontSize: 16, fontWeight: "700", color: "#FFF" },
  govtSub: { fontSize: 11, color: "rgba(255,255,255,0.75)", marginTop: 2 },

  docTrackerCard: { borderRadius: 18, overflow: "hidden", marginBottom: 20, elevation: 5, shadowColor: "#667eea", shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.25, shadowRadius: 8 },
  docGradient: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", padding: 18 },
  appInfoCard: { borderRadius: 18, overflow: "hidden", marginBottom: 20, elevation: 5, shadowColor: "#f093fb", shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.25, shadowRadius: 8 },
  appInfoGradient: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", padding: 18 },

  mainButton: { borderRadius: 18, overflow: "hidden", marginBottom: 20, elevation: 8, shadowColor: "#e94560", shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.35, shadowRadius: 10 },
  mainButtonGradient: { flexDirection: "row", alignItems: "center", justifyContent: "center", paddingVertical: 18, gap: 12 },
  mainButtonText: { fontSize: 18, fontWeight: "800", color: "#FFF", letterSpacing: 0.5 },

  userCard: { borderRadius: 18, padding: 16, elevation: 3, shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8 },
  userRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  userAvatar: { width: 44, height: 44, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  userAvatarText: { fontSize: 18, fontWeight: "800" },
  userInfo: { flex: 1 },
  userNameNew: { fontSize: 15, fontWeight: "700" },
  userEmail: { fontSize: 12, marginTop: 1 },
  logoutBtnNew: { width: 40, height: 40, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  loginRow: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10, paddingVertical: 8 },
  loginTextNew: { fontSize: 15, fontWeight: "700" },

  version: { color: "#bbb", fontSize: 11, textAlign: "center", marginTop: 20 },
});
