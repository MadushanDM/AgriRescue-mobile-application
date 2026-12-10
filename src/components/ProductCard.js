import React from 'react';
import {
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { COLORS } from '../constants/colors';
import { RADIUS, SHADOWS, SPACING, TYPOGRAPHY } from '../constants/styles';

/**
 * Rounded marketplace produce card displaying product image, title,
 * price per unit, remaining stock badge, and optional favorite toggle.
 */
export default function ProductCard({
  title,
  price,
  unit = 'kg',
  quantityLeft,
  farmName = '',
  location = '',
  imageSource = null,
  imageUri = '',
  imageEmoji = '🌱',
  imageLabel = 'Fresh Produce',
  isFavorite = false,
  onPress,
  onFavoritePress,
  style,
}) {
  const resolvedSource = imageSource || (imageUri ? { uri: imageUri } : null);
  const isLowStock = typeof quantityLeft === 'number' && quantityLeft <= 3;

  const formattedPrice =
    typeof price === 'number' ? `$${price.toFixed(2)}` : price;

  return (
    <TouchableOpacity
      activeOpacity={0.86}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={title}
      style={[styles.card, style]}
    >
      <View style={styles.imageWrapper}>
        {resolvedSource ? (
          <Image
            source={resolvedSource}
            style={styles.image}
            resizeMode="cover"
          />
        ) : (
          <View style={styles.imagePlaceholder}>
            <Text style={styles.placeholderGlyph}>{imageEmoji}</Text>
            <Text style={styles.placeholderLabel}>{imageLabel}</Text>
          </View>
        )}

        {onFavoritePress ? (
          <TouchableOpacity
            onPress={onFavoritePress}
            activeOpacity={0.8}
            hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
            accessibilityRole="button"
            accessibilityLabel={
              isFavorite ? 'Remove from favorites' : 'Add to favorites'
            }
            style={styles.favoriteButton}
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
        ) : null}
      </View>

      <View style={styles.body}>
        <Text numberOfLines={1} style={styles.title}>
          {title}
        </Text>

        {farmName ? (
          <Text numberOfLines={1} style={styles.farmName}>
            {farmName}
          </Text>
        ) : null}

        {location ? (
          <Text numberOfLines={1} style={styles.locationText}>
            📍 {location}
          </Text>
        ) : null}

        <View style={styles.footer}>
          <Text style={styles.price}>
            {formattedPrice}
            {unit ? <Text style={styles.unit}>/{unit}</Text> : null}
          </Text>

          {quantityLeft !== undefined && quantityLeft !== null ? (
            <View
              style={[
                styles.stockBadge,
                isLowStock && styles.lowStockBadge,
              ]}
            >
              <Text
                style={[
                  styles.stockText,
                  isLowStock && styles.lowStockText,
                ]}
              >
                {quantityLeft}
                {unit} left
              </Text>
            </View>
          ) : null}
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
    ...SHADOWS.card,
  },
  imageWrapper: {
    position: 'relative',
    width: '100%',
    height: 120,
    backgroundColor: COLORS.lightGreen,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  imagePlaceholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.lightGreen,
  },
  placeholderGlyph: {
    fontSize: 28,
    marginBottom: SPACING.xs,
  },
  placeholderLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.primary,
  },
  favoriteButton: {
    position: 'absolute',
    top: SPACING.sm,
    right: SPACING.sm,
    width: 30,
    height: 30,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.soft,
  },
  favoriteIcon: {
    fontSize: 15,
    color: COLORS.textSecondary,
  },
  favoriteIconActive: {
    color: COLORS.danger,
  },
  body: {
    padding: SPACING.md,
  },
  title: {
    ...TYPOGRAPHY.h3,
    fontSize: 15,
    marginBottom: 2,
  },
  farmName: {
    ...TYPOGRAPHY.caption,
    marginBottom: 2,
  },
  locationText: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginBottom: SPACING.xs,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: SPACING.xs,
    gap: SPACING.xs,
  },
  price: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.primary,
  },
  unit: {
    fontSize: 12,
    fontWeight: '500',
    color: COLORS.textSecondary,
  },
  stockBadge: {
    backgroundColor: COLORS.lightGreen,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 3,
    borderRadius: RADIUS.pill,
  },
  lowStockBadge: {
    backgroundColor: '#FEF3DF',
    borderWidth: 1,
    borderColor: COLORS.accent,
  },
  stockText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.primary,
  },
  lowStockText: {
    color: '#9A5B09',
  },
});
