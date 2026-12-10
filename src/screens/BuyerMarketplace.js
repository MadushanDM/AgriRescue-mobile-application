import React, { useMemo, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import CustomButton from '../components/CustomButton';
import InputField from '../components/InputField';
import ProductCard from '../components/ProductCard';
import { COLORS } from '../constants/colors';
import {
  COMMON_STYLES,
  RADIUS,
  SPACING,
  TYPOGRAPHY,
} from '../constants/styles';

const BASE_CATEGORIES = ['All', 'Vegetables', 'Fruits', 'Grains'];

/**
 * Buyer marketplace screen supporting search, category filtering,
 * location filtering, favorite toggles, and product card selection.
 */
export default function BuyerMarketplace({
  buyerName = 'Buyer',
  products = [],
  favorites = {},
  onToggleFavorite,
  onSelectProduct,
  onOpenAIChat,
  onOpenNotifications,
  unreadNotificationsCount = 0,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedLocation, setSelectedLocation] = useState('All Locations');

  const categories = useMemo(() => {
    const extra = products
      .map((p) => p.category)
      .filter((c) => c && !BASE_CATEGORIES.includes(c));
    return [...BASE_CATEGORIES, ...Array.from(new Set(extra))];
  }, [products]);

  const locations = useMemo(() => {
    const uniqueLocations = Array.from(
      new Set(products.map((p) => p.location).filter(Boolean))
    );
    return ['All Locations', ...uniqueLocations];
  }, [products]);

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return products.filter((item) => {
      const matchesQuery =
        !query ||
        item.name.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query) ||
        item.location.toLowerCase().includes(query) ||
        (item.farmName && item.farmName.toLowerCase().includes(query));

      const matchesCategory =
        selectedCategory === 'All' || item.category === selectedCategory;

      const matchesLocation =
        selectedLocation === 'All Locations' ||
        item.location === selectedLocation;

      return matchesQuery && matchesCategory && matchesLocation;
    });
  }, [products, searchQuery, selectedCategory, selectedLocation]);

  const productPairs = useMemo(() => {
    const rows = [];
    for (let i = 0; i < filteredProducts.length; i += 2) {
      rows.push(filteredProducts.slice(i, i + 2));
    }
    return rows;
  }, [filteredProducts]);

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
    setSelectedLocation('All Locations');
  };

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={styles.header}>
        <View style={COMMON_STYLES.rowBetween}>
          <View style={COMMON_STYLES.badge}>
            <Text style={COMMON_STYLES.badgeText}>Fresh Surplus Marketplace</Text>
          </View>
          <View style={styles.headerButtonsRow}>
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
          </View>
        </View>
        <Text style={styles.title}>Find Fresh Produce, {buyerName}</Text>
        <Text style={TYPOGRAPHY.caption}>
          Rescue farm-fresh food directly from local growers near you.
        </Text>
      </View>

      {/* Search */}
      <InputField
        value={searchQuery}
        onChangeText={setSearchQuery}
        placeholder="Search fresh produce, farm, or location..."
        leftIcon="⌕"
        containerStyle={styles.searchField}
      />

      {/* Category Filter */}
      <Text style={styles.filterLabel}>Category</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipScroll}
      >
        {categories.map((category) => {
          const isSelected = selectedCategory === category;
          return (
            <TouchableOpacity
              key={category}
              activeOpacity={0.8}
              onPress={() => setSelectedCategory(category)}
              accessibilityRole="button"
              accessibilityState={{ selected: isSelected }}
              accessibilityLabel={`Category ${category}`}
              style={[styles.chip, isSelected && styles.chipSelected]}
            >
              <Text
                style={[styles.chipText, isSelected && styles.chipTextSelected]}
              >
                {category}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Location Filter */}
      <Text style={styles.filterLabel}>Farmer Location</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipScroll}
      >
        {locations.map((loc) => {
          const isSelected = selectedLocation === loc;
          return (
            <TouchableOpacity
              key={loc}
              activeOpacity={0.8}
              onPress={() => setSelectedLocation(loc)}
              accessibilityRole="button"
              accessibilityState={{ selected: isSelected }}
              accessibilityLabel={`Location ${loc}`}
              style={[styles.chip, isSelected && styles.locationChipSelected]}
            >
              <Text
                style={[
                  styles.chipText,
                  isSelected && styles.locationChipTextSelected,
                ]}
              >
                {loc === 'All Locations' ? loc : `📍 ${loc}`}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Results Header */}
      <View style={styles.resultsHeader}>
        <Text style={TYPOGRAPHY.h3}>
          Available Harvest ({filteredProducts.length})
        </Text>
        {searchQuery ||
        selectedCategory !== 'All' ||
        selectedLocation !== 'All Locations' ? (
          <TouchableOpacity
            onPress={resetFilters}
            accessibilityRole="button"
            accessibilityLabel="Clear filters"
          >
            <Text style={styles.clearLink}>Clear filters</Text>
          </TouchableOpacity>
        ) : null}
      </View>

      {/* Product Grid */}
      {filteredProducts.length === 0 ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyEmoji}>🥬</Text>
          <Text style={styles.emptyTitle}>No produce matches your filters</Text>
          <Text style={styles.emptySubtitle}>
            Try clearing your search or choosing another category or location.
          </Text>
          <CustomButton
            title="Reset Filters"
            variant="secondary"
            size="sm"
            fullWidth={false}
            onPress={resetFilters}
            style={styles.resetButton}
          />
        </View>
      ) : (
        <View style={styles.grid}>
          {productPairs.map((pair, rowIdx) => (
            <View key={`row-${rowIdx}`} style={styles.gridRow}>
              {pair.map((item) => (
                <ProductCard
                  key={item.id}
                  title={item.name}
                  farmName={item.farmName}
                  location={item.location}
                  price={`LKR ${Number(item.pricePerKg).toLocaleString()}`}
                  unit="kg"
                  quantityLeft={item.quantityKg}
                  imageUri={item.imageUri}
                  imageEmoji={item.imageEmoji}
                  imageLabel={item.category}
                  isFavorite={Boolean(favorites[item.id])}
                  onFavoritePress={() =>
                    onToggleFavorite && onToggleFavorite(item.id)
                  }
                  onPress={() => onSelectProduct && onSelectProduct(item)}
                  style={styles.gridCard}
                />
              ))}
              {pair.length === 1 ? <View style={styles.gridSpacer} /> : null}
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
    marginBottom: SPACING.md,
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
  headerButtonsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  bellButton: {
    position: 'relative',
    width: 36,
    height: 36,
    borderRadius: 18,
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
  title: {
    ...TYPOGRAPHY.h1,
    marginTop: SPACING.sm,
    marginBottom: 2,
  },
  searchField: {
    marginBottom: SPACING.sm,
  },
  filterLabel: {
    ...TYPOGRAPHY.label,
    fontSize: 12,
    color: COLORS.textSecondary,
    marginBottom: SPACING.xs,
    marginTop: SPACING.xs,
  },
  chipScroll: {
    gap: SPACING.sm,
    paddingBottom: SPACING.sm,
  },
  chip: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.pill,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs + 3,
  },
  chipSelected: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  locationChipSelected: {
    backgroundColor: COLORS.lightGreen,
    borderColor: COLORS.primary,
  },
  chipText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  chipTextSelected: {
    color: COLORS.white,
  },
  locationChipTextSelected: {
    color: COLORS.primary,
  },
  resultsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: SPACING.sm,
    marginBottom: SPACING.md,
  },
  clearLink: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primary,
  },
  grid: {
    gap: SPACING.md,
  },
  gridRow: {
    flexDirection: 'row',
    gap: SPACING.md,
  },
  gridCard: {
    flex: 1,
  },
  gridSpacer: {
    flex: 1,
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
    textAlign: 'center',
  },
  emptySubtitle: {
    ...TYPOGRAPHY.caption,
    textAlign: 'center',
    marginTop: SPACING.xs,
    marginBottom: SPACING.base,
  },
  resetButton: {
    paddingHorizontal: SPACING.lg,
  },
});
