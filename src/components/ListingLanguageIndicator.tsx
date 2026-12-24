import React from 'react';
import { StyleSheet } from 'react-native';

import { SafeText as Text } from '@/components/SafeText';
import { Palette, Radii, Spacing, Typography } from '@/constants/theme';
import { type Language, useLanguage } from '@/context/LanguageContext';

interface ListingLanguageIndicatorProps {
  language: Language | null;
}

export function ListingLanguageIndicator({
  language,
}: ListingLanguageIndicatorProps) {
  const { t } = useLanguage();
  if (!language) return null;

  return (
    <Text
      accessibilityLabel={t.listingText.originalIn(language)}
      style={styles.indicator}>
      {language.toUpperCase()}
    </Text>
  );
}

const styles = StyleSheet.create({
  indicator: {
    ...Typography.cardBadge,
    color: Palette.textSecondary,
    backgroundColor: Palette.surfaceMuted,
    borderRadius: Radii.pill,
    paddingHorizontal: Spacing.one,
    paddingVertical: Spacing.half,
    overflow: 'hidden',
    writingDirection: 'ltr',
  },
});
