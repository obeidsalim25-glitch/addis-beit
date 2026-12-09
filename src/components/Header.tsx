import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AddisBeitLogoMark } from '@/components/Icons';
import { Palette, Radii, Spacing, Typography } from '@/constants/theme';
import { useLanguage } from '@/context/LanguageContext';

export function Header() {
  const insets = useSafeAreaInsets();
  const { isRTL, setLanguage, t, rowDirection, writingDirection } = useLanguage();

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

        <View style={styles.languageControl}>
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ selected: !isRTL }}
            accessibilityLabel="Switch language to English"
            hitSlop={4}
            onPress={() => setLanguage('en')}
            style={({ pressed }) => [
              styles.languageOption,
              !isRTL && styles.languageOptionSelected,
              pressed && styles.pressed,
            ]}>
            <Text style={[styles.languageOptionText, !isRTL && styles.languageOptionTextSelected]}>
              EN
            </Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ selected: isRTL }}
            accessibilityLabel="Switch language to Arabic"
            hitSlop={4}
            onPress={() => setLanguage('ar')}
            style={({ pressed }) => [
              styles.languageOption,
              isRTL && styles.languageOptionSelected,
              pressed && styles.pressed,
            ]}>
            <Text style={[styles.languageOptionText, isRTL && styles.languageOptionTextSelected]}>
              عربي
            </Text>
          </Pressable>
        </View>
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
    height: 64,
    paddingHorizontal: Spacing.base,
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Palette.surface,
  },
  brandRow: {
    alignItems: 'center',
    gap: Spacing.sm,
  },
  brandText: {
    ...Typography.brandTitle,
  },
  brandFirst: {
    color: Palette.textPrimary,
  },
  brandSecond: {
    color: Palette.primary,
  },
  languageControl: {
    width: 112,
    height: 40,
    borderRadius: Radii.toggle,
    backgroundColor: Palette.toggleTrack,
    borderWidth: 1,
    borderColor: Palette.border,
    padding: 2,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  languageOption: {
    flex: 1,
    height: '100%',
    borderRadius: Radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  languageOptionSelected: {
    backgroundColor: Palette.surface,
  },
  languageOptionText: {
    ...Typography.toggleLabel,
    textAlign: 'center',
  },
  languageOptionTextSelected: {
    color: Palette.primary,
  },
  pressed: {
    opacity: 0.8,
  },
});
