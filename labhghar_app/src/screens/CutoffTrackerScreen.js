import React, { useState, useEffect, useContext, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  RefreshControl,
  Dimensions,
  Animated,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { ThemeContext } from '../context/ThemeContext';
import { LanguageContext } from '../context/LanguageContext';
import { AuthContext } from '../context/AuthContext';
import { getCutoffs, getCutoffDetail } from '../api/client';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const CATEGORY_COLORS = {
  General: '#3B82F6',
  OBC: '#22C55E',
  SC: '#F97316',
  ST: '#EF4444',
  EWS: '#A855F7',
};

const CATEGORIES = ['All', 'SSC', 'UPSC', 'IBPS', 'RRB', 'NTA', 'State'];

const CutoffTrackerScreen = ({ navigation }) => {
  const { colors } = useContext(ThemeContext);
  const { t, lang } = useContext(LanguageContext);
  const { token } = useContext(AuthContext);

  const [cutoffs, setCutoffs] = useState([]);
  const [filteredCutoffs, setFilteredCutoffs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [expandedCard, setExpandedCard] = useState(null);
  const [trendData, setTrendData] = useState(null);
  const [fadeAnim] = useState(new Animated.Value(0));

  const fetchCutoffs = useCallback(async () => {
    try {
      setLoading(true);
      const response = await getCutoffs(token);
      if (response && response.data) {
        setCutoffs(response.data);
        setFilteredCutoffs(response.data);
      }
    } catch (error) {
      console.error('Error fetching cutoffs:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [token]);

  const fetchTrendData = useCallback(async () => {
    try {
      const response = await getCutoffs(token, { type: 'trends' });
      if (response && response.data) {
        setTrendData(response.data);
      }
    } catch (error) {
      console.error('Error fetching trend data:', error);
    }
  }, [token]);

  useEffect(() => {
    fetchCutoffs();
    fetchTrendData();
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 600,
      useNativeDriver: true,
    }).start();
  }, [fetchCutoffs, fetchTrendData, fadeAnim]);

  useEffect(() => {
    let result = [...cutoffs];

    if (selectedCategory !== 'All') {
      result = result.filter(
        (c) => c.category?.toUpperCase() === selectedCategory.toUpperCase()
      );
    }

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        (c) =>
          c.examName?.toLowerCase().includes(query) ||
          c.year?.toString().includes(query)
      );
    }

    setFilteredCutoffs(result);
  }, [searchQuery, selectedCategory, cutoffs]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchCutoffs();
    fetchTrendData();
  }, [fetchCutoffs, fetchTrendData]);

  const toggleExpand = (id) => {
    setExpandedCard(expandedCard === id ? null : id);
  };

  const getChangeIndicator = (current, previous) => {
    if (!previous || !current) return null;
    const change = ((current - previous) / previous) * 100;
    const isUp = change > 0;
    return (
      <View style={[styles.changeContainer, { flexDirection: 'row', alignItems: 'center' }]}>
        <Ionicons
          name={isUp ? 'arrow-up' : 'arrow-down'}
          size={14}
          color={isUp ? '#EF4444' : '#22C55E'}
        />
        <Text
          style={[
            styles.changeText,
            { color: isUp ? '#EF4444' : '#22C55E', marginLeft: 4 },
          ]}
        >
          {isUp ? '+' : ''}
          {change.toFixed(1)}%
        </Text>
      </View>
    );
  };

  const renderCutoffBar = (category, value, maxValue, previousValue) => {
    const barWidth = maxValue > 0 ? (value / maxValue) * 100 : 0;
    const color = CATEGORY_COLORS[category] || '#6B7280';

    return (
      <View key={category} style={styles.barRow}>
        <Text style={[styles.barLabel, { color: colors.text }]}>{category}</Text>
        <View style={styles.barContainer}>
          <View
            style={[
              styles.barBackground,
              { backgroundColor: colors.border || '#E5E7EB' },
            ]}
          >
            <View
              style={[
                styles.barFill,
                {
                  backgroundColor: color,
                  width: `${Math.min(barWidth, 100)}%`,
                },
              ]}
            />
          </View>
          <Text style={[styles.barValue, { color: colors.text }]}>
            {value || '—'}
          </Text>
          {previousValue && getChangeIndicator(value, previousValue)}
        </View>
      </View>
    );
  };

  const renderTrendHistory = (history) => {
    if (!history || history.length === 0) return null;

    return (
      <View style={[styles.trendHistory, { borderTopColor: colors.border }]}>
        <Text style={[styles.trendTitle, { color: colors.text }]}>
          {t('3-Year Trend', '3 साल का रुझान')}
        </Text>
        {history.map((item, index) => (
          <View key={index} style={[styles.trendRow, { borderBottomColor: colors.border }]}>
            <Text style={[styles.trendYear, { color: colors.text }]}>
              {item.year}
            </Text>
            <View style={styles.trendValues}>
              {Object.entries(item.cutoffs || {}).map(([cat, val]) => (
                <View key={cat} style={styles.trendValueItem}>
                  <View
                    style={[
                      styles.trendDot,
                      { backgroundColor: CATEGORY_COLORS[cat] || '#6B7280' },
                    ]}
                  />
                  <Text style={[styles.trendValueText, { color: colors.text }]}>
                    {cat}: {val}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        ))}
      </View>
    );
  };

  const renderCutoffCard = (cutoff) => {
    const isExpanded = expandedCard === cutoff.id;
    const maxPossible = cutoff.maxMarks || 200;

    return (
      <Animated.View
        key={cutoff.id}
        style={[
          styles.card,
          {
            backgroundColor: colors.card,
            borderColor: colors.border,
            opacity: fadeAnim,
          },
        ]}
      >
        <View style={styles.cardHeader}>
          <View style={styles.cardTitleContainer}>
            <Text style={[styles.examName, { color: colors.text }]}>
              {cutoff.examName || 'Unknown Exam'}
            </Text>
            <View style={styles.cardMeta}>
              <View style={[styles.yearBadge, { backgroundColor: colors.primary + '20' }]}>
                <Text style={[styles.yearText, { color: colors.primary }]}>
                  {cutoff.year || '—'}
                </Text>
              </View>
              <View style={[styles.levelBadge, { backgroundColor: '#6366F120' }]}>
                <Text style={[styles.levelText, { color: '#6366F1' }]}>
                  {cutoff.level || '—'}
                </Text>
              </View>
            </View>
          </View>
        </View>

        <View style={styles.barsContainer}>
          {cutoff.categories &&
            Object.entries(cutoff.categories).map(([category, data]) =>
              renderCutoffBar(
                category,
                data.current,
                maxPossible,
                data.previous
              )
            )}
          {cutoff.categories &&
            Object.keys(cutoff.categories).length === 0 && (
              <Text style={[styles.noDataText, { color: colors.text + '60' }]}>
                {t('No category data available', 'श्रेणी डेटा उपलब्ध नहीं है')}
              </Text>
            )}
        </View>

        <TouchableOpacity
          style={[styles.viewTrendButton, { borderTopColor: colors.border }]}
          onPress={() => toggleExpand(cutoff.id)}
        >
          <Text style={[styles.viewTrendText, { color: colors.primary }]}>
            {t('View Trend', 'रुझान देखें')}
          </Text>
          <Ionicons
            name={isExpanded ? 'chevron-up' : 'chevron-down'}
            size={18}
            color={colors.primary}
          />
        </TouchableOpacity>

        {isExpanded && renderTrendHistory(cutoff.history)}
      </Animated.View>
    );
  };

  const renderTrendSummary = () => {
    if (!trendData) return null;

    const isIncreasing = trendData.direction === 'increasing';
    const avgChange = trendData.averageChange || 0;

    return (
      <View
        style={[
          styles.trendSummary,
          {
            backgroundColor: isIncreasing ? '#FEF2F2' : '#F0FDF4',
            borderColor: isIncreasing ? '#FECACA' : '#BBF7D0',
          },
        ]}
      >
        <View style={styles.trendSummaryHeader}>
          <Ionicons
            name={isIncreasing ? 'trending-up' : 'trending-down'}
            size={24}
            color={isIncreasing ? '#EF4444' : '#22C55E'}
          />
          <Text
            style={[
              styles.trendSummaryTitle,
              { color: isIncreasing ? '#991B1B' : '#166534' },
            ]}
          >
            {isIncreasing
              ? t('Cutoffs are increasing', 'कटऑफ बढ़ रही है')
              : t('Cutoffs are stable', 'कटऑफ स्थिर है')}
          </Text>
        </View>
        <Text
          style={[
            styles.trendSummaryText,
            { color: isIncreasing ? '#991B1B' : '#166534' },
          ]}
        >
          {t(
            `Average change: ${avgChange > 0 ? '+' : ''}${avgChange.toFixed(1)}%`,
            `औसत परिवर्तन: ${avgChange > 0 ? '+' : ''}${avgChange.toFixed(1)}%`
          )}
        </Text>
        {trendData.insight && (
          <Text
            style={[
              styles.trendInsight,
              { color: isIncreasing ? '#991B1B' : '#166534' },
            ]}
          >
            {t(trendData.insight, trendData.insightHi || trendData.insight)}
          </Text>
        )}
      </View>
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <LinearGradient
        colors={[colors.headerGradientStart || '#4F46E5', colors.headerGradientEnd || '#7C3AED']}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>
            {t('Cutoff Tracker', 'कटऑफ ट्रैकर')}
          </Text>
          <View style={styles.headerRight} />
        </View>
        <View style={styles.tricolorStrip}>
          <View style={[styles.tricolorSegment, { backgroundColor: '#FF9933' }]} />
          <View style={[styles.tricolorSegment, { backgroundColor: '#FFFFFF' }]} />
          <View style={[styles.tricolorSegment, { backgroundColor: '#138808' }]} />
        </View>
      </LinearGradient>

      <View style={[styles.searchContainer, { backgroundColor: colors.card }]}>
        <Ionicons name="search" size={20} color={colors.text + '60'} />
        <TextInput
          style={[styles.searchInput, { color: colors.text }]}
          placeholder={t('Search exams...', 'परीक्षा खोजें...')}
          placeholderTextColor={colors.text + '60'}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => setSearchQuery('')}>
            <Ionicons name="close-circle" size={20} color={colors.text + '60'} />
          </TouchableOpacity>
        )}
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.categoryContainer}
        contentContainerStyle={styles.categoryContent}
      >
        {CATEGORIES.map((category) => (
          <TouchableOpacity
            key={category}
            style={[
              styles.categoryChip,
              {
                backgroundColor:
                  selectedCategory === category
                    ? colors.primary
                    : colors.card,
                borderColor:
                  selectedCategory === category
                    ? colors.primary
                    : colors.border,
              },
            ]}
            onPress={() => setSelectedCategory(category)}
          >
            <Text
              style={[
                styles.categoryText,
                {
                  color:
                    selectedCategory === category ? '#FFFFFF' : colors.text,
                },
              ]}
            >
              {t(category, category)}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.contentContainer}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[colors.primary]}
          />
        }
      >
        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={[styles.loadingText, { color: colors.text }]}>
              {t('Loading cutoffs...', 'कटऑफ लोड हो रही है...')}
            </Text>
          </View>
        ) : filteredCutoffs.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="document-text-outline" size={48} color={colors.text + '40'} />
            <Text style={[styles.emptyText, { color: colors.text }]}>
              {t('No cutoffs found', 'कोई कटऑफ नहीं मिली')}
            </Text>
            <Text style={[styles.emptySubText, { color: colors.text + '60' }]}>
              {t(
                'Try changing your search or filter',
                'अपनी खोज या फ़िल्टर बदलने का प्रयास करें'
              )}
            </Text>
          </View>
        ) : (
          <>
            {renderTrendSummary()}
            {filteredCutoffs.map((cutoff) => renderCutoffCard(cutoff))}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingTop: 12,
    paddingBottom: 0,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  headerRight: {
    width: 40,
  },
  tricolorStrip: {
    flexDirection: 'row',
    height: 4,
  },
  tricolorSegment: {
    flex: 1,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    marginTop: 16,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
  },
  searchInput: {
    flex: 1,
    marginLeft: 8,
    fontSize: 15,
  },
  categoryContainer: {
    marginTop: 12,
    maxHeight: 50,
  },
  categoryContent: {
    paddingHorizontal: 16,
    gap: 8,
  },
  categoryChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  categoryText: {
    fontSize: 13,
    fontWeight: '600',
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: 16,
    paddingBottom: 32,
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
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    marginTop: 16,
  },
  emptySubText: {
    fontSize: 14,
    marginTop: 8,
  },
  trendSummary: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 16,
  },
  trendSummaryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  trendSummaryTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginLeft: 8,
  },
  trendSummaryText: {
    fontSize: 14,
    marginBottom: 4,
  },
  trendInsight: {
    fontSize: 13,
    fontStyle: 'italic',
    marginTop: 4,
  },
  card: {
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 16,
    overflow: 'hidden',
  },
  cardHeader: {
    padding: 16,
    paddingBottom: 12,
  },
  cardTitleContainer: {
    flex: 1,
  },
  examName: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 8,
  },
  cardMeta: {
    flexDirection: 'row',
    gap: 8,
  },
  yearBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  yearText: {
    fontSize: 12,
    fontWeight: '600',
  },
  levelBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  levelText: {
    fontSize: 12,
    fontWeight: '600',
  },
  barsContainer: {
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  barRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  barLabel: {
    width: 60,
    fontSize: 12,
    fontWeight: '600',
  },
  barContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  barBackground: {
    flex: 1,
    height: 16,
    borderRadius: 8,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: 8,
  },
  barValue: {
    width: 40,
    fontSize: 12,
    fontWeight: '700',
    textAlign: 'right',
  },
  changeContainer: {
    minWidth: 55,
  },
  changeText: {
    fontSize: 11,
    fontWeight: '600',
  },
  noDataText: {
    textAlign: 'center',
    paddingVertical: 16,
    fontSize: 13,
  },
  viewTrendButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderTopWidth: 1,
  },
  viewTrendText: {
    fontSize: 14,
    fontWeight: '600',
    marginRight: 4,
  },
  trendHistory: {
    padding: 16,
    borderTopWidth: 1,
  },
  trendTitle: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 12,
  },
  trendRow: {
    flexDirection: 'row',
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  trendYear: {
    width: 50,
    fontSize: 13,
    fontWeight: '600',
  },
  trendValues: {
    flex: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  trendValueItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  trendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  trendValueText: {
    fontSize: 12,
  },
});

export default CutoffTrackerScreen;