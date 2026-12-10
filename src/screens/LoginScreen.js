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
<<<<<<< HEAD
=======
import { SAMPLE_LOGIN } from '../services/authService';
>>>>>>> teammate/main

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
<<<<<<< HEAD
 * Login screen with sample email/password validation, demo quick-fill,
 * forgot-password feedback, and temporary Google sign-in action.
=======
 * Login screen with email/password validation, optional demo quick-fill
 * (development builds only), forgot-password feedback, and Google / Facebook sign-in.
>>>>>>> teammate/main
 */
export default function LoginScreen({
  loading = false,
  authError = '',
<<<<<<< HEAD
=======
  showSampleLogin = false,
>>>>>>> teammate/main
  onBack,
  onLoginSuccess,
  onGoogleLogin,
  onFacebookLogin,
  onForgotPassword,
  onNavigateToRegister,
}) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [infoMessage, setInfoMessage] = useState('');

  const handleLogin = () => {
    const nextErrors = {};
    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      nextErrors.email = 'Please enter your email address.';
    } else if (!EMAIL_REGEX.test(trimmedEmail)) {
      nextErrors.email = 'Please enter a valid email address.';
    }

    if (!password) {
      nextErrors.password = 'Please enter your password.';
    } else if (password.length < 6) {
      nextErrors.password = 'Password must be at least 6 characters.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      setInfoMessage('');
      return;
    }

    const displayName = trimmedEmail.split('@')[0] || 'AgriRescue User';
    if (onLoginSuccess) {
      onLoginSuccess({
        name: displayName,
        email: trimmedEmail,
        password,
        authMethod: 'email',
      });
    }
  };

  const handleFillSample = () => {
<<<<<<< HEAD
    setEmail('john.farmer@agrirescue.app');
    setPassword('agri1234');
=======
    setEmail(SAMPLE_LOGIN.email);
    setPassword(SAMPLE_LOGIN.password);
>>>>>>> teammate/main
    setErrors({});
    setInfoMessage('Sample credentials filled. Tap Login to continue.');
  };

  const handleForgotPassword = async () => {
    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setErrors((prev) => ({
        ...prev,
        email: 'Enter your email address above to reset your password.',
      }));
      setInfoMessage('');
      return;
    }
    if (!EMAIL_REGEX.test(trimmedEmail)) {
      setErrors((prev) => ({
        ...prev,
        email: 'Please enter a valid email address.',
      }));
      setInfoMessage('');
      return;
    }

    setErrors((prev) => ({ ...prev, email: '' }));
    if (onForgotPassword) {
      try {
        const message = await onForgotPassword(trimmedEmail);
        setInfoMessage(
          message || `Password reset instructions sent to ${trimmedEmail}.`
        );
      } catch (err) {
        setInfoMessage('');
        setErrors((prev) => ({
          ...prev,
          email: err.message || 'Could not send password reset email.',
        }));
      }
      return;
    }

    setInfoMessage(
      `Password reset instructions sent to ${trimmedEmail}.`
    );
  };

  const handleGooglePress = () => {
    setErrors({});
    setInfoMessage('');
    if (onGoogleLogin) {
      onGoogleLogin();
    }
  };

  const handleFacebookPress = () => {
    setErrors({});
    setInfoMessage('');
    if (onFacebookLogin) {
      onFacebookLogin();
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
        <Text style={TYPOGRAPHY.h1}>Welcome Back!</Text>
        <Text style={styles.subtitle}>Login to continue</Text>
      </View>

      <View style={styles.formCard}>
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
          autoComplete="current-password"
          textContentType="password"
>>>>>>> teammate/main
          leftIcon="🔒"
          error={errors.password}
          containerStyle={styles.passwordField}
        />

        <View style={styles.helperRow}>
<<<<<<< HEAD
          <TouchableOpacity
            onPress={handleFillSample}
            accessibilityRole="button"
            accessibilityLabel="Use sample credentials"
          >
            <Text style={styles.sampleLink}>Use Sample Login</Text>
          </TouchableOpacity>
=======
          {showSampleLogin ? (
            <TouchableOpacity
              onPress={handleFillSample}
              accessibilityRole="button"
              accessibilityLabel="Use sample credentials"
            >
              <Text style={styles.sampleLink}>Use Sample Login</Text>
            </TouchableOpacity>
          ) : (
            <View />
          )}
>>>>>>> teammate/main

          <TouchableOpacity
            onPress={handleForgotPassword}
            accessibilityRole="button"
            accessibilityLabel="Forgot Password"
          >
            <Text style={styles.forgotLink}>Forgot Password?</Text>
          </TouchableOpacity>
        </View>

        {authError ? (
          <View style={styles.errorBanner}>
            <Text style={styles.errorBannerText}>{authError}</Text>
          </View>
        ) : null}

        {infoMessage ? (
          <View style={styles.infoBanner}>
            <Text style={styles.infoBannerText}>{infoMessage}</Text>
          </View>
        ) : null}

        <CustomButton
          title="Login"
          variant="primary"
          size="md"
          loading={loading}
          onPress={handleLogin}
          style={styles.loginButton}
        />

        <View style={styles.dividerRow}>
          <View style={styles.dividerLine} />
          <Text style={styles.dividerText}>or</Text>
          <View style={styles.dividerLine} />
        </View>
<<<<<<< HEAD

        <CustomButton
=======
        {/*<CustomButton
>>>>>>> teammate/main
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
        <Text style={styles.footerText}>Don&apos;t have an account? </Text>
        <TouchableOpacity
          onPress={onNavigateToRegister}
          accessibilityRole="button"
          accessibilityLabel="Sign Up"
        >
          <Text style={styles.footerLink}>Sign Up</Text>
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
  passwordField: {
    marginBottom: SPACING.sm,
  },
  helperRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.base,
  },
  sampleLink: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  forgotLink: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.primary,
  },
  infoBanner: {
    backgroundColor: COLORS.lightGreen,
    borderRadius: RADIUS.sm,
    padding: SPACING.sm + 2,
    marginBottom: SPACING.base,
  },
  infoBannerText: {
    fontSize: 12,
    color: COLORS.primaryDark,
    lineHeight: 17,
  },
  errorBanner: {
    backgroundColor: COLORS.dangerLight,
    borderRadius: RADIUS.sm,
    padding: SPACING.sm + 2,
    marginBottom: SPACING.base,
  },
  errorBannerText: {
    fontSize: 12,
    color: COLORS.danger,
    lineHeight: 17,
  },
  loginButton: {
    marginTop: SPACING.xs,
  },
  socialButton: {
    marginBottom: SPACING.sm,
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
