import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';

import { SafeText as Text } from '@/components/SafeText';
import { FontFamilies, Palette, Spacing } from '@/constants/theme';
import { useLanguage } from '@/context/LanguageContext';
import { type SettingsCopy } from '@/data/settingsCopy';

interface ListingStatusProps {
  loading: boolean;
  error: boolean;
  copy: SettingsCopy['listings'];
  onRetry: () => void;
}

export function ListingStatus({ loading, error, copy, onRetry }: ListingStatusProps) {
  const { textAlign, writingDirection } = useLanguage();

  return (
    <View style={styles.container}>
      {loading ? <ActivityIndicator size="small" color={Palette.primary} /> : null}
      <Text style={[styles.message, { textAlign, writingDirection }]}>
        {loading ? copy.loading : error ? copy.loadError : copy.notFound}
      </Text>
      {error ? (
        <Pressable
          accessibilityRole="button"
          onPress={onRetry}
          style={({ pressed }) => [styles.retry, pressed && styles.pressed]}>
          <Text style={styles.retryText}>{copy.retry}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.base,
    gap: Spacing.md,
    backgroundColor: Palette.surfaceAlt,
  },
  message: {
    fontFamily: FontFamilies.regular,
    fontSize: 15,
    lineHeight: 23,
    color: Palette.textSecondary,
  },
  retry: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: Spacing.md,
  },
  retryText: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 14,
    color: Palette.primary,
  },
  pressed: {
    opacity: 0.8,
  },
});
