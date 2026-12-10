import React, { useState } from 'react';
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

const CATEGORIES = ['Vegetables', 'Fruits', 'Grains', 'Herbs', 'Spices'];
const QUALITY_GRADES = ['Grade A', 'Grade B', 'Surplus Rescue'];
const QUICK_LOCATIONS = ['Kandy', 'Dambulla', 'Colombo', 'Nuwara Eliya'];

const SAMPLE_IMAGE_PRESETS = [
  { id: 'tomatoes', label: 'Tomatoes', emoji: '🍅' },
  { id: 'carrots', label: 'Carrots', emoji: '🥕' },
  { id: 'greens', label: 'Leafy Greens', emoji: '🥬' },
  { id: 'bananas', label: 'Bananas', emoji: '🍌' },
  { id: 'rice', label: 'Grains / Rice', emoji: '🌾' },
];

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

function formatDateOffset(daysToAdd) {
  const date = new Date();
  date.setDate(date.getDate() + daysToAdd);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Form screen allowing farmers to list produce with required-field validation,
 * LKR pricing, quality grade, harvest/expiry dates, location, and image selection.
 */
export default function AddProductScreen({
  initialCategory = '',
  onBack,
  onAddProduct,
}) {
  const [name, setName] = useState('');
  const [category, setCategory] = useState(initialCategory);
  const [quantityKg, setQuantityKg] = useState('');
  const [pricePerKg, setPricePerKg] = useState('');
  const [qualityGrade, setQualityGrade] = useState('');
  const [harvestDate, setHarvestDate] = useState('');
  const [availableUntil, setAvailableUntil] = useState('');
  const [location, setLocation] = useState('');
  const [selectedPreset, setSelectedPreset] = useState(null);
  const [customImageUri, setCustomImageUri] = useState('');
  const [errors, setErrors] = useState({});

  const clearError = (field) => {
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const handleTakePhoto = async () => {
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted') {
        setErrors((prev) => ({
          ...prev,
          productImage: 'Camera permission is required to take a product photo.',
        }));
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.7,
      });

      if (!result.canceled && result.assets?.[0]?.uri) {
        setCustomImageUri(result.assets[0].uri);
        clearError('productImage');
      }
    } catch (_err) {
      setErrors((prev) => ({
        ...prev,
        productImage: 'Could not open device camera.',
      }));
    }
  };

  const handlePickFromGallery = async () => {
    try {
      const { status } =
        await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        setErrors((prev) => ({
          ...prev,
          productImage:
            'Gallery permission is required to choose a product photo.',
        }));
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.7,
      });

      if (!result.canceled && result.assets?.[0]?.uri) {
        setCustomImageUri(result.assets[0].uri);
        clearError('productImage');
      }
    } catch (_err) {
      setErrors((prev) => ({
        ...prev,
        productImage: 'Could not open photo gallery.',
      }));
    }
  };

  const validateForm = () => {
    const nextErrors = {};

    if (!name.trim()) {
      nextErrors.name = 'Product name is required.';
    }

    if (!category) {
      nextErrors.category = 'Please select a category.';
    }

    const parsedQuantity = Number(quantityKg);
    if (!quantityKg.trim() || Number.isNaN(parsedQuantity) || parsedQuantity <= 0) {
      nextErrors.quantityKg = 'Enter a valid quantity in kg greater than 0.';
    }

    const parsedPrice = Number(pricePerKg);
    if (!pricePerKg.trim() || Number.isNaN(parsedPrice) || parsedPrice <= 0) {
      nextErrors.pricePerKg = 'Enter a valid price per kg in LKR.';
    }

    if (!qualityGrade) {
      nextErrors.qualityGrade = 'Please select a quality grade.';
    }

    if (!harvestDate.trim()) {
      nextErrors.harvestDate = 'Harvest date is required (YYYY-MM-DD).';
    } else if (!DATE_REGEX.test(harvestDate.trim())) {
      nextErrors.harvestDate = 'Use YYYY-MM-DD format (e.g. 2026-12-05).';
    }

    if (!availableUntil.trim()) {
      nextErrors.availableUntil = 'Available until date is required (YYYY-MM-DD).';
    } else if (!DATE_REGEX.test(availableUntil.trim())) {
      nextErrors.availableUntil = 'Use YYYY-MM-DD format (e.g. 2026-12-08).';
    } else if (
      DATE_REGEX.test(harvestDate.trim()) &&
      availableUntil.trim() < harvestDate.trim()
    ) {
      nextErrors.availableUntil =
        'Available until date cannot be earlier than harvest date.';
    }

    if (!location.trim()) {
      nextErrors.location = 'Location is required.';
    }

    if (!selectedPreset && !customImageUri.trim()) {
      nextErrors.productImage =
        'Select a sample produce image or enter an image URL.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = () => {
    if (!validateForm()) {
      return;
    }

    const newProduct = {
      id: `prod-${Date.now()}`,
      name: name.trim(),
      category,
      quantityKg: Number(quantityKg),
      pricePerKg: Number(pricePerKg),
      qualityGrade,
      harvestDate: harvestDate.trim(),
      availableUntil: availableUntil.trim(),
      location: location.trim(),
      imageEmoji: selectedPreset?.emoji || '🌱',
      imageLabel: selectedPreset?.label || name.trim(),
      imageUri: customImageUri.trim(),
      status: 'Available',
    };

    if (onAddProduct) {
      onAddProduct(newProduct);
    }
  };

  const renderChipGroup = (options, selectedValue, onSelect, fieldKey) => (
    <View style={styles.chipRow}>
      {options.map((option) => {
        const isSelected = selectedValue === option;
        return (
          <TouchableOpacity
            key={option}
            activeOpacity={0.8}
            onPress={() => {
              onSelect(option);
              clearError(fieldKey);
            }}
            accessibilityRole="button"
            accessibilityState={{ selected: isSelected }}
            accessibilityLabel={option}
            style={[styles.chip, isSelected && styles.chipSelected]}
          >
            <Text style={[styles.chipText, isSelected && styles.chipTextSelected]}>
              {option}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={onBack}
          accessibilityRole="button"
          accessibilityLabel="Go back"
          style={styles.backButton}
        >
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <Text style={TYPOGRAPHY.h2}>Add Product</Text>
        <View style={styles.headerSpacer} />
      </View>

      {/* Product Image Picker */}
      <View style={styles.card}>
        <Text style={styles.sectionLabel}>Product Image *</Text>
        <View
          style={[
            styles.imagePreviewBox,
            errors.productImage && styles.imagePreviewError,
          ]}
        >
          {customImageUri.trim() ? (
            <Image
              source={{ uri: customImageUri.trim() }}
              style={styles.previewImage}
              resizeMode="cover"
            />
          ) : selectedPreset ? (
            <View style={styles.selectedPresetView}>
              <Text style={styles.selectedPresetEmoji}>{selectedPreset.emoji}</Text>
              <Text style={styles.selectedPresetText}>
                {selectedPreset.label} Photo Selected
              </Text>
            </View>
          ) : (
            <View style={styles.emptyImageView}>
              <Text style={styles.cameraIcon}>📷</Text>
              <Text style={styles.emptyImageText}>
                Take a photo with camera, choose from gallery, or pick a preset below
              </Text>
            </View>
          )}
        </View>

        <View style={styles.photoActionsRow}>
          <CustomButton
            title="Take Photo"
            variant="secondary"
            size="sm"
            leftIcon="📷"
            onPress={handleTakePhoto}
            accessibilityLabel="Take photo with camera"
            style={styles.photoActionBtn}
          />
          <CustomButton
            title="Gallery"
            variant="outline"
            size="sm"
            leftIcon="🖼"
            onPress={handlePickFromGallery}
            accessibilityLabel="Choose photo from gallery"
            style={styles.photoActionBtn}
          />
        </View>

        {customImageUri.trim() ? (
          <TouchableOpacity
            onPress={() => setCustomImageUri('')}
            accessibilityRole="button"
            accessibilityLabel="Remove selected photo"
            style={styles.removePhotoBtn}
          >
            <Text style={styles.removePhotoText}>Remove Photo</Text>
          </TouchableOpacity>
        ) : null}

        <View style={styles.presetGrid}>
          {SAMPLE_IMAGE_PRESETS.map((preset) => {
            const isSelected = selectedPreset?.id === preset.id;
            return (
              <TouchableOpacity
                key={preset.id}
                activeOpacity={0.82}
                onPress={() => {
                  setSelectedPreset(preset);
                  clearError('productImage');
                }}
                accessibilityRole="button"
                accessibilityState={{ selected: isSelected }}
                accessibilityLabel={`Select ${preset.label} image`}
                style={[styles.presetPill, isSelected && styles.presetPillSelected]}
              >
                <Text style={styles.presetEmoji}>{preset.emoji}</Text>
                <Text
                  style={[
                    styles.presetLabel,
                    isSelected && styles.presetLabelSelected,
                  ]}
                >
                  {preset.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <InputField
          label="Or Image URL (Optional)"
          value={customImageUri}
          onChangeText={(text) => {
            setCustomImageUri(text);
            clearError('productImage');
          }}
          placeholder="https://example.com/tomatoes.jpg"
          autoCapitalize="none"
          containerStyle={styles.urlField}
        />

        {errors.productImage ? (
          <Text style={styles.errorText}>{errors.productImage}</Text>
        ) : null}
      </View>

      {/* Produce Details Form */}
      <View style={styles.card}>
        <InputField
          label="Product Name *"
          value={name}
          onChangeText={(text) => {
            setName(text);
            clearError('name');
          }}
          placeholder="e.g. Fresh Tomatoes"
          error={errors.name}
        />

        <View style={styles.fieldGroup}>
          <Text style={styles.sectionLabel}>Category *</Text>
          {renderChipGroup(CATEGORIES, category, setCategory, 'category')}
          {errors.category ? (
            <Text style={styles.errorText}>{errors.category}</Text>
          ) : null}
        </View>

        <View style={styles.twoColRow}>
          <View style={styles.halfCol}>
            <InputField
              label="Quantity (kg) *"
              value={quantityKg}
              onChangeText={(text) => {
                setQuantityKg(text);
                clearError('quantityKg');
              }}
              placeholder="e.g. 50"
              keyboardType="numeric"
              error={errors.quantityKg}
            />
          </View>

          <View style={styles.halfCol}>
            <InputField
              label="Price / kg (LKR) *"
              value={pricePerKg}
              onChangeText={(text) => {
                setPricePerKg(text);
                clearError('pricePerKg');
              }}
              placeholder="e.g. 320"
              keyboardType="numeric"
              error={errors.pricePerKg}
            />
          </View>
        </View>

        <View style={styles.fieldGroup}>
          <Text style={styles.sectionLabel}>Quality Grade *</Text>
          {renderChipGroup(
            QUALITY_GRADES,
            qualityGrade,
            setQualityGrade,
            'qualityGrade'
          )}
          {errors.qualityGrade ? (
            <Text style={styles.errorText}>{errors.qualityGrade}</Text>
          ) : null}
        </View>

        <View style={styles.dateRow}>
          <View style={styles.dateHeader}>
            <Text style={styles.sectionLabel}>Harvest Date *</Text>
            <TouchableOpacity
              onPress={() => {
                setHarvestDate(formatDateOffset(0));
                clearError('harvestDate');
              }}
              accessibilityRole="button"
              accessibilityLabel="Use today for harvest date"
            >
              <Text style={styles.quickFillText}>Today</Text>
            </TouchableOpacity>
          </View>
          <InputField
            value={harvestDate}
            onChangeText={(text) => {
              setHarvestDate(text);
              clearError('harvestDate');
            }}
            placeholder="YYYY-MM-DD"
            error={errors.harvestDate}
          />
        </View>

        <View style={styles.dateRow}>
          <View style={styles.dateHeader}>
            <Text style={styles.sectionLabel}>Available Until *</Text>
            <TouchableOpacity
              onPress={() => {
                setAvailableUntil(formatDateOffset(3));
                clearError('availableUntil');
              }}
              accessibilityRole="button"
              accessibilityLabel="Set available until 3 days from today"
            >
              <Text style={styles.quickFillText}>+3 Days</Text>
            </TouchableOpacity>
          </View>
          <InputField
            value={availableUntil}
            onChangeText={(text) => {
              setAvailableUntil(text);
              clearError('availableUntil');
            }}
            placeholder="YYYY-MM-DD"
            error={errors.availableUntil}
          />
        </View>

        <InputField
          label="Location *"
          value={location}
          onChangeText={(text) => {
            setLocation(text);
            clearError('location');
          }}
          placeholder="e.g. Kandy, Central Province"
          error={errors.location}
          containerStyle={styles.locationInput}
        />

        {renderChipGroup(QUICK_LOCATIONS, location, setLocation, 'location')}

        <CustomButton
          title="List Product"
          variant="primary"
          size="lg"
          onPress={handleSubmit}
          style={styles.submitButton}
        />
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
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
  headerSpacer: {
    width: 40,
  },
  card: {
    ...COMMON_STYLES.card,
    marginBottom: SPACING.base,
  },
  sectionLabel: {
    ...TYPOGRAPHY.label,
    marginBottom: SPACING.xs + 2,
  },
  imagePreviewBox: {
    height: 140,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.lightGreen,
    borderWidth: 1.5,
    borderColor: '#C9E6CC',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    marginBottom: SPACING.md,
  },
  imagePreviewError: {
    borderColor: COLORS.danger,
  },
  previewImage: {
    width: '100%',
    height: '100%',
  },
  selectedPresetView: {
    alignItems: 'center',
  },
  selectedPresetEmoji: {
    fontSize: 44,
    marginBottom: SPACING.xs,
  },
  selectedPresetText: {
    ...TYPOGRAPHY.bodyMedium,
    color: COLORS.primary,
  },
  emptyImageView: {
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
  },
  cameraIcon: {
    fontSize: 32,
    marginBottom: SPACING.xs,
  },
  emptyImageText: {
    ...TYPOGRAPHY.caption,
    textAlign: 'center',
  },
  photoActionsRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },
  photoActionBtn: {
    flex: 1,
  },
  removePhotoBtn: {
    alignSelf: 'flex-end',
    marginBottom: SPACING.sm,
  },
  removePhotoText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.danger,
  },
  presetGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },
  presetPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.pill,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs + 2,
    gap: SPACING.xs,
  },
  presetPillSelected: {
    backgroundColor: COLORS.lightGreen,
    borderColor: COLORS.primary,
  },
  presetEmoji: {
    fontSize: 15,
  },
  presetLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  presetLabelSelected: {
    color: COLORS.primary,
  },
  urlField: {
    marginBottom: SPACING.xs,
  },
  fieldGroup: {
    marginBottom: SPACING.base,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  chip: {
    backgroundColor: COLORS.background,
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
  chipText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  chipTextSelected: {
    color: COLORS.white,
  },
  twoColRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  halfCol: {
    flex: 1,
  },
  dateRow: {
    marginBottom: SPACING.xs,
  },
  dateHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  quickFillText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primary,
    marginBottom: SPACING.xs,
  },
  locationInput: {
    marginBottom: SPACING.sm,
  },
  errorText: {
    marginTop: SPACING.xs,
    fontSize: 12,
    color: COLORS.danger,
  },
  submitButton: {
    marginTop: SPACING.lg,
  },
});
