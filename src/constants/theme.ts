/**
 * Addis Beit design tokens extracted directly from Figma frame `696:5199`.
 */

import '@/global.css';

import { Platform } from 'react-native';

export const Palette = {
  background: '#FDFDFD',
  surface: '#FFFFFF',
  surfaceAlt: '#FDFDFD',
  surfaceMuted: '#F7F7F7',
  surfaceSubtle: '#F2F2F2',
  surfaceGlass: 'rgba(255, 255, 255, 0.90)',
  primary: '#005430',
  primarySoft: '#EBF3EB',
  primaryOverlay: 'rgba(0, 84, 48, 0.39)',
  scrim: 'rgba(24, 24, 27, 0.48)',
  primaryShadow: 'rgba(47, 93, 47, 0.12)',
  textPrimary: '#18181B',
  textSecondary: '#56645D',
  textMuted: '#6C6C6C',
  textInverse: '#FFFFFF',
  border: '#EBF3EB',
  borderSubtle: '#FDFDFD',
  dividerLight: '#F2F2F2',
  toggleTrack: '#E9E9EA',
  shadow: 'rgba(0, 0, 0, 0.1)',
  shadowSoft: 'rgba(24, 24, 27, 0.06)',
  shadowCard: 'rgba(24, 24, 27, 0.10)',
} as const;

export const Colors = {
  light: {
    text: Palette.textPrimary,
    background: Palette.background,
    backgroundElement: Palette.surface,
    backgroundSelected: Palette.primarySoft,
    textSecondary: Palette.textSecondary,
    primary: Palette.primary,
    primarySoft: Palette.primarySoft,
    border: Palette.border,
    muted: Palette.textMuted,
    surfaceMuted: Palette.surfaceMuted,
    surfaceSubtle: Palette.surfaceSubtle,
  },
  dark: {
    text: Palette.textPrimary,
    background: Palette.background,
    backgroundElement: Palette.surface,
    backgroundSelected: Palette.primarySoft,
    textSecondary: Palette.textSecondary,
    primary: Palette.primary,
    primarySoft: Palette.primarySoft,
    border: Palette.border,
    muted: Palette.textMuted,
    surfaceMuted: Palette.surfaceMuted,
    surfaceSubtle: Palette.surfaceSubtle,
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const FontFamilies = {
  regular: 'ReadexPro_400Regular',
  medium: 'ReadexPro_500Medium',
  semiBold: 'ReadexPro_600SemiBold',
  bold: 'ReadexPro_700Bold',
} as const;

export const Fonts = Platform.select({
  ios: {
    sans: FontFamilies.regular,
    serif: 'ui-serif',
    rounded: 'ui-rounded',
    mono: 'ui-monospace',
  },
  default: {
    sans: FontFamilies.regular,
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: `${FontFamilies.regular}, var(--font-display)`,
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

export const Typography = {
  brandTitle: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 17,
    lineHeight: 25,
    letterSpacing: -0.17,
    paddingHorizontal: 6,
  },
  eyebrow: {
    fontFamily: FontFamilies.medium,
    fontSize: 12,
    lineHeight: 18,
    letterSpacing: 1.92,
    paddingHorizontal: 6,
  },
  heroEyebrow: {
    fontFamily: FontFamilies.medium,
    fontSize: 12,
    lineHeight: 17,
    letterSpacing: 1.07,
    paddingHorizontal: 6,
  },
  heroTitle: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 27,
    lineHeight: 33,
    paddingHorizontal: 6,
  },
  heroSubtitle: {
    fontFamily: FontFamilies.regular,
    fontSize: 13,
    lineHeight: 19,
  },
  searchLabel: {
    fontFamily: FontFamilies.medium,
    fontSize: 14,
    lineHeight: 19,
  },
  sectionTitle: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 20,
    lineHeight: 26,
    letterSpacing: -0.3,
    paddingHorizontal: 6,
  },
  cardTitle: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 18,
    lineHeight: 26,
  },
  cardNeighborhood: {
    fontFamily: FontFamilies.medium,
    fontSize: 11,
    lineHeight: 16,
    letterSpacing: 0.8,
    paddingHorizontal: 2,
  },
  cardPriceValue: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 12,
    lineHeight: 17,
  },
  cardPriceSuffix: {
    fontFamily: FontFamilies.regular,
    fontSize: 12,
    lineHeight: 17,
  },
  cardBadge: {
    fontFamily: FontFamilies.medium,
    fontSize: 11,
    lineHeight: 16,
  },
  cardAmenity: {
    fontFamily: FontFamilies.regular,
    fontSize: 12,
    lineHeight: 17,
  },
  featureTitle: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 15,
    lineHeight: 21,
  },
  featureDescription: {
    fontFamily: FontFamilies.regular,
    fontSize: 12,
    lineHeight: 17,
  },
  paymentLabel: {
    fontFamily: FontFamilies.medium,
    fontSize: 13,
    lineHeight: 16,
  },
  ownersTitle: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 22,
    lineHeight: 28,
    letterSpacing: -0.44,
  },
  ownersDescription: {
    fontFamily: FontFamilies.regular,
    fontSize: 15,
    lineHeight: 23,
  },
  ctaButton: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 15,
    lineHeight: 23,
  },
  whatsappLabel: {
    fontFamily: FontFamilies.medium,
    fontSize: 13,
    lineHeight: 20,
  },
  copyright: {
    fontFamily: FontFamilies.regular,
    fontSize: 12,
    lineHeight: 18,
  },
  tabLabel: {
    fontFamily: FontFamilies.medium,
    fontSize: 10,
    lineHeight: 14,
    paddingHorizontal: 4,
  },
  toggleLabel: {
    fontFamily: FontFamilies.medium,
    fontSize: 13,
    lineHeight: 18,
    paddingHorizontal: 4,
  },
  detailTitle: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 24,
    lineHeight: 32,
  },
  detailHeading: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 19,
    lineHeight: 28,
  },
  pageTitle: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 28,
    lineHeight: 40,
  },
  body: {
    fontFamily: FontFamilies.regular,
    fontSize: 15,
    lineHeight: 24,
  },
  bodySmall: {
    fontFamily: FontFamilies.regular,
    fontSize: 13,
    lineHeight: 20,
  },
  caption: {
    fontFamily: FontFamilies.regular,
    fontSize: 11,
    lineHeight: 16,
  },
  microLabel: {
    fontFamily: FontFamilies.medium,
    fontSize: 10,
    lineHeight: 14,
  },
} as const;

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  xs: 6,
  sm: 10,
  md: 12,
  three: 16,
  base: 20,
  four: 24,
  lg: 26,
  five: 32,
  six: 64,
} as const;

