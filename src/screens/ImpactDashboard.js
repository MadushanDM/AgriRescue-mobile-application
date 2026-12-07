import React, { useMemo } from 'react';
import {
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

/**
 * Sustainability impact dashboard deriving metrics strictly from the app's
 * current sample orders and sample farmer listings (no invented statistics).
 */
export default function ImpactDashboard({
  orders = [],
  listings = [],
  onBack,
  onOpenMarketplace,
}) {
  const completedOrders = useMemo(
    () =>
      orders.filter(
        (order) => order.status === 'Completed' && order.verified === true
      ),
    [orders]
  );

  const totalVerifiedFoodRescuedKg = useMemo(
    () =>
      completedOrders.reduce(
        (sum, order) => sum + (Number(order.quantityKg) || 0),
        0
      ),
    [completedOrders]
  );

  const participatingFarms = useMemo(() => {
    const farmMap = new Map();
    listings.forEach((item) => {
      const farmKey = item.farmName || `${item.location} Grower`;
      const existing = farmMap.get(farmKey);
      if (existing) {
        existing.listingsCount += 1;
        existing.availableKg += Number(item.quantityKg) || 0;
      } else {
        farmMap.set(farmKey, {
          name: farmKey,
          location: item.location || 'Local',
          listingsCount: 1,
          availableKg: Number(item.quantityKg) || 0,
        });
      }
    });
    return Array.from(farmMap.values());
  }, [listings]);

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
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
          <Text style={TYPOGRAPHY.h2}>Impact Dashboard</Text>
          <Text style={TYPOGRAPHY.caption}>
            Sustainability summary computed from local sample records.
          </Text>
        </View>
      </View>

      {/* Sample Data Label */}
      <View style={styles.sampleNotice}>
        <Text style={styles.sampleNoticeTitle}>
          Sample Data Mode (Firebase Not Connected)
        </Text>
        <Text style={styles.sampleNoticeBody}>
          All totals below are calculated directly from your current in-app
          sample orders and sample farm listings—no estimated or invented
          statistics are used.
        </Text>
      </View>

      {/* Hero Verified Food Rescued Card */}
      <View style={styles.heroCard}>
        <View style={styles.heroBadge}>
          <Text style={styles.heroBadgeText}>
            Verified & Completed Orders Only
          </Text>
        </View>
        <Text style={styles.heroValue}>{totalVerifiedFoodRescuedKg} kg</Text>
        <Text style={styles.heroLabel}>Total Verified Food Rescued</Text>
        <Text style={styles.heroHint}>
          Only orders with status Completed and verified=true are counted.
        </Text>
      </View>

      {/* Completed Orders & Farmer Participation Metrics */}
      <View style={styles.metricsRow}>
        <View style={styles.metricCard}>
          <Text style={styles.metricValue}>{completedOrders.length}</Text>
          <Text style={styles.metricTitle}>Completed Orders</Text>
          <Text style={styles.metricSub}>Sample orders verified</Text>
        </View>

        <View style={styles.metricCard}>
          <Text style={styles.metricValue}>{participatingFarms.length}</Text>
          <Text style={styles.metricTitle}>Farmer Participation</Text>
          <Text style={styles.metricSub}>Sample farms active</Text>
        </View>
      </View>

      {/* Participating Sample Farms Breakdown */}
      <View style={styles.sectionHeader}>
        <Text style={TYPOGRAPHY.h3}>Participating Sample Farms</Text>
        <Text style={TYPOGRAPHY.caption}>Sample Data</Text>
      </View>

      {participatingFarms.length === 0 ? (
        <View style={styles.emptyCard}>
          <Text style={TYPOGRAPHY.caption}>
            No sample farmer listings available right now.
          </Text>
        </View>
      ) : (
        <View style={styles.listStack}>
          {participatingFarms.map((farm) => (
            <View key={farm.name} style={styles.farmRowCard}>
              <View style={styles.farmIconBox}>
                <Text style={styles.farmIcon}>🌱</Text>
              </View>
              <View style={styles.farmInfo}>
                <Text style={TYPOGRAPHY.h3}>{farm.name}</Text>
                <Text style={TYPOGRAPHY.caption}>📍 {farm.location}</Text>
              </View>
              <View style={styles.farmStats}>
                <Text style={styles.farmStatValue}>{farm.availableKg} kg</Text>
                <Text style={TYPOGRAPHY.caption}>
                  {farm.listingsCount}{' '}
                  {farm.listingsCount === 1 ? 'listing' : 'listings'}
                </Text>
              </View>
            </View>
          ))}
        </View>
      )}

      {/* Completed Sample Orders Breakdown */}
      <View style={styles.sectionHeader}>
        <Text style={TYPOGRAPHY.h3}>Verified Completed Sample Orders</Text>
        <Text style={TYPOGRAPHY.caption}>{completedOrders.length} total</Text>
      </View>

      {completedOrders.length === 0 ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyTitle}>No completed orders yet</Text>
          <Text style={styles.emptySubtitle}>
            Place a sample order and mark it received in My Orders to see
            verified rescued kg increase here.
          </Text>
          {onOpenMarketplace ? (
            <CustomButton
              title="Browse Marketplace"
              variant="secondary"
              size="sm"
              fullWidth={false}
              onPress={onOpenMarketplace}
              style={styles.emptyBtn}
            />
          ) : null}
        </View>
      ) : (
        <View style={styles.listStack}>
          {completedOrders.map((order) => (
            <View key={order.id} style={styles.orderRowCard}>
              <View style={COMMON_STYLES.rowBetween}>
                <Text style={TYPOGRAPHY.bodyMedium}>
                  {order.productName || order.itemName}
                </Text>
                <View style={COMMON_STYLES.badge}>
                  <Text style={COMMON_STYLES.badgeText}>
                    {order.quantityKg} kg rescued
                  </Text>
                </View>
              </View>
              <Text style={styles.orderSub}>
                {order.farmName || order.buyerName} • {order.orderDate || 'Sample'}
              </Text>
            </View>
          ))}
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
  sampleNotice: {
    backgroundColor: '#FEF3DF',
    borderWidth: 1,
    borderColor: COLORS.accent,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.base,
  },
  sampleNoticeTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#9A5B09',
    marginBottom: 2,
  },
  sampleNoticeBody: {
    fontSize: 12,
    color: COLORS.text,
    lineHeight: 17,
  },
  heroCard: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    alignItems: 'center',
    marginBottom: SPACING.base,
    ...SHADOWS.card,
  },
  heroBadge: {
    backgroundColor: COLORS.lightGreen,
    paddingHorizontal: SPACING.md,
    paddingVertical: 4,
    borderRadius: RADIUS.pill,
    marginBottom: SPACING.sm,
  },
  heroBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.primary,
  },
  heroValue: {
    fontSize: 36,
    fontWeight: '800',
    color: COLORS.white,
  },
  heroLabel: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.lightGreen,
    marginTop: 2,
  },
  heroHint: {
    fontSize: 12,
    color: '#E5F5E7',
    textAlign: 'center',
    marginTop: SPACING.xs,
  },
  metricsRow: {
    flexDirection: 'row',
    gap: SPACING.sm + 2,
    marginBottom: SPACING.lg,
  },
  metricCard: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.base,
    alignItems: 'center',
    ...SHADOWS.card,
  },
  metricValue: {
    fontSize: 26,
    fontWeight: '800',
    color: COLORS.primary,
  },
  metricTitle: {
    ...TYPOGRAPHY.label,
    textAlign: 'center',
    marginTop: 2,
  },
  metricSub: {
    fontSize: 11,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: 2,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.sm + 2,
  },
  listStack: {
    gap: SPACING.sm + 2,
    marginBottom: SPACING.lg,
  },
  farmRowCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.md,
    ...SHADOWS.soft,
  },
  farmIconBox: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.lightGreen,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  farmIcon: {
    fontSize: 22,
  },
  farmInfo: {
    flex: 1,
  },
  farmStats: {
    alignItems: 'flex-end',
  },
  farmStatValue: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.primary,
  },
  orderRowCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.md,
    ...SHADOWS.soft,
  },
  orderSub: {
    ...TYPOGRAPHY.caption,
    marginTop: 4,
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
    marginBottom: SPACING.md,
  },
  emptyBtn: {
    paddingHorizontal: SPACING.lg,
  },
});
