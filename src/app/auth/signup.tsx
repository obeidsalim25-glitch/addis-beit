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

import { DobPickerField } from '@/components/DobPickerField';
import { PressableScale } from '@/components/AnimatedPrimitives';
import { BackArrowIcon, CheckCircleIcon } from '@/components/DetailIcons';
import { AddisBeitLogoMark } from '@/components/Icons';
import { SpringBottomSheet } from '@/components/SpringBottomSheet';
import { FontFamilies, Palette, Radii, Shadows, Spacing } from '@/constants/theme';
import { type Language, useLanguage } from '@/context/LanguageContext';
import { useUser } from '@/context/UserContext';
import { SETTINGS_COPY } from '@/data/settingsCopy';
import { hapticLight, hapticSelection, hapticSuccess } from '@/utils/haptics';

const WEB_NO_OUTLINE =
  Platform.OS === 'web' ? ({ outlineStyle: 'none' } as Record<string, string>) : undefined;

function isAtLeast18(isoDate: string): boolean {
  const match = isoDate.trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const now = new Date();
  const cutoff = new Date(Date.UTC(now.getFullYear() - 18, now.getMonth(), now.getDate()));
  const dobDate = new Date(Date.UTC(year, month - 1, day));
  return dobDate <= cutoff;
}

