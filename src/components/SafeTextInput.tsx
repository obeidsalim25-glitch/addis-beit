import React from 'react';
import {
  Platform,
  StyleSheet,
  TextInput as NativeTextInput,
  type TextInputProps,
} from 'react-native';

import { useLanguage } from '@/context/LanguageContext';

export function SafeTextInput({ style, ...props }: TextInputProps) {
  const { textAlign, writingDirection, nativeTextFlexShrink } = useLanguage();
  const flattenedStyle = StyleSheet.flatten(style);
  const hasExplicitPadding = [
    flattenedStyle?.padding,
    flattenedStyle?.paddingHorizontal,
    flattenedStyle?.paddingLeft,
    flattenedStyle?.paddingRight,
    flattenedStyle?.paddingStart,
    flattenedStyle?.paddingEnd,
  ].some((padding) => padding !== undefined);

  return (
    <NativeTextInput
      {...props}
      style={[
        { textAlign, writingDirection },
        Platform.OS !== 'web' && nativeTextFlexShrink
          ? { minWidth: 0, flexShrink: 1 }
          : undefined,
        hasExplicitPadding || (Platform.OS !== 'web' && !nativeTextFlexShrink)
          ? undefined
          : { paddingHorizontal: 2 },
        style,
      ]}
    />
  );
}
