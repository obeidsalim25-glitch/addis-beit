import React from 'react';
import { Platform, Text as NativeText, type TextProps } from 'react-native';

import { FontFamilies } from '@/constants/theme';
import { useLanguage } from '@/context/LanguageContext';

export function SafeText({ style, ...props }: TextProps) {
  const { textAlign, writingDirection, nativeTextFlexShrink } = useLanguage();

  return (
    <NativeText
      {...props}
      maxFontSizeMultiplier={1.2}
      style={[
        {
          fontFamily: FontFamilies.regular,
          textAlign,
          writingDirection,
          includeFontPadding: Platform.OS === 'android' ? false : undefined,
          paddingHorizontal: Platform.OS === 'web' || nativeTextFlexShrink ? 2 : undefined,
        },
        Platform.OS !== 'web' && nativeTextFlexShrink
          ? { minWidth: 0, flexShrink: 1 }
          : undefined,
        style,
      ]}
    />
  );
}
