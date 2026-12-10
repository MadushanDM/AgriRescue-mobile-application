import React, { useEffect, useState } from 'react';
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

/**
 * User profile screen providing account summary, role badge,
 * quick navigation to Orders, Listings/Marketplace, AI Recommendations,
 * Impact Dashboard, role switching, sample support info, and logout.
 */
export default function ProfileScreen({
  userName = 'AgriRescue User',
  userEmail = 'user@agrirescue.app',
  userLocation = '',
  role = 'Buyer',
  isFirebaseBacked = false,
  googleVerified = false,
  onUpdateProfile,
  onOpenPrimaryWork,
  onOpenOrders,
  onOpenAIChat,
  onOpenAIRecommendations,
  onOpenImpactDashboard,
  onSwitchRole,
  onLogout,
}) {
  const [showHelp, setShowHelp] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(userName);
  const [editLocation, setEditLocation] = useState(userLocation);
  const [saving, setSaving] = useState(false);
  const [profileMessage, setProfileMessage] = useState('');
  const [profileError, setProfileError] = useState('');
  const isFarmer = role === 'Farmer';

  useEffect(() => {
    setEditName(userName);
    setEditLocation(userLocation);
  }, [userName, userLocation]);

  const handleSaveProfile = async () => {
    if (!editName.trim()) {
      setProfileError('Name cannot be empty.');
      return;
    }
    setProfileError('');
    setProfileMessage('');
    if (!onUpdateProfile) {
      setIsEditing(false);
      return;
    }
    setSaving(true);
    try {
      await onUpdateProfile({
        fullName: editName.trim(),
        location: editLocation.trim(),
      });
      setProfileMessage('Profile updated.');
      setIsEditing(false);
    } catch (error) {
      setProfileError(error.message || 'Could not update profile.');
    } finally {
      setSaving(false);
    }
  };

  const menuItems = [
    {
      key: 'primary',
      icon: isFarmer ? '▤' : '🛒',
      title: isFarmer ? 'My Listings' : 'Browse Marketplace',
      subtitle: isFarmer
        ? 'Manage your produce inventory'
        : 'Explore fresh local produce',
      onPress: onOpenPrimaryWork,
    },
    {
      key: 'orders',
      icon: '☷',
      title: 'My Orders',
      subtitle: isFarmer
        ? 'Track incoming buyer orders'
        : 'View your food rescue orders',
      onPress: onOpenOrders,
    },
    {
      key: 'aiChat',
      icon: '💬',
      title: 'AI Chatbot Assistant',
      subtitle: isFarmer
        ? 'Ask about pricing, buyers, & surplus rescue'
        : 'Ask about produce, recipes, & orders',
      onPress: onOpenAIChat,
    },
    {
      key: 'ai',
      icon: '💡',
      title: 'AI Recommendations',
      subtitle: 'Suggested categories, urgency & rescue actions (Sample)',
      onPress: onOpenAIRecommendations,
    },
    {
      key: 'impact',
      icon: '🌱',
      title: 'Impact Dashboard',
      subtitle: 'Verified food rescued & farm participation (Sample)',
      onPress: onOpenImpactDashboard,
    },
    {
      key: 'editProfile',
      icon: '✎',
      title: 'Edit Profile',
      subtitle: userLocation ? `Location: ${userLocation}` : 'Update name & location',
      onPress: () => {
        setProfileError('');
        setProfileMessage('');
        setIsEditing((prev) => !prev);
      },
    },
    {
      key: 'switchRole',
      icon: '⇄',
      title: 'Switch Role',
      subtitle: `Currently signed in as ${role}`,
      onPress: onSwitchRole,
    },
    {
      key: 'help',
      icon: '?',
      title: 'Help & Support',
      subtitle: 'Sample app guide and support details',
      onPress: () => setShowHelp((prev) => !prev),
    },
  ];

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* Profile Header Card */}
      <View style={styles.profileCard}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {(userName || 'A').charAt(0).toUpperCase()}
          </Text>
        </View>

        <Text style={TYPOGRAPHY.h2}>{userName}</Text>
        <Text style={styles.emailText}>{userEmail}</Text>
        {userLocation ? (
          <Text style={styles.locationText}>📍 {userLocation}</Text>
        ) : null}

        <View style={styles.badgesRow}>
          <View style={COMMON_STYLES.badge}>
            <Text style={COMMON_STYLES.badgeText}>Role: {role}</Text>
          </View>
          <View style={styles.sampleBadge}>
            <Text style={styles.sampleBadgeText}>
              {isFirebaseBacked ? 'Firebase Synced' : 'Sample Session'}
            </Text>
          </View>
          {googleVerified ? (
            <View style={styles.googleBadge}>
              <Text style={styles.googleBadgeText}>Google Verified</Text>
            </View>
          ) : null}
        </View>
      </View>

      {profileMessage ? (
        <View style={styles.helpCard}>
          <Text style={styles.helpTitle}>{profileMessage}</Text>
        </View>
      ) : null}

      {isEditing ? (
        <View style={styles.editCard}>
          <Text style={styles.editTitle}>Update Profile</Text>
          <InputField
            label="Full Name"
            value={editName}
            onChangeText={setEditName}
            placeholder="Your full name"
            error={profileError}
          />
          <InputField
            label="Location"
            value={editLocation}
            onChangeText={setEditLocation}
            placeholder="e.g. Kandy"
          />
          <View style={styles.editActions}>
            <CustomButton
              title="Save Changes"
              variant="primary"
              size="sm"
              loading={saving}
              onPress={handleSaveProfile}
              style={styles.saveBtn}
            />
            <CustomButton
              title="Cancel"
              variant="outline"
              size="sm"
              onPress={() => setIsEditing(false)}
            />
          </View>
        </View>
      ) : null}

      {/* Navigation Menu */}
      <View style={styles.menuCard}>
        {menuItems.map((item, idx) => (
          <TouchableOpacity
            key={item.key}
            activeOpacity={0.8}
            onPress={item.onPress}
            accessibilityRole="button"
            accessibilityLabel={item.title}
            style={[
              styles.menuRow,
              idx < menuItems.length - 1 && styles.menuRowBorder,
            ]}
          >
            <View style={styles.menuIconBox}>
              <Text style={styles.menuIcon}>{item.icon}</Text>
            </View>
            <View style={styles.menuTextCol}>
              <Text style={styles.menuTitle}>{item.title}</Text>
              <Text style={TYPOGRAPHY.caption}>{item.subtitle}</Text>
            </View>
            <Text style={styles.chevron}>›</Text>
          </TouchableOpacity>
        ))}
      </View>

      {showHelp ? (
        <View style={styles.helpCard}>
          <Text style={styles.helpTitle}>AgriRescue Support (Sample Mode)</Text>
          <Text style={styles.helpText}>
            This preview runs with temporary local state and sample data. Cloud
            authentication, database persistence, and live AI recommendations
            will be enabled in a future step.
          </Text>
        </View>
      ) : null}

      <CustomButton
        title="Logout"
        variant="outline"
        size="md"
        onPress={onLogout}
        style={styles.logoutButton}
      />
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
  profileCard: {
    ...COMMON_STYLES.card,
    alignItems: 'center',
    marginBottom: SPACING.base,
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
    ...SHADOWS.soft,
  },
  avatarText: {
    color: COLORS.white,
    fontSize: 28,
    fontWeight: '800',
  },
  emailText: {
    ...TYPOGRAPHY.caption,
    marginTop: 2,
    marginBottom: SPACING.xs,
  },
  locationText: {
    ...TYPOGRAPHY.caption,
    marginBottom: SPACING.sm,
  },
  editCard: {
    ...COMMON_STYLES.card,
    marginBottom: SPACING.base,
  },
  editTitle: {
    ...TYPOGRAPHY.h3,
    marginBottom: SPACING.md,
  },
  editActions: {
    gap: SPACING.sm,
  },
  saveBtn: {
    marginBottom: 0,
  },
  badgesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  sampleBadge: {
    backgroundColor: '#FEF3DF',
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.pill,
  },
  sampleBadgeText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#9A5B09',
  },
  googleBadge: {
    backgroundColor: COLORS.lightGreen,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.pill,
  },
  googleBadgeText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.primary,
  },
  menuCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
    marginBottom: SPACING.base,
    ...SHADOWS.card,
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.base,
    paddingVertical: SPACING.md + 2,
  },
  menuRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  menuIconBox: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.lightGreen,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  menuIcon: {
    fontSize: 16,
    color: COLORS.primary,
    fontWeight: '700',
  },
  menuTextCol: {
    flex: 1,
  },
  menuTitle: {
    ...TYPOGRAPHY.bodyMedium,
  },
  chevron: {
    fontSize: 20,
    color: COLORS.textMuted,
    marginLeft: SPACING.sm,
  },
  helpCard: {
    backgroundColor: COLORS.lightGreen,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.base,
  },
  helpTitle: {
    ...TYPOGRAPHY.label,
    color: COLORS.primary,
    marginBottom: 2,
  },
  helpText: {
    fontSize: 12,
    color: COLORS.primaryDark,
    lineHeight: 17,
  },
  logoutButton: {
    marginTop: SPACING.xs,
  },
});
