import React, { useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import CustomButton from '../components/CustomButton';
<<<<<<< HEAD
=======
import { isOrderExpired } from '../services/marketplaceService';
>>>>>>> teammate/main
import { COLORS } from '../constants/colors';
import {
  COMMON_STYLES,
  RADIUS,
<<<<<<< HEAD
  SHADOWS,
=======
>>>>>>> teammate/main
  SPACING,
  TYPOGRAPHY,
} from '../constants/styles';

const ORDER_FILTERS = ['All', 'Active', 'Completed', 'Cancelled'];

/**
 * Buyer orders screen displaying placed and sample produce rescue orders,
 * status filters, order totals in LKR, and interactive completion/cancellation.
 */
export default function OrdersScreen({
  orders = [],
  lastPlacedOrderId = '',
  onMarkCompleted,
  onCancelOrder,
<<<<<<< HEAD
=======
  onDeleteOrder,
>>>>>>> teammate/main
  onBrowseMarketplace,
}) {
  const [selectedFilter, setSelectedFilter] = useState('All');

  const filteredOrders = orders.filter((order) => {
    if (selectedFilter === 'Active') {
      return order.status === 'Pending' || order.status === 'Accepted';
    }
    if (selectedFilter === 'Completed') {
      return order.status === 'Completed';
    }
    if (selectedFilter === 'Cancelled') {
      return order.status === 'Cancelled' || order.status === 'Rejected';
    }
    return true;
  });

  const nonCancelledOrders = orders.filter(
    (o) => o.status !== 'Cancelled' && o.status !== 'Rejected'
  );
  const totalKgRescued = nonCancelledOrders.reduce(
    (sum, o) => sum + (Number(o.quantityKg) || 0),
    0
  );
  const totalSpentLkr = nonCancelledOrders.reduce(
    (sum, o) => sum + (Number(o.totalLkr) || 0),
    0
  );

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={styles.header}>
        <Text style={TYPOGRAPHY.h1}>My Orders</Text>
        <Text style={TYPOGRAPHY.caption}>
          Track your rescued produce pickups and order history.
        </Text>
      </View>

      {/* Summary Banner */}
      <View style={styles.summaryRow}>
        <View style={styles.summaryCard}>
          <Text style={styles.summaryValue}>{orders.length}</Text>
          <Text style={styles.summaryLabel}>Orders</Text>
        </View>
        <View style={styles.summaryCard}>
          <Text style={styles.summaryValue}>{totalKgRescued} kg</Text>
          <Text style={styles.summaryLabel}>Food Rescued</Text>
        </View>
        <View style={styles.summaryCard}>
          <Text style={styles.summaryValue}>
            LKR {totalSpentLkr.toLocaleString()}
          </Text>
          <Text style={styles.summaryLabel}>Total Value</Text>
        </View>
      </View>

      {/* Filter Tabs */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterRow}
      >
        {ORDER_FILTERS.map((filter) => {
          const isSelected = selectedFilter === filter;
          return (
            <TouchableOpacity
              key={filter}
              activeOpacity={0.8}
              onPress={() => setSelectedFilter(filter)}
              accessibilityRole="button"
              accessibilityState={{ selected: isSelected }}
              accessibilityLabel={`Filter orders ${filter}`}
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
                {filter}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Orders List */}
      {filteredOrders.length === 0 ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyEmoji}>🛒</Text>
          <Text style={styles.emptyTitle}>No orders in this category</Text>
          <Text style={styles.emptySubtitle}>
            Explore the marketplace to rescue fresh local produce.
          </Text>
          {onBrowseMarketplace ? (
            <CustomButton
              title="Browse Marketplace"
              variant="primary"
              size="md"
              fullWidth={false}
              onPress={onBrowseMarketplace}
              style={styles.browseBtn}
            />
          ) : null}
        </View>
      ) : (
        <View style={styles.ordersStack}>
          {filteredOrders.map((order) => {
            const isCompleted = order.status === 'Completed';
            const isCancelled =
              order.status === 'Cancelled' || order.status === 'Rejected';
            const isAccepted = order.status === 'Accepted';
            const isPending = order.status === 'Pending';
<<<<<<< HEAD
=======
            const isExpired = isOrderExpired(order);
>>>>>>> teammate/main
            const isNew = order.id === lastPlacedOrderId;

            return (
              <View
                key={order.id}
                style={[styles.orderCard, isNew && styles.newOrderCard]}
              >
                {isNew ? (
                  <View style={styles.newBanner}>
                    <Text style={styles.newBannerText}>
                      Order placed successfully!
                    </Text>
                  </View>
                ) : null}

                <View style={styles.orderTopRow}>
                  <View style={styles.iconBox}>
                    <Text style={styles.emoji}>{order.imageEmoji || '🌱'}</Text>
                  </View>

                  <View style={styles.orderInfo}>
                    <View style={COMMON_STYLES.rowBetween}>
                      <Text numberOfLines={1} style={styles.productName}>
                        {order.productName}
                      </Text>
                      <View
                        style={[
                          styles.statusPill,
                          isCompleted && styles.completedPill,
                          isCancelled && styles.cancelledPill,
                        ]}
                      >
                        <Text
                          style={[
                            styles.statusText,
                            isCompleted && styles.completedText,
                            isCancelled && styles.cancelledText,
                          ]}
                        >
<<<<<<< HEAD
                          {order.status}
=======
                          {isExpired ? 'Expired' : order.status}
>>>>>>> teammate/main
                        </Text>
                      </View>
                    </View>

                    <Text style={styles.farmerMeta}>
                      {order.farmName} • 📍 {order.location}
                    </Text>

                    <Text style={styles.orderMeta}>
                      {order.quantityKg} kg × LKR{' '}
                      {Number(order.pricePerKg).toLocaleString()}/kg
                    </Text>
                  </View>
                </View>

                <View style={COMMON_STYLES.divider} />

                <View style={COMMON_STYLES.rowBetween}>
                  <Text style={TYPOGRAPHY.caption}>
                    Ordered: {order.orderDate}
                  </Text>
                  <Text style={styles.totalPrice}>
                    Total: LKR {Number(order.totalLkr).toLocaleString()}
                  </Text>
                </View>

                {isAccepted || isPending ? (
                  <View style={styles.actionsRow}>
<<<<<<< HEAD
                    {isAccepted && onMarkCompleted ? (
=======
                    {isAccepted && onMarkCompleted && !order.buyerConfirmed ? (
>>>>>>> teammate/main
                      <CustomButton
                        title="Mark Received"
                        variant="secondary"
                        size="sm"
                        fullWidth={false}
                        onPress={() => onMarkCompleted(order.id)}
                      />
                    ) : null}

<<<<<<< HEAD
=======
                    {isAccepted && order.buyerConfirmed ? (
                      <Text style={TYPOGRAPHY.caption}>
                        You confirmed receipt. Waiting for the farmer to confirm.
                      </Text>
                    ) : null}

>>>>>>> teammate/main
                    {isPending && onCancelOrder ? (
                      <TouchableOpacity
                        onPress={() => onCancelOrder(order.id)}
                        accessibilityRole="button"
                        accessibilityLabel={`Cancel order ${order.productName}`}
                        style={styles.cancelButton}
                      >
                        <Text style={styles.cancelText}>Cancel Order</Text>
                      </TouchableOpacity>
                    ) : null}
<<<<<<< HEAD
=======

                    {isCancelled && onDeleteOrder ? (
                    <View style={styles.actionsRow}>
                    <TouchableOpacity
                      onPress={() => onDeleteOrder(order.id)}
                      accessibilityRole="button"
                      accessibilityLabel={`Delete order ${order.productName}`}
                      style={styles.cancelButton}
                    >
                      <Text style={styles.cancelText}>Delete Order</Text>
                    </TouchableOpacity>
                  </View>
                ) : null}
>>>>>>> teammate/main
                  </View>
                ) : null}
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
    marginBottom: SPACING.base,
  },
  summaryRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginBottom: SPACING.base,
  },
  summaryCard: {
    flex: 1,
    backgroundColor: COLORS.lightGreen,
    borderRadius: RADIUS.lg,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.xs,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#CBE6CE',
  },
  summaryValue: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.primary,
    textAlign: 'center',
  },
  summaryLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginTop: 2,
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
    paddingHorizontal: SPACING.md + 2,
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
  emptyEmoji: {
    fontSize: 36,
    marginBottom: SPACING.sm,
  },
  emptyTitle: {
    ...TYPOGRAPHY.h3,
  },
  emptySubtitle: {
    ...TYPOGRAPHY.caption,
    textAlign: 'center',
    marginTop: SPACING.xs,
    marginBottom: SPACING.base,
  },
  browseBtn: {
    paddingHorizontal: SPACING.lg,
  },
  ordersStack: {
    gap: SPACING.md,
  },
  orderCard: {
    ...COMMON_STYLES.card,
  },
  newOrderCard: {
    borderColor: COLORS.primary,
    borderWidth: 1.5,
  },
  newBanner: {
    backgroundColor: COLORS.lightGreen,
    borderRadius: RADIUS.sm,
    paddingHorizontal: SPACING.sm + 2,
    paddingVertical: SPACING.xs,
    marginBottom: SPACING.sm,
  },
  newBannerText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primary,
  },
  orderTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconBox: {
    width: 56,
    height: 56,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.lightGreen,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  emoji: {
    fontSize: 28,
  },
  orderInfo: {
    flex: 1,
  },
  productName: {
    ...TYPOGRAPHY.h3,
    flex: 1,
    marginRight: SPACING.xs,
  },
  statusPill: {
    backgroundColor: '#FEF3DF',
    paddingHorizontal: SPACING.sm,
    paddingVertical: 3,
    borderRadius: RADIUS.pill,
  },
  completedPill: {
    backgroundColor: COLORS.lightGreen,
  },
  cancelledPill: {
    backgroundColor: COLORS.dangerLight,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#9A5B09',
  },
  completedText: {
    color: COLORS.primary,
  },
  cancelledText: {
    color: COLORS.danger,
  },
  farmerMeta: {
    ...TYPOGRAPHY.caption,
    marginTop: 2,
  },
  orderMeta: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.text,
    marginTop: 2,
  },
  totalPrice: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.primary,
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: SPACING.md,
  },
  cancelButton: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
  },
  cancelText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.danger,
  },
});
