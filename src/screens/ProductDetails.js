import React, { useState } from 'react';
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

/**
 * Product details screen showing full produce image, description,
 * farmer details, interactive kg quantity selector, live LKR total,
 * and Place Order button.
 */
export default function ProductDetails({
  product,
  sellerReviews = [],
  isFavorite = false,
  onToggleFavorite,
  onBack,
  onPlaceOrder,
}) {
  const maxAvailable = Math.max(0, Number(product?.quantityKg) || 0);
  const [quantity, setQuantity] = useState(maxAvailable > 0 ? 1 : 0);

  if (!product) {
    return (
      <View style={styles.emptyFallback}>
        <Text style={TYPOGRAPHY.h3}>Product not found</Text>
        <CustomButton
          title="Back to Marketplace"
          variant="primary"
          onPress={onBack}
          style={styles.fallbackButton}
        />
      </View>
    );
  }

  const unitPrice = Number(product.pricePerKg) || 0;
  const totalPrice = quantity * unitPrice;
  const isOutOfStock = maxAvailable <= 0;
  const averageRating =
    sellerReviews.length > 0
      ? (
          sellerReviews.reduce((sum, r) => sum + (Number(r.rating) || 0), 0) /
          sellerReviews.length
        ).toFixed(1)
      : product.farmerRating || '';

  const handleDecrement = () => {
    setQuantity((prev) => Math.max(1, prev - 1));
  };

  const handleIncrement = () => {
    setQuantity((prev) => Math.min(maxAvailable, prev + 1));
  };

  const handleOrder = () => {
    if (isOutOfStock || quantity <= 0) {
      return;
    }
    if (onPlaceOrder) {
      onPlaceOrder({
        product,
        quantity,
        totalPrice,
      });
    }
  };

  return (
    <View style={styles.screen}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Product Hero Image */}
        <View style={styles.heroContainer}>
          {product.imageUri ? (
            <Image
              source={{ uri: product.imageUri }}
              style={styles.heroImage}
              resizeMode="cover"
            />
          ) : (
            <View style={styles.heroPlaceholder}>
              <Text style={styles.heroEmoji}>{product.imageEmoji || '🌱'}</Text>
              <Text style={styles.heroLabel}>{product.category}</Text>
            </View>
          )}

          <View style={styles.heroTopBar}>
            <TouchableOpacity
              onPress={onBack}
              accessibilityRole="button"
              accessibilityLabel="Go back"
              style={styles.circleButton}
            >
              <Text style={styles.circleIcon}>←</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => onToggleFavorite && onToggleFavorite(product.id)}
              accessibilityRole="button"
              accessibilityLabel={
                isFavorite ? 'Remove from favorites' : 'Add to favorites'
              }
              style={styles.circleButton}
            >
              <Text
                style={[
                  styles.favoriteIcon,
                  isFavorite && styles.favoriteIconActive,
                ]}
              >
                {isFavorite ? '♥' : '♡'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.detailsBody}>
          {/* Title, Price, Stock */}
          <View style={styles.titleRow}>
            <View style={styles.titleCol}>
              <Text style={TYPOGRAPHY.h1}>{product.name}</Text>
              <Text style={styles.priceText}>
                LKR {unitPrice.toLocaleString()}
                <Text style={styles.unitText}> / kg</Text>
              </Text>
            </View>

            <View
              style={[
                styles.stockPill,
                isOutOfStock && styles.outOfStockPill,
                !isOutOfStock && maxAvailable <= 5 && styles.lowStockPill,
              ]}
            >
              <Text
                style={[
                  styles.stockPillText,
                  isOutOfStock && styles.outOfStockText,
                  !isOutOfStock && maxAvailable <= 5 && styles.lowStockText,
                ]}
              >
                {isOutOfStock ? 'Out of stock' : `${maxAvailable} kg left`}
              </Text>
            </View>
          </View>

          {/* Tags */}
          <View style={styles.tagsRow}>
            <View style={COMMON_STYLES.badge}>
              <Text style={COMMON_STYLES.badgeText}>{product.category}</Text>
            </View>
            {product.qualityGrade ? (
              <View style={styles.gradeBadge}>
                <Text style={styles.gradeBadgeText}>{product.qualityGrade}</Text>
              </View>
            ) : null}
          </View>

          {/* Farmer / Seller Information Card */}
          <View style={styles.farmerCard}>
            {product.farmerPhotoUri ? (
              <Image
                source={{ uri: product.farmerPhotoUri }}
                style={styles.farmerAvatarImage}
                resizeMode="cover"
              />
            ) : (
              <View style={styles.farmerAvatar}>
                <Text style={styles.farmerAvatarText}>
                  {(product.farmName || product.farmerName || 'F')
                    .charAt(0)
                    .toUpperCase()}
                </Text>
              </View>
            )}

            <View style={styles.farmerInfo}>
              <Text style={styles.farmerName}>
                From: {product.farmName || product.farmerName || 'Local Grower'}
              </Text>
              <Text style={styles.farmerMeta}>
                📍 {product.location}
                {averageRating
                  ? ` • ★ ${averageRating}${sellerReviews.length ? ` (${sellerReviews.length})` : ''}`
                  : ''}
              </Text>
              {product.farmerContact ? (
                <Text style={styles.farmerMeta}>📞 {product.farmerContact}</Text>
              ) : null}
              {product.farmerExperience ? (
                <Text style={styles.farmerDates}>
                  🌾 {product.farmerExperience}
                </Text>
              ) : null}
              {product.harvestDate || product.availableUntil ? (
                <Text style={styles.farmerDates}>
                  Harvested: {product.harvestDate || 'Today'} • Available until:{' '}
                  {product.availableUntil || 'Soon'}
                </Text>
              ) : null}
            </View>
          </View>

          {sellerReviews.length > 0 ? (
            <View style={styles.sectionCard}>
              <Text style={styles.sectionTitle}>
                Seller Reviews ({sellerReviews.length})
              </Text>
              {sellerReviews.slice(0, 3).map((rev) => (
                <View key={rev.id} style={styles.reviewRow}>
                  <View style={COMMON_STYLES.rowBetween}>
                    <Text style={TYPOGRAPHY.bodyMedium}>{rev.buyerName}</Text>
                    <Text style={styles.reviewStars}>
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

          {/* Product Description */}
          <View style={styles.sectionCard}>
            <Text style={styles.sectionTitle}>Product Description</Text>
            <Text style={styles.descriptionText}>
              {product.description ||
                `Fresh ${product.name.toLowerCase()} harvested in ${product.location} and made available through AgriRescue to reduce surplus food waste while supporting local growers.`}
            </Text>
          </View>

          {/* Quantity Selector & Total Calculation */}
          <View style={styles.sectionCard}>
            <View style={COMMON_STYLES.rowBetween}>
              <View>
                <Text style={styles.sectionTitle}>Select Quantity (kg)</Text>
                <Text style={TYPOGRAPHY.caption}>
                  Max available: {maxAvailable} kg
                </Text>
              </View>

              <View style={styles.stepper}>
                <TouchableOpacity
                  onPress={handleDecrement}
                  disabled={isOutOfStock || quantity <= 1}
                  accessibilityRole="button"
                  accessibilityLabel="Decrease quantity"
                  style={[
                    styles.stepperButton,
                    (isOutOfStock || quantity <= 1) && styles.stepperDisabled,
                  ]}
                >
                  <Text style={styles.stepperSymbol}>−</Text>
                </TouchableOpacity>

                <Text style={styles.quantityValue}>{quantity} kg</Text>

                <TouchableOpacity
                  onPress={handleIncrement}
                  disabled={isOutOfStock || quantity >= maxAvailable}
                  accessibilityRole="button"
                  accessibilityLabel="Increase quantity"
                  style={[
                    styles.stepperButton,
                    (isOutOfStock || quantity >= maxAvailable) &&
                      styles.stepperDisabled,
                  ]}
                >
                  <Text style={styles.stepperSymbol}>+</Text>
                </TouchableOpacity>
              </View>
            </View>

            <View style={COMMON_STYLES.divider} />

            <View style={COMMON_STYLES.rowBetween}>
              <Text style={TYPOGRAPHY.body}>
                {quantity} kg × LKR {unitPrice.toLocaleString()}
              </Text>
              <Text style={styles.totalAmount}>
                LKR {totalPrice.toLocaleString()}
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Bottom Order Bar */}
      <View style={styles.bottomBar}>
        <View style={styles.bottomPriceCol}>
          <Text style={TYPOGRAPHY.caption}>Total Price</Text>
          <Text style={styles.bottomTotalText}>
            LKR {totalPrice.toLocaleString()}
          </Text>
        </View>

        <CustomButton
          title={isOutOfStock ? 'Out of Stock' : 'Place Order'}
          variant="primary"
          size="lg"
          disabled={isOutOfStock || quantity <= 0}
          onPress={handleOrder}
          fullWidth={false}
          style={styles.orderButton}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    paddingBottom: SPACING.xl,
  },
  emptyFallback: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.lg,
    backgroundColor: COLORS.background,
  },
  fallbackButton: {
    marginTop: SPACING.base,
  },
  heroContainer: {
    position: 'relative',
    width: '100%',
    height: 230,
    backgroundColor: COLORS.lightGreen,
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  heroPlaceholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroEmoji: {
    fontSize: 72,
    marginBottom: SPACING.xs,
  },
  heroLabel: {
    ...TYPOGRAPHY.label,
    color: COLORS.primary,
  },
  heroTopBar: {
    position: 'absolute',
    top: SPACING.base,
    left: SPACING.base,
    right: SPACING.base,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  circleButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.card,
  },
  circleIcon: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.text,
  },
  favoriteIcon: {
    fontSize: 18,
    color: COLORS.textSecondary,
  },
  favoriteIconActive: {
    color: COLORS.danger,
  },
  detailsBody: {
    padding: SPACING.base,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: SPACING.sm,
  },
  titleCol: {
    flex: 1,
  },
  priceText: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.primary,
    marginTop: 2,
  },
  unitText: {
    fontSize: 14,
    fontWeight: '500',
    color: COLORS.textSecondary,
  },
  stockPill: {
    backgroundColor: COLORS.lightGreen,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs + 2,
    borderRadius: RADIUS.pill,
  },
  lowStockPill: {
    backgroundColor: '#FEF3DF',
    borderWidth: 1,
    borderColor: COLORS.accent,
  },
  outOfStockPill: {
    backgroundColor: COLORS.dangerLight,
  },
  stockPillText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primary,
  },
  lowStockText: {
    color: '#9A5B09',
  },
  outOfStockText: {
    color: COLORS.danger,
  },
  tagsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginTop: SPACING.sm,
    marginBottom: SPACING.base,
  },
  gradeBadge: {
    backgroundColor: '#FEF3DF',
    paddingHorizontal: SPACING.sm + 2,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.pill,
  },
  gradeBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#9A5B09',
  },
  farmerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.md,
    marginBottom: SPACING.base,
    ...SHADOWS.soft,
  },
  farmerAvatar: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  farmerAvatarImage: {
    width: 46,
    height: 46,
    borderRadius: 23,
    marginRight: SPACING.md,
    borderWidth: 1.5,
    borderColor: COLORS.primary,
  },
  reviewRow: {
    paddingVertical: SPACING.xs + 2,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  reviewStars: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.accent,
  },
  farmerAvatarText: {
    color: COLORS.white,
    fontSize: 18,
    fontWeight: '800',
  },
  farmerInfo: {
    flex: 1,
  },
  farmerName: {
    ...TYPOGRAPHY.h3,
    fontSize: 15,
  },
  farmerMeta: {
    ...TYPOGRAPHY.caption,
    marginTop: 2,
  },
  farmerDates: {
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  sectionCard: {
    ...COMMON_STYLES.card,
    marginBottom: SPACING.base,
  },
  sectionTitle: {
    ...TYPOGRAPHY.h3,
    marginBottom: SPACING.xs,
  },
  descriptionText: {
    ...TYPOGRAPHY.body,
    color: COLORS.textSecondary,
    lineHeight: 22,
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 4,
    gap: SPACING.sm,
  },
  stepperButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepperDisabled: {
    backgroundColor: COLORS.border,
  },
  stepperSymbol: {
    color: COLORS.white,
    fontSize: 18,
    fontWeight: '700',
  },
  quantityValue: {
    minWidth: 48,
    textAlign: 'center',
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
  },
  totalAmount: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.primary,
  },
  bottomBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingHorizontal: SPACING.base,
    paddingVertical: SPACING.md,
    ...SHADOWS.nav,
  },
  bottomPriceCol: {
    flex: 1,
  },
  bottomTotalText: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.text,
  },
  orderButton: {
    minWidth: 170,
  },
});
