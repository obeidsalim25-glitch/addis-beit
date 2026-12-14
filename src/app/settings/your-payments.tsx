import { type Href, useRouter } from 'expo-router';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { SettingsHeader } from '@/components/SettingsHeader';
import { SafeText as Text } from '@/components/SafeText';
import { FontFamilies, Palette, Shadows, Spacing } from '@/constants/theme';
import { useLanguage } from '@/context/LanguageContext';
import { SETTINGS_COPY } from '@/data/settingsCopy';
import { hapticSelection } from '@/utils/haptics';

export default function YourPaymentsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { language, rowDirection, alignStart, textAlign, writingDirection } =
    useLanguage();
  const copy = SETTINGS_COPY[language].payments;

  return (
    <View style={styles.screen}>
      <SettingsHeader />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom, Spacing.four) },
        ]}>
        <View style={[styles.headingBlock, { alignItems: alignStart }]}>
          <Text style={[styles.title, { textAlign, writingDirection }]}>
            {copy.yourPaymentsTitle}
          </Text>
          <Text style={[styles.subtitle, { textAlign, writingDirection }]}>
            {copy.yourPaymentsSubtitle}
          </Text>
        </View>

        <View style={[styles.emptyCard, { alignItems: alignStart }]}>
          <Text style={[styles.emptyTitle, { textAlign, writingDirection }]}>
            {copy.emptyPaymentTitle}
          </Text>
          <Text style={[styles.emptyBody, { textAlign, writingDirection }]}>
            {copy.emptyPaymentBody}
          </Text>
        </View>

        <View style={styles.footerWrap}>
          <View style={styles.divider} />
          <View style={[styles.helpRow, { flexDirection: rowDirection }]}>
            <Text style={[styles.helpPrompt, { textAlign, writingDirection }]}>
              {copy.helpPrompt}
            </Text>
            <Pressable
              onPress={() => {
                hapticSelection();
                router.push('/settings/help' as Href);
              }}
              hitSlop={6}>
              <Text style={[styles.helpLink, { writingDirection }]}>
                {copy.helpCentre}
              </Text>
            </Pressable>
          </View>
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
    flexGrow: 1,
    paddingHorizontal: Spacing.base,
    paddingTop: 22,
    gap: 24,
  },
  headingBlock: {
    gap: 8,
  },
  title: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 28,
    lineHeight: 38,
    color: Palette.textPrimary,
  },
  subtitle: {
    fontFamily: FontFamilies.regular,
    fontSize: 15,
    lineHeight: 22,
    color: Palette.textSecondary,
  },
  emptyCard: {
    backgroundColor: Palette.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: Palette.border,
    padding: 16,
    gap: 8,
    ...Shadows.card,
  },
  emptyTitle: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 15,
    color: Palette.textPrimary,
  },
  emptyBody: {
    fontFamily: FontFamilies.regular,
    fontSize: 14,
    lineHeight: 21,
    color: Palette.textSecondary,
  },
  footerWrap: {
    marginTop: 'auto',
    gap: 20,
  },
  divider: {
    height: 1,
    backgroundColor: Palette.border,
  },
  helpRow: {
    flexWrap: 'wrap',
    alignItems: 'center',
  },
  helpPrompt: {
    fontFamily: FontFamilies.regular,
    fontSize: 15,
    lineHeight: 22,
    color: Palette.textSecondary,
  },
  helpLink: {
    fontFamily: FontFamilies.medium,
    fontSize: 15,
    lineHeight: 22,
    color: Palette.textPrimary,
    textDecorationLine: 'underline',
  },
});
