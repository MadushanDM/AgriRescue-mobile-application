import React, { useEffect } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { COLORS } from '../constants/colors';
import { RADIUS, SHADOWS, SPACING, TYPOGRAPHY } from '../constants/styles';

/**
 * Initial splash screen displaying AgriRescue branding before transitioning
 * automatically to the Welcome screen (or immediately on tap).
 */
export default function SplashScreen({ onFinish, duration = 1800 }) {
  useEffect(() => {
    if (!onFinish) {
      return undefined;
    }
    const timer = setTimeout(() => {
      onFinish();
    }, duration);

    return () => clearTimeout(timer);
  }, [onFinish, duration]);

  return (
    <TouchableOpacity
      activeOpacity={0.95}
      onPress={onFinish}
      accessibilityRole="button"
      accessibilityLabel="Continue to AgriRescue"
      style={styles.container}
    >
      <View style={styles.topDecorCircle} />

      <View style={styles.brandCenter}>
        <View style={styles.logoBadge}>
          <Text style={styles.logoIcon}>🌱</Text>
        </View>
        <Text style={styles.brandName}>AgriRescue</Text>
        <Text style={styles.tagline}>Buy Fresh. Reduce Waste.</Text>
      </View>

      <View style={styles.bottomHill}>
        <Text style={styles.tapHint}>Tap anywhere to continue</Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    justifyContent: 'space-between',
    overflow: 'hidden',
  },
  topDecorCircle: {
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: COLORS.lightGreen,
    opacity: 0.55,
    alignSelf: 'flex-end',
    marginTop: -90,
    marginRight: -70,
  },
  brandCenter: {
    alignItems: 'center',
    paddingHorizontal: SPACING.xl,
  },
  logoBadge: {
    width: 96,
    height: 96,
    borderRadius: RADIUS.xl + 8,
    backgroundColor: COLORS.lightGreen,
    borderWidth: 2,
    borderColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.base,
    ...SHADOWS.card,
  },
  logoIcon: {
    fontSize: 44,
  },
  brandName: {
    fontSize: 32,
    fontWeight: '800',
    color: COLORS.primary,
    letterSpacing: 0.3,
  },
  tagline: {
    ...TYPOGRAPHY.bodyMedium,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
  },
  bottomHill: {
    backgroundColor: COLORS.lightGreen,
    borderTopLeftRadius: 120,
    borderTopRightRadius: 120,
    paddingTop: SPACING.xl,
    paddingBottom: SPACING.xxl,
    alignItems: 'center',
  },
  tapHint: {
    ...TYPOGRAPHY.caption,
    color: COLORS.primary,
    fontWeight: '600',
  },
});
