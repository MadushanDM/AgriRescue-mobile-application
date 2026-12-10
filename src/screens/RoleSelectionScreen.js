import React, { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import CustomButton from '../components/CustomButton';
import { COLORS } from '../constants/colors';
import { RADIUS, SHADOWS, SPACING, TYPOGRAPHY } from '../constants/styles';

const ROLE_OPTIONS = [
  {
    key: 'Farmer',
    title: "I'm a Farmer",
    subtitle: 'Sell your produce',
    icon: '🌱',
    iconBg: COLORS.lightGreen,
  },
  {
    key: 'Buyer',
    title: "I'm a Buyer",
    subtitle: 'Find fresh food',
    icon: '🛒',
    iconBg: '#FEF3DF',
  },
];

/**
 * Role selection screen letting authenticated users choose
 * between Farmer and Buyer roles before entering the marketplace.
 */
export default function RoleSelectionScreen({
  initialRole = '',
  userName = '',
  loading = false,
  authError = '',
  onBack,
  onConfirmRole,
}) {
  const [selectedRole, setSelectedRole] = useState(initialRole);

  const handleContinue = () => {
    if (!selectedRole) {
      return;
    }
    if (onConfirmRole) {
      onConfirmRole(selectedRole);
    }
  };

  return (
    <View style={styles.container}>
      <View>
        <TouchableOpacity
          onPress={onBack}
          accessibilityRole="button"
          accessibilityLabel="Go back"
          style={styles.backButton}
        >
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>

        <View style={styles.header}>
          <Text style={TYPOGRAPHY.h1}>Who are you?</Text>
          <Text style={styles.subtitle}>
            {userName
              ? `Welcome, ${userName}. Choose your role`
              : 'Choose your role'}
          </Text>
        </View>

        <View style={styles.optionsList}>
          {ROLE_OPTIONS.map((role) => {
            const isSelected = selectedRole === role.key;

            return (
              <TouchableOpacity
                key={role.key}
                activeOpacity={0.85}
                onPress={() => setSelectedRole(role.key)}
                accessibilityRole="radio"
                accessibilityState={{ selected: isSelected }}
                accessibilityLabel={`${role.title} - ${role.subtitle}`}
                style={[styles.roleCard, isSelected && styles.roleCardSelected]}
              >
                <View
                  style={[styles.iconBox, { backgroundColor: role.iconBg }]}
                >
                  <Text style={styles.roleIcon}>{role.icon}</Text>
                </View>

                <View style={styles.roleInfo}>
                  <Text style={styles.roleTitle}>{role.title}</Text>
                  <Text style={styles.roleSubtitle}>{role.subtitle}</Text>
                </View>

                <View
                  style={[
                    styles.checkCircle,
                    isSelected && styles.checkCircleSelected,
                  ]}
                >
                  {isSelected ? <Text style={styles.checkMark}>✓</Text> : null}
                </View>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      <View style={styles.footer}>
        {authError ? (
          <View style={styles.errorBanner}>
            <Text style={styles.errorBannerText}>{authError}</Text>
          </View>
        ) : null}
        {!selectedRole ? (
          <Text style={styles.helperText}>
            Select Farmer or Buyer to continue
          </Text>
        ) : null}
        <CustomButton
          title="Continue"
          variant="primary"
          size="lg"
          loading={loading}
          disabled={!selectedRole}
          onPress={handleContinue}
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
    paddingTop: SPACING.base,
    paddingBottom: SPACING.xl,
    justifyContent: 'space-between',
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
    marginBottom: SPACING.lg,
    ...SHADOWS.soft,
  },
  backIcon: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.text,
  },
  header: {
    alignItems: 'center',
    marginBottom: SPACING.xl,
  },
  subtitle: {
    ...TYPOGRAPHY.body,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
    textAlign: 'center',
  },
  optionsList: {
    gap: SPACING.base,
  },
  roleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    padding: SPACING.base,
    ...SHADOWS.card,
  },
  roleCardSelected: {
    borderColor: COLORS.primary,
    borderWidth: 2,
    backgroundColor: '#F3FAF4',
  },
  iconBox: {
    width: 56,
    height: 56,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.base,
  },
  roleIcon: {
    fontSize: 28,
  },
  roleInfo: {
    flex: 1,
  },
  roleTitle: {
    ...TYPOGRAPHY.h3,
    fontSize: 17,
  },
  roleSubtitle: {
    ...TYPOGRAPHY.caption,
    marginTop: 2,
  },
  checkCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.white,
  },
  checkCircleSelected: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  checkMark: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: '800',
  },
  footer: {
    width: '100%',
  },
  errorBanner: {
    backgroundColor: COLORS.dangerLight,
    borderRadius: RADIUS.sm,
    padding: SPACING.sm + 2,
    marginBottom: SPACING.sm,
  },
  errorBannerText: {
    fontSize: 12,
    color: COLORS.danger,
    textAlign: 'center',
  },
  helperText: {
    ...TYPOGRAPHY.caption,
    textAlign: 'center',
    marginBottom: SPACING.sm,
  },
});
