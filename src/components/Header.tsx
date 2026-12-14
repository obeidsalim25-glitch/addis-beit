import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AddisBeitLogoMark } from '@/components/Icons';
import { LanguageToggle } from '@/components/LanguageToggle';
import { SafeText as Text } from '@/components/SafeText';
import { FontFamilies, Palette, Spacing, Typography } from '@/constants/theme';
import { useLanguage } from '@/context/LanguageContext';

export function Header() {
  const insets = useSafeAreaInsets();
  const { t, rowDirection, writingDirection } = useLanguage();

  return (
    <View style={[styles.wrapper, { paddingTop: insets.top }]}>
      <View style={[styles.container, { flexDirection: rowDirection }]}>
        <View style={[styles.brandRow, { flexDirection: rowDirection }]}>
          <AddisBeitLogoMark size={35} />
          <Text style={[styles.brandText, { writingDirection }]}>
            <Text style={styles.brandFirst}>{t.brandFirst}</Text>
            <Text style={styles.brandSecond}>{t.brandSecond}</Text>
          </Text>
        </View>

        <LanguageToggle />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    backgroundColor: Palette.surface,
    borderBottomWidth: 1,
    borderBottomColor: Palette.border,
    zIndex: 10,
  },
  container: {
    minHeight: 64,
    paddingHorizontal: Spacing.base,
    paddingVertical: 8,
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Palette.surface,
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  brandRow: {
    alignItems: 'center',
    gap: Spacing.sm,
    flexShrink: 1,
  },
  brandText: {
    ...Typography.brandTitle,
    minWidth: 0,
    flexShrink: 0,
  },
  brandFirst: {
    fontFamily: FontFamilies.semiBold,
    color: Palette.textPrimary,
  },
  brandSecond: {
    fontFamily: FontFamilies.semiBold,
    color: Palette.primary,
  },
});
