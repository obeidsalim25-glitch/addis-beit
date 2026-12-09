import { type Href, useRouter } from 'expo-router';
import React, { useState } from 'react';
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
import { PressableScale } from '@/components/AnimatedPrimitives';
import { SpringBottomSheet } from '@/components/SpringBottomSheet';
import { FontFamilies, Palette, Shadows, Spacing } from '@/constants/theme';
import { useLanguage } from '@/context/LanguageContext';
import { useUser } from '@/context/UserContext';
import { SETTINGS_COPY } from '@/data/settingsCopy';
import { hapticLight, hapticSelection, hapticSuccess } from '@/utils/haptics';

const WEB_NO_OUTLINE =
  Platform.OS === 'web' ? ({ outlineStyle: 'none' } as Record<string, string>) : undefined;

export default function LogInScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { language, isRTL, rowDirection, alignStart, textAlign, writingDirection } =
    useLanguage();
  const { profile, updateProfile } = useUser();
  const copy = SETTINGS_COPY[language].auth;
  const isAr = language === 'ar';

  const [email, setEmail] = useState(profile.email);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [attempted, setAttempted] = useState(false);
  const [forgotVisible, setForgotVisible] = useState(false);
  const [resetEmail, setResetEmail] = useState(profile.email || '');
  const [resetSent, setResetSent] = useState(false);

  const isEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  const emailError = attempted && !isEmailValid;
  const passwordError = attempted && password.trim().length < 6;

  const handleLogin = () => {
    setAttempted(true);
    if (!isEmailValid || password.trim().length < 6) {
      hapticSelection();
      return;
    }
    hapticLight();
    updateProfile({
      email: email.trim(),
      isSignedIn: true,
    });
    router.replace(
      (profile.hasCompletedOnboarding ? '/(tabs)/profile' : '/auth/language') as Href,
    );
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
            accessibilityLabel="Back"
            onPress={() => {
              hapticSelection();
              router.back();
            }}
            style={styles.backCircle}>
            <BackArrowIcon size={20} color={Palette.textPrimary} mirrored={isRTL} />
          </Pressable>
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
              keyboardType="email-address"
              autoCapitalize="none"
              placeholder="name@gmail.com"
              placeholderTextColor={Palette.textSecondary}
              style={[
                styles.inputBox,
                emailError && styles.inputBoxError,
                { textAlign },
                WEB_NO_OUTLINE,
              ]}
            />
            {emailError ? (
              <Text style={[styles.errorText, { textAlign, writingDirection }]}>
                {isAr ? 'أدخل بريداً إلكترونياً صالحاً.' : 'Enter a valid email address.'}
              </Text>
            ) : null}
          </View>

          <View style={[styles.fieldGroup, { alignItems: alignStart }]}>
            <Text style={[styles.label, { textAlign, writingDirection }]}>
              {copy.passwordLabel}
            </Text>
            <View
              style={[
                styles.passwordWrap,
                passwordError && styles.inputBoxError,
                { flexDirection: rowDirection },
              ]}>
              <TextInput
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
                placeholder={copy.passwordLabel}
                placeholderTextColor={Palette.textSecondary}
                style={[styles.passwordInput, { textAlign }, WEB_NO_OUTLINE]}
              />
              <Pressable
                accessibilityRole="button"
                onPress={() => {
                  hapticSelection();
                  setShowPassword((prev) => !prev);
                }}
                style={styles.eyeBtn}>
                <Text style={styles.eyeText}>
                  {showPassword ? (isAr ? 'إخفاء' : 'Hide') : isAr ? 'إظهار' : 'Show'}
                </Text>
              </Pressable>
            </View>
            {passwordError ? (
              <Text style={[styles.errorText, { textAlign, writingDirection }]}>
                {copy.passwordError}
              </Text>
            ) : null}
          </View>

          <Pressable
            onPress={() => {
              hapticSelection();
              setResetEmail(email);
              setResetSent(false);
              setForgotVisible(true);
            }}
            style={{ alignSelf: isRTL ? 'flex-start' : 'flex-end' }}>
            <Text style={[styles.forgotText, { writingDirection }]}>
              {copy.forgotPassword}
            </Text>
          </Pressable>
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
          onPress={handleLogin}
          style={({ pressed }) => [styles.primaryBtn, pressed && styles.pressed]}>
          <Text style={[styles.primaryBtnText, { writingDirection }]}>
            {copy.loginCta}
          </Text>
        </Pressable>
      </View>

      <SpringBottomSheet
        visible={forgotVisible}
        onClose={() => setForgotVisible(false)}
        avoidKeyboard>
        <View style={styles.sheetBody}>
          <View style={[styles.sheetHeader, { flexDirection: rowDirection }]}>
            <Text style={[styles.sheetTitle, { writingDirection }]}>
              {isAr ? 'إعادة تعيين كلمة المرور' : 'Reset password'}
            </Text>
          </View>

          <Text style={[styles.sheetSub, { textAlign, writingDirection }]}>
            {isAr
              ? 'أدخل بريدك الإلكتروني وسنرسل لك رابطاً لإعادة تعيين كلمة المرور.'
              : 'Enter your email and we’ll send a password reset link.'}
          </Text>

          <TextInput
            value={resetEmail}
            onChangeText={(txt) => {
              setResetEmail(txt);
              setResetSent(false);
            }}
            keyboardType="email-address"
            autoCapitalize="none"
            placeholder="name@gmail.com"
            placeholderTextColor={Palette.textSecondary}
            style={[styles.inputBox, { textAlign }, WEB_NO_OUTLINE]}
          />

          {resetSent ? (
            <Text style={[styles.resetSentText, { textAlign, writingDirection }]}>
              {isAr
                ? `تم إرسال رابط إعادة التعيين إلى ${resetEmail.trim() || email}`
                : `Reset link sent to ${resetEmail.trim() || email}.`}
            </Text>
          ) : null}

          <PressableScale
            onPress={() => {
              hapticSuccess();
              setResetSent(true);
            }}
            style={styles.primaryBtn}>
            <Text style={[styles.primaryBtnText, { writingDirection }]}>
              {isAr ? 'إرسال رابط إعادة التعيين' : 'Send reset link'}
            </Text>
          </PressableScale>
        </View>
      </SpringBottomSheet>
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
    width: 40,
    height: 40,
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
    height: 58,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Palette.border,
    backgroundColor: Palette.surface,
    paddingHorizontal: 15,
    fontFamily: FontFamilies.regular,
    fontSize: 14,
    color: Palette.textPrimary,
    ...Shadows.card,
  },
  inputBoxError: {
    borderColor: '#E64646',
  },
  passwordWrap: {
    width: '100%',
    height: 58,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Palette.border,
    backgroundColor: Palette.surface,
    paddingHorizontal: 15,
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    ...Shadows.card,
  },
  passwordInput: {
    flex: 1,
    height: '100%',
    fontFamily: FontFamilies.regular,
    fontSize: 14,
    color: Palette.textPrimary,
  },
  eyeBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  eyeText: {
    fontFamily: FontFamilies.medium,
    fontSize: 13,
    color: Palette.primary,
  },
  errorText: {
    fontFamily: FontFamilies.regular,
    fontSize: 12,
    color: '#E64646',
  },
  sheetBody: {
    gap: 14,
    paddingBottom: 8,
  },
  sheetHeader: {
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sheetTitle: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 20,
    color: Palette.textPrimary,
  },
  sheetSub: {
    fontFamily: FontFamilies.regular,
    fontSize: 14,
    lineHeight: 20,
    color: Palette.textSecondary,
  },
  resetSentText: {
    fontFamily: FontFamilies.medium,
    fontSize: 13,
    color: Palette.primary,
  },
  forgotText: {
    fontFamily: FontFamilies.regular,
    fontSize: 14,
    lineHeight: 18,
    color: Palette.textPrimary,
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
  pressed: {
    opacity: 0.85,
  },
});
