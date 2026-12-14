import { type Href, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackArrowIcon } from '@/components/DetailIcons';
import { LanguageToggle } from '@/components/LanguageToggle';
import { SafeText as Text } from '@/components/SafeText';
import { SafeTextInput as TextInput } from '@/components/SafeTextInput';
import { FontFamilies, Palette, Spacing } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { useUser } from '@/context/UserContext';
import { SETTINGS_COPY } from '@/data/settingsCopy';
import { getOtpRetryAfterSeconds } from '@/utils/authErrors';
import { hapticLight, hapticSelection } from '@/utils/haptics';

export default function LogInScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { language, isRTL, rowDirection, alignStart, textAlign, writingDirection } =
    useLanguage();
  const { profile } = useUser();
  const { signInWithEmailOtp } = useAuth();
  const copy = SETTINGS_COPY[language].auth;
  const isAr = language === 'ar';

  const [email, setEmail] = useState(profile.email);
  const [attempted, setAttempted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [requestError, setRequestError] = useState('');
  const [requestCooldown, setRequestCooldown] = useState(0);
  const [emailFocused, setEmailFocused] = useState(false);

  const isEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  const emailError = attempted && !isEmailValid;

  useEffect(() => {
    if (requestCooldown <= 0) return;
    const timer = setTimeout(() => {
      if (requestCooldown === 1) setRequestError('');
      setRequestCooldown((seconds) => Math.max(0, seconds - 1));
    }, 1000);
    return () => clearTimeout(timer);
  }, [requestCooldown]);

  const handleLogin = async () => {
    setAttempted(true);
    setRequestError('');
    if (!isEmailValid || submitting || requestCooldown > 0) {
      hapticSelection();
      return;
    }
    hapticLight();
    setSubmitting(true);
    try {
      await signInWithEmailOtp(email, { shouldCreateUser: false });
      router.push(
        `/auth/verify-otp?email=${encodeURIComponent(email.trim())}&flow=login` as Href,
      );
    } catch (error) {
      const retryAfter = getOtpRetryAfterSeconds(error);
      if (retryAfter !== undefined) {
        setRequestCooldown(retryAfter);
        setRequestError(copy.otpRateLimitError(retryAfter));
      } else {
        setRequestError(copy.otpRequestError);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      {/* Top Bar */}
      <View style={[styles.topSafeWrapper, { paddingTop: insets.top }]}>
        <View style={[styles.topBar, { flexDirection: rowDirection }]}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={copy.backLabel}
            onPress={() => {
              hapticSelection();
              router.back();
            }}
            style={styles.backCircle}>
            <BackArrowIcon size={20} color={Palette.textPrimary} mirrored={isRTL} />
          </Pressable>
          <LanguageToggle />
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.scrollContent}>
        <Text style={[styles.pageTitle, { writingDirection }]}>{copy.loginTitle}</Text>

        <View style={styles.fieldsStack}>
          <View style={[styles.fieldGroup, { alignItems: alignStart }]}>
            <Text style={[styles.label, { textAlign, writingDirection }]}>
              {copy.emailLabel}
            </Text>
            <TextInput
              value={email}
              onChangeText={setEmail}
              onFocus={() => setEmailFocused(true)}
              onBlur={() => setEmailFocused(false)}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              accessibilityLabel={copy.emailLabel}
              placeholder={copy.emailPlaceholder}
              placeholderTextColor={Palette.textSecondary}
              returnKeyType="send"
              onSubmitEditing={() => void handleLogin()}
              style={[
                styles.inputBox,
                emailFocused && styles.inputBoxFocused,
                emailError && styles.inputBoxError,
                { textAlign: isAr ? 'right' : 'left', writingDirection: 'ltr' },
              ]}
            />
            {emailError ? (
              <Text style={[styles.errorText, { textAlign, writingDirection }]}>
                {copy.emailError}
              </Text>
            ) : null}
          </View>

          {requestError ? (
            <Text style={[styles.errorText, { textAlign, writingDirection }]}>
              {requestError}
            </Text>
          ) : null}
        </View>
      </ScrollView>

      {/* Bottom Sticky CTA */}
      <View
        style={[
          styles.footer,
          { paddingBottom: Math.max(insets.bottom, Spacing.four) + 12 },
        ]}>
        <Pressable onPress={() => router.push('/settings/privacy' as Href)}>
          <Text style={[styles.legalText, { textAlign, writingDirection }]}>
            {copy.legalDisclaimer}
          </Text>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          disabled={submitting || requestCooldown > 0}
          onPress={() => void handleLogin()}
          style={({ pressed }) => [
            styles.primaryBtn,
            pressed && styles.pressed,
            (submitting || requestCooldown > 0) && styles.disabled,
          ]}>
          <Text style={[styles.primaryBtnText, { writingDirection }]}>
            {submitting
              ? copy.sendingCode
              : requestCooldown > 0
                ? copy.otpRetryIn(requestCooldown)
                : copy.sendCodeCta}
          </Text>
        </Pressable>
        <View style={[styles.accountPrompt, { flexDirection: rowDirection }]}>
          <Text style={[styles.accountPromptText, { writingDirection }]}>
            {copy.createAccountPrompt}
          </Text>
          <Pressable
            accessibilityRole="link"
            onPress={() => router.push('/auth/signup' as Href)}>
            <Text style={[styles.accountLink, { writingDirection }]}>
              {copy.createAccountCta}
            </Text>
          </Pressable>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Palette.surfaceAlt,
  },
  topSafeWrapper: {
    backgroundColor: Palette.surface,
    borderBottomWidth: 1,
    borderBottomColor: Palette.dividerLight,
  },
  topBar: {
    paddingHorizontal: Spacing.base,
    height: 60,
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backCircle: {
    width: 44,
    height: 44,
    borderRadius: 24,
    backgroundColor: Palette.surfaceSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: {
    paddingHorizontal: Spacing.base,
    paddingTop: 18,
    paddingBottom: 24,
    gap: 28,
  },
  pageTitle: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 23,
    lineHeight: 34,
    color: Palette.textPrimary,
    textAlign: 'center',
  },
  fieldsStack: {
    gap: 20,
  },
  fieldGroup: {
    gap: 7,
  },
  label: {
    fontFamily: FontFamilies.regular,
    fontSize: 16,
    lineHeight: 24,
    color: Palette.textPrimary,
  },
  inputBox: {
    width: '100%',
    height: 56,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Palette.border,
    backgroundColor: Palette.surface,
    paddingHorizontal: 15,
    fontFamily: FontFamilies.regular,
    fontSize: 14,
    color: Palette.textPrimary,
  },
  inputBoxFocused: {
    borderColor: '#A8BFAF',
  },
  inputBoxError: {
    borderColor: '#E64646',
  },
  errorText: {
    fontFamily: FontFamilies.regular,
    fontSize: 12,
    color: '#E64646',
  },
  footer: {
    paddingHorizontal: Spacing.base,
    paddingTop: Spacing.sm,
    gap: 14,
  },
  legalText: {
    fontFamily: FontFamilies.regular,
    fontSize: 12,
    lineHeight: 18,
    color: Palette.textSecondary,
  },
  primaryBtn: {
    height: 46,
    borderRadius: 8,
    backgroundColor: Palette.primary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  primaryBtnText: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 16,
    color: Palette.textInverse,
  },
  disabled: {
    opacity: 0.6,
  },
  accountPrompt: {
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    flexWrap: 'wrap',
  },
  accountPromptText: {
    fontFamily: FontFamilies.regular,
    fontSize: 13,
    color: Palette.textSecondary,
  },
  accountLink: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 13,
    color: Palette.primary,
    textDecorationLine: 'underline',
  },
  pressed: {
    opacity: 0.85,
  },
});
