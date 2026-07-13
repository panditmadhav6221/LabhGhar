import React, { useState, useContext, useEffect, useRef } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  Alert,
  Animated,
  Share,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import * as FileSystem from "expo-file-system";
import { ThemeContext } from "../context/ThemeContext";
import { LanguageContext } from "../context/LanguageContext";

const DOWNLOADS = [
  { id: 1, titleHi: "PM-KISAN आवेदन फॉर्म", titleEn: "PM-KISAN Application Form", type: "PDF", size: "245 KB", icon: "document-text", color: "#F44336", category: "forms" },
  { id: 2, titleHi: "आय प्रमाणपत्र फॉर्म", titleEn: "Income Certificate Form", type: "PDF", size: "180 KB", icon: "document-text", color: "#FF9800", category: "forms" },
  { id: 3, titleHi: "जाति प्रमाणपत्र फॉर्म", titleEn: "Caste Certificate Form", type: "PDF", size: "195 KB", icon: "document-text", color: "#4CAF50", category: "forms" },
  { id: 4, titleHi: "निवास प्रमाणपत्र फॉर्म", titleEn: "Residence Certificate Form", type: "PDF", size: "210 KB", icon: "document-text", color: "#3F51B5", category: "forms" },
  { id: 5, titleHi: "SSC CGL Syllabus 2025", titleEn: "SSC CGL Syllabus 2025", type: "PDF", size: "1.2 MB", icon: "document-text", color: "#9C27B0", category: "syllabus" },
  { id: 6, titleHi: "UPSC Prelims Syllabus", titleEn: "UPSC Prelims Syllabus", type: "PDF", size: "1.5 MB", icon: "document-text", color: "#000080", category: "syllabus" },
  { id: 7, titleHi: "Railway Group D Syllabus", titleEn: "Railway Group D Syllabus", type: "PDF", size: "980 KB", icon: "document-text", color: "#795548", category: "syllabus" },
  { id: 8, titleHi: "बैंकिंग Previous Papers", titleEn: "Banking Previous Papers", type: "PDF", size: "2.1 MB", icon: "document-text", color: "#607D8B", category: "previous" },
];

const TAB_FILTERS = [
  { key: "all", labelHi: "सभी", labelEn: "All", icon: "apps" },
  { key: "forms", labelHi: "फॉर्म", labelEn: "Forms", icon: "document" },
  { key: "syllabus", labelHi: "पाठ्यक्रम", labelEn: "Syllabus", icon: "book" },
  { key: "previous", labelHi: "पिछले पेपर", labelEn: "Previous Papers", icon: "archive" },
];

