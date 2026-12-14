import { Image } from 'expo-image';
import { type Href, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import { PressableScale } from '@/components/AnimatedPrimitives';
import { AddisBeitLogoMark, ArrowRightIcon } from '@/components/Icons';
import { SafeText as Text } from '@/components/SafeText';
import { SpringBottomSheet } from '@/components/SpringBottomSheet';
import { FontFamilies, Palette, Shadows, Spacing } from '@/constants/theme';
import { useLanguage } from '@/context/LanguageContext';
import { useUser } from '@/context/UserContext';
import { SETTINGS_COPY } from '@/data/settingsCopy';
import { hapticLight, hapticSelection } from '@/utils/haptics';

const HERO_IMAGE = require('@/assets/images/tour/hero-welcome.png');

type SocialProvider = 'google' | 'apple';

function GoogleMark() {
  return (
    <Svg width={19} height={19} viewBox="0 0 24 24" fill="none">
      <Path
        d="M21.805 10.023H21V10H12V14H17.651C16.827 16.328 14.611 18 12 18C8.686 18 6 15.314 6 12C6 8.686 8.686 6 12 6C13.529 6 14.921 6.577 15.98 7.519L18.809 4.691C17.023 3.026 14.634 2 12 2C6.477 2 2 6.477 2 12C2 17.523 6.477 22 12 22C17.523 22 22 17.523 22 12C22 11.329 21.931 10.675 21.805 10.023Z"
        fill="#FFC107"
      />
      <Path
        d="M3.153 7.345L6.438 9.755C7.327 7.554 9.48 6 12 6C13.529 6 14.921 6.577 15.98 7.519L18.809 4.691C17.023 3.026 14.634 2 12 2C8.159 2 4.828 4.168 3.153 7.345Z"
        fill="#FF3D00"
      />
      <Path
        d="M12 22C14.583 22 16.93 21.011 18.704 19.404L15.609 16.785C14.572 17.574 13.304 18 12 18C9.399 18 7.19 16.341 6.358 14.027L3.097 16.539C4.752 19.778 8.113 22 12 22Z"
        fill="#4CAF50"
      />
      <Path
        d="M21.805 10.023H21V10H12V14H17.651C17.257 15.108 16.547 16.077 15.608 16.785L18.703 19.404C20.517 17.734 22 15.174 22 12C22 11.329 21.931 10.675 21.805 10.023Z"
        fill="#1976D2"
      />
    </Svg>
  );
}

function AppleMark() {
  return (
    <Svg width={17} height={19} viewBox="0 0 17 20" fill="none">
      <Path
        d="M13.92 10.6C13.9 8.23 15.86 7.08 15.95 7.02C14.84 5.4 13.12 5.18 12.52 5.11C11.08 4.96 9.69 5.97 8.95 5.97C8.2 5.97 7.08 5.13 5.87 5.15C4.3 5.18 2.84 6.07 2.04 7.48C0.39 10.35 1.62 14.58 3.2 16.9C3.99 18.04 4.92 19.31 6.13 19.26C7.31 19.21 7.77 18.5 9.19 18.5C10.61 18.5 11.02 19.26 12.25 19.23C13.52 19.21 14.32 18.09 15.08 16.94C15.99 15.62 16.36 14.33 16.38 14.26C16.35 14.24 13.94 13.32 13.92 10.6ZM11.58 3.55C12.23 2.76 12.67 1.68 12.55 0.59C11.61 0.63 10.45 1.22 9.78 2C9.19 2.68 8.67 3.79 8.81 4.85C9.86 4.93 10.92 4.33 11.58 3.55Z"
        fill="#18181B"
      />
    </Svg>
  );
}

function EmailMark() {
  return (
    <Svg width={21} height={18} viewBox="0 0 24 20" fill="none">
      <Path
        d="M17 18.5H7C4 18.5 2 17 2 13.5V6.5C2 3 4 1.5 7 1.5H17C20 1.5 22 3 22 6.5V13.5C22 17 20 18.5 17 18.5Z"
        stroke={Palette.primary}
        strokeWidth={1.6}
        strokeMiterlimit={10}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M17 7L13.87 9.5C12.84 10.32 11.15 10.32 10.12 9.5L7 7"
        stroke={Palette.primary}
        strokeWidth={1.6}
        strokeMiterlimit={10}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export default function AuthWelcomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { height: screenHeight } = useWindowDimensions();
  const { language, rowDirection, alignStart, textAlign, t, writingDirection } =
    useLanguage();
  const { updateProfile } = useUser();
  const copy = SETTINGS_COPY[language].auth;
  const isAr = language === 'ar';
  const isVeryCompact = screenHeight < 640;
  const isCompact = screenHeight < 760;
  const heroHeight = isVeryCompact
    ? 150
    : isCompact
      ? 220
      : Math.max(280, Math.min(440, screenHeight - 489));

  const [showSplash, setShowSplash] = useState(true);
  const [socialProvider, setSocialProvider] = useState<SocialProvider | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowSplash(false);
    }, 900);
    return () => clearTimeout(timer);
  }, []);

  if (showSplash) {
    return (
      <Pressable
        onPress={() => setShowSplash(false)}
        style={styles.splashScreen}>
        <Animated.View entering={FadeIn.duration(260)} style={styles.splashCenter}>
          <AddisBeitLogoMark size={102} />
          <Text style={[styles.splashBrand, { writingDirection }]}>
            {t.brandFull}
          </Text>
        </Animated.View>
      </Pressable>
    );
  }

  const openSocialSheet = (provider: SocialProvider) => {
    hapticLight();
    setSocialProvider(provider);
  };

  const handleBrowseAsGuest = () => {
    hapticSelection();
    updateProfile({
      hasCompletedOnboarding: true,
      isSignedIn: false,
    });
    router.replace('/' as Href);
  };

  return (
    <View style={styles.screen}>
      <View
        style={[
          styles.onboardingContent,
          isCompact && styles.onboardingContentCompact,
          {
            paddingTop: insets.top + (isCompact ? 6 : Spacing.sm),
            paddingBottom: Math.max(insets.bottom, isCompact ? 16 : Spacing.four) + (isCompact ? 4 : Spacing.base),
          },
        ]}>
        <Animated.View
          entering={FadeIn.duration(260)}
          style={[styles.heroFrame, { height: heroHeight }]}>
          <Image source={HERO_IMAGE} style={styles.heroImage} contentFit="cover" />
          <View style={styles.heroScrim} />
          <View style={[styles.brandRow, { flexDirection: rowDirection }]}>
            <View style={styles.brandLogoWrap}>
              <AddisBeitLogoMark size={28} />
            </View>
            <Text style={[styles.brandName, { writingDirection }]}>{t.brandFull}</Text>
          </View>
        </Animated.View>

        <Animated.View
          entering={FadeInDown.delay(70).duration(300)}
          style={[
            styles.headlineBlock,
            isCompact && styles.headlineBlockCompact,
            { alignItems: alignStart },
          ]}>
          <Text style={[styles.headlineThin, { textAlign, writingDirection }]}>
            {copy.findHomeLine1}
          </Text>
          <Text style={[styles.headlineBold, { textAlign, writingDirection }]}>
            {copy.findHomeLine2}
          </Text>
          {!isVeryCompact ? (
            <Text
              style={[
                styles.headlineSub,
                isCompact && styles.headlineSubCompact,
                { textAlign, writingDirection },
              ]}>
              {copy.findHomeSubtitle}
            </Text>
          ) : null}
        </Animated.View>

        <Animated.View
          entering={FadeInDown.delay(130).duration(300)}
          style={[
            styles.authActions,
            isCompact && styles.authActionsCompact,
          ]}>
          <PressableScale
            accessibilityRole="button"
            onPress={handleBrowseAsGuest}
            style={[styles.browseButton, { flexDirection: rowDirection }]}>
            <View style={styles.browseButtonSpacer} />
            <Text style={[styles.browseButtonText, { writingDirection }]}>
              {copy.browseAsGuest}
            </Text>
            <ArrowRightIcon size={18} color={Palette.textInverse} />
          </PressableScale>

          {!isVeryCompact ? (
            <View style={[styles.providerHeading, { flexDirection: rowDirection }]}>
              <View style={styles.providerRule} />
              <Text style={styles.providerHeadingText}>OR CONTINUE WITH</Text>
              <View style={styles.providerRule} />
            </View>
          ) : null}

          <View style={[styles.providerRow, { flexDirection: rowDirection }]}>
            <PressableScale
              accessibilityRole="button"
              accessibilityLabel={copy.continueGoogle}
              onPress={() => openSocialSheet('google')}
              containerStyle={styles.providerButtonContainer}
              style={[styles.providerButton, { flexDirection: rowDirection }]}>
              <GoogleMark />
              <Text style={styles.providerButtonText}>Google</Text>
            </PressableScale>
            <PressableScale
              accessibilityRole="button"
              accessibilityLabel={copy.continueApple}
              onPress={() => openSocialSheet('apple')}
              containerStyle={styles.providerButtonContainer}
              style={[styles.providerButton, { flexDirection: rowDirection }]}>
              <AppleMark />
              <Text style={styles.providerButtonText}>Apple</Text>
            </PressableScale>
            <PressableScale
              accessibilityRole="button"
              accessibilityLabel={copy.continueEmail}
              onPress={() => {
                hapticLight();
                router.push('/auth/signup' as Href);
              }}
              containerStyle={styles.providerButtonContainer}
              style={[styles.providerButton, { flexDirection: rowDirection }]}>
              <EmailMark />
              <Text style={styles.providerButtonText}>Email</Text>
            </PressableScale>
          </View>

          <Pressable
            accessibilityRole="button"
            onPress={() => {
              hapticSelection();
              router.push('/auth/login' as Href);
            }}
            style={styles.signInLink}>
            <Text style={[styles.signInLinkText, { writingDirection }]}>
              {copy.alreadyAccount}
            </Text>
          </Pressable>
        </Animated.View>
      </View>

      <SpringBottomSheet
        visible={socialProvider !== null}
        onClose={() => setSocialProvider(null)}>
        {socialProvider ? (
          <View style={styles.socialSheetBody}>
            <View style={[styles.socialHeader, { flexDirection: rowDirection }]}>
              <View style={[styles.socialBrandRow, { flexDirection: rowDirection }]}>
                {socialProvider === 'google' ? <GoogleMark /> : <AppleMark />}
                <Text style={[styles.socialProviderTitle, { writingDirection }]}>
                  {socialProvider === 'google'
                    ? isAr
                      ? 'تسجيل الدخول عبر Google'
                      : 'Sign in with Google'
                    : isAr
                      ? 'تسجيل الدخول عبر Apple'
                      : 'Sign in with Apple'}
                </Text>
              </View>
            </View>

            <Text style={[styles.socialPrompt, { textAlign, writingDirection }]}>
              {`"${socialProvider === 'google' ? 'Google' : 'Apple'}" sign-in is not connected. Use email to continue.`}
            </Text>
          </View>
        ) : null}
      </SpringBottomSheet>
    </View>
  );
}

