import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import CustomButton from '../components/CustomButton';
import { COLORS } from '../constants/colors';
import { COMMON_STYLES, RADIUS, SHADOWS, SPACING, TYPOGRAPHY } from '../constants/styles';

/**
 * Onboarding welcome screen introducing AgriRescue's mission
 * with primary entry points to log in or create an account.
 */
export default function WelcomeScreen({ onGetStarted, onCreateAccount }) {
  return (
    <View style={styles.container}>
      <View style={styles.heroSection}>
        <View style={COMMON_STYLES.badge}>
          <Text style={COMMON_STYLES.badgeText}>Farm-to-Table Rescue</Text>
        </View>

        <Text style={styles.heading}>Together for a{'\n'}Greener Planet</Text>
        <Text style={styles.description}>
          Rescue surplus food, support local farmers, and reduce food waste in
          your community.
        </Text>
      </View>

      <View style={styles.illustrationCard}>
        <View style={styles.sproutCircle}>
          <Text style={styles.sproutIcon}>🌿</Text>
        </View>
        <Text style={styles.cardTitle}>Fresh Harvest, Zero Waste</Text>
        <Text style={styles.cardSubtitle}>
          Connect directly with nearby growers for quality surplus produce at
          fair prices.
        </Text>

        <View style={styles.highlightsRow}>
          <View style={styles.highlightPill}>
            <Text style={styles.highlightText}>Local Farms</Text>
          </View>
          <View style={styles.highlightPill}>
            <Text style={styles.highlightText}>Fair Prices</Text>
          </View>
          <View style={styles.highlightPill}>
            <Text style={styles.highlightText}>Less Waste</Text>
          </View>
        </View>
      </View>

      <View style={styles.actions}>
        <CustomButton
          title="Get Started"
          variant="primary"
          size="lg"
          onPress={onGetStarted}
          style={styles.primaryButton}
        />
        <CustomButton
          title="Create Account"
          variant="outline"
          size="md"
          onPress={onCreateAccount}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.xl,
    paddingBottom: SPACING.xl,
    justifyContent: 'space-between',
  },
  heroSection: {
    alignItems: 'center',
    marginTop: SPACING.sm,
  },
  heading: {
    fontSize: 28,
    fontWeight: '800',
    color: COLORS.text,
    textAlign: 'center',
    lineHeight: 36,
    marginTop: SPACING.md,
  },
  description: {
    ...TYPOGRAPHY.body,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: SPACING.sm,
    paddingHorizontal: SPACING.sm,
  },
  illustrationCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.xl,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.lg,
    alignItems: 'center',
    ...SHADOWS.card,
  },
  sproutCircle: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: COLORS.lightGreen,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
  },
  sproutIcon: {
    fontSize: 38,
  },
  cardTitle: {
    ...TYPOGRAPHY.h2,
    textAlign: 'center',
  },
  cardSubtitle: {
    ...TYPOGRAPHY.caption,
    textAlign: 'center',
    marginTop: SPACING.xs,
    lineHeight: 18,
  },
  highlightsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: SPACING.sm,
    marginTop: SPACING.base,
  },
  highlightPill: {
    backgroundColor: COLORS.lightGreen,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs + 2,
    borderRadius: RADIUS.pill,
  },
  highlightText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.primary,
  },
  actions: {
    width: '100%',
  },
  primaryButton: {
    marginBottom: SPACING.sm + 2,
  },
});
