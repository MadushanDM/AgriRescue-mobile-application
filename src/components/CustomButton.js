import React from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { COLORS } from '../constants/colors';
import { RADIUS, SHADOWS, SPACING } from '../constants/styles';

const VARIANT_STYLES = {
  primary: {
    container: {
      backgroundColor: COLORS.primary,
      borderColor: COLORS.primary,
    },
    text: {
      color: COLORS.white,
    },
    spinnerColor: COLORS.white,
  },
  secondary: {
    container: {
      backgroundColor: COLORS.lightGreen,
      borderColor: COLORS.lightGreen,
    },
    text: {
      color: COLORS.primary,
    },
    spinnerColor: COLORS.primary,
  },
  outline: {
    container: {
      backgroundColor: COLORS.white,
      borderColor: COLORS.primary,
    },
    text: {
      color: COLORS.primary,
    },
    spinnerColor: COLORS.primary,
  },
  accent: {
    container: {
      backgroundColor: COLORS.accent,
      borderColor: COLORS.accent,
    },
    text: {
      color: COLORS.text,
    },
    spinnerColor: COLORS.text,
  },
};

const SIZE_STYLES = {
  sm: {
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    fontSize: 13,
  },
  md: {
    paddingVertical: SPACING.md + 2,
    paddingHorizontal: SPACING.lg,
    fontSize: 15,
  },
  lg: {
    paddingVertical: SPACING.base,
    paddingHorizontal: SPACING.xl,
    fontSize: 16,
  },
};

function renderIconNode(icon, textStyle) {
  if (!icon) {
    return null;
  }
  if (typeof icon === 'string') {
    return <Text style={[styles.iconText, textStyle]}>{icon}</Text>;
  }
  return icon;
}

/**
 * Reusable marketplace action button supporting primary, secondary, outline, and accent variants.
 */
export default function CustomButton({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  fullWidth = true,
  leftIcon = null,
  rightIcon = null,
  style,
  textStyle,
  accessibilityLabel,
}) {
  const variantConfig = VARIANT_STYLES[variant] || VARIANT_STYLES.primary;
  const sizeConfig = SIZE_STYLES[size] || SIZE_STYLES.md;
  const isDisabled = disabled || loading;

  return (
    <TouchableOpacity
      activeOpacity={0.82}
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel || title}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      style={[
        styles.base,
        variantConfig.container,
        {
          paddingVertical: sizeConfig.paddingVertical,
          paddingHorizontal: sizeConfig.paddingHorizontal,
        },
        fullWidth && styles.fullWidth,
        isDisabled && styles.disabled,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={variantConfig.spinnerColor} />
      ) : (
        <View style={styles.content}>
          {leftIcon ? (
            <View style={styles.leftIcon}>
              {renderIconNode(leftIcon, variantConfig.text)}
            </View>
          ) : null}
          <Text
            style={[
              styles.text,
              variantConfig.text,
              { fontSize: sizeConfig.fontSize },
              textStyle,
            ]}
          >
            {title}
          </Text>
          {rightIcon ? (
            <View style={styles.rightIcon}>
              {renderIconNode(rightIcon, variantConfig.text)}
            </View>
          ) : null}
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: RADIUS.lg,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.soft,
  },
  fullWidth: {
    width: '100%',
  },
  disabled: {
    opacity: 0.55,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  leftIcon: {
    marginRight: SPACING.sm,
  },
  rightIcon: {
    marginLeft: SPACING.sm,
  },
  iconText: {
    fontSize: 15,
    fontWeight: '700',
  },
});
