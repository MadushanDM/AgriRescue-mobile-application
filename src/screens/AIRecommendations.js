import React, { useMemo, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import CustomButton from '../components/CustomButton';
import InputField from '../components/InputField';
import { COLORS } from '../constants/colors';
import {
  COMMON_STYLES,
  RADIUS,
  SHADOWS,
  SPACING,
  TYPOGRAPHY,
} from '../constants/styles';
import {
  buildMatchingFallbackRecommendation,
  getFoodRescueRecommendations,
  SAFETY_DISCLAIMER,
} from '../services/geminiService';

const URGENCY_FILTERS = ['All', 'High', 'Medium', 'Standard'];

const URGENCY_STYLES = {
  High: {
    badgeBg: COLORS.dangerLight,
    badgeBorder: COLORS.danger,
    textColor: COLORS.danger,
    label: 'High Urgency',
  },
  Medium: {
    badgeBg: '#FEF3DF',
    badgeBorder: COLORS.accent,
    textColor: '#9A5B09',
    label: 'Medium Urgency',
  },
  Standard: {
    badgeBg: COLORS.lightGreen,
    badgeBorder: COLORS.primary,
    textColor: COLORS.primary,
    label: 'Standard Priority',
  },
};

function buildInitialRecommendations(items = []) {
  const sourceItems =
    items && items.length > 0
      ? items.slice(0, 4)
      : [
          {
            id: 'sample-rec-1',
            name: 'Fresh Lettuce',
            category: 'Vegetables',
            quantityKg: 15,
            qualityGrade: 'Surplus Rescue',
            location: 'Nuwara Eliya',
            availableUntil: '2026-12-06',
          },
          {
            id: 'sample-rec-2',
            name: 'Ripe Ambul Bananas',
            category: 'Fruits',
            quantityKg: 28,
            qualityGrade: 'Grade A',
            location: 'Colombo',
            availableUntil: '2026-12-08',
          },
        ];

  return sourceItems.map((item, idx) => {
    const fallback = buildMatchingFallbackRecommendation({
      id: item.id,
      produceName: item.name,
      category: item.category,
      availableQuantityKg: item.quantityKg,
      pricePerKg: item.pricePerKg,
      qualityGrade: item.qualityGrade || 'Grade A',
      location: item.location || 'Local',
      availableUntil: item.availableUntil || '',
    });

    return {
      id: `rec-${item.id || idx}`,
      productId: item.id,
      produceName: fallback.produceName,
      location: item.location || 'Local',
      availableQuantityKg: item.quantityKg,
      qualityGrade: item.qualityGrade || 'Grade A',
      availableUntil: item.availableUntil || '',
      urgency: fallback.urgencyLevel || 'Standard',
      suggestedCategories: fallback.potentialBuyerCategories,
      foodProcessingIdeas: fallback.foodProcessingIdeas,
      rescueActions: fallback.wasteReductionSuggestions,
      reason: fallback.explanation,
      source: fallback.source,
      disclaimer: fallback.disclaimer,
      categoryTag: item.category || 'Vegetables',
    };
  });
}

/**
 * AI Food Rescue Recommendations screen backed by the secure server-side Gemini proxy
 * with automatic fallback to the JavaScript buyer-matching algorithm.
 */
export default function AIRecommendations({
  userRole = 'Buyer',
  items = [],
  onBack,
  onApplyAction,
}) {
  const [selectedUrgency, setSelectedUrgency] = useState('All');
  const [appliedIds, setAppliedIds] = useState({});
  const [customResult, setCustomResult] = useState(null);
  const [loadingCustom, setLoadingCustom] = useState(false);

  // Custom produce input state for testing AI Food Rescue Recommendations
  const [produceName, setProduceName] = useState('');
  const [quantityKg, setQuantityKg] = useState('');
  const [qualityGrade, setQualityGrade] = useState('');
  const [location, setLocation] = useState('');
  const [availableUntil, setAvailableUntil] = useState('');
  const [formError, setFormError] = useState('');

  const recommendations = useMemo(
    () => buildInitialRecommendations(items),
    [items]
  );

  const filteredRecommendations = useMemo(() => {
    if (selectedUrgency === 'All') return recommendations;
    return recommendations.filter((rec) => rec.urgency === selectedUrgency);
  }, [recommendations, selectedUrgency]);

  const handleActionPress = (rec) => {
    setAppliedIds((prev) => ({ ...prev, [rec.id]: true }));
    if (onApplyAction) {
      onApplyAction(rec);
    }
  };

  const handleGenerateCustom = async () => {
    if (
      !produceName.trim() ||
      !quantityKg.trim() ||
      Number(quantityKg) <= 0 ||
      !qualityGrade.trim() ||
      !location.trim() ||
      !availableUntil.trim()
    ) {
      setFormError(
        'Enter produce name, quantity (kg), quality grade, location, and available until date.'
      );
      return;
    }

    setFormError('');
    setLoadingCustom(true);
    try {
      const result = await getFoodRescueRecommendations({
        produceName: produceName.trim(),
        availableQuantityKg: Number(quantityKg),
        qualityGrade: qualityGrade.trim(),
        location: location.trim(),
        availableUntil: availableUntil.trim(),
      });
      setCustomResult(result);
    } finally {
      setLoadingCustom(false);
    }
  };

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={styles.header}>
        {onBack ? (
          <TouchableOpacity
            onPress={onBack}
            accessibilityRole="button"
            accessibilityLabel="Go back"
            style={styles.backButton}
          >
            <Text style={styles.backIcon}>←</Text>
          </TouchableOpacity>
        ) : null}

        <View style={styles.headerTextWrap}>
          <Text style={TYPOGRAPHY.h2}>AI Recommendations</Text>
          <Text style={TYPOGRAPHY.caption}>
            Gemini server-side proxy with local matching algorithm fallback.
          </Text>
        </View>
      </View>

      {/* Sample & Safety Notice */}
      <View style={styles.noticeBanner}>
        <Text style={styles.noticeTitle}>Sample Recommendation Preview</Text>
        <Text style={styles.noticeText}>{SAFETY_DISCLAIMER}</Text>
      </View>

      {/* Custom Produce AI Rescue Generator */}
      <View style={styles.generatorCard}>
        <Text style={TYPOGRAPHY.h3}>Generate Food Rescue Plan</Text>
        <Text style={styles.generatorSub}>
          Calls secure server-side Gemini API (or local matching fallback).
        </Text>

        <InputField
          label="Produce Name"
          value={produceName}
          onChangeText={setProduceName}
          placeholder="e.g. Fresh Tomatoes"
        />

        <View style={styles.twoColRow}>
          <View style={styles.halfCol}>
            <InputField
              label="Quantity (kg)"
              value={quantityKg}
              onChangeText={setQuantityKg}
              placeholder="e.g. 25"
              keyboardType="numeric"
            />
          </View>
          <View style={styles.halfCol}>
            <InputField
              label="Quality Grade"
              value={qualityGrade}
              onChangeText={setQualityGrade}
              placeholder="e.g. Surplus Rescue"
            />
          </View>
        </View>

        <View style={styles.twoColRow}>
          <View style={styles.halfCol}>
            <InputField
              label="Location"
              value={location}
              onChangeText={setLocation}
              placeholder="e.g. Kandy"
            />
          </View>
          <View style={styles.halfCol}>
            <InputField
              label="Available Until"
              value={availableUntil}
              onChangeText={setAvailableUntil}
              placeholder="YYYY-MM-DD"
            />
          </View>
        </View>

        {formError ? <Text style={styles.errorText}>{formError}</Text> : null}

        <CustomButton
          title="Get AI Recommendations"
          variant="primary"
          size="md"
          loading={loadingCustom}
          onPress={handleGenerateCustom}
        />

        {customResult ? (
          <View style={styles.customResultBox}>
            <View style={COMMON_STYLES.rowBetween}>
              <Text style={TYPOGRAPHY.h3}>{customResult.produceName}</Text>
              <View style={styles.sourceBadge}>
                <Text style={styles.sourceBadgeText}>
                  {customResult.source === 'gemini-server'
                    ? 'Gemini Server'
                    : 'Matching Fallback'}
                </Text>
              </View>
            </View>

            <Text style={styles.sectionLabel}>Potential Buyer Categories</Text>
            <View style={styles.categoriesRow}>
              {customResult.potentialBuyerCategories.map((cat) => (
                <View key={cat} style={styles.categoryPill}>
                  <Text style={styles.categoryPillText}>{cat}</Text>
                </View>
              ))}
            </View>

            <Text style={styles.sectionLabel}>Suitable Food-Processing Ideas</Text>
            <View style={styles.actionsList}>
              {customResult.foodProcessingIdeas.map((idea, i) => (
                <Text key={i} style={styles.actionBullet}>
                  • {idea}
                </Text>
              ))}
            </View>

            <Text style={styles.sectionLabel}>Waste Reduction Suggestions</Text>
            <View style={styles.actionsList}>
              {customResult.wasteReductionSuggestions.map((step, i) => (
                <Text key={i} style={styles.actionBullet}>
                  • {step}
                </Text>
              ))}
            </View>

            <Text style={styles.sectionLabel}>Explanation of Recommendations</Text>
            <Text style={styles.reasonText}>{customResult.explanation}</Text>
            <Text style={styles.disclaimerText}>{customResult.disclaimer}</Text>
          </View>
        ) : null}
      </View>

      {/* Urgency Filter */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterRow}
      >
        {URGENCY_FILTERS.map((level) => {
          const isSelected = selectedUrgency === level;
          return (
            <TouchableOpacity
              key={level}
              activeOpacity={0.8}
              onPress={() => setSelectedUrgency(level)}
              accessibilityRole="button"
              accessibilityState={{ selected: isSelected }}
              accessibilityLabel={`Urgency ${level}`}
              style={[
                styles.filterChip,
                isSelected && styles.filterChipSelected,
              ]}
            >
              <Text
                style={[
                  styles.filterText,
                  isSelected && styles.filterTextSelected,
                ]}
              >
                {level === 'All' ? 'All Urgencies' : `${level} Urgency`}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Recommendation Cards */}
      {filteredRecommendations.length === 0 ? (
        <View style={styles.emptyCard}>
          <Text style={TYPOGRAPHY.h3}>
            No recommendations for {selectedUrgency}
          </Text>
          <Text style={styles.emptySubtitle}>
            Switch back to All Urgencies to view all sample food rescue actions.
          </Text>
          <CustomButton
            title="Show All"
            variant="secondary"
            size="sm"
            fullWidth={false}
            onPress={() => setSelectedUrgency('All')}
          />
        </View>
      ) : (
        <View style={styles.cardsStack}>
          {filteredRecommendations.map((rec) => {
            const urgencyConfig =
              URGENCY_STYLES[rec.urgency] || URGENCY_STYLES.Standard;
            const isApplied = Boolean(appliedIds[rec.id]);

            return (
              <View key={rec.id} style={styles.card}>
                <View style={styles.cardTopRow}>
                  <View style={styles.titleCol}>
                    <Text style={TYPOGRAPHY.h3}>{rec.produceName}</Text>
                    <Text style={TYPOGRAPHY.caption}>
                      📍 {rec.location} • {rec.availableQuantityKg} kg
                    </Text>
                  </View>

                  <View
                    style={[
                      styles.urgencyBadge,
                      {
                        backgroundColor: urgencyConfig.badgeBg,
                        borderColor: urgencyConfig.badgeBorder,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.urgencyText,
                        { color: urgencyConfig.textColor },
                      ]}
                    >
                      {urgencyConfig.label}
                    </Text>
                  </View>
                </View>

                <Text style={styles.sectionLabel}>Suggested Buyer Categories</Text>
                <View style={styles.categoriesRow}>
                  {rec.suggestedCategories.map((cat) => (
                    <View key={cat} style={styles.categoryPill}>
                      <Text style={styles.categoryPillText}>{cat}</Text>
                    </View>
                  ))}
                </View>

                <Text style={styles.sectionLabel}>
                  Suitable Food-Processing Ideas
                </Text>
                <View style={styles.actionsList}>
                  {rec.foodProcessingIdeas.map((idea, index) => (
                    <Text key={index} style={styles.actionBullet}>
                      • {idea}
                    </Text>
                  ))}
                </View>

                <Text style={styles.sectionLabel}>Reason for Recommendation</Text>
                <Text style={styles.reasonText}>{rec.reason}</Text>

                <Text style={styles.sectionLabel}>
                  Suggested Food Rescue Actions
                </Text>
                <View style={styles.actionsList}>
                  {rec.rescueActions.map((action, index) => (
                    <Text key={index} style={styles.actionBullet}>
                      • {action}
                    </Text>
                  ))}
                </View>

                <CustomButton
                  title={
                    isApplied
                      ? 'Action Opened'
                      : userRole === 'Farmer'
                        ? 'Create Rescue Listing'
                        : 'View Produce in Marketplace'
                  }
                  variant={isApplied ? 'secondary' : 'primary'}
                  size="sm"
                  onPress={() => handleActionPress(rec)}
                  style={styles.cardButton}
                />
              </View>
            );
          })}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    padding: SPACING.base,
    paddingBottom: SPACING.xxl,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    marginBottom: SPACING.base,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.soft,
  },
  backIcon: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.text,
  },
  headerTextWrap: {
    flex: 1,
  },
  noticeBanner: {
    backgroundColor: COLORS.lightGreen,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: '#C9E6CC',
    padding: SPACING.md,
    marginBottom: SPACING.base,
  },
  noticeTitle: {
    ...TYPOGRAPHY.label,
    color: COLORS.primary,
    marginBottom: 2,
  },
  noticeText: {
    fontSize: 12,
    color: COLORS.primaryDark,
    lineHeight: 17,
  },
  generatorCard: {
    ...COMMON_STYLES.card,
    marginBottom: SPACING.base,
  },
  generatorSub: {
    ...TYPOGRAPHY.caption,
    marginTop: 2,
    marginBottom: SPACING.md,
  },
  twoColRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  halfCol: {
    flex: 1,
  },
  errorText: {
    fontSize: 12,
    color: COLORS.danger,
    marginBottom: SPACING.sm,
  },
  customResultBox: {
    marginTop: SPACING.base,
    paddingTop: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  sourceBadge: {
    backgroundColor: '#FEF3DF',
    borderRadius: RADIUS.pill,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 3,
  },
  sourceBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#9A5B09',
  },
  disclaimerText: {
    fontSize: 11,
    color: COLORS.textSecondary,
    fontStyle: 'italic',
    marginTop: SPACING.xs,
  },
  filterRow: {
    gap: SPACING.sm,
    paddingBottom: SPACING.md,
  },
  filterChip: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.pill,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs + 3,
  },
  filterChipSelected: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  filterText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  filterTextSelected: {
    color: COLORS.white,
  },
  emptyCard: {
    ...COMMON_STYLES.card,
    alignItems: 'center',
    paddingVertical: SPACING.xl,
  },
  emptySubtitle: {
    ...TYPOGRAPHY.caption,
    textAlign: 'center',
    marginTop: SPACING.xs,
    marginBottom: SPACING.base,
  },
  cardsStack: {
    gap: SPACING.md,
  },
  card: {
    ...COMMON_STYLES.card,
  },
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },
  titleCol: {
    flex: 1,
  },
  urgencyBadge: {
    borderWidth: 1,
    borderRadius: RADIUS.pill,
    paddingHorizontal: SPACING.sm + 2,
    paddingVertical: 3,
  },
  urgencyText: {
    fontSize: 11,
    fontWeight: '700',
  },
  sectionLabel: {
    ...TYPOGRAPHY.label,
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
    marginBottom: SPACING.xs,
  },
  categoriesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.xs + 2,
    marginBottom: SPACING.sm,
  },
  categoryPill: {
    backgroundColor: COLORS.lightGreen,
    borderRadius: RADIUS.pill,
    paddingHorizontal: SPACING.sm + 2,
    paddingVertical: 3,
  },
  categoryPillText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.primary,
  },
  reasonText: {
    ...TYPOGRAPHY.body,
    fontSize: 13,
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
  actionsList: {
    backgroundColor: COLORS.background,
    borderRadius: RADIUS.sm,
    padding: SPACING.sm + 2,
    gap: 4,
    marginBottom: SPACING.sm,
  },
  actionBullet: {
    fontSize: 12,
    color: COLORS.textSecondary,
    lineHeight: 18,
  },
  cardButton: {
    marginTop: SPACING.xs,
  },
});
