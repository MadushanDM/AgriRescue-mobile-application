import React from 'react';
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import CustomButton from '../components/CustomButton';
import { COLORS } from '../constants/colors';
import {
  COMMON_STYLES,
  RADIUS,
  SHADOWS,
  SPACING,
  TYPOGRAPHY,
} from '../constants/styles';

const DEFAULT_SUGGESTIONS = [
  {
    id: 'ai-1',
    title: 'High Demand: Leafy Greens',
    message:
      'Local buyers and restaurants near Kandy are actively searching for Fresh Lettuce today.',
    actionLabel: 'List Leafy Greens',
    presetCategory: 'Vegetables',
  },
  {
    id: 'ai-2',
    title: 'Quick Rescue Pricing Tip',
    message:
      'Produce expiring within 48 hours sells faster when tagged as Surplus Rescue with a 15% discount.',
    actionLabel: 'Add Surplus Listing',
    presetCategory: 'Fruits',
  },
];

function getTimeGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

/**
 * Farmer dashboard showing personalized greeting, key inventory/order metrics,
 * primary Add Produce action, My Listings preview, and AI Rescue Suggestions.
 */
export default function FarmerDashboard({
  farmerName = 'Farmer',
  listings = [],
  activeOrdersCount = 3,
  suggestions = DEFAULT_SUGGESTIONS,
  onAddProduce,
  onSeeAllListings,
  onSelectSuggestion,
  onOpenAIChat,
  onOpenNotifications,
  unreadNotificationsCount = 0,
  onOpenProfile,
}) {
  const activeListings = listings.filter((item) => item.status !== 'Sold');
  const totalListingsCount = listings.length;
  const totalAvailableKg = activeListings.reduce(
    (sum, item) => sum + (Number(item.quantityKg) || 0),
    0
  );
  const previewListings = listings.slice(0, 3);

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* Greeting Header */}
      <View style={styles.greetingRow}>
        <View style={styles.greetingTextWrap}>
          <View style={COMMON_STYLES.badge}>
            <Text style={COMMON_STYLES.badgeText}>Farmer Dashboard</Text>
          </View>
          <Text style={styles.greetingTitle}>
            {getTimeGreeting()}, {farmerName}!
          </Text>
          <Text style={styles.greetingSubtitle}>
            Manage your surplus harvest and reach nearby buyers.
          </Text>
        </View>

        <View style={styles.headerActions}>
          {onOpenNotifications ? (
            <TouchableOpacity
              onPress={onOpenNotifications}
              activeOpacity={0.8}
              accessibilityRole="button"
              accessibilityLabel="Open notifications"
              style={styles.bellButton}
            >
              <Text style={styles.bellIcon}>🔔</Text>
              {unreadNotificationsCount > 0 ? (
                <View style={styles.bellBadge}>
                  <Text style={styles.bellBadgeText}>
                    {unreadNotificationsCount}
                  </Text>
                </View>
              ) : null}
            </TouchableOpacity>
          ) : null}
          {onOpenAIChat ? (
            <TouchableOpacity
              onPress={onOpenAIChat}
              activeOpacity={0.8}
              accessibilityRole="button"
              accessibilityLabel="Open AI Chatbot"
              style={styles.chatPill}
            >
              <Text style={styles.chatPillText}>💬 AI Chat</Text>
            </TouchableOpacity>
          ) : null}
          <TouchableOpacity
            onPress={onOpenProfile}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityLabel="Open farmer profile"
            style={styles.avatarCircle}
          >
            <Text style={styles.avatarText}>
              {(farmerName || 'F').charAt(0).toUpperCase()}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Metrics Summary */}
      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{totalListingsCount}</Text>
          <Text style={styles.statLabel}>Total Listings</Text>
        </View>

        <View style={styles.statCard}>
          <Text style={styles.statValue}>{totalAvailableKg} kg</Text>
          <Text style={styles.statLabel}>Available</Text>
        </View>

        <View style={styles.statCard}>
          <Text style={styles.statValue}>{activeOrdersCount}</Text>
          <Text style={styles.statLabel}>Active Orders</Text>
        </View>
      </View>

      {/* Primary Action */}
      <CustomButton
        title="+ Add Produce"
        variant="primary"
        size="lg"
        onPress={onAddProduce}
        style={styles.addButton}
      />

      {/* My Listings Section */}
      <View style={styles.sectionHeader}>
        <Text style={TYPOGRAPHY.h2}>My Listings</Text>
        <TouchableOpacity
          onPress={onSeeAllListings}
          accessibilityRole="button"
          accessibilityLabel="See all listings"
        >
          <Text style={styles.seeAllText}>See all →</Text>
        </TouchableOpacity>
      </View>

      {previewListings.length === 0 ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyTitle}>No produce listed yet</Text>
          <Text style={styles.emptySubtitle}>
            Tap "+ Add Produce" above to list your fresh or surplus harvest.
          </Text>
        </View>
      ) : (
        <View style={styles.listingsStack}>
          {previewListings.map((item) => {
            const isSold = item.status === 'Sold';
            const isLowStock = !isSold && Number(item.quantityKg) <= 5;

            return (
              <TouchableOpacity
                key={item.id}
                activeOpacity={0.86}
                onPress={onSeeAllListings}
                accessibilityRole="button"
                accessibilityLabel={`View listing ${item.name}`}
                style={styles.listingCard}
              >
                <View style={styles.thumbBox}>
                  {item.imageUri ? (
                    <Image
                      source={{ uri: item.imageUri }}
                      style={styles.thumbImage}
                      resizeMode="cover"
                    />
                  ) : (
                    <Text style={styles.thumbEmoji}>
                      {item.imageEmoji || '🌱'}
                    </Text>
                  )}
                </View>

                <View style={styles.listingBody}>
                  <View style={styles.listingTopRow}>
                    <Text numberOfLines={1} style={styles.listingName}>
                      {item.name}
                    </Text>
                    <View
                      style={[
                        styles.statusPill,
                        isSold && styles.soldPill,
                        isLowStock && styles.lowStockPill,
                      ]}
                    >
                      <Text
                        style={[
                          styles.statusText,
                          isSold && styles.soldText,
                          isLowStock && styles.lowStockText,
                        ]}
                      >
                        {isSold ? 'Sold' : `${item.quantityKg} kg left`}
                      </Text>
                    </View>
                  </View>

                  <Text style={styles.listingMeta}>
                    {item.category} • {item.qualityGrade} • {item.location}
                  </Text>

                  <View style={styles.listingBottomRow}>
                    <Text style={styles.listingPrice}>
                      LKR {Number(item.pricePerKg).toLocaleString()}/kg
                    </Text>
                    <Text style={styles.listingDate}>
                      Until {item.availableUntil}
                    </Text>
                  </View>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>
      )}

      {/* AI Rescue Suggestions Section */}
      <View style={styles.sectionHeader}>
        <Text style={TYPOGRAPHY.h2}>AI Rescue Suggestions</Text>
        <View style={styles.aiBadge}>
          <Text style={styles.aiBadgeText}>Smart Tips</Text>
        </View>
      </View>

      <View style={styles.suggestionsStack}>
        {suggestions.map((tip) => (
          <View key={tip.id} style={styles.suggestionCard}>
            <View style={styles.suggestionHeader}>
              <View style={styles.suggestionIconBox}>
                <Text style={styles.suggestionIcon}>💡</Text>
              </View>
              <View style={styles.suggestionTextWrap}>
                <Text style={styles.suggestionTitle}>{tip.title}</Text>
                <Text style={styles.suggestionMessage}>{tip.message}</Text>
              </View>
            </View>

            {onSelectSuggestion ? (
              <CustomButton
                title={tip.actionLabel || 'Use Suggestion'}
                variant="secondary"
                size="sm"
                fullWidth={false}
                onPress={() => onSelectSuggestion(tip)}
                style={styles.suggestionButton}
              />
            ) : null}
          </View>
        ))}
      </View>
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
  greetingRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: SPACING.base,
  },
  greetingTextWrap: {
    flex: 1,
    paddingRight: SPACING.md,
  },
  greetingTitle: {
    ...TYPOGRAPHY.h1,
    marginTop: SPACING.sm,
  },
  greetingSubtitle: {
    ...TYPOGRAPHY.caption,
    marginTop: SPACING.xs,
  },
  avatarCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.soft,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  chatPill: {
    backgroundColor: COLORS.lightGreen,
    borderRadius: RADIUS.pill,
    paddingHorizontal: SPACING.sm + 2,
    paddingVertical: SPACING.xs + 2,
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  chatPillText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primary,
  },
  bellButton: {
    position: 'relative',
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bellIcon: {
    fontSize: 16,
  },
  bellBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: COLORS.danger,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  bellBadgeText: {
    color: COLORS.white,
    fontSize: 10,
    fontWeight: '800',
  },
  avatarText: {
    color: COLORS.white,
    fontSize: 18,
    fontWeight: '700',
  },
  statsRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginBottom: SPACING.base,
  },
  statCard: {
    flex: 1,
    backgroundColor: COLORS.lightGreen,
    borderRadius: RADIUS.lg,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.sm,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#CBE6CE',
  },
  statValue: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.primary,
  },
  statLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginTop: 2,
    textAlign: 'center',
  },
  addButton: {
    marginBottom: SPACING.lg,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.md,
  },
  seeAllText: {
    ...TYPOGRAPHY.label,
    color: COLORS.primary,
  },
  emptyCard: {
    ...COMMON_STYLES.card,
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  emptyTitle: {
    ...TYPOGRAPHY.h3,
  },
  emptySubtitle: {
    ...TYPOGRAPHY.caption,
    textAlign: 'center',
    marginTop: SPACING.xs,
  },
  listingsStack: {
    gap: SPACING.sm + 2,
    marginBottom: SPACING.lg,
  },
  listingCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.md,
    ...SHADOWS.card,
  },
  thumbBox: {
    width: 60,
    height: 60,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.lightGreen,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
    overflow: 'hidden',
  },
  thumbImage: {
    width: '100%',
    height: '100%',
  },
  thumbEmoji: {
    fontSize: 28,
  },
  listingBody: {
    flex: 1,
  },
  listingTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.xs,
  },
  listingName: {
    ...TYPOGRAPHY.h3,
    flex: 1,
  },
  statusPill: {
    backgroundColor: COLORS.lightGreen,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 3,
    borderRadius: RADIUS.pill,
  },
  lowStockPill: {
    backgroundColor: '#FEF3DF',
    borderWidth: 1,
    borderColor: COLORS.accent,
  },
  soldPill: {
    backgroundColor: '#EAEFEA',
  },
  statusText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.primary,
  },
  lowStockText: {
    color: '#9A5B09',
  },
  soldText: {
    color: COLORS.textSecondary,
  },
  listingMeta: {
    ...TYPOGRAPHY.caption,
    marginTop: 2,
  },
  listingBottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: SPACING.xs + 2,
  },
  listingPrice: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.primary,
  },
  listingDate: {
    fontSize: 11,
    color: COLORS.textMuted,
  },
  aiBadge: {
    backgroundColor: '#FEF3DF',
    borderWidth: 1,
    borderColor: COLORS.accent,
    paddingHorizontal: SPACING.sm + 2,
    paddingVertical: 3,
    borderRadius: RADIUS.pill,
  },
  aiBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#9A5B09',
  },
  suggestionsStack: {
    gap: SPACING.sm + 2,
  },
  suggestionCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.base,
    ...SHADOWS.soft,
  },
  suggestionHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  suggestionIconBox: {
    width: 38,
    height: 38,
    borderRadius: RADIUS.md,
    backgroundColor: '#FEF3DF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  suggestionIcon: {
    fontSize: 20,
  },
  suggestionTextWrap: {
    flex: 1,
  },
  suggestionTitle: {
    ...TYPOGRAPHY.h3,
    fontSize: 15,
  },
  suggestionMessage: {
    ...TYPOGRAPHY.caption,
    marginTop: 3,
    lineHeight: 18,
  },
  suggestionButton: {
    marginTop: SPACING.md,
    alignSelf: 'flex-start',
  },
});
