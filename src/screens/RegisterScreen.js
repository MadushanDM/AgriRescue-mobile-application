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
import { COMMON_STYLES, RADIUS, SHADOWS, SPACING, TYPOGRAPHY } from '../constants/styles';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Registration screen for creating a sample AgriRescue account
 * before proceeding to Farmer/Buyer role selection.
 */
export default function RegisterScreen({
  loading = false,
  authError = '',
  onBack,
  onRegisterSuccess,
  onGoogleRegister,
  onFacebookRegister,
  onNavigateToLogin,
}) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});

  const handleSignUp = () => {
    const nextErrors = {};
    const trimmedName = fullName.trim();
    const trimmedEmail = email.trim();

    if (!trimmedName) {
      nextErrors.fullName = 'Please enter your full name.';
    }

    if (!trimmedEmail) {
      nextErrors.email = 'Please enter your email address.';
    } else if (!EMAIL_REGEX.test(trimmedEmail)) {
      nextErrors.email = 'Please enter a valid email address.';
    }

    if (!password) {
      nextErrors.password = 'Please create a password.';
<<<<<<< HEAD
    } else if (password.length < 6) {
      nextErrors.password = 'Password must be at least 6 characters.';
=======
    } else if (password.length < 8) {
      nextErrors.password = 'Password must be at least 8 characters.';
>>>>>>> teammate/main
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    if (onRegisterSuccess) {
      onRegisterSuccess({
        name: trimmedName,
        fullName: trimmedName,
        email: trimmedEmail,
        password,
        authMethod: 'email',
      });
    }
  };

  const handleGooglePress = () => {
    setErrors({});
    if (onGoogleRegister) {
      onGoogleRegister();
    }
  };

  const handleFacebookPress = () => {
    setErrors({});
    if (onFacebookRegister) {
      onFacebookRegister();
    }
  };

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      <TouchableOpacity
        onPress={onBack}
        accessibilityRole="button"
        accessibilityLabel="Go back"
        style={styles.backButton}
      >
        <Text style={styles.backIcon}>←</Text>
      </TouchableOpacity>

      <View style={styles.header}>
        <Text style={TYPOGRAPHY.h1}>Create Account</Text>
        <Text style={styles.subtitle}>Join our community</Text>
      </View>

      <View style={styles.formCard}>
        <InputField
          label="Full Name"
          value={fullName}
          onChangeText={(text) => {
            setFullName(text);
            if (errors.fullName) {
              setErrors((prev) => ({ ...prev, fullName: '' }));
            }
          }}
          placeholder="Full Name"
          autoCapitalize="words"
          leftIcon="☺"
          error={errors.fullName}
        />

        <InputField
          label="Email Address"
          value={email}
          onChangeText={(text) => {
            setEmail(text);
            if (errors.email) {
              setErrors((prev) => ({ ...prev, email: '' }));
            }
          }}
          placeholder="Email Address"
          keyboardType="email-address"
          autoCapitalize="none"
<<<<<<< HEAD
=======
          autoCorrect={false}
          autoComplete="email"
          textContentType="emailAddress"
>>>>>>> teammate/main
          leftIcon="✉"
          error={errors.email}
        />

        <InputField
          label="Password"
          value={password}
          onChangeText={(text) => {
            setPassword(text);
            if (errors.password) {
              setErrors((prev) => ({ ...prev, password: '' }));
            }
          }}
          placeholder="Password"
          secureTextEntry
<<<<<<< HEAD
=======
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="new-password"
          textContentType="newPassword"
>>>>>>> teammate/main
          leftIcon="🔒"
          error={errors.password}
        />

        {authError ? (
          <View style={styles.errorBanner}>
            <Text style={styles.errorBannerText}>{authError}</Text>
          </View>
        ) : null}

        <CustomButton
          title="Sign Up"
          variant="primary"
          size="md"
          loading={loading}
          onPress={handleSignUp}
          style={styles.signUpButton}
        />

        <View style={styles.dividerRow}>
          <View style={styles.dividerLine} />
          <Text style={styles.dividerText}>or</Text>
          <View style={styles.dividerLine} />
        </View>
<<<<<<< HEAD

=======
     {/*
>>>>>>> teammate/main
        <CustomButton
          title="Continue with Google (Gmail)"
          variant="outline"
          size="md"
          leftIcon="G"
          disabled={loading}
          onPress={handleGooglePress}
          style={styles.socialButton}
<<<<<<< HEAD
        />

=======
        />*/}
>>>>>>> teammate/main
        <CustomButton
          title="Continue with Facebook"
          variant="outline"
          size="md"
          leftIcon="f"
          disabled={loading}
          onPress={handleFacebookPress}
        />
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>Already have an account? </Text>
        <TouchableOpacity
          onPress={onNavigateToLogin}
          accessibilityRole="button"
          accessibilityLabel="Login"
        >
          <Text style={styles.footerLink}>Login</Text>
        </TouchableOpacity>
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
    flexGrow: 1,
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.base,
    paddingBottom: SPACING.xl,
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
    marginBottom: SPACING.lg,
    ...SHADOWS.soft,
  },
  backIcon: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.text,
  },
  header: {
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  subtitle: {
    ...TYPOGRAPHY.body,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
  },
  formCard: {
    ...COMMON_STYLES.card,
    padding: SPACING.lg,
  },
  signUpButton: {
    marginTop: SPACING.xs,
  },
  socialButton: {
    marginBottom: SPACING.sm,
  },
  errorBanner: {
    backgroundColor: COLORS.dangerLight,
    borderRadius: RADIUS.sm,
    padding: SPACING.sm + 2,
    marginBottom: SPACING.sm,
  },
  errorBannerText: {
    fontSize: 12,
    color: COLORS.danger,
    lineHeight: 17,
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: SPACING.base,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: COLORS.border,
  },
  dividerText: {
    ...TYPOGRAPHY.caption,
    marginHorizontal: SPACING.md,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: SPACING.xl,
  },
  footerText: {
    ...TYPOGRAPHY.body,
    color: COLORS.textSecondary,
  },
  footerLink: {
    ...TYPOGRAPHY.bodyMedium,
    color: COLORS.primary,
  },
});
