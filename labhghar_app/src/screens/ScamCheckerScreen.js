import React, { useState, useContext } from "react";
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  Alert,
  Linking,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import LinearGradient from "expo-linear-gradient";
import Ionicons from "@expo/vector-icons";
import { ThemeContext } from "../context/ThemeContext";
import { LanguageContext } from "../context/LanguageContext";

export default function ScamCheckerScreen({ navigation }) {
  const { colors } = useContext(ThemeContext);
  const { lang } = useContext(LanguageContext);
  const [inputType, setInputType] = useState("link");
  const [inputValue, setInputValue] = useState("");
  const [checking, setChecking] = useState(false);
  const [result, setResult] = useState(null);
  const [showTips, setShowTips] = useState(false);
  const [showDomains, setShowDomains] = useState(false);

  const OFFICIAL_DOMAINS = [
    "gov.in",
    "nic.in",
    "rbi.org.in",
    "sebi.gov.in",
    "cbic.gov.in",
    "incometaxindia.gov.in",
    "epfindia.gov.in",
    "uidai.gov.in",
    "india.gov.in",
    "mygov.in",
    "pmkisan.gov.in",
    "pmjay.gov.in",
  ];

  const TIPS = [
    {
      key: "verify_source",
      hi: "हमेशा सरकारी वेबसाइट पर जाकर जानकारी की पुष्टि करें",
      en: "Always verify information by visiting official government websites",
    },
    {
      key: "never_share_otp",
      hi: "कभी भी OTP, PIN या पासवर्ड किसी को न दें",
      en: "Never share OTP, PIN or password with anyone",
    },
    {
      key: "no_money",
      hi: "सरकारी योजनाओं के लिए कभी पैसे न भेजें",
      en: "Never send money for government schemes",
    },
    {
      key: "check_url",
      hi: "URL में gov.in या nic.in होना चाहिए",
      en: "URL should contain gov.in or nic.in",
    },
    {
      key: "dont_click_links",
      hi: "अज्ञात लिंक पर क्लिक न करें",
      en: "Do not click on unknown links",
    },
    {
      key: "report",
      hi: "संदिग्ध संदेशों की रिपोर्ट करें",
      en: "Report suspicious messages",
    },
  ];

  const checkForScam = () => {
    if (!inputValue.trim()) {
      Alert.alert(
        lang === "hi" ? "कृपया जानकारी दें" : "Please enter something to check"
      );
      return;
    }
    setChecking(true);
    setResult(null);

    setTimeout(() => {
      let score = 0;
      let flags = [];
      const input = inputValue.toLowerCase();

      if (inputType === "link") {
        const isOfficial = OFFICIAL_DOMAINS.some((d) => input.includes(d));
        if (!isOfficial && (input.includes("http") || input.includes("www"))) {
          score += 4;
          flags.push({
            type: "warning",
            textHi: "अनौपचारिक वेबसाइट",
            textEn: "Unofficial website",
          });
        }
        if (
          input.includes("bit.ly") ||
          input.includes("tinyurl") ||
          input.includes("t.co")
        ) {
          score += 2;
          flags.push({
            type: "warning",
            textHi: "छोटा URL उपयोग किया गया",
            textEn: "Shortened URL used",
          });
        }
      }

      if (
        input.includes("urgently") ||
        input.includes("जल्दी") ||
        input.includes("last chance") ||
        input.includes("आखिरी मौका")
      ) {
        score += 3;
        flags.push({
          type: "danger",
          textHi: "अत्यधिक जल्दबाजी",
          textEn: "Excessive urgency",
        });
      }
      if (
        input.includes("send money") ||
        input.includes("pay ₹") ||
        input.includes("पैसे भेजें") ||
        input.includes("registration fee")
      ) {
        score += 4;
        flags.push({
          type: "danger",
          textHi: "पैसे मांग रहे हैं",
          textEn: "Asking for money",
        });
      }
      if (
        input.includes("aadhaar number") ||
        input.includes("pan number") ||
        input.includes("otp") ||
        input.includes("bank account")
      ) {
        score += 3;
        flags.push({
          type: "warning",
          textHi: "व्यक्तिगत जानकारी मांग रहे हैं",
          textEn: "Asking for personal info",
        });
      }
      if (
        input.includes("100% guarantee") ||
        input.includes("100% पक्का") ||
        input.includes("definitely")
      ) {
        score += 3;
        flags.push({
          type: "warning",
          textHi: "100% गारंटी का दावा",
          textEn: "100% guarantee claim",
        });
      }
      if (
        input.includes("whatsapp") ||
        input.includes("forward this") ||
        input.includes("इसे भेजें")
      ) {
        score += 2;
        flags.push({
          type: "info",
          textHi: "WhatsApp/SMS से फैलाया जा रहा",
          textEn: "Being spread via WhatsApp/SMS",
        });
      }

      let verdict, confidence;
      if (score <= 2) {
        verdict = "safe";
        confidence = Math.min(95, 80 + score * 5);
      } else if (score <= 5) {
        verdict = "suspicious";
        confidence = Math.min(90, 60 + score * 5);
      } else {
        verdict = "scam";
        confidence = Math.min(98, 70 + score * 4);
      }

      setResult({ verdict, confidence, flags, score });
      setChecking(false);
    }, 1500);
  };

  const handleReportScam = () => {
    const subject = encodeURIComponent(
      lang === "hi" ? "धोखाधड़ी की रिपोर्ट" : "Scam Report"
    );
    const body = encodeURIComponent(
      (lang === "hi" ? "संदिग्ध जानकारी:\n" : "Suspicious information:\n") +
        inputValue
    );
    Linking.openURL(`mailto:cybercrime@gov.in?subject=${subject}&body=${body}`);
  };

  const getVerdictConfig = () => {
    if (!result) return null;
    switch (result.verdict) {
      case "safe":
        return {
          icon: "shield-checkmark",
          color: "#22c55e",
          bg: "#dcfce7",
          textHi: "सुरक्षित प्रतीत होता है",
          textEn: "Appears Safe",
        };
      case "suspicious":
        return {
          icon: "warning",
          color: "#f59e0b",
          bg: "#fef3c7",
          textHi: "संदिग्ध",
          textEn: "Suspicious",
        };
      case "scam":
        return {
          icon: "shield-checkmark",
          color: "#ef4444",
          bg: "#fee2e2",
          textHi: "संभावित धोखाधड़ी",
          textEn: "Likely Scam",
        };
      default:
        return null;
    }
  };

  const getFlagIcon = (type) => {
    switch (type) {
      case "danger":
        return "alert-circle";
      case "warning":
        return "warning";
      case "info":
        return "information-circle";
      default:
        return "help-circle";
    }
  };

  const getFlagColor = (type) => {
    switch (type) {
      case "danger":
        return "#ef4444";
      case "warning":
        return "#f59e0b";
      case "info":
        return "#3b82f6";
      default:
        return "#6b7280";
    }
  };

  const verdictConfig = getVerdictConfig();

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <StatusBar barStyle="light-content" />
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        <LinearGradient
          colors={["#1e3a5f", "#2563eb"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.header}
        >
          <View style={styles.headerRow}>
            <TouchableOpacity
              onPress={() => navigation.goBack()}
              style={styles.backBtn}
            >
              <Ionicons name="arrow-back" size={24} color="#fff" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>
              {lang === "hi" ? "धोखाधड़ी जांचकर्ता" : "Scam Checker"}
            </Text>
            <View style={{ width: 40 }} />
          </View>
          <Text style={styles.headerSubtitle}>
            {lang === "hi"
              ? "सरकारी नोटिस/लिंक की जांच करें"
              : "Check government notices/links"}
          </Text>
        </LinearGradient>

        <View style={styles.content}>
          <View style={[styles.card, { backgroundColor: colors.card }]}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              {lang === "hi"
                ? "जांच का प्रकार चुनें"
                : "Select type of check"}
            </Text>
            <View style={styles.typeRow}>
              <TouchableOpacity
                onPress={() => {
                  setInputType("link");
                  setResult(null);
                }}
                style={[
                  styles.typeBtn,
                  inputType === "link" && {
                    backgroundColor: "#2563eb",
                    borderColor: "#2563eb",
                  },
                ]}
              >
                <Ionicons
                  name="link"
                  size={18}
                  color={inputType === "link" ? "#fff" : colors.text}
                />
                <Text
                  style={[
                    styles.typeBtnText,
                    { color: inputType === "link" ? "#fff" : colors.text },
                  ]}
                >
                  Link
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => {
                  setInputType("text");
                  setResult(null);
                }}
                style={[
                  styles.typeBtn,
                  inputType === "text" && {
                    backgroundColor: "#2563eb",
                    borderColor: "#2563eb",
                  },
                ]}
              >
                <Ionicons
                  name="document-text"
                  size={18}
                  color={inputType === "text" ? "#fff" : colors.text}
                />
                <Text
                  style={[
                    styles.typeBtnText,
                    { color: inputType === "text" ? "#fff" : colors.text },
                  ]}
                >
                  Text
                </Text>
              </TouchableOpacity>
            </View>

            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: colors.background,
                  color: colors.text,
                  borderColor: colors.border,
                },
              ]}
              placeholder={
                inputType === "link"
                  ? lang === "hi"
                    ? "यहां URL पेस्ट करें..."
                    : "Paste URL here..."
                  : lang === "hi"
                  ? "नोटिस का टेक्स्ट पेस्ट करें..."
                  : "Paste notice text here..."
              }
              placeholderTextColor={colors.placeholder}
              value={inputValue}
              onChangeText={(text) => {
                setInputValue(text);
                setResult(null);
              }}
              multiline={inputType === "text"}
              numberOfLines={inputType === "text" ? 6 : 1}
              textAlignVertical={inputType === "text" ? "top" : "center"}
              autoCapitalize="none"
              autoCorrect={false}
            />

            <TouchableOpacity
              onPress={checkForScam}
              disabled={checking}
              activeOpacity={0.8}
            >
              <LinearGradient
                colors={
                  checking ? ["#94a3b8", "#94a3b8"] : ["#2563eb", "#1d4ed8"]
                }
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.checkBtn}
              >
                {checking ? (
                  <View style={styles.loadingRow}>
                    <Ionicons name="hourglass" size={20} color="#fff" />
                    <Text style={styles.checkBtnText}>
                      {lang === "hi" ? "जांच हो रही है..." : "Checking..."}
                    </Text>
                  </View>
                ) : (
                  <View style={styles.loadingRow}>
                    <Ionicons name="search" size={20} color="#fff" />
                    <Text style={styles.checkBtnText}>
                      {lang === "hi" ? "अभी जांचें" : "Check Now"}
                    </Text>
                  </View>
                )}
              </LinearGradient>
            </TouchableOpacity>
          </View>

          {checking && (
            <View style={[styles.card, styles.loadingCard, { backgroundColor: colors.card }]}>
              <Ionicons name="scan" size={48} color="#2563eb" style={{ opacity: 0.6 }} />
              <Text style={[styles.loadingText, { color: colors.text }]}>
                {lang === "hi"
                  ? "जानकारी की जांच हो रही है..."
                  : "Analyzing information..."}
              </Text>
              <View style={styles.dotsRow}>
                <View style={[styles.dot, { backgroundColor: "#2563eb" }]} />
                <View style={[styles.dot, { backgroundColor: "#2563eb", opacity: 0.7 }]} />
                <View style={[styles.dot, { backgroundColor: "#2563eb", opacity: 0.4 }]} />
              </View>
            </View>
          )}

          {result && verdictConfig && (
            <View style={[styles.card, { backgroundColor: colors.card }]}>
              <View
                style={[
                  styles.verdictHeader,
                  { backgroundColor: verdictConfig.bg },
                ]}
              >
                <Ionicons
                  name={verdictConfig.icon}
                  size={48}
                  color={verdictConfig.color}
                />
                <Text
                  style={[styles.verdictText, { color: verdictConfig.color }]}
                >
                  {lang === "hi"
                    ? verdictConfig.textHi
                    : verdictConfig.textEn}
                </Text>
                <Text style={[styles.confidenceText, { color: verdictConfig.color }]}>
                  {lang === "hi" ? "विश्वास स्तर" : "Confidence"}:{" "}
                  {result.confidence}%
                </Text>
              </View>

              {result.flags.length > 0 && (
                <View style={styles.flagsSection}>
                  <Text style={[styles.flagsTitle, { color: colors.text }]}>
                    {lang === "hi" ? "पहचानी गई समस्याएं" : "Issues Found"}:
                  </Text>
                  {result.flags.map((flag, i) => (
                    <View key={i} style={styles.flagItem}>
                      <Ionicons
                        name={getFlagIcon(flag.type)}
                        size={20}
                        color={getFlagColor(flag.type)}
                      />
                      <Text
                        style={[styles.flagText, { color: colors.text }]}
                      >
                        {lang === "hi" ? flag.textHi : flag.textEn}
                      </Text>
                    </View>
                  ))}
                </View>
              )}

              {result.verdict !== "safe" && (
                <TouchableOpacity
                  onPress={handleReportScam}
                  style={styles.reportBtn}
                  activeOpacity={0.8}
                >
                  <Ionicons name="mail" size={18} color="#fff" />
                  <Text style={styles.reportBtnText}>
                    {lang === "hi" ? "धोखाधड़ी की रिपोर्ट करें" : "Report Scam"}
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          )}

          <TouchableOpacity
            onPress={() => setShowTips(!showTips)}
            style={[styles.card, { backgroundColor: colors.card }]}
            activeOpacity={0.8}
          >
            <View style={styles.expandableHeader}>
              <View style={styles.expandableTitleRow}>
                <Ionicons name="bulb" size={22} color="#2563eb" />
                <Text style={[styles.expandableTitle, { color: colors.text }]}>
                  {lang === "hi"
                    ? "सुरक्षित रहने के सुझाव"
                    : "Tips to Stay Safe"}
                </Text>
              </View>
              <Ionicons
                name={showTips ? "chevron-up" : "chevron-down"}
                size={22}
                color={colors.text}
              />
            </View>
            {showTips && (
              <View style={styles.tipsList}>
                {TIPS.map((tip, i) => (
                  <View key={tip.key} style={styles.tipItem}>
                    <View style={styles.tipNumber}>
                      <Text style={styles.tipNumberText}>{i + 1}</Text>
                    </View>
                    <Text style={[styles.tipText, { color: colors.text }]}>
                      {lang === "hi" ? tip.hi : tip.en}
                    </Text>
                  </View>
                ))}
              </View>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => setShowDomains(!showDomains)}
            style={[styles.card, { backgroundColor: colors.card }]}
            activeOpacity={0.8}
          >
            <View style={styles.expandableHeader}>
              <View style={styles.expandableTitleRow}>
                <Ionicons name="globe" size={22} color="#2563eb" />
                <Text style={[styles.expandableTitle, { color: colors.text }]}>
                  {lang === "hi"
                    ? "आधिकारिक सरकारी डोमेन"
                    : "Official Government Domains"}
                </Text>
              </View>
              <Ionicons
                name={showDomains ? "chevron-up" : "chevron-down"}
                size={22}
                color={colors.text}
              />
            </View>
            {showDomains && (
              <View style={styles.domainsGrid}>
                {OFFICIAL_DOMAINS.map((domain) => (
                  <View
                    key={domain}
                    style={[styles.domainChip, { borderColor: colors.border }]}
                  >
                    <Ionicons name="checkmark-circle" size={14} color="#22c55e" />
                    <Text style={[styles.domainText, { color: colors.text }]}>
                      {domain}
                    </Text>
                  </View>
                ))}
              </View>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingTop: 12,
    paddingBottom: 28,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: "rgba(255,255,255,0.15)",
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#fff",
  },
  headerSubtitle: {
    fontSize: 13,
    color: "rgba(255,255,255,0.8)",
    textAlign: "center",
  },
  content: {
    padding: 16,
  },
  card: {
    borderRadius: 14,
    padding: 18,
    marginBottom: 14,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: "600",
    marginBottom: 12,
  },
  typeRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 14,
  },
  typeBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: "#d1d5db",
  },
  typeBtnText: {
    fontSize: 14,
    fontWeight: "600",
  },
  input: {
    borderWidth: 1.5,
    borderRadius: 10,
    padding: 14,
    fontSize: 14,
    marginBottom: 14,
  },
  checkBtn: {
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
  },
  loadingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  checkBtnText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
  },
  loadingCard: {
    alignItems: "center",
    paddingVertical: 32,
  },
  loadingText: {
    fontSize: 15,
    marginTop: 14,
    fontWeight: "500",
  },
  dotsRow: {
    flexDirection: "row",
    gap: 8,
    marginTop: 16,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  verdictHeader: {
    alignItems: "center",
    paddingVertical: 20,
    borderRadius: 12,
    marginBottom: 14,
  },
  verdictText: {
    fontSize: 20,
    fontWeight: "700",
    marginTop: 8,
  },
  confidenceText: {
    fontSize: 14,
    fontWeight: "500",
    marginTop: 4,
  },
  flagsSection: {
    marginBottom: 14,
  },
  flagsTitle: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 10,
  },
  flagItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 8,
    borderBottomWidth: 0.5,
    borderBottomColor: "#e5e7eb",
  },
  flagText: {
    fontSize: 14,
    flex: 1,
  },
  reportBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "#ef4444",
    paddingVertical: 12,
    borderRadius: 10,
  },
  reportBtnText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
  },
  expandableHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  expandableTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  expandableTitle: {
    fontSize: 15,
    fontWeight: "600",
  },
  tipsList: {
    marginTop: 14,
  },
  tipItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    marginBottom: 10,
  },
  tipNumber: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: "#2563eb",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 1,
  },
  tipNumberText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "700",
  },
  tipText: {
    fontSize: 13,
    lineHeight: 19,
    flex: 1,
  },
  domainsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 14,
  },
  domainChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  domainText: {
    fontSize: 12,
    fontWeight: "500",
  },
});
