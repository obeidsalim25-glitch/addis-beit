import { StyleSheet, Text, type TextProps } from 'react-native';

import { FontFamilies, Fonts, ThemeColor } from '@/constants/theme';
import { useLanguage } from '@/context/LanguageContext';
import { useTheme } from '@/hooks/use-theme';

export type ThemedTextProps = TextProps & {
  type?: 'default' | 'title' | 'small' | 'smallBold' | 'subtitle' | 'link' | 'linkPrimary' | 'code';
  themeColor?: ThemeColor;
};

export function ThemedText({ style, type = 'default', themeColor, ...rest }: ThemedTextProps) {
  const theme = useTheme();
  const { textAlign, writingDirection } = useLanguage();

  return (
    <Text
      style={[
        {
          color: theme[themeColor ?? 'text'],
          textAlign,
          writingDirection,
          paddingHorizontal: 2,
        },
        styles[type],
        style,
      ]}
      {...rest}
    />
  );
}

const styles = StyleSheet.create({
  small: {
    fontFamily: FontFamilies.medium,
    fontSize: 14,
    lineHeight: 20,
  },
  smallBold: {
    fontFamily: FontFamilies.bold,
    fontSize: 14,
    lineHeight: 20,
  },
  default: {
    fontFamily: FontFamilies.medium,
    fontSize: 16,
    lineHeight: 24,
  },
  title: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 48,
    lineHeight: 52,
  },
  subtitle: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 32,
    lineHeight: 44,
  },
  link: {
    fontFamily: FontFamilies.regular,
    lineHeight: 30,
    fontSize: 14,
  },
  linkPrimary: {
    fontFamily: FontFamilies.regular,
    lineHeight: 30,
    fontSize: 14,
    color: '#3c87f7',
  },
  code: {
    fontFamily: Fonts.mono,
    fontSize: 12,
  },
});
