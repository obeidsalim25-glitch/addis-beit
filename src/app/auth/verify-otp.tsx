import { type Href, useLocalSearchParams, useRouter } from 'expo-router';
import React, { type ComponentRef, useEffect, useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackArrowIcon } from '@/components/DetailIcons';
import { LanguageToggle } from '@/components/LanguageToggle';
import { SafeText as Text } from '@/components/SafeText';
import { FontFamilies, Palette, Spacing } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { useUser } from '@/context/UserContext';
import { SETTINGS_COPY } from '@/data/settingsCopy';
import { getOtpRetryAfterSeconds } from '@/utils/authErrors';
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
  const codeInputRef = useRef<ComponentRef<typeof TextInput>>(null);

  useEffect(() => {
    if (!email) router.replace('/auth/login' as Href);
  }, [email, router]);

  useEffect(() => {
    if (secondsUntilResend <= 0) return;
    const timer = setTimeout(
      () => {
        if (secondsUntilResend === 1) setErrorText('');
        setSecondsUntilResend((seconds) => Math.max(0, seconds - 1));
      },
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
      const retryAfter = getOtpRetryAfterSeconds(error);
      if (retryAfter !== undefined) {
        setSecondsUntilResend(retryAfter);
        setErrorText(copy.otpRateLimitError(retryAfter));
      } else {
        setErrorText(copy.otpRequestError);
      }
    } finally {
      setResending(false);
    }
  };

  if (!email) return null;

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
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
        style={styles.scrollView}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Spacing.four },
        ]}>
        <View style={[styles.formContent, { alignItems: alignStart }]}>
          <View style={styles.headingBlock}>
            <Text style={[styles.title, { textAlign, writingDirection }]}>
              {copy.otpTitle}
            </Text>
            <Text style={[styles.description, { textAlign, writingDirection }]}>
              {copy.otpDescription}
            </Text>
            <Text
              selectable
              style={[styles.email, { textAlign, writingDirection: 'ltr' }]}>
              {email}
            </Text>
          </View>

          <View style={styles.fieldGroup}>
            <Pressable
              accessible={false}
              onPressIn={() => codeInputRef.current?.focus()}
              style={[styles.codeInputWrap, { alignSelf: alignStart }]}>
              <View
                pointerEvents="none"
                accessibilityElementsHidden
                importantForAccessibility="no-hide-descendants"
                style={styles.codeCells}>
                {Array.from({ length: 6 }, (_, index) => (
                  <View
                    key={index}
                    style={[
                      styles.codeCell,
                      codeFocused && index === Math.min(code.length, 5) && styles.codeCellActive,
                      errorText && styles.codeCellError,
                    ]}>
                    <Text style={styles.codeCellText}>{code[index] ?? ''}</Text>
                  </View>
                ))}
              </View>
              <TextInput
                ref={codeInputRef}
                accessibilityLabel={copy.otpCodeLabel}
                autoComplete="one-time-code"
                autoCapitalize="none"
                autoCorrect={false}
                caretHidden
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
                returnKeyType="done"
                textContentType="oneTimeCode"
                underlineColorAndroid="transparent"
                value={code}
                selectionColor="transparent"
                style={[
                  styles.codeInputOverlay,
                  { textAlign: 'left', writingDirection: 'ltr' },
                ]}
              />
            </Pressable>
            {errorText ? (
              <Text
                accessibilityLiveRegion="polite"
                style={[styles.errorText, { textAlign, writingDirection }]}>
                {errorText}
              </Text>
            ) : null}

            <Pressable
              accessibilityRole="button"
              accessibilityState={{ disabled: secondsUntilResend > 0 || resending }}
              disabled={secondsUntilResend > 0 || resending}
              onPress={() => void handleResend()}
              style={({ pressed }) => [
                styles.resendButton,
                { alignSelf: alignStart },
                pressed && styles.pressed,
              ]}>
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
        </View>
      </ScrollView>

      <View
        style={[
          styles.footer,
          { paddingBottom: Math.max(insets.bottom, Spacing.four) },
        ]}>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ disabled: verifying || code.length !== 6 }}
          disabled={verifying || code.length !== 6}
          onPress={() => void (profileSyncFailed ? handleRetryProfileSync() : handleVerify())}
          style={({ pressed }) => [
            styles.primaryButton,
            code.length !== 6 && styles.primaryButtonDisabled,
            pressed && styles.pressed,
            verifying && styles.disabled,
          ]}>
          <Text
            style={[
              styles.primaryButtonText,
              code.length !== 6 && styles.primaryButtonTextDisabled,
              { writingDirection },
            ]}>
            {profileSyncFailed
              ? verifying
                ? copy.verifyingCode
                : copy.retryProfileSync
              : verifying
                ? copy.verifyingCode
                : copy.verifyCodeCta}
          </Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Palette.surface,
  },
  topSafeWrapper: {
    backgroundColor: Palette.surface,
  },
  topBar: {
    paddingHorizontal: Spacing.base,
    height: 60,
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: Palette.border,
    backgroundColor: Palette.surface,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'flex-start',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: Spacing.base,
    paddingTop: Spacing.five,
    paddingBottom: Spacing.four,
    alignItems: 'stretch',
  },
  formContent: {
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
    gap: 26,
  },
  headingBlock: {
    width: '100%',
    gap: 6,
  },
  title: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 22,
    lineHeight: 30,
    color: Palette.textPrimary,
    width: '100%',
  },
  description: {
    fontFamily: FontFamilies.regular,
    fontSize: 14,
    lineHeight: 21,
    color: Palette.textSecondary,
    width: '100%',
  },
  email: {
    fontFamily: FontFamilies.medium,
    fontSize: 14,
    lineHeight: 21,
    color: Palette.primary,
    writingDirection: 'ltr',
    width: '100%',
    flexShrink: 1,
  },
  fieldGroup: {
    width: '100%',
    gap: 12,
  },
  codeInputWrap: {
    width: '100%',
    maxWidth: 360,
    height: 48,
    alignSelf: 'flex-start',
    position: 'relative',
  },
  codeCells: {
    width: '100%',
    height: '100%',
    flexDirection: 'row',
    writingDirection: 'ltr',
    gap: Spacing.two,
  },
  codeCell: {
    flex: 1,
    minWidth: 0,
    height: '100%',
    borderWidth: 1,
    borderColor: '#D1D8D4',
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Palette.surface,
  },
  codeCellActive: {
    borderColor: Palette.primary,
  },
  codeCellError: {
    borderColor: '#B42318',
  },
  codeCellText: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 18,
    lineHeight: 24,
    color: Palette.textPrimary,
    textAlign: 'center',
    writingDirection: 'ltr',
  },
  codeInputOverlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    width: '100%',
    height: '100%',
    padding: 0,
    color: 'transparent',
    backgroundColor: 'transparent',
    borderWidth: 0,
  },
  errorText: {
    fontFamily: FontFamilies.regular,
    fontSize: 13,
    lineHeight: 20,
    color: '#B42318',
    width: '100%',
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
  footer: {
    paddingHorizontal: Spacing.base,
    paddingTop: Spacing.sm,
    backgroundColor: Palette.surface,
  },
  primaryButton: {
    width: '100%',
    maxWidth: 480,
    minHeight: 48,
    borderRadius: 9999,
    backgroundColor: Palette.primary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.base,
    alignSelf: 'center',
  },
  primaryButtonText: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 16,
    lineHeight: 22,
    color: Palette.textInverse,
  },
  primaryButtonDisabled: {
    backgroundColor: '#D5D5D5',
  },
  primaryButtonTextDisabled: {
    color: '#454545',
  },
  pressed: {
    opacity: 0.85,
  },
  disabled: {
    opacity: 0.7,
  },
});
