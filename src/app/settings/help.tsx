import { type Href, useRouter } from 'expo-router';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ChevronForwardIcon } from '@/components/DetailIcons';
import { SafeText as Text } from '@/components/SafeText';
import { SettingsHeader } from '@/components/SettingsHeader';
import { FontFamilies, Palette, Shadows, Spacing } from '@/constants/theme';
import { useLanguage } from '@/context/LanguageContext';
import { SETTINGS_COPY } from '@/data/settingsCopy';
import { hapticSelection } from '@/utils/haptics';

export default function GetHelpScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { language, isRTL, rowDirection, textAlign, writingDirection } = useLanguage();
  const copy = SETTINGS_COPY[language].help;

  return (
    <View style={styles.screen}>
      <SettingsHeader />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom, Spacing.four) },
        ]}>
        <Text style={[styles.title, { textAlign, writingDirection }]}>{copy.title}</Text>

        <View style={styles.card}>
          <Pressable
            onPress={() => {
              hapticSelection();
              router.push('/settings/feedback' as Href);
            }}
            style={({ pressed }) => [
              styles.rowItem,
              { flexDirection: rowDirection },
              pressed && styles.pressed,
            ]}>
            <Text style={[styles.rowTitle, { textAlign, writingDirection }]}>
              {copy.giveFeedback}
            </Text>
            <View style={styles.chevronCircle}>
              <ChevronForwardIcon size={18} color={Palette.textSecondary} mirrored={isRTL} />
            </View>
          </Pressable>

          <View style={styles.divider} />

          <Pressable
            onPress={() => {
              hapticSelection();
              router.push('/settings/contact' as Href);
            }}
            style={({ pressed }) => [
              styles.rowItem,
              { flexDirection: rowDirection },
              pressed && styles.pressed,
            ]}>
            <Text style={[styles.rowTitle, { textAlign, writingDirection }]}>
              {copy.contactUs}
            </Text>
            <View style={styles.chevronCircle}>
              <ChevronForwardIcon size={18} color={Palette.textSecondary} mirrored={isRTL} />
            </View>
          </Pressable>
        </View>
      </ScrollView>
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
    gap: 22,
  },
  title: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 28,
    lineHeight: 38,
    color: Palette.textPrimary,
  },
  card: {
    backgroundColor: Palette.surface,
    borderWidth: 1,
    borderColor: Palette.border,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 4,
    ...Shadows.card,
  },
  rowItem: {
    height: 56,
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 16,
  },
  rowTitle: {
    flex: 1,
    fontFamily: FontFamilies.medium,
    fontSize: 14,
    lineHeight: 21,
    color: Palette.textPrimary,
  },
  chevronCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: Palette.surfaceSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  divider: {
    height: 1,
    backgroundColor: Palette.border,
  },
  pressed: {
    opacity: 0.82,
  },
});
