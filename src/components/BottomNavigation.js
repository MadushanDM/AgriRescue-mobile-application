import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
<<<<<<< HEAD
=======
import { useSafeAreaInsets } from 'react-native-safe-area-context';
>>>>>>> teammate/main
import { COLORS } from '../constants/colors';
import { RADIUS, SHADOWS, SPACING } from '../constants/styles';

export const DEFAULT_TABS = [
  { key: 'home', label: 'Home', icon: '⌂' },
  { key: 'explore', label: 'Explore', icon: '⌕' },
  { key: 'orders', label: 'Orders', icon: '☷' },
<<<<<<< HEAD
  { key: 'profile', label: 'Profile', icon: '☺' },
=======
  { key: 'profile', label: 'Profile', icon: '👤' },
>>>>>>> teammate/main
];

/**
 * Reusable bottom tab navigation bar with primary green active state.
 */
export default function BottomNavigation({
  tabs = DEFAULT_TABS,
  activeTab = 'home',
  onTabPress,
  style,
}) {
<<<<<<< HEAD
  return (
    <View style={[styles.container, style]} accessibilityRole="tablist">
=======
  const insets = useSafeAreaInsets();
  return (
    <View
      style={[
        styles.container,
        { paddingBottom: Math.max(insets.bottom, SPACING.md) },
        style,
      ]}
      accessibilityRole="tablist"
    >
>>>>>>> teammate/main
      {tabs.map((tab) => {
        const isActive = tab.key === activeTab;

        return (
          <TouchableOpacity
            key={tab.key}
            activeOpacity={0.8}
            onPress={() => onTabPress && onTabPress(tab.key)}
            accessibilityRole="tab"
            accessibilityState={{ selected: isActive }}
            accessibilityLabel={tab.label}
            style={styles.tabButton}
          >
            <View
              style={[
                styles.iconContainer,
                isActive && styles.activeIconContainer,
              ]}
            >
              {typeof tab.icon === 'string' ? (
                <Text style={[styles.icon, isActive && styles.activeIcon]}>
                  {tab.icon}
                </Text>
              ) : (
                tab.icon
              )}
            </View>
            <Text
              numberOfLines={1}
              style={[styles.label, isActive && styles.activeLabel]}
            >
              {tab.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: SPACING.sm,
    paddingBottom: SPACING.md,
    paddingHorizontal: SPACING.sm,
    ...SHADOWS.nav,
  },
  tabButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconContainer: {
    paddingHorizontal: SPACING.md,
    paddingVertical: 3,
    borderRadius: RADIUS.pill,
    marginBottom: 2,
  },
  activeIconContainer: {
    backgroundColor: COLORS.lightGreen,
  },
  icon: {
    fontSize: 18,
    color: COLORS.textSecondary,
  },
  activeIcon: {
    color: COLORS.primary,
  },
  label: {
    fontSize: 11,
    fontWeight: '500',
    color: COLORS.textSecondary,
  },
  activeLabel: {
    color: COLORS.primary,
    fontWeight: '700',
  },
});
