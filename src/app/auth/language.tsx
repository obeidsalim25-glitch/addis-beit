import { type Href, useRouter } from 'expo-router';
import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PressableScale } from '@/components/AnimatedPrimitives';
import { CheckCircleIcon } from '@/components/DetailIcons';
import { FontFamilies, Palette, Shadows, Spacing } from '@/constants/theme';
import { type Language, useLanguage } from '@/context/LanguageContext';
import { SETTINGS_COPY } from '@/data/settingsCopy';
import { hapticLight, hapticSelection } from '@/utils/haptics';

export default function OnboardingLanguageScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { language, setLanguage, rowDirection, alignStart, textAlign, writingDirection } =
    useLanguage();

  const [selectedLang, setSelectedLang] = useState<Language>(language);
  const langCopy = SETTINGS_COPY[selectedLang].languageScreen;
  const authCopy = SETTINGS_COPY[selectedLang].auth;

  const handleSelect = (lang: Language) => {
    if (lang !== 'en') return;
    hapticSelection();
    setSelectedLang('en');
    setLanguage('en');
  };

  const handleContinue = () => {
    hapticLight();
    setLanguage(selectedLang);
    router.push('/auth/notifications' as Href);
  };

  return (
    <View style={styles.screen}>
      <View style={[styles.topSafeFiller, { paddingTop: insets.top }]}>
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: '100%' }]} />
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}>
        <Animated.View
          entering={FadeInDown.duration(300)}
          style={[styles.headerBlock, { alignItems: alignStart }]}>
          <Text style={[styles.title, { textAlign, writingDirection }]}>
            {langCopy.title}
          </Text>
          <Text style={[styles.subtitle, { textAlign, writingDirection }]}>
            {authCopy.chooseLangSubtitle}
          </Text>
        </Animated.View>

        {/* Language Cards */}
        <View style={styles.cardsStack}>
          <PressableScale
            accessibilityRole="radio"
            accessibilityState={{ selected: selectedLang === 'en' }}
            onPress={() => handleSelect('en')}
            style={[
              styles.langCard,
              selectedLang === 'en' && styles.langCardSelected,
              { flexDirection: rowDirection },
            ]}>
            <View style={[styles.langLeft, { flexDirection: rowDirection }]}>
              <View style={styles.flagCircle}>
                <Text style={styles.flagEmoji}>🇺🇸</Text>
              </View>
              <View style={[styles.langTextCol, { alignItems: alignStart }]}>
                <Text style={[styles.langTitle, { textAlign, writingDirection }]}>
                  {langCopy.english}
                </Text>
                <Text style={[styles.langSub, { textAlign, writingDirection }]}>
                  {selectedLang === 'ar' ? 'من اليسار إلى اليمين (LTR)' : 'Left-to-right (LTR)'}
                </Text>
              </View>
            </View>
            <View style={[styles.radioRing, selectedLang === 'en' && styles.radioRingActive]}>
              {selectedLang === 'en' ? <CheckCircleIcon size={22} color={Palette.primary} /> : null}
            </View>
          </PressableScale>

        </View>
      </ScrollView>

      <View
        style={[
          styles.footer,
          { paddingBottom: Math.max(insets.bottom, Spacing.four) },
        ]}>
        <PressableScale
          accessibilityRole="button"
          onPress={handleContinue}
          style={styles.continueBtn}>
          <Text style={[styles.continueText, { writingDirection }]}>
            {authCopy.continueBtn}
          </Text>
        </PressableScale>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Palette.surfaceAlt,
  },
  topSafeFiller: {
    backgroundColor: Palette.surface,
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
  scrollContent: {
    paddingHorizontal: Spacing.base,
    paddingTop: 28,
    paddingBottom: 28,
    gap: 28,
  },
  headerBlock: {
    gap: 10,
  },
  title: {
    fontFamily: FontFamilies.bold,
    fontSize: 28,
    lineHeight: 36,
    letterSpacing: -0.3,
    color: Palette.textPrimary,
  },
  subtitle: {
    fontFamily: FontFamilies.regular,
    fontSize: 15,
    lineHeight: 22,
    color: Palette.textSecondary,
  },
  cardsStack: {
    gap: 14,
  },
  langCard: {
    width: '100%',
    minHeight: 89,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: Palette.border,
    backgroundColor: Palette.surface,
    paddingHorizontal: 18,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    ...Shadows.card,
  },
  langCardSelected: {
    backgroundColor: 'rgba(0, 84, 48, 0.08)',
    borderColor: Palette.primary,
  },
  langLeft: {
    flex: 1,
    alignItems: 'center',
    gap: 14,
  },
  flagCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Palette.surfaceSubtle,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  flagEmoji: {
    fontSize: 24,
  },
  langTextCol: {
    flex: 1,
    gap: 2,
  },
  langTitle: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 18,
    lineHeight: 24,
    color: Palette.textPrimary,
  },
  langSub: {
    fontFamily: FontFamilies.regular,
    fontSize: 12,
    lineHeight: 16,
    color: Palette.textSecondary,
  },
  radioRing: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: Palette.border,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  radioRingActive: {
    borderColor: 'transparent',
  },
  footer: {
    paddingHorizontal: Spacing.base,
    paddingTop: Spacing.sm,
  },
  continueBtn: {
    minHeight: 50,
    borderRadius: 10,
    backgroundColor: Palette.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  continueText: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 16,
    color: Palette.textInverse,
  },
});