const styles = StyleSheet.create({
  splashScreen: {
    flex: 1,
    backgroundColor: Palette.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  splashCenter: {
    alignItems: 'center',
    gap: 16,
  },
  splashBrand: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 24,
    lineHeight: 36,
    color: Palette.primary,
    textAlign: 'center',
  },
  screen: {
    flex: 1,
    backgroundColor: Palette.surfaceAlt,
  },
  onboardingContent: {
    flexGrow: 1,
    width: '100%',
    maxWidth: 560,
    alignSelf: 'center',
    paddingHorizontal: Spacing.base,
    gap: 24,
    overflow: 'hidden',
  },
  onboardingContentCompact: {
    gap: 16,
  },
  heroFrame: {
    width: '100%',
    overflow: 'hidden',
    borderRadius: 28,
    backgroundColor: Palette.border,
  },
  heroImage: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  heroScrim: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.2)',
  },
  brandRow: {
    alignItems: 'center',
    gap: 10,
    position: 'absolute',
    top: 16,
    left: 16,
    right: 16,
  },
  brandLogoWrap: {
    width: 40,
    height: 40,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Palette.surface,
  },
  brandName: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 17,
    lineHeight: 24,
    color: Palette.textInverse,
  },
  headlineBlock: {
    gap: 2,
  },
  headlineBlockCompact: {
    gap: 0,
  },
  headlineThin: {
    fontFamily: FontFamilies.regular,
    fontSize: 28,
    lineHeight: 36,
    color: Palette.textPrimary,
  },
  headlineBold: {
    fontFamily: FontFamilies.bold,
    fontSize: 34,
    lineHeight: 42,
    color: Palette.primary,
  },
  headlineSub: {
    marginTop: 6,
    fontFamily: FontFamilies.regular,
    fontSize: 15,
    lineHeight: 22,
    color: Palette.textSecondary,
  },
  headlineSubCompact: {
    marginTop: 2,
  },
  authActions: {
    gap: 16,
  },
  authActionsCompact: {
    gap: 12,
  },
  browseButton: {
    minHeight: 58,
    paddingHorizontal: 18,
    borderRadius: 16,
    backgroundColor: Palette.primary,
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  browseButtonSpacer: {
    width: 18,
  },
  browseButtonText: {
    flex: 1,
    fontFamily: FontFamilies.semiBold,
    fontSize: 16,
    lineHeight: 22,
    color: Palette.textInverse,
    textAlign: 'center',
  },
  providerHeading: {
    alignItems: 'center',
    gap: 12,
  },
  providerRule: {
    flex: 1,
    height: StyleSheet.hairlineWidth,
    backgroundColor: Palette.border,
  },
  providerHeadingText: {
    fontFamily: FontFamilies.medium,
    fontSize: 11,
    lineHeight: 16,
    color: Palette.textSecondary,
  },
  providerRow: {
    gap: 8,
  },
  providerButtonContainer: {
    flex: 1,
    minWidth: 0,
  },
  providerButton: {
    flex: 1,
    minHeight: 52,
    paddingHorizontal: 8,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Palette.border,
    backgroundColor: Palette.surface,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    ...Shadows.card,
  },
  providerButtonText: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 13,
    lineHeight: 18,
    color: Palette.textPrimary,
  },
  signInLink: {
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  signInLinkText: {
    fontFamily: FontFamilies.medium,
    fontSize: 14,
    lineHeight: 20,
    color: Palette.textSecondary,
  },
  socialSheetBody: {
    gap: 16,
    paddingBottom: 6,
  },
  socialHeader: {
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  socialBrandRow: {
    alignItems: 'center',
    gap: 10,
  },
  socialProviderTitle: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 18,
    color: Palette.textPrimary,
  },
  socialPrompt: {
    fontFamily: FontFamilies.regular,
    fontSize: 14,
    lineHeight: 20,
    color: Palette.textSecondary,
  },
});
