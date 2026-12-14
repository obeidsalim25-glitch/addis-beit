import React from 'react';
import { Text as NativeText, type TextProps } from 'react-native';

import { useLanguage } from '@/context/LanguageContext';

export function SafeText({ style, ...props }: TextProps) {
  const { textAlign, writingDirection } = useLanguage();

  return (
    <NativeText
      {...props}
      maxFontSizeMultiplier={1.2}
      style={[{ textAlign, writingDirection }, style]}
    />
  );
}
