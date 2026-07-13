import React, { useState, useEffect, useContext } from "react";
import { View, Text, ScrollView, TextInput, TouchableOpacity, StyleSheet, StatusBar, Alert, Modal } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import LinearGradient from "expo-linear-gradient";
import Ionicons from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { ThemeContext } from "../context/ThemeContext";
import { LanguageContext } from "../context/LanguageContext";

export default function FamilyDashboardScreen({ navigation }) {
  const { colors } = useContext(ThemeContext);
  const { lang } = useContext(LanguageContext);
  const [members, setMembers] = useState([]);
  const [selectedMember, setSelectedMember] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newName, setNewName] = useState("");
  const [newRelation, setNewRelation] = useState("");
  const [newAge, setNewAge] = useState("");
  const [newIncome, setNewIncome] = useState("");
  const [showDocModal, setShowDocModal] = useState(false);
  const [docName, setDocName] = useState("");
  const [docType, setDocType] = useState("");
  const [showAppModal, setShowAppModal] = useState(false);
  const [appName, setAppName] = useState("");
  const [appStatus, setAppStatus] = useState("pending");

  useEffect(() => { loadMembers(); }, []);

  const loadMembers = async () => {
    const data = await AsyncStorage.getItem("familyMembers");
    if (data) setMembers(JSON.parse(data));
  };

  const saveMembers = async (m) => {
    setMembers(m);
    await AsyncStorage.setItem("familyMembers", JSON.stringify(m));
  };

  const addMember = () => {
    if (!newName.trim() || !newRelation) return;
    const member = {
      id: Date.now().toString(),
      name: newName,
      relation: newRelation,
      age: newAge ? parseInt(newAge) : 0,
      income: newIncome,
      documents: [],
      applications: [],
      eligibleSchemes: [],
    };
    const updated = [...members, member];
    saveMembers(updated);
    setShowAddModal(false);
    setNewName(""); setNewRelation(""); setNewAge(""); setNewIncome("");
  };

  const removeMember = (id) => {
    Alert.alert("Remove", "Remove this member?", [
      { text: "Cancel", style: "cancel" },
      { text: "Remove", style: "destructive", onPress: () => saveMembers(members.filter(m => m.id !== id)) }
    ]);
  };

  const addDocument = () => {
    if (!docName.trim() || !selectedMember) return;
    const doc = { id: Date.now().toString(), name: docName, type: docType, date: new Date().toISOString() };
    const updated = members.map(m =>
      m.id === selectedMember.id ? { ...m, documents: [...m.documents, doc] } : m
    );
    saveMembers(updated);
    setSelectedMember(updated.find(m => m.id === selectedMember.id));
    setShowDocModal(false);
    setDocName(""); setDocType("");
  };

  const addApplication = () => {
    if (!appName.trim() || !selectedMember) return;
    const app = { id: Date.now().toString(), scheme: appName, status: appStatus, date: new Date().toISOString() };
    const updated = members.map(m =>
      m.id === selectedMember.id ? { ...m, applications: [...m.applications, app] } : m
    );
    saveMembers(updated);
    setSelectedMember(updated.find(m => m.id === selectedMember.id));
    setShowAppModal(false);
    setAppName(""); setAppStatus("pending");
  };

  const removeDocument = (memberId, docId) => {
    const updated = members.map(m =>
      m.id === memberId ? { ...m, documents: m.documents.filter(d => d.id !== docId) } : m
    );
    saveMembers(updated);
    if (selectedMember && selectedMember.id === memberId) {
      setSelectedMember(updated.find(m => m.id === memberId));
    }
  };

  const removeApplication = (memberId, appId) => {
    const updated = members.map(m =>
      m.id === memberId ? { ...m, applications: m.applications.filter(a => a.id !== appId) } : m
    );
    saveMembers(updated);
    if (selectedMember && selectedMember.id === memberId) {
      setSelectedMember(updated.find(m => m.id === memberId));
    }
  };

  const getEligibleSchemes = (member) => {
    const schemes = [];
    const age = member.age || 0;
    const income = parseInt(member.income) || 0;

    if (member.relation === "child" && age < 18) {
      schemes.push({ id: "scholarship", name: lang === "hi" ? "छात्रवृत्ति योजना" : "Scholarship Scheme", icon: "school" });
      schemes.push({ id: "midday", name: lang === "hi" ? "मध्याह्न भोजन" : "Mid Day Meal", icon: "restaurant" });
    }
    if (member.relation === "self" || member.relation === "father") {
      if (income < 200000) {
        schemes.push({ id: "pmay", name: lang === "hi" ? "आवास योजना" : "PM Housing Scheme", icon: "home" });
        schemes.push({ id: "ujwala", name: lang === "hi" ? "उज्ज्वला योजना" : "Ujjwala Yojana", icon: "flame" });
      }
    }
    if (age > 60) {
      schemes.push({ id: "pension", name: lang === "hi" ? "वृद्धावस्था पेंशन" : "Old Age Pension", icon: "walk" });
    }
    if (member.relation === "mother" || member.relation === "sister" || member.relation === "spouse") {
      if (income < 150000) {
        schemes.push({ id: "mahila", name: lang === "hi" ? "महिला सशक्तिकरण" : "Women Empowerment", icon: "woman" });
      }
    }
    if (member.relation === "self") {
      schemes.push({ id: "pmkisan", name: lang === "hi" ? "पीएम किसान" : "PM Kisan", icon: "leaf" });
      schemes.push({ id: "pmjjby", name: lang === "hi" ? "पीएम जीवन ज्योति बीमा" : "PMJJBY", icon: "shield-checkmark" });
    }
    return schemes;
  };

  const totalSchemes = members.reduce((sum, m) => sum + getEligibleSchemes(m).length, 0);
  const totalDocuments = members.reduce((sum, m) => sum + m.documents.length, 0);

  const RELATIONS = [
    { key: "father", hi: "पिता", en: "Father", icon: "man" },
    { key: "mother", hi: "माता", en: "Mother", icon: "woman" },
    { key: "brother", hi: "भाई", en: "Brother", icon: "man" },
    { key: "sister", hi: "बहन", en: "Sister", icon: "woman" },
    { key: "spouse", hi: "पति/पत्नी", en: "Spouse", icon: "heart" },
    { key: "child", hi: "बच्चा", en: "Child", icon: "person" },
    { key: "self", hi: "स्वयं", en: "Self", icon: "person-circle" },
  ];

  const getRelationLabel = (relation) => {
    const rel = RELATIONS.find(r => r.key === relation);
    return rel ? (lang === "hi" ? rel.hi : rel.en) : relation;
  };

  const getRelationIcon = (relation) => {
    const rel = RELATIONS.find(r => r.key === relation);
    return rel ? rel.icon : "person";
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar barStyle="light-content" />
      <LinearGradient
        colors={[colors.primary, colors.primaryDark || colors.primary]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>
            {lang === "hi" ? "परिवार डैशबोर्ड" : "Family Dashboard"}
          </Text>
          <View style={{ width: 40 }} />
        </View>
      </LinearGradient>

      <View style={styles.statsContainer}>
        <View style={[styles.statBox, { backgroundColor: colors.card }]}>
          <Ionicons name="people" size={24} color={colors.primary} />
          <Text style={[styles.statNumber, { color: colors.text }]}>{members.length}</Text>
          <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
            {lang === "hi" ? "सदस्य" : "Members"}
          </Text>
        </View>
        <View style={[styles.statBox, { backgroundColor: colors.card }]}>
          <Ionicons name="document-text" size={24} color={colors.primary} />
          <Text style={[styles.statNumber, { color: colors.text }]}>{totalSchemes}</Text>
          <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
            {lang === "hi" ? "योजनाएँ" : "Schemes"}
          </Text>
        </View>
        <View style={[styles.statBox, { backgroundColor: colors.card }]}>
          <Ionicons name="folder" size={24} color={colors.primary} />
          <Text style={[styles.statNumber, { color: colors.text }]}>{totalDocuments}</Text>
          <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
            {lang === "hi" ? "दस्तावेज़" : "Documents"}
          </Text>
        </View>
      </View>

      <TouchableOpacity
        style={[styles.addButton, { backgroundColor: colors.primary }]}
        onPress={() => setShowAddModal(true)}
      >
        <Ionicons name="person-add" size={20} color="#fff" />
        <Text style={styles.addButtonText}>
          {lang === "hi" ? "सदस्य जोड़ें" : "Add Member"}
        </Text>
      </TouchableOpacity>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {members.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="people-outline" size={64} color={colors.textSecondary} />
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
              {lang === "hi"
                ? "अपने परिवार के सदस्यों को जोड़ें और उनकी योजनाओं को ट्रैक करें"
                : "Add your family members to track their schemes"}
            </Text>
          </View>
        ) : (
          members.map((member) => (
            <View key={member.id} style={[styles.memberCard, { backgroundColor: colors.card }]}>
              <TouchableOpacity
                style={styles.memberHeader}
                onPress={() => setSelectedMember(selectedMember?.id === member.id ? null : member)}
              >
                <View style={[styles.memberIcon, { backgroundColor: colors.primaryLight || colors.primary + "20" }]}>
                  <Ionicons name={getRelationIcon(member.relation)} size={28} color={colors.primary} />
                </View>
                <View style={styles.memberInfo}>
                  <Text style={[styles.memberName, { color: colors.text }]}>{member.name}</Text>
                  <Text style={[styles.memberRelation, { color: colors.textSecondary }]}>
                    {getRelationLabel(member.relation)}
                    {member.age ? ` • ${member.age} ${lang === "hi" ? "वर्ष" : "yrs"}` : ""}
                  </Text>
                  {member.income ? (
                    <Text style={[styles.memberIncome, { color: colors.primary }]}>
                      ₹{member.income}/{lang === "hi" ? "वर्ष" : "yr"}
                    </Text>
                  ) : null}
                </View>
                <TouchableOpacity onPress={() => removeMember(member.id)} style={styles.removeButton}>
                  <Ionicons name="trash-outline" size={20} color={colors.error || "#ff4444"} />
                </TouchableOpacity>
                <Ionicons
                  name={selectedMember?.id === member.id ? "chevron-up" : "chevron-down"}
                  size={20}
                  color={colors.textSecondary}
                />
              </TouchableOpacity>

              {selectedMember?.id === member.id && (
                <View style={styles.expandedContent}>
                  <View style={[styles.section, { borderTopColor: colors.border }]}>
                    <Text style={[styles.sectionTitle, { color: colors.text }]}>
                      {lang === "hi" ? "योग्य योजनाएँ" : "Eligible Schemes"}
                    </Text>
                    {getEligibleSchemes(member).length > 0 ? (
                      getEligibleSchemes(member).map((scheme) => (
                        <View key={scheme.id} style={[styles.schemeItem, { backgroundColor: colors.background }]}>
                          <Ionicons name={scheme.icon} size={20} color={colors.primary} />
                          <Text style={[styles.schemeName, { color: colors.text }]}>{scheme.name}</Text>
                        </View>
                      ))
                    ) : (
                      <Text style={[styles.noData, { color: colors.textSecondary }]}>
                        {lang === "hi" ? "कोई योजना उपलब्ध नहीं" : "No schemes available"}
                      </Text>
                    )}
                  </View>

                  <View style={[styles.section, { borderTopColor: colors.border }]}>
                    <View style={styles.sectionHeader}>
                      <Text style={[styles.sectionTitle, { color: colors.text }]}>
                        {lang === "hi" ? "दस्तावेज़" : "Documents"}
                      </Text>
                      <TouchableOpacity
                        style={[styles.sectionButton, { backgroundColor: colors.primary }]}
                        onPress={() => setShowDocModal(true)}
                      >
                        <Ionicons name="add" size={16} color="#fff" />
                        <Text style={styles.sectionButtonText}>
                          {lang === "hi" ? "जोड़ें" : "Add"}
                        </Text>
                      </TouchableOpacity>
                    </View>
                    {member.documents.length > 0 ? (
                      member.documents.map((doc) => (
                        <View key={doc.id} style={[styles.docItem, { backgroundColor: colors.background }]}>
                          <Ionicons name="document-text-outline" size={20} color={colors.primary} />
                          <View style={styles.docInfo}>
                            <Text style={[styles.docName, { color: colors.text }]}>{doc.name}</Text>
                            <Text style={[styles.docType, { color: colors.textSecondary }]}>{doc.type}</Text>
                          </View>
                          <TouchableOpacity onPress={() => removeDocument(member.id, doc.id)}>
                            <Ionicons name="close-circle" size={20} color={colors.error || "#ff4444"} />
                          </TouchableOpacity>
                        </View>
                      ))
                    ) : (
                      <Text style={[styles.noData, { color: colors.textSecondary }]}>
                        {lang === "hi" ? "कोई दस्तावेज़ नहीं" : "No documents added"}
                      </Text>
                    )}
                  </View>

                  <View style={[styles.section, { borderTopColor: colors.border }]}>
                    <View style={styles.sectionHeader}>
                      <Text style={[styles.sectionTitle, { color: colors.text }]}>
                        {lang === "hi" ? "आवेदन" : "Applications"}
                      </Text>
                      <TouchableOpacity
                        style={[styles.sectionButton, { backgroundColor: colors.primary }]}
                        onPress={() => setShowAppModal(true)}
                      >
                        <Ionicons name="add" size={16} color="#fff" />
                        <Text style={styles.sectionButtonText}>
                          {lang === "hi" ? "जोड़ें" : "Add"}
                        </Text>
                      </TouchableOpacity>
                    </View>
                    {member.applications.length > 0 ? (
                      member.applications.map((app) => (
                        <View key={app.id} style={[styles.appItem, { backgroundColor: colors.background }]}>
                          <Ionicons name="clipboard-outline" size={20} color={colors.primary} />
                          <View style={styles.appInfo}>
                            <Text style={[styles.appName, { color: colors.text }]}>{app.scheme}</Text>
                            <View style={[styles.statusBadge, {
                              backgroundColor: app.status === "approved" ? "#4CAF50" :
                                app.status === "pending" ? "#FFC107" : "#FF5722"
                            }]}>
                              <Text style={styles.statusText}>{app.status}</Text>
                            </View>
                          </View>
                          <TouchableOpacity onPress={() => removeApplication(member.id, app.id)}>
                            <Ionicons name="close-circle" size={20} color={colors.error || "#ff4444"} />
                          </TouchableOpacity>
                        </View>
                      ))
                    ) : (
                      <Text style={[styles.noData, { color: colors.textSecondary }]}>
                        {lang === "hi" ? "कोई आवेदन नहीं" : "No applications tracked"}
                      </Text>
                    )}
                  </View>
                </View>
              )}
            </View>
          ))
        )}
      </ScrollView>

      <Modal visible={showAddModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.card }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.text }]}>
                {lang === "hi" ? "सदस्य जोड़ें" : "Add Member"}
              </Text>
              <TouchableOpacity onPress={() => setShowAddModal(false)}>
                <Ionicons name="close" size={24} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={[styles.inputLabel, { color: colors.text }]}>
                {lang === "hi" ? "नाम" : "Name"}
              </Text>
              <TextInput
                style={[styles.input, { backgroundColor: colors.background, color: colors.text, borderColor: colors.border }]}
                placeholder={lang === "hi" ? "नाम दर्ज करें" : "Enter name"}
                placeholderTextColor={colors.textSecondary}
                value={newName}
                onChangeText={setNewName}
              />

              <Text style={[styles.inputLabel, { color: colors.text }]}>
                {lang === "hi" ? "रिश्ता" : "Relation"}
              </Text>
              <View style={styles.chipsContainer}>
                {RELATIONS.map((rel) => (
                  <TouchableOpacity
                    key={rel.key}
                    style={[
                      styles.chip,
                      {
                        backgroundColor: newRelation === rel.key ? colors.primary : colors.background,
                        borderColor: newRelation === rel.key ? colors.primary : colors.border,
                      },
                    ]}
                    onPress={() => setNewRelation(rel.key)}
                  >
                    <Ionicons
                      name={rel.icon}
                      size={16}
                      color={newRelation === rel.key ? "#fff" : colors.text}
                    />
                    <Text
                      style={[
                        styles.chipText,
                        { color: newRelation === rel.key ? "#fff" : colors.text },
                      ]}
                    >
                      {lang === "hi" ? rel.hi : rel.en}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={[styles.inputLabel, { color: colors.text }]}>
                {lang === "hi" ? "आयु" : "Age"}
              </Text>
              <TextInput
                style={[styles.input, { backgroundColor: colors.background, color: colors.text, borderColor: colors.border }]}
                placeholder={lang === "hi" ? "आयु दर्ज करें" : "Enter age"}
                placeholderTextColor={colors.textSecondary}
                keyboardType="numeric"
                value={newAge}
                onChangeText={setNewAge}
              />

              <Text style={[styles.inputLabel, { color: colors.text }]}>
                {lang === "hi" ? "वार्षिक आय" : "Annual Income"}
              </Text>
              <TextInput
                style={[styles.input, { backgroundColor: colors.background, color: colors.text, borderColor: colors.border }]}
                placeholder={lang === "hi" ? "आय दर्ज करें" : "Enter income"}
                placeholderTextColor={colors.textSecondary}
                keyboardType="numeric"
                value={newIncome}
                onChangeText={setNewIncome}
              />
            </ScrollView>

            <TouchableOpacity
              style={[styles.modalButton, { backgroundColor: colors.primary }]}
              onPress={addMember}
            >
              <Text style={styles.modalButtonText}>
                {lang === "hi" ? "जोड़ें" : "Add Member"}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <Modal visible={showDocModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.card }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.text }]}>
                {lang === "hi" ? "दस्तावेज़ जोड़ें" : "Add Document"}
              </Text>
              <TouchableOpacity onPress={() => setShowDocModal(false)}>
                <Ionicons name="close" size={24} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <Text style={[styles.inputLabel, { color: colors.text }]}>
              {lang === "hi" ? "दस्तावेज़ का नाम" : "Document Name"}
            </Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.background, color: colors.text, borderColor: colors.border }]}
              placeholder={lang === "hi" ? "जैसे आधार कार्ड" : "e.g. Aadhar Card"}
              placeholderTextColor={colors.textSecondary}
              value={docName}
              onChangeText={setDocName}
            />

            <Text style={[styles.inputLabel, { color: colors.text }]}>
              {lang === "hi" ? "प्रकार" : "Type"}
            </Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.background, color: colors.text, borderColor: colors.border }]}
              placeholder={lang === "hi" ? "जैसे पहचान पत्र" : "e.g. Identity Proof"}
              placeholderTextColor={colors.textSecondary}
              value={docType}
              onChangeText={setDocType}
            />

            <TouchableOpacity
              style={[styles.modalButton, { backgroundColor: colors.primary }]}
              onPress={addDocument}
            >
              <Text style={styles.modalButtonText}>
                {lang === "hi" ? "जोड़ें" : "Add Document"}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <Modal visible={showAppModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.card }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.text }]}>
                {lang === "hi" ? "आवेदन जोड़ें" : "Add Application"}
              </Text>
              <TouchableOpacity onPress={() => setShowAppModal(false)}>
                <Ionicons name="close" size={24} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <Text style={[styles.inputLabel, { color: colors.text }]}>
              {lang === "hi" ? "योजना का नाम" : "Scheme Name"}
            </Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.background, color: colors.text, borderColor: colors.border }]}
              placeholder={lang === "hi" ? "योजना का नाम दर्ज करें" : "Enter scheme name"}
              placeholderTextColor={colors.textSecondary}
              value={appName}
              onChangeText={setAppName}
            />

            <Text style={[styles.inputLabel, { color: colors.text }]}>
              {lang === "hi" ? "स्थिति" : "Status"}
            </Text>
            <View style={styles.chipsContainer}>
              {["pending", "approved", "rejected"].map((status) => (
                <TouchableOpacity
                  key={status}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: appStatus === status ? colors.primary : colors.background,
                      borderColor: appStatus === status ? colors.primary : colors.border,
                    },
                  ]}
                  onPress={() => setAppStatus(status)}
                >
                  <Text
                    style={[
                      styles.chipText,
                      { color: appStatus === status ? "#fff" : colors.text },
                    ]}
                  >
                    {status === "pending" ? (lang === "hi" ? "लंबित" : "Pending") :
                      status === "approved" ? (lang === "hi" ? "स्वीकृत" : "Approved") :
                        (lang === "hi" ? "अस्वीकृत" : "Rejected")}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <TouchableOpacity
              style={[styles.modalButton, { backgroundColor: colors.primary }]}
              onPress={addApplication}
            >
              <Text style={styles.modalButtonText}>
                {lang === "hi" ? "जोड़ें" : "Add Application"}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingTop: 10,
    paddingBottom: 20,
    paddingHorizontal: 20,
  },
  headerContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.2)",
    justifyContent: "center",
    alignItems: "center",
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#fff",
  },
  statsContainer: {
    flexDirection: "row",
    paddingHorizontal: 16,
    paddingVertical: 16,
    gap: 12,
  },
  statBox: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 16,
    borderRadius: 14,
    gap: 4,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: "700",
  },
  statLabel: {
    fontSize: 12,
  },
  addButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginHorizontal: 16,
    marginBottom: 16,
    paddingVertical: 14,
    borderRadius: 14,
    gap: 8,
  },
  addButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  content: {
    flex: 1,
    paddingHorizontal: 16,
  },
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 60,
    gap: 16,
  },
  emptyText: {
    fontSize: 16,
    textAlign: "center",
    lineHeight: 24,
  },
  memberCard: {
    borderRadius: 14,
    marginBottom: 12,
    overflow: "hidden",
  },
  memberHeader: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    gap: 12,
  },
  memberIcon: {
    width: 52,
    height: 52,
    borderRadius: 26,
    justifyContent: "center",
    alignItems: "center",
  },
  memberInfo: {
    flex: 1,
    gap: 2,
  },
  memberName: {
    fontSize: 16,
    fontWeight: "600",
  },
  memberRelation: {
    fontSize: 13,
  },
  memberIncome: {
    fontSize: 13,
    fontWeight: "500",
    marginTop: 2,
  },
  removeButton: {
    padding: 8,
  },
  expandedContent: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  section: {
    borderTopWidth: 1,
    paddingTop: 16,
    marginTop: 8,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: "600",
  },
  sectionButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    gap: 4,
  },
  sectionButtonText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "500",
  },
  schemeItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    borderRadius: 10,
    marginBottom: 8,
    gap: 12,
  },
  schemeName: {
    fontSize: 14,
    flex: 1,
  },
  docItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    borderRadius: 10,
    marginBottom: 8,
    gap: 12,
  },
  docInfo: {
    flex: 1,
  },
  docName: {
    fontSize: 14,
    fontWeight: "500",
  },
  docType: {
    fontSize: 12,
    marginTop: 2,
  },
  appItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    borderRadius: 10,
    marginBottom: 8,
    gap: 12,
  },
  appInfo: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  appName: {
    fontSize: 14,
    fontWeight: "500",
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  statusText: {
    color: "#fff",
    fontSize: 11,
    fontWeight: "600",
    textTransform: "capitalize",
  },
  noData: {
    fontSize: 13,
    fontStyle: "italic",
    textAlign: "center",
    paddingVertical: 12,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  modalContent: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    maxHeight: "80%",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 24,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "700",
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 15,
    marginBottom: 16,
  },
  chipsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 16,
  },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    gap: 6,
  },
  chipText: {
    fontSize: 13,
    fontWeight: "500",
  },
  modalButton: {
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 8,
  },
  modalButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
});
