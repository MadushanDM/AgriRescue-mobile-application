import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { COLORS } from '../constants/colors';
import { RADIUS, SHADOWS, SPACING, TYPOGRAPHY } from '../constants/styles';

function renderAccessory(accessory) {
  if (!accessory) {
    return null;
  }
  if (typeof accessory === 'string') {
    return <Text style={styles.iconText}>{accessory}</Text>;
  }
  return accessory;
}

/**
 * Reusable text input with optional label, leading/trailing icons,
 * focus highlight, error display, and password visibility toggle.
 */
export default function InputField({
  label,
  value,
  onChangeText,
  placeholder,
  secureTextEntry = false,
  error = '',
  leftIcon = null,
  rightIcon = null,
  editable = true,
  multiline = false,
  containerStyle,
  inputContainerStyle,
  inputStyle,
  ...rest
}) {
  const [isFocused, setIsFocused] = useState(false);
  const [isPasswordHidden, setIsPasswordHidden] = useState(secureTextEntry);

  const borderColor = error
    ? COLORS.danger
    : isFocused
      ? COLORS.primary
      : COLORS.border;

  const showPasswordToggle = secureTextEntry && !rightIcon;

  return (
    <View style={[styles.wrapper, containerStyle]}>
      {label ? <Text style={styles.label}>{label}</Text> : null}

      <View
        style={[
          styles.inputContainer,
          { borderColor },
          isFocused && styles.focusedContainer,
          !editable && styles.disabledContainer,
          multiline && styles.multilineContainer,
          inputContainerStyle,
        ]}
      >
        {leftIcon ? (
          <View style={styles.leftIcon}>{renderAccessory(leftIcon)}</View>
        ) : null}

        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={COLORS.textMuted}
          secureTextEntry={secureTextEntry ? isPasswordHidden : false}
          editable={editable}
          multiline={multiline}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          style={[
            styles.input,
            multiline && styles.multilineInput,
            inputStyle,
          ]}
          {...rest}
        />

        {showPasswordToggle ? (
          <TouchableOpacity
            onPress={() => setIsPasswordHidden((prev) => !prev)}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            accessibilityRole="button"
            accessibilityLabel={isPasswordHidden ? 'Show password' : 'Hide password'}
            style={styles.rightIcon}
          >
            <Text style={styles.toggleText}>
              {isPasswordHidden ? 'Show' : 'Hide'}
            </Text>
          </TouchableOpacity>
        ) : rightIcon ? (
          <View style={styles.rightIcon}>{renderAccessory(rightIcon)}</View>
        ) : null}
      </View>

      {error ? <Text style={styles.errorText}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: SPACING.base,
  },
  label: {
    ...TYPOGRAPHY.label,
    marginBottom: SPACING.xs + 2,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderWidth: 1.5,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.md,
    minHeight: 48,
    ...SHADOWS.soft,
  },
  focusedContainer: {
    backgroundColor: COLORS.white,
  },
  disabledContainer: {
    backgroundColor: COLORS.background,
    opacity: 0.75,
  },
  multilineContainer: {
    alignItems: 'flex-start',
    paddingVertical: SPACING.sm,
    minHeight: 96,
  },
  input: {
    flex: 1,
    fontSize: 15,
    color: COLORS.text,
    paddingVertical: SPACING.sm,
  },
  multilineInput: {
    textAlignVertical: 'top',
  },
  leftIcon: {
    marginRight: SPACING.sm,
  },
  rightIcon: {
    marginLeft: SPACING.sm,
  },
  iconText: {
    fontSize: 15,
    color: COLORS.textSecondary,
  },
  toggleText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.primary,
  },
  errorText: {
    marginTop: SPACING.xs,
    fontSize: 12,
    color: COLORS.danger,
  },
});