export default function DownloadCenterScreen({ navigation }) {
  const { colors } = useContext(ThemeContext);
  const { lang } = useContext(LanguageContext);
  const [activeTab, setActiveTab] = useState("all");
  const [downloadedFiles, setDownloadedFiles] = useState({});
  const [downloadingProgress, setDownloadingProgress] = useState({});
  const [storageInfo, setStorageInfo] = useState({ downloaded: "12.4 MB", available: "2.1 GB" });
  const progressAnims = useRef({});

  const filteredDownloads = activeTab === "all"
    ? DOWNLOADS
    : DOWNLOADS.filter((d) => d.category === activeTab);

  const getStorageInfo = async () => {
    try {
      const cacheDir = FileSystem.cacheDirectory;
      const info = await FileSystem.getFreeDiskStorageAsync();
      const availableGB = (info / (1024 * 1024 * 1024)).toFixed(1);
      setStorageInfo((prev) => ({ ...prev, available: `${availableGB} GB` }));
    } catch (error) {
      console.log("Storage info error:", error);
    }
  };

  useEffect(() => {
    getStorageInfo();
  }, []);

  const startDownload = (item) => {
    if (downloadedFiles[item.id]) {
      Alert.alert(
        lang === "hi" ? "पहले से डाउनलोड हो गया" : "Already Downloaded",
        lang === "hi" ? `"${lang === "hi" ? item.titleHi : item.titleEn}" पहले से डाउनलोड हो गया है।` : `"${item.titleEn}" is already downloaded.`,
        [
          { text: lang === "hi" ? "ठीक है" : "OK", style: "cancel" },
          {
            text: lang === "hi" ? "हटाएं" : "Delete",
            style: "destructive",
            onPress: () => handleDelete(item.id),
          },
        ]
      );
      return;
    }

    setDownloadingProgress((prev) => ({ ...prev, [item.id]: 0 }));

    if (!progressAnims.current[item.id]) {
      progressAnims.current[item.id] = new Animated.Value(0);
    }

    let progress = 0;
    const interval = setInterval(() => {
      progress += Math.random() * 15 + 5;
      if (progress >= 100) {
        progress = 100;
        clearInterval(interval);
        setTimeout(() => {
          setDownloadedFiles((prev) => ({ ...prev, [item.id]: true }));
          setDownloadingProgress((prev) => {
            const updated = { ...prev };
            delete updated[item.id];
            return updated;
          });
          Alert.alert(
            lang === "hi" ? "डाउनलोड पूर्ण" : "Download Complete",
            lang === "hi" ? `"${item.titleHi}" सफलतापूर्वक डाउनलोड हो गया।` : `"${item.titleEn}" downloaded successfully.`
          );
        }, 300);
      }
      setDownloadingProgress((prev) => ({ ...prev, [item.id]: Math.min(progress, 100) }));
      Animated.timing(progressAnims.current[item.id], {
        toValue: Math.min(progress, 100) / 100,
        duration: 200,
        useNativeDriver: false,
      }).start();
    }, 400);
  };

  const handleDelete = (id) => {
    Alert.alert(
      lang === "hi" ? "डाउनलोड हटाएं" : "Delete Download",
      lang === "hi" ? "क्या आप इस डाउनलोड को हटाना चाहते हैं?" : "Do you want to delete this download?",
      [
        { text: lang === "hi" ? "रद्द करें" : "Cancel", style: "cancel" },
        {
          text: lang === "hi" ? "हटाएं" : "Delete",
          style: "destructive",
          onPress: () => {
            setDownloadedFiles((prev) => {
              const updated = { ...prev };
              delete updated[id];
              return updated;
            });
          },
        },
      ]
    );
  };

  const handleShare = async (item) => {
    try {
      await Share.share({
        message: `${lang === "hi" ? item.titleHi : item.titleEn}\n${lang === "hi" ? "लघुघर ऐप से डाउनलोड करें" : "Download from LabhGhar App"}`,
      });
    } catch (error) {
      console.log("Share error:", error);
    }
  };

  const downloadedCount = Object.keys(downloadedFiles).length;

  return (
    <SafeAreaView edges={["top"]} style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar barStyle="light-content" />

      <View style={styles.tricolorStrip}>
        <View style={[styles.stripPart, { backgroundColor: colors.saffron }]} />
        <View style={[styles.stripPart, { backgroundColor: colors.white }]} />
        <View style={[styles.stripPart, { backgroundColor: colors.green }]} />
      </View>

      <LinearGradient colors={[colors.headerGradientStart, colors.headerGradientEnd]} style={styles.header}>
        <View style={styles.headerRow}>
          <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={24} color="#FFF" />
          </TouchableOpacity>
          <View style={styles.headerInfo}>
            <Text style={styles.headerTitle}>{lang === "hi" ? "डाउनलोड सेंटर" : "Download Center"}</Text>
            <Text style={styles.headerSub}>{lang === "hi" ? "PDF, फॉर्म और ऑफलाइन सामग्री" : "PDFs, Forms & Offline Content"}</Text>
          </View>
          <TouchableOpacity style={styles.refreshBtn}>
            <Ionicons name="cloud-download" size={20} color="#FFF" />
          </TouchableOpacity>
        </View>
      </LinearGradient>

      <View style={[styles.storageBar, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Ionicons name="folder-open" size={18} color={colors.navyBlue} />
        <View style={styles.storageInfo}>
          <Text style={[styles.storageText, { color: colors.text }]}>
            {lang === "hi" ? `${storageInfo.downloaded} डाउनलोड` : `${storageInfo.downloaded} downloaded`}
          </Text>
          <Text style={[styles.storageSubText, { color: colors.textMuted }]}>
            {lang === "hi" ? `${storageInfo.available} उपलब्ध` : `${storageInfo.available} available`}
          </Text>
        </View>
        <View style={styles.storageStats}>
          <Text style={[styles.downloadCount, { color: colors.navyBlue }]}>{downloadedCount}</Text>
          <Text style={[styles.downloadLabel, { color: colors.textMuted }]}>
            {lang === "hi" ? "फ़ाइलें" : "Files"}
          </Text>
        </View>
      </View>

      <View style={styles.filterRow}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterScroll}>
          {TAB_FILTERS.map((f) => (
            <TouchableOpacity
              key={f.key}
              style={[styles.filterBtn, activeTab === f.key && { backgroundColor: colors.navyBlue }]}
              onPress={() => setActiveTab(f.key)}
              activeOpacity={0.7}
            >
              <Ionicons name={f.icon} size={14} color={activeTab === f.key ? "#FFF" : colors.textSecondary} />
              <Text style={[styles.filterText, { color: activeTab === f.key ? "#FFF" : colors.textSecondary }]}>
                {lang === "hi" ? f.labelHi : f.labelEn}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {filteredDownloads.length === 0 ? (
          <View style={styles.emptyBox}>
            <Ionicons name="cloud-download-outline" size={50} color={colors.textMuted} />
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
              {lang === "hi" ? "कोई डाउनलोड उपलब्ध नहीं" : "No downloads available"}
            </Text>
          </View>
        ) : (
          filteredDownloads.map((item) => {
            const isDownloaded = downloadedFiles[item.id];
            const isDownloading = downloadingProgress[item.id] !== undefined;
            const progress = downloadingProgress[item.id] || 0;

            return (
              <View key={item.id} style={[styles.downloadCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <View style={[styles.downloadIconWrap, { backgroundColor: item.color + "15" }]}>
                  <Ionicons name={item.icon} size={28} color={item.color} />
                </View>
                <View style={styles.downloadInfo}>
                  <Text style={[styles.downloadTitle, { color: colors.text }]} numberOfLines={2}>
                    {lang === "hi" ? item.titleHi : item.titleEn}
                  </Text>
                  <View style={styles.downloadMeta}>
                    <View style={[styles.typeBadge, { backgroundColor: item.color + "20" }]}>
                      <Text style={[styles.typeText, { color: item.color }]}>{item.type}</Text>
                    </View>
                    <Text style={[styles.sizeText, { color: colors.textMuted }]}>{item.size}</Text>
                  </View>
                  {isDownloading && (
                    <View style={styles.progressContainer}>
                      <View style={[styles.progressTrack, { backgroundColor: colors.border }]}>
                        <Animated.View
                          style={[
                            styles.progressFill,
                            {
                              width: progressAnims.current[item.id]
                                ? progressAnims.current[item.id].interpolate({
                                    inputRange: [0, 1],
                                    outputRange: ["0%", "100%"],
                                  })
                                : `${progress}%`,
                              backgroundColor: item.color,
                            },
                          ]}
                        />
                      </View>
                      <Text style={[styles.progressText, { color: colors.textMuted }]}>{Math.round(progress)}%</Text>
                    </View>
                  )}
                </View>
                <View style={styles.downloadActions}>
                  {isDownloaded ? (
                    <>
                      <TouchableOpacity
                        style={[styles.actionBtn, { backgroundColor: colors.navyBlue + "15" }]}
                        onPress={() => handleShare(item)}
                        activeOpacity={0.7}
                      >
                        <Ionicons name="share-social" size={16} color={colors.navyBlue} />
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={[styles.actionBtn, { backgroundColor: "#F4433615" }]}
                        onPress={() => handleDelete(item.id)}
                        activeOpacity={0.7}
                      >
                        <Ionicons name="trash" size={16} color="#F44336" />
                      </TouchableOpacity>
                    </>
                  ) : (
                    <TouchableOpacity
                      style={[styles.downloadBtn, isDownloading && styles.downloadBtnDisabled]}
                      onPress={() => startDownload(item)}
                      activeOpacity={0.7}
                      disabled={isDownloading}
                    >
                      {isDownloading ? (
                        <Ionicons name="hourglass" size={16} color="#FFF" />
                      ) : (
                        <Ionicons name="download" size={16} color="#FFF" />
                      )}
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            );
          })
        )}

        {downloadedCount > 0 && (
          <>
            <View style={[styles.sectionDivider, { backgroundColor: colors.border }]} />
            <View style={styles.sectionHeader}>
              <Ionicons name="checkmark-done-circle" size={20} color={colors.navyBlue} />
              <Text style={[styles.sectionTitle, { color: colors.text }]}>
                {lang === "hi" ? "डाउनलोड की गई फ़ाइलें" : "Downloaded Files"}
              </Text>
              <Text style={[styles.sectionCount, { color: colors.textMuted }]}>{downloadedCount}</Text>
            </View>
            {DOWNLOADS.filter((d) => downloadedFiles[d.id]).map((item) => (
              <View key={`dl-${item.id}`} style={[styles.downloadedCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <View style={[styles.downloadedIcon, { backgroundColor: item.color + "15" }]}>
                  <Ionicons name="checkmark-circle" size={22} color="#4CAF50" />
                </View>
                <View style={styles.downloadedInfo}>
                  <Text style={[styles.downloadedTitle, { color: colors.text }]} numberOfLines={1}>
                    {lang === "hi" ? item.titleHi : item.titleEn}
                  </Text>
                  <Text style={[styles.downloadedMeta, { color: colors.textMuted }]}>{item.type} • {item.size}</Text>
                </View>
                <View style={styles.downloadedActions}>
                  <TouchableOpacity
                    style={[styles.smallActionBtn, { backgroundColor: colors.navyBlue + "15" }]}
                    onPress={() => handleShare(item)}
                    activeOpacity={0.7}
                  >
                    <Ionicons name="share-social" size={14} color={colors.navyBlue} />
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.smallActionBtn, { backgroundColor: "#F4433615" }]}
                    onPress={() => handleDelete(item.id)}
                    activeOpacity={0.7}
                  >
                    <Ionicons name="trash" size={14} color="#F44336" />
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </>
        )}

        <View style={[styles.infoBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Ionicons name="information-circle" size={20} color={colors.navyBlue} />
          <Text style={[styles.infoText, { color: colors.textSecondary }]}>
            {lang === "hi"
              ? "डाउनलोड की गई फ़ाइलें ऑफलाइन एक्सेस के लिए उपलब्ध होंगी। आप इन्हें कभी भी हटा सकते हैं।"
              : "Downloaded files will be available for offline access. You can delete them anytime."}
          </Text>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  tricolorStrip: { flexDirection: "row", height: 24 },
  stripPart: { flex: 1 },
  header: { paddingTop: 0, paddingBottom: 12 },
  headerRow: {
    flexDirection: "row", alignItems: "center",
    paddingHorizontal: 16, paddingTop: 8, gap: 12,
  },
  backBtn: {
    width: 42, height: 42, borderRadius: 14,
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center", justifyContent: "center",
  },
  headerInfo: { flex: 1 },
  headerTitle: { fontSize: 20, fontWeight: "bold", color: "#FFF" },
  headerSub: { fontSize: 12, color: "rgba(255,255,255,0.7)", marginTop: 2 },
  refreshBtn: {
    width: 42, height: 42, borderRadius: 14,
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center", justifyContent: "center",
  },
  storageBar: {
    flexDirection: "row", alignItems: "center",
    marginHorizontal: 16, marginTop: 12, padding: 14,
    borderRadius: 14, borderWidth: 1, gap: 10,
  },
  storageInfo: { flex: 1 },
  storageText: { fontSize: 13, fontWeight: "700" },
  storageSubText: { fontSize: 11, marginTop: 2 },
  storageStats: { alignItems: "center" },
  downloadCount: { fontSize: 18, fontWeight: "800" },
  downloadLabel: { fontSize: 10, fontWeight: "500" },
  filterRow: { paddingTop: 12 },
  filterScroll: { paddingHorizontal: 16, gap: 8 },
  filterBtn: {
    flexDirection: "row", alignItems: "center", gap: 4,
    paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10,
    backgroundColor: "rgba(0,0,0,0.05)",
  },
  filterText: { fontSize: 11, fontWeight: "600" },
  scrollContent: { padding: 16, paddingBottom: 40 },
  emptyBox: { alignItems: "center", paddingTop: 80 },
  emptyText: { marginTop: 12, fontSize: 14 },
  downloadCard: {
    flexDirection: "row", alignItems: "center",
    borderRadius: 14, padding: 14, borderWidth: 1,
    marginBottom: 12, gap: 12, elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
  },
  downloadIconWrap: {
    width: 50, height: 50, borderRadius: 14,
    alignItems: "center", justifyContent: "center",
  },
  downloadInfo: { flex: 1, gap: 6 },
  downloadTitle: { fontSize: 14, fontWeight: "700", lineHeight: 20 },
  downloadMeta: { flexDirection: "row", alignItems: "center", gap: 8 },
  typeBadge: {
    paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6,
  },
  typeText: { fontSize: 10, fontWeight: "700" },
  sizeText: { fontSize: 11, fontWeight: "500" },
  progressContainer: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 4 },
  progressTrack: { flex: 1, height: 6, borderRadius: 3, overflow: "hidden" },
  progressFill: { height: "100%", borderRadius: 3 },
  progressText: { fontSize: 11, fontWeight: "600", minWidth: 36 },
  downloadActions: { alignItems: "center", gap: 8 },
  actionBtn: {
    width: 36, height: 36, borderRadius: 10,
    alignItems: "center", justifyContent: "center",
  },
  downloadBtn: {
    width: 40, height: 40, borderRadius: 12,
    backgroundColor: "#000080",
    alignItems: "center", justifyContent: "center",
  },
  downloadBtnDisabled: { opacity: 0.6 },
  sectionDivider: { height: 1, marginVertical: 16 },
  sectionHeader: {
    flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 12,
  },
  sectionTitle: { fontSize: 16, fontWeight: "700", flex: 1 },
  sectionCount: { fontSize: 13, fontWeight: "600" },
  downloadedCard: {
    flexDirection: "row", alignItems: "center",
    borderRadius: 14, padding: 12, borderWidth: 1,
    marginBottom: 10, gap: 10,
  },
  downloadedIcon: {
    width: 40, height: 40, borderRadius: 10,
    alignItems: "center", justifyContent: "center",
  },
  downloadedInfo: { flex: 1 },
  downloadedTitle: { fontSize: 13, fontWeight: "600" },
  downloadedMeta: { fontSize: 11, marginTop: 2 },
  downloadedActions: { flexDirection: "row", gap: 6 },
  smallActionBtn: {
    width: 32, height: 32, borderRadius: 8,
    alignItems: "center", justifyContent: "center",
  },
  infoBox: {
    flexDirection: "row", borderRadius: 14, padding: 14,
    gap: 10, alignItems: "flex-start", marginTop: 8, borderWidth: 1,
  },
  infoText: { flex: 1, fontSize: 12, lineHeight: 18 },
});