export default function SignUpScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { language, setLanguage, isRTL, rowDirection, alignStart, textAlign, writingDirection } =
    useLanguage();
  const { updateProfile } = useUser();
  const copy = SETTINGS_COPY[language].auth;
  const isAr = language === 'ar';

  const [step, setStep] = useState<'form' | 'promise'>('form');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [dob, setDob] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [attemptedSubmit, setAttemptedSubmit] = useState(false);
  const [declineSheetVisible, setDeclineSheetVisible] = useState(false);
  const [languageSheetVisible, setLanguageSheetVisible] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState<Language>(language);

  const hasNameError =
    attemptedSubmit && (firstName.trim().length === 0 || lastName.trim().length === 0);
  const hasDobMissing = attemptedSubmit && dob.trim().length === 0;
  const hasUnderageError = attemptedSubmit && dob.trim().length > 0 && !isAtLeast18(dob);
  const hasDobError = hasDobMissing || hasUnderageError;
  const isEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  const hasEmailError = attemptedSubmit && !isEmailValid;
  const passwordRequirements = [
    { label: isAr ? '12 حرفاً على الأقل' : 'At least 12 characters', met: password.length >= 12 },
    { label: isAr ? 'حرف لاتيني كبير واحد على الأقل' : 'At least one uppercase letter', met: /[A-Z]/.test(password) },
    { label: isAr ? 'حرف لاتيني صغير واحد على الأقل' : 'At least one lowercase letter', met: /[a-z]/.test(password) },
    { label: isAr ? 'رقم واحد على الأقل' : 'At least one number', met: /\d/.test(password) },
    { label: isAr ? 'رمز واحد على الأقل (مثل !@#)' : 'At least one symbol (e.g. !@#)', met: /[^A-Za-z0-9\s]/.test(password) },
  ];
  const isPasswordValid = passwordRequirements.every(({ met }) => met);
  const hasPasswordError = attemptedSubmit && !isPasswordValid;

  const handleContinueForm = () => {
    setAttemptedSubmit(true);
    if (
      firstName.trim().length === 0 ||
      lastName.trim().length === 0 ||
      dob.trim().length === 0 ||
      !isAtLeast18(dob) ||
      !isEmailValid ||
      !isPasswordValid
    ) {
      hapticSelection();
      return;
    }
    hapticLight();
    setStep('promise');
  };

  const handleAgreePromise = () => {
    hapticSuccess();
    updateProfile({
      legalName: `${firstName.trim()} ${lastName.trim()}`,
      preferredName: firstName.trim(),
      dob: dob.trim(),
      email: email.trim(),
      isSignedIn: true,
    });
    setLanguage('en');
    router.push('/auth/notifications' as Href);
  };

  const handleContinueLanguage = () => {
    hapticLight();
    setLanguage(selectedLanguage);
    setLanguageSheetVisible(false);
    router.push('/auth/notifications' as Href);
  };

  const handleBrowseAsGuest = () => {
    hapticSelection();
    setDeclineSheetVisible(false);
    updateProfile({
      hasCompletedOnboarding: true,
      isSignedIn: false,
    });
    router.replace('/(tabs)' as Href);
  };

  if (step === 'promise') {
    return (
      <View
        style={[
          styles.screen,
          { paddingBottom: Math.max(insets.bottom, Spacing.four) },
        ]}>
        <View style={[styles.topSafeWrapper, { paddingTop: insets.top }]}>
          <View style={[styles.topBar, { flexDirection: rowDirection }]}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Back"
              onPress={() => setStep('form')}
              style={styles.backCircle}>
              <BackArrowIcon size={20} color={Palette.textPrimary} mirrored={isRTL} />
            </Pressable>
            <View style={{ width: 40 }} />
          </View>
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: '66%' }]} />
          </View>
        </View>

        <View style={styles.promiseBodyWrap}>
          <View style={styles.promiseHeader}>
            <AddisBeitLogoMark size={54} />
            <Text style={[styles.promiseTitle, { writingDirection }]}>
              {copy.agreeTitle}
            </Text>
          </View>

          <Text style={[styles.promiseLead, { writingDirection }]}>
            {copy.promisePrefix}
            <Text style={styles.promiseLeadBold}>{copy.promiseHighlight}</Text>
          </Text>

          <Text style={[styles.promiseParagraph, { writingDirection }]}>
            {copy.promiseBody}
          </Text>
        </View>

        <View style={styles.promiseFooter}>
          <Pressable
            accessibilityRole="button"
            onPress={handleAgreePromise}
            style={({ pressed }) => [styles.primaryBtn, pressed && styles.pressed]}>
            <Text style={[styles.primaryBtnText, { writingDirection }]}>
              {copy.agreeContinue}
            </Text>
          </Pressable>

          <Pressable
            accessibilityRole="button"
            onPress={() => {
              hapticSelection();
              setDeclineSheetVisible(true);
            }}
            style={styles.declineBtn}>
            <Text style={[styles.declineText, { writingDirection }]}>
              {copy.decline}
            </Text>
          </Pressable>
        </View>

        <SpringBottomSheet
          visible={declineSheetVisible}
          onClose={() => setDeclineSheetVisible(false)}>
          <View style={styles.declineSheetBody}>
            <View style={[styles.declineSheetHeader, { flexDirection: rowDirection }]}>
              <Text style={[styles.declineSheetTitle, { writingDirection }]}>
                {isAr ? 'مطلوب للحجز أو الاستضافة' : 'Required to book or host'}
              </Text>
            </View>
            <Text style={[styles.declineSheetText, { textAlign, writingDirection }]}>
              {isAr
                ? 'لإتمام الحجز أو إدراج شقة على أديس بيت، يجب الموافقة على وعد الضيافة والمجتمع. يمكنك متابعة التصفح كضيف في أي وقت.'
                : 'To book a stay or list a property on Addis Beit, you need to accept our Hospitality & Community Promise. You can still browse apartments as a guest.'}
            </Text>
            <View style={[styles.declineActions, { flexDirection: rowDirection }]}>
              <PressableScale
                onPress={() => setDeclineSheetVisible(false)}
                style={styles.declineOutlineBtn}>
                <Text style={styles.declineOutlineText}>
                  {isAr ? 'مراجعة الوعد' : 'Review pledge'}
                </Text>
              </PressableScale>
              <PressableScale
                onPress={handleBrowseAsGuest}
                style={styles.declinePrimaryBtn}>
                <Text style={styles.declinePrimaryText}>
                  {copy.browseAsGuest}
                </Text>
              </PressableScale>
            </View>
          </View>
        </SpringBottomSheet>

        <SpringBottomSheet
          visible={languageSheetVisible}
          onClose={() => setLanguageSheetVisible(false)}
          sheetStyle={styles.languageSheet}>
          <View style={styles.languageSheetBody}>
            <View
              style={[
                styles.languageSheetHeader,
                { alignItems: selectedLanguage === 'ar' ? 'flex-end' : 'flex-start' },
              ]}>
              <Text
                style={[
                  styles.languageSheetTitle,
                  {
                    textAlign: selectedLanguage === 'ar' ? 'right' : 'left',
                    writingDirection: selectedLanguage === 'ar' ? 'rtl' : 'ltr',
                  },
                ]}>
                {SETTINGS_COPY[selectedLanguage].languageScreen.title}
              </Text>
              <Text
                style={[
                  styles.languageSheetSubtitle,
                  {
                    textAlign: selectedLanguage === 'ar' ? 'right' : 'left',
                    writingDirection: selectedLanguage === 'ar' ? 'rtl' : 'ltr',
                  },
                ]}>
                {SETTINGS_COPY[selectedLanguage].auth.chooseLangSubtitle}
              </Text>
            </View>

            {(['en', 'ar'] as const).map((lang) => {
              const isSelected = selectedLanguage === lang;
              const langCopy = SETTINGS_COPY[selectedLanguage].languageScreen;
              const isArabic = selectedLanguage === 'ar';
              const rowDirectionForLanguage = isArabic ? 'row-reverse' : 'row';
              const writingDirectionForLanguage = isArabic ? 'rtl' : 'ltr';

              return (
                <PressableScale
                  key={lang}
                  accessibilityRole="radio"
                  accessibilityLabel={langCopy[lang === 'en' ? 'english' : 'arabic']}
                  accessibilityState={{ selected: isSelected }}
                  onPress={() => {
                    hapticSelection();
                    setSelectedLanguage(lang);
                  }}
                  style={[
                    styles.languageOption,
                    isSelected && styles.languageOptionSelected,
                    { flexDirection: rowDirectionForLanguage },
                  ]}>
                  <View
                    style={[
                      styles.languageOptionContent,
                      { flexDirection: rowDirectionForLanguage },
                    ]}>
                    <View
                      style={[
                        styles.languageBadge,
                        isSelected && styles.languageBadgeSelected,
                      ]}>
                      <Text
                        style={[
                          styles.languageBadgeText,
                          isSelected && styles.languageBadgeTextSelected,
                        ]}>
                        {lang === 'en' ? 'EN' : 'ع'}
                      </Text>
                    </View>
                    <View
                      style={[
                        styles.languageOptionText,
                        { alignItems: isArabic ? 'flex-end' : 'flex-start' },
                      ]}>
                      <Text
                        style={[
                          styles.languageOptionTitle,
                          { writingDirection: writingDirectionForLanguage },
                        ]}>
                        {langCopy[lang === 'en' ? 'english' : 'arabic']}
                      </Text>
                      <Text
                        style={[
                          styles.languageOptionSubtitle,
                          { writingDirection: writingDirectionForLanguage },
                        ]}>
                        {lang === 'en'
                          ? isArabic
                            ? 'من اليسار إلى اليمين (LTR)'
                            : 'Left-to-right (LTR)'
                          : isArabic
                            ? 'من اليمين إلى اليسار (RTL)'
                            : 'Right-to-left (RTL)'}
                      </Text>
                    </View>
                  </View>
                  <View style={styles.languageRadio}>
                    {isSelected ? (
                      <CheckCircleIcon size={22} color={Palette.primary} />
                    ) : null}
                  </View>
                </PressableScale>
              );
            })}

            <PressableScale
              accessibilityRole="button"
              onPress={handleContinueLanguage}
              style={styles.languageContinueBtn}>
              <Text
                style={[
                  styles.languageContinueText,
                  { writingDirection: selectedLanguage === 'ar' ? 'rtl' : 'ltr' },
                ]}>
                {SETTINGS_COPY[selectedLanguage].auth.continueBtn}
              </Text>
            </PressableScale>
          </View>
        </SpringBottomSheet>
      </View>
    );
  }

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
            onPress={() => router.back()}
            style={styles.backCircle}>
            <BackArrowIcon size={20} color={Palette.textPrimary} mirrored={isRTL} />
          </Pressable>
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
          <View style={[styles.dualCard, hasNameError && styles.errorBox]}>
            <TextInput
              value={firstName}
              onChangeText={setFirstName}
              placeholder={copy.firstNamePlaceholder}
              placeholderTextColor={hasNameError ? '#E64646' : Palette.textSecondary}
              style={[styles.dualInput, { textAlign, writingDirection }, WEB_NO_OUTLINE]}
            />
            <View style={styles.dualDivider} />
            <TextInput
              value={lastName}
              onChangeText={setLastName}
              placeholder={copy.lastNamePlaceholder}
              placeholderTextColor={hasNameError ? '#E64646' : Palette.textSecondary}
              style={[styles.dualInput, { textAlign, writingDirection }, WEB_NO_OUTLINE]}
            />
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

        {/* Date of Birth */}
        <View style={[styles.fieldGroup, { alignItems: alignStart }]}>
          <Text style={[styles.label, { textAlign, writingDirection }]}>
            {copy.dobLabel}
          </Text>
          <DobPickerField
            value={dob}
            onChange={setDob}
            placeholder={copy.dobPlaceholder}
            hasError={hasDobError}
          />
          {hasDobError && (
            <Text style={[styles.errorLine, { textAlign, writingDirection }]}>
              {hasUnderageError
                ? isAr
                  ? 'يجب أن يكون عمرك 18 عاماً على الأقل.'
                  : 'You must be at least 18 years old to sign up.'
                : copy.dobError}
            </Text>
          )}
        </View>

        <View style={[styles.fieldGroup, { alignItems: alignStart }]}>
          <Text style={[styles.label, { textAlign, writingDirection }]}>
            {copy.emailLabel}
          </Text>
          <TextInput
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            placeholder={copy.emailPlaceholder}
            placeholderTextColor={hasEmailError ? '#E64646' : Palette.textSecondary}
            style={[
              styles.singleInput,
              hasEmailError && styles.errorBox,
              { textAlign, writingDirection },
              WEB_NO_OUTLINE,
            ]}
          />
          {hasEmailError && (
            <Text style={[styles.errorLine, { textAlign, writingDirection }]}>
              {copy.emailError}
            </Text>
          )}
        </View>

        {/* Password */}
        <View style={[styles.fieldGroup, { alignItems: alignStart }]}>
          <Text style={[styles.label, { textAlign, writingDirection }]}>
            {copy.passwordLabel}
          </Text>
          <View
            style={[
              styles.iconInputCard,
              hasPasswordError && styles.errorBox,
              { flexDirection: rowDirection },
            ]}>
            <TextInput
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPassword}
              autoCapitalize="none"
              autoCorrect={false}
              placeholder={copy.passwordLabel}
              placeholderTextColor={hasPasswordError ? '#E64646' : Palette.textSecondary}
              style={[styles.innerInput, { textAlign }, WEB_NO_OUTLINE]}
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
          <View style={styles.passwordRequirements}>
            {passwordRequirements.map(({ label, met }) => (
              <View
                key={label}
                style={[styles.passwordRequirement, { flexDirection: rowDirection }]}>
                <View
                  style={[
                    styles.passwordRequirementIndicator,
                    met && styles.passwordRequirementIndicatorMet,
                  ]}
                />
                <Text
                  style={[
                    styles.passwordRequirementText,
                    met && styles.passwordRequirementTextMet,
                    { textAlign, writingDirection },
                  ]}>
                  {label}
                </Text>
              </View>
            ))}
          </View>
          {hasPasswordError && (
            <Text style={[styles.errorLine, { textAlign, writingDirection }]}>
              {copy.passwordError}
            </Text>
          )}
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
          onPress={handleContinueForm}
          style={({ pressed }) => [styles.primaryBtn, pressed && styles.pressed]}>
          <Text style={[styles.primaryBtnText, { writingDirection }]}>
            {copy.agreeContinue}
          </Text>
        </Pressable>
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
    width: 40,
    height: 40,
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
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Palette.border,
    backgroundColor: Palette.surface,
    paddingHorizontal: 16,
    paddingVertical: 4,
    ...Shadows.card,
  },
  dualInput: {
    height: 52,
    fontFamily: FontFamilies.regular,
    fontSize: 14,
    color: Palette.textPrimary,
  },
  dualDivider: {
    height: 1,
    backgroundColor: Palette.border,
  },
  iconInputCard: {
    width: '100%',
    height: 58,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Palette.border,
    backgroundColor: Palette.surface,
    paddingHorizontal: 15,
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    ...Shadows.card,
  },
  innerInput: {
    flex: 1,
    fontFamily: FontFamilies.regular,
    fontSize: 14,
    color: Palette.textPrimary,
  },
  singleInput: {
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
  promiseBodyWrap: {
    flex: 1,
    paddingHorizontal: Spacing.base,
    paddingTop: 32,
    gap: 24,
    alignItems: 'center',
  },
  promiseHeader: {
    alignItems: 'center',
    gap: 12,
  },
  promiseTitle: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 22,
    lineHeight: 32,
    color: Palette.textPrimary,
    textAlign: 'center',
  },
  promiseLead: {
    fontFamily: FontFamilies.regular,
    fontSize: 14,
    lineHeight: 20,
    color: Palette.textSecondary,
    textAlign: 'center',
  },
  promiseLeadBold: {
    fontFamily: FontFamilies.bold,
    color: Palette.primary,
  },
  promiseParagraph: {
    fontFamily: FontFamilies.regular,
    fontSize: 14,
    lineHeight: 22,
    color: Palette.textSecondary,
    textAlign: 'center',
  },
  promiseFooter: {
    paddingHorizontal: Spacing.base,
    gap: 10,
  },
  declineBtn: {
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  declineText: {
    fontFamily: FontFamilies.medium,
    fontSize: 16,
    color: Palette.textPrimary,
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
  eyeBtn: {
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
  eyeText: {
    fontFamily: FontFamilies.medium,
    fontSize: 13,
    color: Palette.primary,
  },
  passwordRequirements: {
    gap: 5,
    marginTop: 2,
  },
  passwordRequirement: {
    alignItems: 'center',
    gap: 8,
  },
  passwordRequirementIndicator: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: Palette.dividerLight,
  },
  passwordRequirementIndicatorMet: {
    backgroundColor: Palette.primary,
  },
  passwordRequirementText: {
    flex: 1,
    fontFamily: FontFamilies.regular,
    fontSize: 12,
    lineHeight: 18,
    color: Palette.textSecondary,
  },
  passwordRequirementTextMet: {
    color: Palette.primary,
  },
  declineSheetBody: {
    gap: 14,
    paddingBottom: 8,
  },
  languageSheet: {
    paddingHorizontal: Spacing.base,
    paddingTop: Spacing.five,
  },
  languageSheetBody: {
    gap: Spacing.md,
    paddingBottom: Spacing.two,
  },
  languageSheetHeader: {
    gap: Spacing.xs,
    marginBottom: Spacing.two,
  },
  languageSheetTitle: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 22,
    lineHeight: 30,
    color: Palette.textPrimary,
  },
  languageSheetSubtitle: {
    fontFamily: FontFamilies.regular,
    fontSize: 14,
    lineHeight: 20,
    color: Palette.textSecondary,
  },
  languageOption: {
    minHeight: 76,
    borderRadius: Radii.card,
    borderWidth: 1.5,
    borderColor: Palette.border,
    backgroundColor: Palette.surface,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.md,
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.md,
    ...Shadows.card,
  },
  languageOptionSelected: {
    backgroundColor: 'rgba(0, 84, 48, 0.08)',
    borderColor: Palette.primary,
  },
  languageOptionContent: {
    flex: 1,
    alignItems: 'center',
    gap: Spacing.md,
  },
  languageBadge: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: Palette.surfaceSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  languageBadgeSelected: {
    backgroundColor: Palette.primary,
  },
  languageBadgeText: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 14,
    color: Palette.textPrimary,
  },
  languageBadgeTextSelected: {
    color: Palette.textInverse,
  },
  languageOptionText: {
    flex: 1,
    gap: 2,
  },
  languageOptionTitle: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 16,
    lineHeight: 22,
    color: Palette.textPrimary,
  },
  languageOptionSubtitle: {
    fontFamily: FontFamilies.regular,
    fontSize: 12,
    lineHeight: 18,
    color: Palette.textSecondary,
  },
  languageRadio: {
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  languageContinueBtn: {
    minHeight: 50,
    borderRadius: 10,
    backgroundColor: Palette.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: Spacing.two,
  },
  languageContinueText: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 16,
    color: Palette.textInverse,
  },
  declineSheetHeader: {
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  declineSheetTitle: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 19,
    color: Palette.textPrimary,
  },
  declineSheetText: {
    fontFamily: FontFamilies.regular,
    fontSize: 14,
    lineHeight: 20,
    color: Palette.textSecondary,
  },
  declineActions: {
    gap: 12,
    marginTop: 4,
  },
  declineOutlineBtn: {
    flex: 1,
    minHeight: 46,
    borderRadius: Radii.sm,
    borderWidth: 1,
    borderColor: Palette.border,
    backgroundColor: Palette.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  declineOutlineText: {
    fontFamily: FontFamilies.medium,
    fontSize: 14,
    color: Palette.textPrimary,
  },
  declinePrimaryBtn: {
    flex: 1,
    minHeight: 46,
    borderRadius: Radii.sm,
    backgroundColor: Palette.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  declinePrimaryText: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 14,
    color: Palette.textInverse,
  },
});
