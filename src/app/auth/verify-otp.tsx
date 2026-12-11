import { type Href, useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackArrowIcon } from '@/components/DetailIcons';
import { LanguageToggle } from '@/components/LanguageToggle';
import { FontFamilies, Palette, Spacing } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { useUser } from '@/context/UserContext';
import { SETTINGS_COPY } from '@/data/settingsCopy';
import { hapticLight, hapticSelection } from '@/utils/haptics';

export default function VerifyOtpScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { email: emailParam, flow: flowParam } = useLocalSearchParams<{
    email?: string;
    flow?: string;
  }>();
  const email = typeof emailParam === 'string' ? emailParam : '';
  const isPasswordSignUp = flowParam === 'signup-password';
  const isSignUp = flowParam === 'signup' || isPasswordSignUp;
  const otpType = isPasswordSignUp ? 'signup' : 'email';
  const { language, isRTL, rowDirection, alignStart, textAlign, writingDirection } =
    useLanguage();
  const {
    signInWithEmailOtp,
    resendSignUpOtp,
    verifyEmailOtp,
    updateProfile: syncProfile,
  } = useAuth();
  const { updateProfile } = useUser();
  const copy = SETTINGS_COPY[language].auth;

  const [code, setCode] = useState('');
  const [secondsUntilResend, setSecondsUntilResend] = useState(60);
  const [verifying, setVerifying] = useState(false);
  const [resending, setResending] = useState(false);
  const [errorText, setErrorText] = useState('');
  const [profileSyncFailed, setProfileSyncFailed] = useState(false);
  const [codeFocused, setCodeFocused] = useState(false);

  useEffect(() => {
    if (!email) router.replace('/auth/login' as Href);
  }, [email, router]);

  useEffect(() => {
    if (secondsUntilResend <= 0) return;
    const timer = setTimeout(
      () => setSecondsUntilResend((seconds) => Math.max(0, seconds - 1)),
      1000,
    );
    return () => clearTimeout(timer);
  }, [secondsUntilResend]);

  const finishVerification = () => {
    if (isSignUp) {
      router.replace('/auth/notifications' as Href);
      return;
    }

    updateProfile({ hasCompletedOnboarding: true });
    router.replace('/' as Href);
  };

  const handleVerify = async () => {
    setErrorText('');
    if (!/^\d{6}$/.test(code)) {
      hapticSelection();
      setErrorText(copy.otpInvalid);
      return;
    }

    setVerifying(true);
    try {
      await verifyEmailOtp(email, code, otpType);
      updateProfile({ email, hasCompletedOnboarding: !isSignUp });
      hapticLight();
      finishVerification();
    } catch (error) {
      console.error('Could not verify the email code.', error);
      const needsProfileSync =
        error instanceof Error && error.message.startsWith('Email verified, but');
      setProfileSyncFailed(needsProfileSync);
      setErrorText(needsProfileSync ? copy.otpProfileError : copy.otpVerifyError);
    } finally {
      setVerifying(false);
    }
  };

  const handleRetryProfileSync = async () => {
    setErrorText('');
    setVerifying(true);
    try {
      await syncProfile({});
      updateProfile({ email, hasCompletedOnboarding: !isSignUp });
      setProfileSyncFailed(false);
      finishVerification();
    } catch (error) {
      console.error('Could not retry the profile sync.', error);
      setErrorText(copy.otpProfileError);
    } finally {
      setVerifying(false);
    }
  };

  const handleResend = async () => {
    if (secondsUntilResend > 0 || resending) return;
    setErrorText('');
    setResending(true);
    try {
      if (isPasswordSignUp) {
        await resendSignUpOtp(email);
      } else {
        await signInWithEmailOtp(email, { shouldCreateUser: isSignUp });
      }
      setSecondsUntilResend(60);
      setCode('');
    } catch (error) {
      console.error('Could not resend the email code.', error);
      setErrorText(copy.otpRequestError);
    } finally {
      setResending(false);
    }
  };

  if (!email) return null;

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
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
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom, Spacing.four) + 24 },
        ]}>
        <View style={styles.formCard}>
          <View style={styles.headingBlock}>
            <Text style={[styles.title, { writingDirection }]}>{copy.otpTitle}</Text>
            <Text style={[styles.description, { textAlign, writingDirection }]}>
              {copy.otpDescription}
            </Text>
            <Text selectable style={styles.email}>
              {email}
            </Text>
          </View>

          <View style={[styles.fieldGroup, { alignItems: alignStart }]}>
            <Text style={[styles.label, { textAlign, writingDirection }]}>
              {copy.otpCodeLabel}
            </Text>
            <TextInput
              accessibilityLabel={copy.otpCodeLabel}
              autoComplete="one-time-code"
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="number-pad"
              maxLength={6}
              onChangeText={(value) => {
                const westernCode = value
                  .replace(/[٠-٩۰-۹]/g, (digit) =>
                    String(digit.charCodeAt(0) - (digit >= '۰' ? 0x06f0 : 0x0660)),
                  )
                  .replace(/[^0-9]/g, '')
                  .slice(0, 6);
                setCode(westernCode);
                setErrorText('');
              }}
              onFocus={() => setCodeFocused(true)}
              onBlur={() => setCodeFocused(false)}
              onSubmitEditing={() => void handleVerify()}
              placeholder="000000"
              placeholderTextColor={Palette.textSecondary}
              returnKeyType="done"
              textContentType="oneTimeCode"
              value={code}
              style={[styles.codeInput, codeFocused && styles.codeInputFocused]}
            />
            {errorText ? (
              <Text
                accessibilityLiveRegion="polite"
                style={[styles.errorText, { textAlign, writingDirection }]}>
                {errorText}
              </Text>
            ) : null}
          </View>

          <Pressable
            accessibilityRole="button"
            disabled={verifying}
            onPress={() => void (profileSyncFailed ? handleRetryProfileSync() : handleVerify())}
            style={({ pressed }) => [
              styles.primaryButton,
              pressed && styles.pressed,
              verifying && styles.disabled,
            ]}>
            <Text style={[styles.primaryButtonText, { writingDirection }]}>
              {profileSyncFailed
                ? verifying
                  ? copy.verifyingCode
                  : copy.retryProfileSync
                : verifying
                  ? copy.verifyingCode
                  : copy.verifyCodeCta}
            </Text>
          </Pressable>

          <Pressable
            accessibilityRole="button"
            accessibilityState={{ disabled: secondsUntilResend > 0 || resending }}
            disabled={secondsUntilResend > 0 || resending}
            onPress={() => void handleResend()}
            style={({ pressed }) => [styles.resendButton, pressed && styles.pressed]}>
            <Text
              style={[
                styles.resendText,
                (secondsUntilResend > 0 || resending) && styles.resendDisabled,
                { writingDirection },
              ]}>
              {resending
                ? copy.resendingCode
                : secondsUntilResend > 0
                  ? copy.otpResendIn(secondsUntilResend)
                  : copy.otpResend}
            </Text>
          </Pressable>
        </View>
      </ScrollView>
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
    alignSelf: 'flex-start',
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: Spacing.base,
    paddingTop: Spacing.three,
    gap: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  formCard: {
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
    backgroundColor: Palette.surface,
    borderWidth: 1,
    borderColor: Palette.border,
    borderRadius: 24,
    padding: 20,
    gap: 20,
  },
  headingBlock: {
    alignItems: 'center',
    gap: 8,
  },
  title: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 25,
    lineHeight: 36,
    color: Palette.textPrimary,
    textAlign: 'center',
    width: '100%',
  },
  description: {
    fontFamily: FontFamilies.regular,
    fontSize: 15,
    lineHeight: 23,
    color: Palette.textSecondary,
    textAlign: 'center',
    width: '100%',
  },
  email: {
    fontFamily: FontFamilies.medium,
    fontSize: 15,
    lineHeight: 22,
    color: Palette.textPrimary,
    textAlign: 'center',
    writingDirection: 'ltr',
    width: '100%',
  },
  fieldGroup: {
    gap: 8,
  },
  label: {
    fontFamily: FontFamilies.medium,
    fontSize: 14,
    lineHeight: 21,
    color: Palette.textPrimary,
  },
  codeInput: {
    width: '100%',
    minHeight: 60,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Palette.border,
    backgroundColor: Palette.surface,
    paddingHorizontal: 16,
    fontFamily: FontFamilies.semiBold,
    fontSize: 24,
    lineHeight: 32,
    letterSpacing: 8,
    color: Palette.textPrimary,
    textAlign: 'center',
    writingDirection: 'ltr',
  },
  codeInputFocused: {
    borderColor: '#A8BFAF',
  },
  errorText: {
    fontFamily: FontFamilies.regular,
    fontSize: 13,
    lineHeight: 20,
    color: '#B42318',
  },
  primaryButton: {
    minHeight: 52,
    borderRadius: 12,
    backgroundColor: Palette.primary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  primaryButtonText: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 16,
    color: Palette.textInverse,
  },
  pressed: {
    opacity: 0.85,
  },
  disabled: {
    opacity: 0.6,
  },
  resendButton: {
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  resendText: {
    fontFamily: FontFamilies.medium,
    fontSize: 14,
    lineHeight: 21,
    color: Palette.primary,
    textDecorationLine: 'underline',
  },
  resendDisabled: {
    color: Palette.textSecondary,
    textDecorationLine: 'none',
  },
});
