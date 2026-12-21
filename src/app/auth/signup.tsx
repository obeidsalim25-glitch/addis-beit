import { type Href, useRouter } from 'expo-router';
import React, { useState } from 'react';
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
import { DobPickerField } from '@/components/DobPickerField';
import { LanguageToggle } from '@/components/LanguageToggle';
import { PhoneNumberField } from '@/components/PhoneNumberField';
import { SafeText as Text } from '@/components/SafeText';
import { SafeTextInput as TextInput } from '@/components/SafeTextInput';
import { FontFamilies, Palette, Spacing } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { useUser } from '@/context/UserContext';
import { SETTINGS_COPY } from '@/data/settingsCopy';
import { hapticLight, hapticSelection } from '@/utils/haptics';

export default function SignUpScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { language, isRTL, rowDirection, alignStart, textAlign, writingDirection } =
    useLanguage();
  const { updateProfile } = useUser();
  const { signUpWithPassword } = useAuth();
  const copy = SETTINGS_COPY[language].auth;

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [attemptedSubmit, setAttemptedSubmit] = useState(false);
  const [creatingAccount, setCreatingAccount] = useState(false);
  const [requestError, setRequestError] = useState(false);
  const [focusedField, setFocusedField] = useState<
    'firstName' | 'lastName' | 'email' | 'password' | null
  >(null);

  const hasNameError =
    attemptedSubmit && (firstName.trim().length === 0 || lastName.trim().length === 0);
  const hasDobError = attemptedSubmit && !dateOfBirth;
  const isEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  const hasEmailError = attemptedSubmit && !isEmailValid;
  const isPhoneValid = /^\+[1-9]\d{6,14}$/.test(phone);
  const hasPhoneError = attemptedSubmit && !isPhoneValid;
  const isPasswordValid =
    password.length >= 6 &&
    /\p{L}/u.test(password) &&
    /\p{N}/u.test(password) &&
    /[\p{P}\p{S}]/u.test(password);
  const hasPasswordError = attemptedSubmit && !isPasswordValid;

  const handleContinueForm = async () => {
    setAttemptedSubmit(true);
    if (
      firstName.trim().length === 0 ||
      lastName.trim().length === 0 ||
      !dateOfBirth ||
      !isEmailValid ||
      !isPhoneValid ||
      !isPasswordValid
    ) {
      hapticSelection();
      return;
    }
    hapticLight();
    setRequestError(false);
    setCreatingAccount(true);
    try {
      const hasActiveSession = await signUpWithPassword(email, password, {
        fullName: `${firstName.trim()} ${lastName.trim()}`,
        dateOfBirth,
        phone,
      });
      updateProfile({
        legalName: `${firstName.trim()} ${lastName.trim()}`,
        preferredName: firstName.trim(),
        email: email.trim(),
        dob: dateOfBirth,
        phone,
        hasCompletedOnboarding: false,
      });
      if (!hasActiveSession) {
        router.push(
          `/auth/verify-otp?email=${encodeURIComponent(email.trim())}&flow=signup-password` as Href,
        );
      } else {
        router.replace('/auth/notifications' as Href);
      }
    } catch (error) {
      console.error('Could not create the account.', error);
      setRequestError(true);
    } finally {
      setCreatingAccount(false);
    }
  };

  const handleBack = () => {
    hapticSelection();
    router.replace('/auth' as Href);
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
            onPress={handleBack}
            style={styles.backCircle}>
            <BackArrowIcon size={20} color={Palette.textPrimary} mirrored={isRTL} />
          </Pressable>
          <LanguageToggle />
        </View>
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: '33%' }]} />
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.scrollContent}>
        <View style={styles.titleBlock}>
          <Text style={[styles.pageTitle, { writingDirection }]}>
            {copy.createTitle}
          </Text>
          <Text style={[styles.pageSubtitle, { writingDirection }]}>
            {copy.createSubtitle}
          </Text>
        </View>

        {/* Legal Name Dual Field Card (`924:5081`) */}
        <View style={[styles.fieldGroup, { alignItems: alignStart }]}>
          <Text style={[styles.label, { textAlign, writingDirection }]}>
            {copy.legalNameLabel}
          </Text>
          <View
            style={[
              styles.dualCard,
              (focusedField === 'firstName' || focusedField === 'lastName') &&
                styles.focusedField,
              hasNameError && styles.errorBox,
            ]}>
            <View style={styles.nameInputClip}>
              <TextInput
                value={firstName}
                onChangeText={setFirstName}
                onFocus={() => setFocusedField('firstName')}
                onBlur={() => setFocusedField(null)}
                placeholder={copy.firstNamePlaceholder}
                placeholderTextColor={hasNameError ? '#E64646' : Palette.textSecondary}
                style={[styles.dualInput, { textAlign, writingDirection }]}
              />
            </View>
            <View style={styles.dualDivider} />
            <View style={styles.nameInputClip}>
              <TextInput
                value={lastName}
                onChangeText={setLastName}
                onFocus={() => setFocusedField('lastName')}
                onBlur={() => setFocusedField(null)}
                placeholder={copy.lastNamePlaceholder}
                placeholderTextColor={hasNameError ? '#E64646' : Palette.textSecondary}
                style={[styles.dualInput, { textAlign, writingDirection }]}
              />
            </View>
          </View>
          {hasNameError && (
            <Text style={[styles.errorLine, { textAlign, writingDirection }]}>
              {copy.nameError}
            </Text>
          )}
          <Text style={[styles.hintText, { textAlign, writingDirection }]}>
            {copy.idMatchHint}
          </Text>
        </View>

        <View style={[styles.fieldGroup, { alignItems: alignStart }]}>
          <Text style={[styles.label, { textAlign, writingDirection }]}>
            {copy.dobLabel}
          </Text>
          <DobPickerField
            value={dateOfBirth}
            onChange={setDateOfBirth}
            placeholder={copy.dobPlaceholder}
            hasError={hasDobError}
          />
          {hasDobError ? (
            <Text style={[styles.errorLine, { textAlign, writingDirection }]}>
              {copy.dobError}
            </Text>
          ) : null}
        </View>

        <View style={[styles.fieldGroup, { alignItems: alignStart }]}>
          <PhoneNumberField
            value={phone}
            onChange={setPhone}
            label={copy.phoneLabel}
            placeholder={copy.phonePlaceholder}
            helperText={copy.phoneHelper}
            errorText={copy.phoneError}
            hasError={hasPhoneError}
          />
        </View>

        <View style={[styles.fieldGroup, { alignItems: alignStart }]}>
          <Text style={[styles.label, { textAlign, writingDirection }]}>
            {copy.emailLabel}
          </Text>
          <View
            style={[
              styles.inputFrame,
              focusedField === 'email' && styles.focusedField,
              hasEmailError && styles.errorBox,
            ]}>
            <TextInput
              value={email}
              onChangeText={setEmail}
              onFocus={() => setFocusedField('email')}
              onBlur={() => setFocusedField(null)}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              accessibilityLabel={copy.emailLabel}
              placeholder={copy.emailPlaceholder}
              placeholderTextColor={hasEmailError ? '#E64646' : Palette.textSecondary}
              style={[
                styles.singleInput,
                { textAlign: language === 'ar' ? 'right' : 'left', writingDirection: 'ltr' },
              ]}
            />
          </View>
          {hasEmailError && (
            <Text style={[styles.errorLine, { textAlign, writingDirection }]}>
              {copy.emailError}
            </Text>
          )}
        </View>

        <View style={[styles.fieldGroup, { alignItems: alignStart }]}>
          <Text style={[styles.label, { textAlign, writingDirection }]}>
            {copy.passwordLabel}
          </Text>
          <View
            style={[
              styles.passwordFrame,
              { flexDirection: rowDirection },
              focusedField === 'password' && styles.focusedField,
              hasPasswordError && styles.errorBox,
            ]}>
            <View style={styles.passwordInputClip}>
              <TextInput
                value={password}
                onChangeText={setPassword}
                onFocus={() => setFocusedField('password')}
                onBlur={() => setFocusedField(null)}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="new-password"
                textContentType="newPassword"
                accessibilityLabel={copy.passwordLabel}
                placeholder={copy.passwordPlaceholder}
                placeholderTextColor={hasPasswordError ? '#E64646' : Palette.textSecondary}
                style={[styles.passwordInput, { textAlign, writingDirection }]}
              />
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={showPassword ? copy.hidePassword : copy.showPassword}
              onPress={() => {
                hapticSelection();
                setShowPassword((visible) => !visible);
              }}
              style={styles.passwordVisibilityButton}>
              <Text style={styles.passwordVisibilityText}>
                {showPassword ? copy.hidePassword : copy.showPassword}
              </Text>
            </Pressable>
          </View>
          {hasPasswordError ? (
            <Text style={[styles.errorLine, { textAlign, writingDirection }]}>
              {copy.passwordRequirementError}
            </Text>
          ) : null}
        </View>

      </ScrollView>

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
          disabled={creatingAccount}
          onPress={() => void handleContinueForm()}
          style={({ pressed }) => [
            styles.primaryBtn,
            pressed && styles.pressed,
            creatingAccount && styles.disabled,
          ]}>
          <Text style={[styles.primaryBtnText, { writingDirection }]}>
            {creatingAccount
              ? copy.creatingAccount
              : copy.continueBtn}
          </Text>
        </Pressable>
        {requestError ? (
          <Text style={[styles.errorLine, { textAlign, writingDirection }]}>
            {copy.createAccountError}
          </Text>
        ) : null}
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
    paddingTop: 14,
    paddingBottom: 24,
    gap: 20,
  },
  titleBlock: {
    alignItems: 'center',
    gap: 6,
  },
  pageTitle: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 23,
    lineHeight: 34,
    color: Palette.textPrimary,
    textAlign: 'center',
  },
  pageSubtitle: {
    fontFamily: FontFamilies.regular,
    fontSize: 15,
    lineHeight: 22,
    color: Palette.textSecondary,
    textAlign: 'center',
  },
  fieldGroup: {
    gap: 6,
  },
  label: {
    fontFamily: FontFamilies.regular,
    fontSize: 16,
    lineHeight: 24,
    color: Palette.textPrimary,
  },
  dualCard: {
    width: '100%',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Palette.border,
    backgroundColor: Palette.surface,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  nameInputClip: {
    height: 52,
    overflow: 'hidden',
  },
  dualInput: {
    width: '100%',
    height: 52,
    fontFamily: FontFamilies.regular,
    fontSize: 14,
    color: Palette.textPrimary,
  },
  dualDivider: {
    height: 1,
    backgroundColor: Palette.border,
  },
  singleInput: {
    flex: 1,
    width: '100%',
    paddingHorizontal: 15,
    fontFamily: FontFamilies.regular,
    fontSize: 14,
    color: Palette.textPrimary,
  },
  inputFrame: {
    width: '100%',
    minHeight: 58,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Palette.border,
    backgroundColor: Palette.surface,
    overflow: 'hidden',
  },
  focusedField: {
    borderColor: '#A8BFAF',
  },
  passwordFrame: {
    width: '100%',
    minHeight: 58,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Palette.border,
    backgroundColor: Palette.surface,
    flexDirection: 'row',
    alignItems: 'center',
    overflow: 'hidden',
  },
  passwordInputClip: {
    flex: 1,
    minWidth: 0,
    flexShrink: 1,
    height: 56,
    overflow: 'hidden',
  },
  passwordInput: {
    width: '100%',
    height: 56,
    paddingHorizontal: 15,
    fontFamily: FontFamilies.regular,
    fontSize: 14,
    color: Palette.textPrimary,
  },
  passwordVisibilityButton: {
    minWidth: 56,
    minHeight: 44,
    paddingHorizontal: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  passwordVisibilityText: {
    fontFamily: FontFamilies.medium,
    fontSize: 13,
    color: Palette.primary,
  },
  errorBox: {
    borderColor: '#E64646',
    backgroundColor: 'rgba(230, 70, 70, 0.02)',
  },
  errorLine: {
    fontFamily: FontFamilies.regular,
    fontSize: 11,
    lineHeight: 16,
    color: '#E64646',
  },
  hintText: {
    fontFamily: FontFamilies.regular,
    fontSize: 12,
    lineHeight: 18,
    color: Palette.textSecondary,
  },
  footer: {
    paddingHorizontal: Spacing.base,
    paddingTop: Spacing.sm,
    gap: 14,
    backgroundColor: Palette.surface,
    ...Platform.select({
      ios: {
        shadowColor: '#000000',
        shadowOffset: { width: 0, height: -6 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
      },
      android: {
        elevation: 8,
      },
      web: {
        boxShadow: '0px -8px 18px rgba(0, 0, 0, 0.1)',
      },
    }),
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
  progressTrack: {
    height: 3,
    backgroundColor: Palette.dividerLight,
    width: '100%',
  },
  progressFill: {
    height: '100%',
    backgroundColor: Palette.primary,
  },
  disabled: {
    opacity: 0.6,
  },
});
