import { type Href, useRouter } from 'expo-router';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { SettingsHeader } from '@/components/SettingsHeader';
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
  const tripsCopy = useLanguage().t.tripsScreen;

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

        {/* Active sample transaction */}
        <View style={[styles.paymentCard, { alignItems: alignStart }]}>
          <Text style={[styles.paymentCardTitle, { textAlign, writingDirection }]}>
            {copy.activeReservationLabel}
          </Text>
          <View style={[styles.paymentRow, { flexDirection: rowDirection }]}>
            <Text style={[styles.statusBadge, { writingDirection }]}>
              {tripsCopy.depositDue(99)}
            </Text>
            <Text style={styles.amountText}>$330 USD</Text>
          </View>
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
  paymentCard: {
    backgroundColor: Palette.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: Palette.border,
    padding: 16,
    gap: 10,
    ...Shadows.card,
  },
  paymentCardTitle: {
    fontFamily: FontFamilies.medium,
    fontSize: 14,
    lineHeight: 20,
    color: Palette.textPrimary,
  },
  paymentRow: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  statusBadge: {
    fontFamily: FontFamilies.medium,
    fontSize: 12,
    color: Palette.primary,
    backgroundColor: Palette.primarySoft,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  amountText: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 15,
    color: Palette.textPrimary,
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
