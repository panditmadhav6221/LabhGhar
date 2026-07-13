import React, { useState, useEffect, useContext, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  RefreshControl,
  Linking,
  FlatList,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { ThemeContext } from '../context/ThemeContext';
import { LanguageContext } from '../context/LanguageContext';
import { AuthContext } from '../context/AuthContext';
import { getCertificates, getCertificateDetail } from '../api/client';

const CERTIFICATE_CATEGORIES = [
  { id: 'all', label: 'All', labelHi: 'सभी', icon: 'apps' },
  { id: 'caste', label: 'Caste', labelHi: 'जाति', icon: 'people' },
  { id: 'income', label: 'Income', labelHi: 'आय', icon: 'wallet' },
  { id: 'residence', label: 'Residence', labelHi: 'निवास', icon: 'home' },
  { id: 'disability', label: 'Disability', labelHi: 'विकलांगता', icon: 'accessibility' },
];

const STATE_LINKS = [
  { id: 'national', label: 'National', labelHi: 'राष्ट्रीय', url: 'https://digitalindia.gov.in' },
  { id: 'up', label: 'UP', labelHi: 'उत्तर प्रदेश', url: 'https://up.gov.in' },
  { id: 'mp', label: 'MP', labelHi: 'मध्य प्रदेश', url: 'https://mp.gov.in' },
  { id: 'rajasthan', label: 'Rajasthan', labelHi: 'राजस्थान', url: 'https://rajasthan.gov.in' },
  { id: 'bihar', label: 'Bihar', labelHi: 'बिहार', url: 'https://state.bihar.gov.in' },
];

const CERTIFICATE_ICONS = {
  sc_st: 'people-circle',
  obc: 'people',
  income: 'wallet',
  ews: 'cash',
  domicile: 'home',
  disability: 'accessibility',
  non_creamy: 'layer',
  default: 'document-text',
};

const CertificateGuideScreen = ({ navigation }) => {
  const { colors } = useContext(ThemeContext);
  const { t, lang } = useContext(LanguageContext);
  const { token } = useContext(AuthContext);

  const [certificates, setCertificates] = useState([]);
  const [filteredCertificates, setFilteredCertificates] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedId, setExpandedId] = useState(null);
  const [certificateDetails, setCertificateDetails] = useState({});
  const [loading, setLoading] = useState(true);
  const [loadingDetails, setLoadingDetails] = useState({});
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const isHindi = lang === 'hi';

  const fetchCertificates = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await getCertificates(token);
      const data = response.data || response;
      setCertificates(Array.isArray(data) ? data : []);
      setFilteredCertificates(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Failed to fetch certificates:', err);
      setError(err.message || 'Failed to load certificates');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchCertificates();
  }, [fetchCertificates]);

  useEffect(() => {
    let result = [...certificates];

    if (selectedCategory !== 'all') {
      const categoryMap = {
        caste: ['sc_st', 'obc', 'non_creamy'],
        income: ['income', 'ews'],
        residence: ['domicile'],
        disability: ['disability'],
      };
      const allowedTypes = categoryMap[selectedCategory] || [];
      result = result.filter(
        (cert) => allowedTypes.includes(cert.type) || allowedTypes.includes(cert.category)
      );
    }

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        (cert) =>
          (cert.name && cert.name.toLowerCase().includes(query)) ||
          (cert.nameHi && cert.nameHi.includes(searchQuery)) ||
          (cert.description && cert.description.toLowerCase().includes(query)) ||
          (cert.descriptionHi && cert.descriptionHi.includes(searchQuery))
      );
    }

    setFilteredCertificates(result);
  }, [certificates, selectedCategory, searchQuery]);

  const fetchCertificateDetail = useCallback(
    async (certId) => {
      if (certificateDetails[certId]) return;

      try {
        setLoadingDetails((prev) => ({ ...prev, [certId]: true }));
        const response = await getCertificateDetail(certId, token);
        const data = response.data || response;
        setCertificateDetails((prev) => ({ ...prev, [certId]: data }));
      } catch (err) {
        console.error('Failed to fetch certificate detail:', err);
      } finally {
        setLoadingDetails((prev) => ({ ...prev, [certId]: false }));
      }
    },
    [certificateDetails, token]
  );

  const handleExpand = useCallback(
    (certId) => {
      if (expandedId === certId) {
        setExpandedId(null);
      } else {
        setExpandedId(certId);
        fetchCertificateDetail(certId);
      }
    },
    [expandedId, fetchCertificateDetail]
  );

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    setCertificateDetails({});
    await fetchCertificates();
    setRefreshing(false);
  }, [fetchCertificates]);

  const openLink = useCallback((url) => {
    Linking.openURL(url).catch((err) => {
      console.error('Failed to open URL:', err);
    });
  }, []);

  const styles = useMemo(
    () =>
      StyleSheet.create({
        container: {
          flex: 1,
          backgroundColor: colors.background,
        },
        safeArea: {
          flex: 0,
          backgroundColor: 'transparent',
        },
        headerGradient: {
          paddingTop: 10,
          paddingBottom: 20,
          paddingHorizontal: 16,
        },
        tricolorStrip: {
          flexDirection: 'row',
          height: 4,
          marginBottom: 12,
          borderRadius: 2,
          overflow: 'hidden',
        },
        triStrip: {
          flex: 1,
        },
        headerTop: {
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 12,
        },
        backBtn: {
          width: 40,
          height: 40,
          borderRadius: 20,
          backgroundColor: 'rgba(255,255,255,0.2)',
          justifyContent: 'center',
          alignItems: 'center',
        },
        headerTitle: {
          fontSize: 20,
          fontWeight: '700',
          color: '#FFFFFF',
          textAlign: 'center',
          flex: 1,
        },
        headerSubtitle: {
          fontSize: 12,
          color: 'rgba(255,255,255,0.8)',
          textAlign: 'center',
          marginTop: 2,
        },
        headerSpacer: {
          width: 40,
        },
        searchContainer: {
          flexDirection: 'row',
          alignItems: 'center',
          backgroundColor: 'rgba(255,255,255,0.95)',
          borderRadius: 12,
          paddingHorizontal: 12,
          height: 44,
        },
        searchIcon: {
          marginRight: 8,
        },
        searchInput: {
          flex: 1,
          fontSize: 15,
          color: '#333',
          paddingVertical: 0,
        },
        clearBtn: {
          padding: 4,
        },
        categorySection: {
          paddingVertical: 12,
          paddingHorizontal: 16,
        },
        categoryLabel: {
          fontSize: 13,
          fontWeight: '600',
          color: colors.text,
          marginBottom: 8,
          opacity: 0.7,
        },
        categoryScroll: {
          flexDirection: 'row',
        },
        categoryChip: {
          flexDirection: 'row',
          alignItems: 'center',
          paddingHorizontal: 14,
          paddingVertical: 8,
          borderRadius: 20,
          marginRight: 8,
          backgroundColor: colors.card,
          borderWidth: 1.5,
          borderColor: colors.border || '#E0E0E0',
        },
        categoryChipActive: {
          backgroundColor: colors.primary || '#FF6B35',
          borderColor: colors.primary || '#FF6B35',
        },
        categoryChipIcon: {
          marginRight: 6,
        },
        categoryChipText: {
          fontSize: 13,
          fontWeight: '600',
          color: colors.text,
        },
        categoryChipTextActive: {
          color: '#FFFFFF',
        },
        content: {
          flex: 1,
          paddingHorizontal: 16,
        },
        countText: {
          fontSize: 13,
          color: colors.text,
          opacity: 0.6,
          marginBottom: 12,
          fontWeight: '500',
        },
        certificateCard: {
          backgroundColor: colors.card,
          borderRadius: 14,
          marginBottom: 12,
          overflow: 'hidden',
          borderWidth: 1,
          borderColor: colors.border || '#F0F0F0',
          elevation: 2,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 1 },
          shadowOpacity: 0.08,
          shadowRadius: 4,
        },
        cardHeader: {
          flexDirection: 'row',
          alignItems: 'center',
          padding: 14,
        },
        cardIconContainer: {
          width: 48,
          height: 48,
          borderRadius: 14,
          justifyContent: 'center',
          alignItems: 'center',
          marginRight: 12,
        },
        cardInfo: {
          flex: 1,
        },
        cardName: {
          fontSize: 15,
          fontWeight: '700',
          color: colors.text,
          marginBottom: 2,
        },
        cardNameHi: {
          fontSize: 13,
          color: colors.text,
          opacity: 0.7,
          marginBottom: 4,
        },
        cardMeta: {
          flexDirection: 'row',
          flexWrap: 'wrap',
          gap: 8,
        },
        metaBadge: {
          flexDirection: 'row',
          alignItems: 'center',
          backgroundColor: colors.background,
          paddingHorizontal: 8,
          paddingVertical: 3,
          borderRadius: 6,
        },
        metaBadgeIcon: {
          marginRight: 4,
        },
        metaBadgeText: {
          fontSize: 11,
          color: colors.text,
          opacity: 0.8,
          fontWeight: '500',
        },
        expandBtn: {
          width: 32,
          height: 32,
          borderRadius: 16,
          backgroundColor: colors.background,
          justifyContent: 'center',
          alignItems: 'center',
        },
        cardDescription: {
          fontSize: 13,
          color: colors.text,
          opacity: 0.65,
          lineHeight: 18,
          paddingHorizontal: 14,
          paddingBottom: 12,
        },
        expandedContent: {
          borderTopWidth: 1,
          borderTopColor: colors.border || '#F0F0F0',
          paddingHorizontal: 14,
          paddingTop: 14,
          paddingBottom: 6,
        },
        sectionTitle: {
          fontSize: 14,
          fontWeight: '700',
          color: colors.text,
          marginBottom: 10,
          flexDirection: 'row',
          alignItems: 'center',
        },
        sectionTitleIcon: {
          marginRight: 8,
        },
        documentItem: {
          flexDirection: 'row',
          alignItems: 'center',
          paddingVertical: 7,
          paddingLeft: 4,
        },
        docCheckIcon: {
          marginRight: 10,
        },
        docText: {
          fontSize: 13,
          color: colors.text,
          flex: 1,
          lineHeight: 18,
        },
        docTextHi: {
          fontSize: 12,
          color: colors.text,
          opacity: 0.6,
          marginLeft: 28,
          marginBottom: 2,
        },
        processContainer: {
          marginTop: 16,
        },
        stepContainer: {
          flexDirection: 'row',
          marginBottom: 16,
        },
        stepIndicator: {
          width: 28,
          alignItems: 'center',
        },
        stepCircle: {
          width: 28,
          height: 28,
          borderRadius: 14,
          justifyContent: 'center',
          alignItems: 'center',
        },
        stepNumber: {
          fontSize: 12,
          fontWeight: '700',
          color: '#FFFFFF',
        },
        stepLine: {
          width: 2,
          flex: 1,
          backgroundColor: colors.border || '#E0E0E0',
          marginTop: 4,
        },
        stepContent: {
          flex: 1,
          marginLeft: 10,
          paddingBottom: 4,
        },
        stepTitle: {
          fontSize: 13,
          fontWeight: '600',
          color: colors.text,
          marginBottom: 3,
        },
        stepTitleHi: {
          fontSize: 12,
          color: colors.text,
          opacity: 0.6,
          marginBottom: 4,
        },
        stepDesc: {
          fontSize: 12,
          color: colors.text,
          opacity: 0.7,
          lineHeight: 17,
        },
        stateLinksContainer: {
          marginTop: 16,
        },
        stateLinksScroll: {
          flexDirection: 'row',
        },
        stateChip: {
          flexDirection: 'row',
          alignItems: 'center',
          backgroundColor: colors.background,
          paddingHorizontal: 12,
          paddingVertical: 8,
          borderRadius: 10,
          marginRight: 8,
          borderWidth: 1,
          borderColor: colors.border || '#E0E0E0',
        },
        stateChipText: {
          fontSize: 12,
          fontWeight: '600',
          color: colors.text,
          marginRight: 4,
        },
        applyButton: {
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: colors.primary || '#FF6B35',
          borderRadius: 12,
          paddingVertical: 12,
          marginTop: 16,
          marginBottom: 8,
        },
        applyButtonText: {
          fontSize: 14,
          fontWeight: '700',
          color: '#FFFFFF',
          marginRight: 8,
        },
        loadingContainer: {
          flex: 1,
          justifyContent: 'center',
          alignItems: 'center',
          paddingVertical: 60,
        },
        loadingText: {
          marginTop: 12,
          fontSize: 14,
          color: colors.text,
          opacity: 0.6,
        },
        errorContainer: {
          flex: 1,
          justifyContent: 'center',
          alignItems: 'center',
          paddingVertical: 60,
          paddingHorizontal: 32,
        },
        errorIcon: {
          marginBottom: 16,
        },
        errorText: {
          fontSize: 16,
          fontWeight: '600',
          color: colors.text,
          marginBottom: 8,
          textAlign: 'center',
        },
        errorSubtext: {
          fontSize: 13,
          color: colors.text,
          opacity: 0.6,
          textAlign: 'center',
          marginBottom: 20,
        },
        retryButton: {
          backgroundColor: colors.primary || '#FF6B35',
          paddingHorizontal: 24,
          paddingVertical: 10,
          borderRadius: 10,
        },
        retryButtonText: {
          color: '#FFFFFF',
          fontSize: 14,
          fontWeight: '600',
        },
        emptyContainer: {
          flex: 1,
          justifyContent: 'center',
          alignItems: 'center',
          paddingVertical: 60,
          paddingHorizontal: 32,
        },
        emptyIcon: {
          marginBottom: 16,
        },
        emptyText: {
          fontSize: 16,
          fontWeight: '600',
          color: colors.text,
          marginBottom: 6,
        },
        emptySubtext: {
          fontSize: 13,
          color: colors.text,
          opacity: 0.6,
          textAlign: 'center',
        },
        detailLoading: {
          paddingVertical: 16,
          alignItems: 'center',
        },
        detailLoadingText: {
          fontSize: 12,
          color: colors.text,
          opacity: 0.5,
          marginTop: 8,
        },
      }),
    [colors]
  );

  const getCertificateIcon = (cert) => {
    const type = cert.type || cert.category || 'default';
    return CERTIFICATE_ICONS[type] || CERTIFICATE_ICONS.default;
  };

  const getIconColor = (cert) => {
    const colors_map = {
      sc_st: '#9C27B0',
      obc: '#3F51B5',
      income: '#4CAF50',
      ews: '#FF9800',
      domicile: '#2196F3',
      disability: '#E91E63',
      non_creamy: '#795548',
    };
    return colors_map[cert.type || cert.category] || colors.primary || '#FF6B35';
  };

  const renderCategoryChip = (category) => {
    const isActive = selectedCategory === category.id;
    return (
      <TouchableOpacity
        key={category.id}
        style={[styles.categoryChip, isActive && styles.categoryChipActive]}
        onPress={() => setSelectedCategory(category.id)}
        activeOpacity={0.7}
      >
        <Ionicons
          name={category.icon}
          size={14}
          color={isActive ? '#FFFFFF' : colors.text}
          style={styles.categoryChipIcon}
        />
        <Text style={[styles.categoryChipText, isActive && styles.categoryChipTextActive]}>
          {isHindi ? category.labelHi : category.label}
        </Text>
      </TouchableOpacity>
    );
  };

  const renderDocumentItem = (doc, index) => (
    <View key={index}>
      <View style={styles.documentItem}>
        <Ionicons
          name="checkmark-circle"
          size={18}
          color={colors.primary || '#FF6B35'}
          style={styles.docCheckIcon}
        />
        <Text style={styles.docText}>{isHindi ? doc.nameHi || doc.name : doc.name}</Text>
      </View>
      {doc.description && (
        <Text style={styles.docTextHi}>{isHindi ? doc.descriptionHi || doc.description : doc.description}</Text>
      )}
    </View>
  );

  const renderStep = (step, index, totalSteps) => (
    <View key={index} style={styles.stepContainer}>
      <View style={styles.stepIndicator}>
        <View style={[styles.stepCircle, { backgroundColor: colors.primary || '#FF6B35' }]}>
          <Text style={styles.stepNumber}>{index + 1}</Text>
        </View>
        {index < totalSteps - 1 && <View style={styles.stepLine} />}
      </View>
      <View style={styles.stepContent}>
        <Text style={styles.stepTitle}>{isHindi ? step.titleHi || step.title : step.title}</Text>
        {step.titleHi && !isHindi && <Text style={styles.stepTitleHi}>{step.titleHi}</Text>}
        <Text style={styles.stepDesc}>{isHindi ? step.descriptionHi || step.description : step.description}</Text>
      </View>
    </View>
  );

  const renderStateChip = (state) => (
    <TouchableOpacity
      key={state.id}
      style={styles.stateChip}
      onPress={() => openLink(state.url)}
      activeOpacity={0.7}
    >
      <Text style={styles.stateChipText}>{isHindi ? state.labelHi : state.label}</Text>
      <Ionicons name="external-link" size={12} color={colors.primary || '#FF6B35'} />
    </TouchableOpacity>
  );

  const renderCertificateCard = ({ item: cert }) => {
    const isExpanded = expandedId === cert.id;
    const details = certificateDetails[cert.id];
    const isLoadingDetails = loadingDetails[cert.id];
    const iconColor = getIconColor(cert);

    return (
      <View style={styles.certificateCard}>
        <TouchableOpacity
          style={styles.cardHeader}
          onPress={() => handleExpand(cert.id)}
          activeOpacity={0.7}
        >
          <View style={[styles.cardIconContainer, { backgroundColor: `${iconColor}18` }]}>
            <Ionicons name={getCertificateIcon(cert)} size={24} color={iconColor} />
          </View>
          <View style={styles.cardInfo}>
            <Text style={styles.cardName}>{isHindi ? cert.nameHi || cert.name : cert.name}</Text>
            {cert.nameHi && !isHindi && <Text style={styles.cardNameHi}>{cert.nameHi}</Text>}
            <View style={styles.cardMeta}>
              {cert.validity && (
                <View style={styles.metaBadge}>
                  <Ionicons name="time-outline" size={11} color={colors.text} style={styles.metaBadgeIcon} />
                  <Text style={styles.metaBadgeText}>
                    {isHindi ? 'वैधता:' : 'Validity:'} {cert.validity}
                  </Text>
                </View>
              )}
              {cert.fee !== undefined && (
                <View style={styles.metaBadge}>
                  <Ionicons name="cash-outline" size={11} color={colors.text} style={styles.metaBadgeIcon} />
                  <Text style={styles.metaBadgeText}>
                    {isHindi ? 'शुल्क:' : 'Fee:'} {cert.fee === 0 || cert.fee === '0' || cert.fee === 'Free' ? (isHindi ? 'मुफ्त' : 'Free') : cert.fee}
                  </Text>
                </View>
              )}
              {cert.processingTime && (
                <View style={styles.metaBadge}>
                  <Ionicons name="speedometer-outline" size={11} color={colors.text} style={styles.metaBadgeIcon} />
                  <Text style={styles.metaBadgeText}>
                    {isHindi ? 'समय:' : 'Time:'} {cert.processingTime}
                  </Text>
                </View>
              )}
            </View>
          </View>
          <View style={styles.expandBtn}>
            <Ionicons
              name={isExpanded ? 'chevron-up' : 'chevron-down'}
              size={18}
              color={colors.text}
            />
          </View>
        </TouchableOpacity>

        {(cert.description || cert.descriptionHi) && !isExpanded && (
          <Text style={styles.cardDescription}>
            {isHindi ? cert.descriptionHi || cert.description : cert.description}
          </Text>
        )}

        {isExpanded && (
          <View style={styles.expandedContent}>
            {cert.description && (
              <Text style={styles.cardDescription}>
                {isHindi ? cert.descriptionHi || cert.description : cert.description}
              </Text>
            )}

            {isLoadingDetails ? (
              <View style={styles.detailLoading}>
                <ActivityIndicator size="small" color={colors.primary || '#FF6B35'} />
                <Text style={styles.detailLoadingText}>
                  {isHindi ? 'विवरण लोड हो रहा है...' : 'Loading details...'}
                </Text>
              </View>
            ) : details ? (
              <>
                {details.documents && details.documents.length > 0 && (
                  <View style={{ marginTop: 12 }}>
                    <Text style={styles.sectionTitle}>
                      <Ionicons
                        name="document-text"
                        size={16}
                        color={colors.primary || '#FF6B35'}
                        style={styles.sectionTitleIcon}
                      />
                      {isHindi ? 'आवश्यक दस्तावेज' : 'Required Documents'}
                    </Text>
                    {details.documents.map((doc, index) => renderDocumentItem(doc, index))}
                  </View>
                )}

                {details.process && details.process.length > 0 && (
                  <View style={styles.processContainer}>
                    <Text style={styles.sectionTitle}>
                      <Ionicons
                        name="list-circle"
                        size={16}
                        color={colors.primary || '#FF6B35'}
                        style={styles.sectionTitleIcon}
                      />
                      {isHindi ? 'आवेदन प्रक्रिया' : 'Application Process'}
                    </Text>
                    {details.process.map((step, index) => renderStep(step, index, details.process.length))}
                  </View>
                )}

                <View style={styles.stateLinksContainer}>
                  <Text style={styles.sectionTitle}>
                    <Ionicons
                      name="globe-outline"
                      size={16}
                      color={colors.primary || '#FF6B35'}
                      style={styles.sectionTitleIcon}
                    />
                    {isHindi ? 'राज्य-वार आवेदन लिंक' : 'State-wise Apply Links'}
                  </Text>
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    style={styles.stateLinksScroll}
                  >
                    {STATE_LINKS.map((state) => renderStateChip(state))}
                  </ScrollView>
                </View>

                <TouchableOpacity
                  style={styles.applyButton}
                  onPress={() => {
                    const url = details.applyUrl || details.apply_url || 'https://digitalindia.gov.in';
                    openLink(url);
                  }}
                  activeOpacity={0.8}
                >
                  <Text style={styles.applyButtonText}>
                    {isHindi ? 'अभी आवेदन करें' : 'Apply Now'}
                  </Text>
                  <Ionicons name="external-link" size={16} color="#FFFFFF" />
                </TouchableOpacity>
              </>
            ) : (
              <View style={styles.detailLoading}>
                <Text style={styles.detailLoadingText}>
                  {isHindi ? 'कोई विवरण उपलब्ध नहीं' : 'No details available'}
                </Text>
              </View>
            )}
          </View>
        )}
      </View>
    );
  };

  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <Ionicons name="document-text-outline" size={56} color={colors.border || '#E0E0E0'} style={styles.emptyIcon} />
      <Text style={styles.emptyText}>
        {searchQuery
          ? isHindi
            ? 'कोई प्रमाण पत्र नहीं मिला'
            : 'No certificates found'
          : isHindi
          ? 'कोई प्रमाण पत्र उपलब्ध नहीं'
          : 'No certificates available'}
      </Text>
      <Text style={styles.emptySubtext}>
        {searchQuery
          ? isHindi
            ? 'अपना खोज शब्द बदलकर देखें'
            : 'Try changing your search terms'
          : isHindi
          ? 'जल्द ही अपडेट होंगे'
          : 'Will be updated soon'}
      </Text>
    </View>
  );

  const renderErrorState = () => (
    <View style={styles.errorContainer}>
      <Ionicons name="alert-circle-outline" size={56} color="#F44336" style={styles.errorIcon} />
      <Text style={styles.errorText}>
        {isHindi ? 'कुछ गलत हो गया' : 'Something went wrong'}
      </Text>
      <Text style={styles.errorSubtext}>{error}</Text>
      <TouchableOpacity style={styles.retryButton} onPress={fetchCertificates}>
        <Text style={styles.retryButtonText}>{isHindi ? 'पुनः प्रयास करें' : 'Retry'}</Text>
      </TouchableOpacity>
    </View>
  );

  const renderContent = () => {
    if (loading) {
      return (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary || '#FF6B35'} />
          <Text style={styles.loadingText}>
            {isHindi ? 'प्रमाण पत्र लोड हो रहे हैं...' : 'Loading certificates...'}
          </Text>
        </View>
      );
    }

    if (error) {
      return renderErrorState();
    }

    return (
      <>
        <View style={styles.categorySection}>
          <Text style={styles.categoryLabel}>
            {isHindi ? 'श्रेणी चुनें' : 'Select Category'}
          </Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryScroll}>
            {CERTIFICATE_CATEGORIES.map(renderCategoryChip)}
          </ScrollView>
        </View>

        <View style={styles.content}>
          <Text style={styles.countText}>
            {isHindi
              ? `${filteredCertificates.length} प्रमाण पत्र उपलब्ध`
              : `${filteredCertificates.length} certificates available`}
          </Text>

          {filteredCertificates.length === 0 ? (
            renderEmptyState()
          ) : (
            <FlatList
              data={filteredCertificates}
              renderItem={renderCertificateCard}
              keyExtractor={(item) => String(item.id || item._id || Math.random())}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ paddingBottom: 24 }}
              refreshControl={
                <RefreshControl
                  refreshing={refreshing}
                  onRefresh={handleRefresh}
                  colors={[colors.primary || '#FF6B35']}
                  tintColor={colors.primary || '#FF6B35'}
                />
              }
            />
          )}
        </View>
      </>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <LinearGradient
        colors={[colors.primary || '#FF6B35', colors.primaryDark || '#E55A2B', '#D84315']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.headerGradient}
      >
        <View style={styles.tricolorStrip}>
          <View style={[styles.triStrip, { backgroundColor: '#FF9933' }]} />
          <View style={[styles.triStrip, { backgroundColor: '#FFFFFF' }]} />
          <View style={[styles.triStrip, { backgroundColor: '#138808' }]} />
        </View>

        <View style={styles.headerTop}>
          <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={22} color="#FFFFFF" />
          </TouchableOpacity>
          <View style={{ flex: 1 }}>
            <Text style={styles.headerTitle}>Certificate Guide</Text>
            <Text style={styles.headerSubtitle}>प्रमाण पत्र गाइड</Text>
          </View>
          <View style={styles.headerSpacer} />
        </View>

        <View style={styles.searchContainer}>
          <Ionicons name="search" size={18} color="#999" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder={isHindi ? 'प्रमाण पत्र खोजें...' : 'Search certificates...'}
            placeholderTextColor="#999"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity style={styles.clearBtn} onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={18} color="#999" />
            </TouchableOpacity>
          )}
        </View>
      </LinearGradient>

      {renderContent()}
    </SafeAreaView>
  );
};

export default CertificateGuideScreen;
