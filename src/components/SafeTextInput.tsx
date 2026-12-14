import React from 'react';
import {
  TextInput as NativeTextInput,
  type TextInputProps,
} from 'react-native';

import { useLanguage } from '@/context/LanguageContext';

export function SafeTextInput({ style, ...props }: TextInputProps) {
  const { textAlign, writingDirection } = useLanguage();

  return (
    <NativeTextInput
      {...props}
      style={[{ textAlign, writingDirection }, style]}
    />
  );
}