export const Radii = {
  xs: 9,
  sm: 12,
  md: 14,
  toggle: 16,
  card: 18,
  lg: 20,
  pill: 9999,
} as const;

export const Shadows = {
  card: Platform.select({
    ios: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.05,
      shadowRadius: 8,
    },
    android: {
      elevation: 2,
    },
    web: {
      boxShadow: '0px 2px 8px rgba(0, 0, 0, 0.05)',
    },
    default: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.05,
      shadowRadius: 8,
    },
  }),
  soft: Platform.select({
    ios: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.05,
      shadowRadius: 8,
    },
    android: {
      elevation: 2,
    },
    web: {
      boxShadow: '0px 2px 8px rgba(0, 0, 0, 0.05)',
    },
    default: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.05,
      shadowRadius: 8,
    },
  }),
  cta: Platform.select({
    ios: {
      shadowColor: '#2F5D2F',
      shadowOffset: { width: 0, height: 10 },
      shadowOpacity: 0.14,
      shadowRadius: 12,
    },
    android: {
      elevation: 4,
    },
    default: {
      shadowColor: '#2F5D2F',
      shadowOffset: { width: 0, height: 10 },
      shadowOpacity: 0.14,
      shadowRadius: 12,
    },
  }),
  whatsapp: Platform.select({
    ios: {
      shadowColor: '#18181B',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.1,
      shadowRadius: 8,
    },
    android: {
      elevation: 3,
    },
    default: {
      shadowColor: '#18181B',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.1,
      shadowRadius: 8,
    },
  }),
  navbar: Platform.select({
    ios: {
      shadowColor: '#000000',
      shadowOffset: { width: 0, height: -4 },
      shadowOpacity: 0.06,
      shadowRadius: 8,
    },
    android: {
      elevation: 10,
    },
    default: {
      shadowColor: '#000000',
      shadowOffset: { width: 0, height: -4 },
      shadowOpacity: 0.06,
      shadowRadius: 8,
    },
  }),
} as const;

export const BottomTabInset = 78;
export const MaxContentWidth = 800;
