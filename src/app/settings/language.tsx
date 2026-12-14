import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CheckCircleIcon } from '@/components/DetailIcons';
import { SafeText as Text } from '@/components/SafeText';
import { SettingsHeader } from '@/components/SettingsHeader';
import { FontFamilies, Palette, Shadows, Spacing } from '@/constants/theme';
import { type Language, useLanguage } from '@/context/LanguageContext';
import { SETTINGS_COPY } from '@/data/settingsCopy';
import { hapticLight, hapticSelection } from '@/utils/haptics';

export default function ChooseLanguageScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { language, setLanguage, rowDirection, alignStart, textAlign, writingDirection } =
    useLanguage();
  const [selectedLang, setSelectedLang] = useState<Language>(language);
  const copy = SETTINGS_COPY[selectedLang].languageScreen;
  const authCopy = SETTINGS_COPY[selectedLang].auth;

  const handleConfirm = () => {
    hapticLight();
    setLanguage(selectedLang);
    router.back();
  };

  return (
    <View style={styles.screen}>
      <SettingsHeader />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: 24 }]}>
        <View style={[styles.headerBlock, { alignItems: alignStart }]}>
          <Text style={[styles.title, { textAlign, writingDirection }]}>{copy.title}</Text>
          <Text style={[styles.subtitle, { textAlign, writingDirection }]}>
            {authCopy.chooseLangSubtitle}
          </Text>
        </View>

        <View style={styles.cardsStack}>
          {/* English */}
          <Pressable
            accessibilityRole="radio"
            accessibilityState={{ selected: selectedLang === 'en' }}
            onPress={() => {
              hapticSelection();
              setSelectedLang('en');
              setLanguage('en');
            }}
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
                <Text style={[styles.langLabel, { textAlign, writingDirection }]}>
                  {copy.english}
                </Text>
                <Text style={[styles.langSub, { textAlign, writingDirection }]}>
                  {selectedLang === 'ar' ? 'من اليسار إلى اليمين (LTR)' : 'Left-to-right (LTR)'}
                </Text>
              </View>
            </View>
            <View style={[styles.radioRing, selectedLang === 'en' && styles.radioRingActive]}>
              {selectedLang === 'en' ? <CheckCircleIcon size={22} color={Palette.primary} /> : null}
            </View>
          </Pressable>

          {/* Arabic */}
          <Pressable
            accessibilityRole="radio"
            accessibilityState={{ selected: selectedLang === 'ar' }}
            onPress={() => {
              hapticSelection();
              setSelectedLang('ar');
              setLanguage('ar');
            }}
            style={[
              styles.langCard,
              selectedLang === 'ar' && styles.langCardSelected,
              { flexDirection: rowDirection },
            ]}>
            <View style={[styles.langLeft, { flexDirection: rowDirection }]}>
              <View style={styles.flagCircle}>
                <Text style={styles.flagEmoji}>🇸🇦</Text>
              </View>
              <View style={[styles.langTextCol, { alignItems: alignStart }]}>
                <Text style={[styles.langLabel, { textAlign, writingDirection }]}>
                  {copy.arabic}
                </Text>
                <Text style={[styles.langSub, { textAlign, writingDirection }]}>
                  {selectedLang === 'ar' ? 'من اليمين إلى اليسار (RTL)' : 'Right-to-left (RTL)'}
                </Text>
              </View>
            </View>
            <View style={[styles.radioRing, selectedLang === 'ar' && styles.radioRingActive]}>
              {selectedLang === 'ar' ? <CheckCircleIcon size={22} color={Palette.primary} /> : null}
            </View>
          </Pressable>
        </View>
      </ScrollView>

      <View
        style={[
          styles.footer,
          { paddingBottom: Math.max(insets.bottom, Spacing.four) },
        ]}>
        <Pressable
          accessibilityRole="button"
          onPress={handleConfirm}
          style={({ pressed }) => [styles.confirmBtn, pressed && styles.pressed]}>
          <Text style={[styles.confirmBtnText, { writingDirection }]}>
            {copy.confirm}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Palette.surfaceAlt,
  },
  scrollContent: {
    paddingHorizontal: Spacing.base,
    paddingTop: 22,
    gap: 24,
  },
  headerBlock: {
    gap: 8,
  },
  title: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 28,
    lineHeight: 36,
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
    minHeight: 73,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: Palette.border,
    backgroundColor: Palette.surface,
    paddingHorizontal: 16,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    ...Shadows.card,
  },
  langCardSelected: {
    backgroundColor: 'rgba(11, 79, 50, 0.08)',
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
  langLabel: {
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
  confirmBtn: {
    minHeight: 50,
    borderRadius: 10,
    backgroundColor: Palette.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmBtnText: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 16,
    color: Palette.textInverse,
  },
  pressed: {
    opacity: 0.85,
  },
});
