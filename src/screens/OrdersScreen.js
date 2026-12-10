import React, { useState } from 'react';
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

const ORDER_FILTERS = ['All', 'Active', 'Completed', 'Reviews', 'Cancelled'];

/**
 * Buyer orders screen displaying placed and sample produce rescue orders,
 * tracking details, status filters, and post-completion seller star ratings/reviews.
 */
export default function OrdersScreen({
  orders = [],
  lastPlacedOrderId = '',
  onMarkCompleted,
  onCancelOrder,
  onSubmitReview,
  onBrowseMarketplace,
}) {
  const [selectedFilter, setSelectedFilter] = useState('All');
  const [reviewingOrderId, setReviewingOrderId] = useState('');
  const [ratingValue, setRatingValue] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewError, setReviewError] = useState('');

  const filteredOrders = orders.filter((order) => {
    if (selectedFilter === 'Active') {
      return order.status === 'Pending' || order.status === 'Accepted';
    }
    if (selectedFilter === 'Completed') {
      return order.status === 'Completed';
    }
    if (selectedFilter === 'Reviews') {
      return order.status === 'Completed';
    }
    if (selectedFilter === 'Cancelled') {
      return order.status === 'Cancelled' || order.status === 'Rejected';
    }
    return true;
  });

  const handleOpenReview = (orderId) => {
    setReviewingOrderId(orderId);
    setRatingValue(5);
    setReviewComment('');
    setReviewError('');
  };

  const handleSendReview = async (order) => {
    if (ratingValue < 1 || ratingValue > 5) {
      setReviewError('Please choose 1 to 5 stars.');
      return;
    }
    setReviewError('');
    if (onSubmitReview) {
      await onSubmitReview({
        orderId: order.id,
        sellerId: order.farmerId,
        productName: order.productName,
        rating: ratingValue,
        comment: reviewComment.trim(),
      });
    }
    setReviewingOrderId('');
    setReviewComment('');
  };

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
                          {order.status}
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

                {order.trackingNumber || order.deliveryService ? (
                  <View style={styles.trackingBox}>
                    <Text style={styles.trackingTitle}>
                      🚚 {order.deliveryService || 'Delivery Service'}
                    </Text>
                    <Text style={styles.trackingNumber}>
                      Tracking: {order.trackingNumber}
                    </Text>
                  </View>
                ) : null}

                {isCompleted ? (
                  <View style={styles.reviewSection}>
                    {order.reviewed ? (
                      <View style={styles.submittedReviewBox}>
                        <Text style={styles.submittedStars}>
                          {'★'.repeat(order.reviewRating || 5)}
                          {'☆'.repeat(5 - (order.reviewRating || 5))}
                        </Text>
                        {order.reviewComment ? (
                          <Text style={TYPOGRAPHY.caption}>
                            "{order.reviewComment}"
                          </Text>
                        ) : (
                          <Text style={TYPOGRAPHY.caption}>
                            Seller review submitted
                          </Text>
                        )}
                      </View>
                    ) : reviewingOrderId === order.id ? (
                      <View style={styles.reviewForm}>
                        <Text style={TYPOGRAPHY.label}>Rate Seller</Text>
                        <View style={styles.starsRow}>
                          {[1, 2, 3, 4, 5].map((star) => (
                            <TouchableOpacity
                              key={star}
                              onPress={() => setRatingValue(star)}
                              accessibilityRole="button"
                              accessibilityLabel={`Rate ${star} stars`}
                              style={styles.starBtn}
                            >
                              <Text
                                style={[
                                  styles.starIcon,
                                  star <= ratingValue && styles.starIconActive,
                                ]}
                              >
                                {star <= ratingValue ? '★' : '☆'}
                              </Text>
                            </TouchableOpacity>
                          ))}
                        </View>
                        <InputField
                          value={reviewComment}
                          onChangeText={setReviewComment}
                          placeholder="Share feedback about the seller..."
                          multiline
                          error={reviewError}
                        />
                        <View style={styles.reviewFormActions}>
                          <CustomButton
                            title="Submit Review"
                            variant="primary"
                            size="sm"
                            fullWidth={false}
                            onPress={() => handleSendReview(order)}
                          />
                          <CustomButton
                            title="Cancel"
                            variant="outline"
                            size="sm"
                            fullWidth={false}
                            onPress={() => setReviewingOrderId('')}
                          />
                        </View>
                      </View>
                    ) : (
                      <CustomButton
                        title="Write Seller Review"
                        variant="secondary"
                        size="sm"
                        fullWidth={false}
                        onPress={() => handleOpenReview(order.id)}
                      />
                    )}
                  </View>
                ) : null}

                {isAccepted || isPending ? (
                  <View style={styles.actionsRow}>
                    {isAccepted && onMarkCompleted ? (
                      <CustomButton
                        title="Mark Received"
                        variant="secondary"
                        size="sm"
                        fullWidth={false}
                        onPress={() => onMarkCompleted(order.id)}
                      />
                    ) : null}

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
  trackingBox: {
    marginTop: SPACING.sm,
    backgroundColor: COLORS.lightGreen,
    borderRadius: RADIUS.sm,
    padding: SPACING.sm,
  },
  trackingTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primary,
  },
  trackingNumber: {
    fontSize: 12,
    color: COLORS.primaryDark,
    marginTop: 2,
  },
  reviewSection: {
    marginTop: SPACING.md,
  },
  submittedReviewBox: {
    backgroundColor: '#FEF3DF',
    borderRadius: RADIUS.sm,
    padding: SPACING.sm,
  },
  submittedStars: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.accent,
    marginBottom: 2,
  },
  reviewForm: {
    backgroundColor: COLORS.background,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  starsRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginVertical: SPACING.sm,
  },
  starBtn: {
    padding: 2,
  },
  starIcon: {
    fontSize: 26,
    color: COLORS.textMuted,
  },
  starIconActive: {
    color: COLORS.accent,
  },
  reviewFormActions: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
});
