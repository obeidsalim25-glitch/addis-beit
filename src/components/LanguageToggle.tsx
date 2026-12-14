import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { SafeText as Text } from '@/components/SafeText';
import { FontFamilies, Palette, Radii, Typography } from '@/constants/theme';
import { useLanguage } from '@/context/LanguageContext';

export function LanguageToggle() {
  const { language, rowDirection, setLanguage } = useLanguage();
  const isEnglish = language === 'en';
  const isArabic = language === 'ar';

  return (
    <View style={[styles.container, { flexDirection: rowDirection }]}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ selected: isEnglish }}
        accessibilityLabel={isArabic ? 'التبديل إلى الإنجليزية' : 'Switch language to English'}
        hitSlop={4}
        onPress={() => setLanguage('en')}
        style={({ pressed }) => [
          styles.option,
          isEnglish && styles.optionSelected,
          pressed && styles.pressed,
        ]}>
        <Text style={[styles.optionText, isEnglish && styles.optionTextSelected]}>EN</Text>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ selected: isArabic }}
        accessibilityLabel={isArabic ? 'التبديل إلى العربية' : 'Switch language to Arabic'}
        hitSlop={4}
        onPress={() => setLanguage('ar')}
        style={({ pressed }) => [
          styles.option,
          isArabic && styles.optionSelected,
          pressed && styles.pressed,
        ]}>
        <Text style={[styles.optionText, isArabic && styles.optionTextSelected]}>عربي</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    minWidth: 112,
    minHeight: 40,
    borderRadius: Radii.toggle,
    backgroundColor: Palette.toggleTrack,
    borderWidth: 1,
    borderColor: Palette.border,
    padding: 2,
    paddingHorizontal: 4,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    flexShrink: 0,
    alignSelf: 'flex-start',
  },
  option: {
    flex: 1,
    minWidth: 40,
    minHeight: 36,
    paddingHorizontal: 6,
    borderRadius: Radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionSelected: {
    backgroundColor: Palette.surface,
  },
  optionText: {
    ...Typography.toggleLabel,
    fontFamily: FontFamilies.medium,
    textAlign: 'center',
  },
  optionTextSelected: {
    color: Palette.primary,
  },
  pressed: {
    opacity: 0.8,
  },
});
