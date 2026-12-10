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
import InputField from '../components/InputField';
import { COLORS } from '../constants/colors';
import {
  COMMON_STYLES,
  RADIUS,
  SHADOWS,
  SPACING,
  TYPOGRAPHY,
} from '../constants/styles';

const FILTER_TABS = ['All', 'Available', 'Low Stock', 'Sold'];

/**
 * Screen displaying all produce listings created by the farmer,
 * with search, status filtering, and local management actions.
 */
export default function MyListingsScreen({
  listings = [],
  onBack,
  onAddProduce,
  onToggleSold,
  onRemoveListing,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('All');

  const filteredListings = listings.filter((item) => {
    const query = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !query ||
      item.name.toLowerCase().includes(query) ||
      item.category.toLowerCase().includes(query) ||
      item.location.toLowerCase().includes(query);

    if (!matchesSearch) return false;
    if (selectedFilter === 'Available') return item.status !== 'Sold';
    if (selectedFilter === 'Low Stock') {
      return item.status !== 'Sold' && Number(item.quantityKg) <= 5;
    }
    if (selectedFilter === 'Sold') return item.status === 'Sold';
    return true;
  });

  const totalFilteredKg = filteredListings.reduce(
    (sum, item) =>
      sum + (item.status === 'Sold' ? 0 : Number(item.quantityKg) || 0),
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
        <View style={styles.headerLeft}>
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
          <View>
            <Text style={TYPOGRAPHY.h2}>My Listings</Text>
            <Text style={TYPOGRAPHY.caption}>
              {filteredListings.length} items • {totalFilteredKg} kg available
            </Text>
          </View>
        </View>

        <CustomButton
          title="+ Add"
          variant="primary"
          size="sm"
          fullWidth={false}
          onPress={onAddProduce}
        />
      </View>

      {/* Search & Filters */}
      <InputField
        value={searchQuery}
        onChangeText={setSearchQuery}
        placeholder="Search by crop, category, or location..."
        leftIcon="⌕"
        containerStyle={styles.searchField}
      />

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterRow}
      >
        {FILTER_TABS.map((filter) => {
          const isSelected = selectedFilter === filter;
          return (
            <TouchableOpacity
              key={filter}
              activeOpacity={0.8}
              onPress={() => setSelectedFilter(filter)}
              accessibilityRole="button"
              accessibilityState={{ selected: isSelected }}
              accessibilityLabel={`Filter ${filter}`}
              style={[
                styles.filterChip,
                isSelected && styles.filterChipSelected,
              ]}
            >
              <Text
                style={[
                  styles.filterChipText,
                  isSelected && styles.filterChipTextSelected,
                ]}
              >
                {filter}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Listings */}
      {filteredListings.length === 0 ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyEmoji}>🌾</Text>
          <Text style={styles.emptyTitle}>No matching listings</Text>
          <Text style={styles.emptySubtitle}>
            Try another filter or add a new produce listing for buyers.
          </Text>
          <CustomButton
            title="+ Add Produce"
            variant="primary"
            size="md"
            fullWidth={false}
            onPress={onAddProduce}
            style={styles.emptyButton}
          />
        </View>
      ) : (
        <View style={styles.listStack}>
          {filteredListings.map((item) => {
            const isSold = item.status === 'Sold';
            const isLowStock = !isSold && Number(item.quantityKg) <= 5;

            return (
              <View key={item.id} style={styles.card}>
                <View style={styles.cardTop}>
                  <View style={styles.imageBox}>
                    {item.imageUri ? (
                      <Image
                        source={{ uri: item.imageUri }}
                        style={styles.image}
                        resizeMode="cover"
                      />
                    ) : (
                      <Text style={styles.emoji}>
                        {item.imageEmoji || '🌱'}
                      </Text>
                    )}
                  </View>

                  <View style={styles.infoCol}>
                    <View style={styles.titleRow}>
                      <Text numberOfLines={1} style={styles.title}>
                        {item.name}
                      </Text>
                      <View
                        style={[
                          styles.badge,
                          isSold && styles.soldBadge,
                          isLowStock && styles.lowStockBadge,
                        ]}
                      >
                        <Text
                          style={[
                            styles.badgeText,
                            isSold && styles.soldBadgeText,
                            isLowStock && styles.lowStockBadgeText,
                          ]}
                        >
                          {isSold ? 'Sold' : `${item.quantityKg} kg`}
                        </Text>
                      </View>
                    </View>

                    <Text style={styles.priceText}>
                      LKR {Number(item.pricePerKg).toLocaleString()}/kg
                    </Text>

                    <View style={styles.tagsRow}>
                      <View style={styles.metaPill}>
                        <Text style={styles.metaPillText}>{item.category}</Text>
                      </View>
                      <View style={styles.metaPill}>
                        <Text style={styles.metaPillText}>
                          {item.qualityGrade}
                        </Text>
                      </View>
                    </View>
                  </View>
                </View>

                <View style={styles.detailsBox}>
                  <Text style={styles.detailText}>
                    Location: {item.location}
                  </Text>
                  <Text style={styles.detailText}>
                    Harvested: {item.harvestDate} • Until: {item.availableUntil}
                  </Text>
                </View>

                <View style={styles.actionsRow}>
                  {onToggleSold ? (
                    <CustomButton
                      title={isSold ? 'Mark Available' : 'Mark Sold'}
                      variant={isSold ? 'secondary' : 'outline'}
                      size="sm"
                      fullWidth={false}
                      onPress={() => onToggleSold(item.id)}
                      style={styles.actionButton}
                    />
                  ) : null}

                  {onRemoveListing ? (
                    <TouchableOpacity
                      onPress={() => onRemoveListing(item.id)}
                      accessibilityRole="button"
                      accessibilityLabel={`Remove ${item.name}`}
                      style={styles.removeButton}
                    >
                      <Text style={styles.removeText}>Remove</Text>
                    </TouchableOpacity>
                  ) : null}
                </View>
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.base,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm + 2,
  },
  backButton: {
    width: 38,
    height: 38,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.soft,
  },
  backIcon: {
    fontSize: 17,
    fontWeight: '700',
    color: COLORS.text,
  },
  searchField: {
    marginBottom: SPACING.sm,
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
  filterChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  filterChipTextSelected: {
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
  emptyButton: {
    paddingHorizontal: SPACING.lg,
  },
  listStack: {
    gap: SPACING.md,
  },
  card: {
    ...COMMON_STYLES.card,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  imageBox: {
    width: 72,
    height: 72,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.lightGreen,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  emoji: {
    fontSize: 32,
  },
  infoCol: {
    flex: 1,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.xs,
  },
  title: {
    ...TYPOGRAPHY.h3,
    flex: 1,
  },
  badge: {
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
  soldBadge: {
    backgroundColor: '#EAEFEA',
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.primary,
  },
  lowStockBadgeText: {
    color: '#9A5B09',
  },
  soldBadgeText: {
    color: COLORS.textSecondary,
  },
  priceText: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.primary,
    marginTop: 2,
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.xs,
    marginTop: SPACING.xs + 2,
  },
  metaPill: {
    backgroundColor: COLORS.background,
    borderRadius: RADIUS.sm,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 2,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  metaPillText: {
    fontSize: 11,
    fontWeight: '500',
    color: COLORS.textSecondary,
  },
  detailsBox: {
    backgroundColor: COLORS.background,
    borderRadius: RADIUS.sm,
    padding: SPACING.sm + 2,
    marginTop: SPACING.md,
    gap: 2,
  },
  detailText: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: SPACING.md,
  },
  actionButton: {
    minWidth: 120,
  },
  removeButton: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs + 2,
  },
  removeText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.danger,
  },
});
