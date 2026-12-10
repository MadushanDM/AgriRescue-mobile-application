import React, { useEffect, useMemo, useState } from 'react';
import * as ImagePicker from 'expo-image-picker';
import {
  Image,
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
 * User & Seller profile screen displaying name, contact number, location,
 * profile photo (camera/gallery upload), store experience, seller star ratings/reviews,
 * notifications shortcut, and role/navigation actions.
 */
export default function ProfileScreen({
  userName = 'AgriRescue User',
  userEmail = 'user@agrirescue.app',
  userLocation = '',
  userContactNumber = '',
  userPhotoUri = '',
  userExperience = '',
  sellerReviews = [],
  unreadNotificationsCount = 0,
  role = 'Buyer',
  isFirebaseBacked = false,
  onUpdateProfile,
  onOpenNotifications,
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
  const [editContact, setEditContact] = useState(userContactNumber);
  const [editLocation, setEditLocation] = useState(userLocation);
  const [editExperience, setEditExperience] = useState(userExperience);
  const [editPhotoUri, setEditPhotoUri] = useState(userPhotoUri);
  const [saving, setSaving] = useState(false);
  const [profileMessage, setProfileMessage] = useState('');
  const [profileError, setProfileError] = useState('');
  const isFarmer = role === 'Farmer';

  useEffect(() => {
    setEditName(userName);
    setEditContact(userContactNumber);
    setEditLocation(userLocation);
    setEditExperience(userExperience);
    setEditPhotoUri(userPhotoUri);
  }, [userName, userContactNumber, userLocation, userExperience, userPhotoUri]);

  const averageRating = useMemo(() => {
    if (!sellerReviews || sellerReviews.length === 0) return null;
    const sum = sellerReviews.reduce((acc, r) => acc + (Number(r.rating) || 0), 0);
    return (sum / sellerReviews.length).toFixed(1);
  }, [sellerReviews]);

  const handleTakePhoto = async () => {
    setProfileError('');
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted') {
        setProfileError('Camera permission is required to take a profile photo.');
        return;
      }
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.7,
      });
      if (!result.canceled && result.assets?.[0]?.uri) {
        setEditPhotoUri(result.assets[0].uri);
      }
    } catch (_err) {
      setProfileError('Could not open device camera.');
    }
  };

  const handlePickFromGallery = async () => {
    setProfileError('');
    try {
      const { status } =
        await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        setProfileError('Gallery permission is required to choose a profile photo.');
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.7,
      });
      if (!result.canceled && result.assets?.[0]?.uri) {
        setEditPhotoUri(result.assets[0].uri);
      }
    } catch (_err) {
      setProfileError('Could not open photo gallery.');
    }
  };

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
        contactNumber: editContact.trim(),
        location: editLocation.trim(),
        experience: editExperience.trim(),
        photoUri: editPhotoUri.trim(),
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
    ...(onOpenNotifications
      ? [
          {
            key: 'notifications',
            icon: '🔔',
            title: 'Notifications',
            subtitle:
              unreadNotificationsCount > 0
                ? `${unreadNotificationsCount} unread update(s)`
                : 'Order & delivery updates',
            onPress: onOpenNotifications,
          },
        ]
      : []),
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
        ? 'Manage orders & update tracking details'
        : 'View orders, tracking & rate sellers',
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
      subtitle: 'Update photo, contact number, location & experience',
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
        {userPhotoUri ? (
          <Image
            source={{ uri: userPhotoUri }}
            style={styles.avatarImage}
            resizeMode="cover"
          />
        ) : (
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {(userName || 'A').charAt(0).toUpperCase()}
            </Text>
          </View>
        )}

        <Text style={TYPOGRAPHY.h2}>{userName}</Text>
        <Text style={styles.emailText}>{userEmail}</Text>

        {userContactNumber ? (
          <Text style={styles.infoText}>📞 {userContactNumber}</Text>
        ) : null}
        {userLocation ? (
          <Text style={styles.infoText}>📍 {userLocation}</Text>
        ) : null}
        {userExperience ? (
          <Text style={styles.experienceText}>🌾 {userExperience}</Text>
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
          {averageRating ? (
            <View style={styles.ratingBadge}>
              <Text style={styles.ratingBadgeText}>
                ★ {averageRating} ({sellerReviews.length})
              </Text>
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
          <Text style={styles.editTitle}>Update Profile & Store Info</Text>

          <View style={styles.photoRow}>
            {editPhotoUri ? (
              <Image
                source={{ uri: editPhotoUri }}
                style={styles.editAvatarPreview}
                resizeMode="cover"
              />
            ) : (
              <View style={styles.editAvatarPlaceholder}>
                <Text style={styles.editAvatarIcon}>📷</Text>
              </View>
            )}
            <View style={styles.photoButtonsCol}>
              <CustomButton
                title="Camera"
                variant="secondary"
                size="sm"
                onPress={handleTakePhoto}
                accessibilityLabel="Take profile photo with camera"
              />
              <CustomButton
                title="Gallery"
                variant="outline"
                size="sm"
                onPress={handlePickFromGallery}
                accessibilityLabel="Choose profile photo from gallery"
              />
            </View>
          </View>

          <InputField
            label="Full Name"
            value={editName}
            onChangeText={setEditName}
            placeholder="Your full name"
            error={profileError}
          />
          <InputField
            label="Contact Number"
            value={editContact}
            onChangeText={setEditContact}
            placeholder="e.g. +94 77 123 4567"
            keyboardType="phone-pad"
          />
          <InputField
            label="Location"
            value={editLocation}
            onChangeText={setEditLocation}
            placeholder="e.g. Kandy"
          />
          <InputField
            label="Experience in Store / Farming"
            value={editExperience}
            onChangeText={setEditExperience}
            placeholder="e.g. 5 years growing organic vegetables"
            multiline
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

      {/* Seller Reviews Section */}
      {sellerReviews.length > 0 ? (
        <View style={styles.reviewsCard}>
          <Text style={styles.editTitle}>
            Seller Reviews ({sellerReviews.length})
          </Text>
          {sellerReviews.slice(0, 3).map((rev) => (
            <View key={rev.id} style={styles.reviewItem}>
              <View style={COMMON_STYLES.rowBetween}>
                <Text style={TYPOGRAPHY.bodyMedium}>{rev.buyerName}</Text>
                <Text style={styles.starsText}>
                  {'★'.repeat(rev.rating)}
                  {'☆'.repeat(5 - rev.rating)}
                </Text>
              </View>
              {rev.comment ? (
                <Text style={TYPOGRAPHY.caption}>{rev.comment}</Text>
              ) : null}
            </View>
          ))}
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
          <Text style={styles.helpTitle}>AgriRescue Support</Text>
          <Text style={styles.helpText}>
            Update your contact number, location, photo, and store experience
            under Edit Profile so buyers and sellers can view verified profile
            details.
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
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
    ...SHADOWS.soft,
  },
  avatarImage: {
    width: 76,
    height: 76,
    borderRadius: 38,
    marginBottom: SPACING.md,
    borderWidth: 2,
    borderColor: COLORS.primary,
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
  infoText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.text,
    marginBottom: 2,
  },
  experienceText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.primaryDark,
    textAlign: 'center',
    marginTop: 2,
    marginBottom: SPACING.sm,
  },
  badgesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    alignItems: 'center',
    gap: SPACING.sm,
    marginTop: SPACING.xs,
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
  ratingBadge: {
    backgroundColor: '#FEF3DF',
    borderWidth: 1,
    borderColor: COLORS.accent,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.pill,
  },
  ratingBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#9A5B09',
  },
  editCard: {
    ...COMMON_STYLES.card,
    marginBottom: SPACING.base,
  },
  editTitle: {
    ...TYPOGRAPHY.h3,
    marginBottom: SPACING.md,
  },
  photoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    marginBottom: SPACING.base,
  },
  editAvatarPreview: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 1.5,
    borderColor: COLORS.primary,
  },
  editAvatarPlaceholder: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: COLORS.lightGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  editAvatarIcon: {
    fontSize: 26,
  },
  photoButtonsCol: {
    flex: 1,
    gap: SPACING.xs + 2,
  },
  editActions: {
    gap: SPACING.sm,
  },
  saveBtn: {
    marginBottom: 0,
  },
  reviewsCard: {
    ...COMMON_STYLES.card,
    marginBottom: SPACING.base,
  },
  reviewItem: {
    paddingVertical: SPACING.xs + 2,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  starsText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.accent,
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
