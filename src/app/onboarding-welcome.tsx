import { type Href, useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import {
  SafeAreaView,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';

import {
  ClearPricingIcon,
  DirectChatIcon,
  EyebrowDiamondIcon,
  PayBankIcon,
  PayDepositIcon,
  PayTelebirrIcon,
  VerifiedHostsIcon,
} from '@/components/Icons';
import { LanguageToggle } from '@/components/LanguageToggle';
import { SafeText as Text } from '@/components/SafeText';
import {
  FontFamilies,
  Palette,
  Radii,
  Spacing,
  Typography,
} from '@/constants/theme';
import { useLanguage } from '@/context/LanguageContext';
import { useUser } from '@/context/UserContext';
import { hapticSuccess } from '@/utils/haptics';

const MARKETING_ICON_SURFACE = '#EAF3EE';
const PAYMENT_FOREST = '#14532D';
const PAYMENT_EYEBROW = '#CFE5D8';
const PAYMENT_CHIP_SURFACE = 'rgba(255, 255, 255, 0.12)';
const PAYMENT_CHIP_BORDER = 'rgba(255, 255, 255, 0.18)';

export default function OnboardingWelcomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { t, rowDirection, alignStart, textAlign, writingDirection } =
    useLanguage();
  const { updateProfile } = useUser();
  const [animationValues] = useState(() => ({
    heroOpacity: new Animated.Value(0),
    heroTranslateY: new Animated.Value(12),
    trustRows: Array.from({ length: 3 }, () => ({
      opacity: new Animated.Value(0),
      translateY: new Animated.Value(10),
    })),
    paymentOpacity: new Animated.Value(0),
    paymentScale: new Animated.Value(0.97),
    buttonOpacity: new Animated.Value(0),
    buttonScale: new Animated.Value(1),
  }));
  const {
    heroOpacity,
    heroTranslateY,
    trustRows,
    paymentOpacity,
    paymentScale,
    buttonOpacity,
    buttonScale,
  } = animationValues;
  const entranceAnimation = useRef<Animated.CompositeAnimation | null>(null);

  const features = [
    {
      key: 'verifiedHosts',
      icon: <VerifiedHostsIcon size={17} color={Palette.primary} />,
      title: t.whyBook.items.verifiedHostsTitle,
      description: t.whyBook.items.verifiedHostsDesc,
    },
    {
      key: 'whatsappCoordination',
      icon: <DirectChatIcon size={17} color={Palette.primary} />,
      title: t.whyBook.items.whatsappCoordinationTitle,
      description: t.whyBook.items.whatsappCoordinationDesc,
    },
    {
      key: 'clearPricing',
      icon: <ClearPricingIcon size={17} color={Palette.primary} />,
      title: t.whyBook.items.clearPricingTitle,
      description: t.whyBook.items.clearPricingDesc,
    },
  ] as const;
  const paymentOptions = [
    {
      key: 'telebirr',
      label: t.payment.telebirr,
      icon: <PayTelebirrIcon size={16} color={Palette.surface} />,
    },
    {
      key: 'bankTransfer',
      label: t.payment.bankTransfer,
      icon: <PayBankIcon size={16} color={Palette.surface} />,
    },
    {
      key: 'deposit',
      label: t.payment.deposit,
      icon: <PayDepositIcon size={16} color={Palette.surface} />,
    },
  ] as const;

  useEffect(() => {
    const timing = (
      value: Animated.Value,
      toValue: number,
      duration: number,
    ) =>
      Animated.timing(value, {
        toValue,
        duration,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      });

    const entrance = Animated.parallel([
      Animated.parallel([
        timing(heroOpacity, 1, 350),
        timing(heroTranslateY, 0, 350),
      ]),
      Animated.stagger(
        70,
        trustRows.map(({ opacity, translateY }) =>
          Animated.parallel([
            timing(opacity, 1, 160),
            timing(translateY, 0, 160),
          ]),
        ),
      ),
      Animated.sequence([
        Animated.delay(300),
        Animated.parallel([
          timing(paymentOpacity, 1, 160),
          timing(paymentScale, 1, 160),
        ]),
      ]),
      Animated.sequence([
        Animated.delay(340),
        timing(buttonOpacity, 1, 150),
      ]),
    ]);

    entranceAnimation.current = entrance;
    entrance.start();
    return () => entrance.stop();
  }, [
    buttonOpacity,
    heroOpacity,
    heroTranslateY,
    paymentOpacity,
    paymentScale,
    trustRows,
  ]);

  const handleStartExploring = () => {
    hapticSuccess();
    updateProfile({ hasCompletedOnboarding: true });
    router.replace('/' as Href);
  };

  const animateButtonScale = (toValue: number) => {
    Animated.timing(buttonScale, {
      toValue,
      duration: 100,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  };

  return (
    <SafeAreaView edges={['top']} style={styles.screen}>
      <View
        style={[
          styles.topBar,
          { flexDirection: rowDirection },
        ]}>
        <LanguageToggle />
      </View>

      <ScrollView
        style={styles.mainContent}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}>
        <View style={[styles.content, { alignItems: alignStart }]}>
          <Animated.View
            style={[
              styles.welcomeHeading,
              {
                alignItems: alignStart,
                opacity: heroOpacity,
                transform: [{ translateY: heroTranslateY }],
              },
            ]}>
            <Text style={[styles.welcomeEyebrow, { writingDirection }]}>
              {t.welcome.eyebrow}
            </Text>
            <Text style={[styles.welcomeTitle, { textAlign, writingDirection }]}>
              {t.welcome.heading}
            </Text>
            <Text
              numberOfLines={1}
              style={[styles.welcomeDescription, { textAlign, writingDirection }]}>
              {t.welcome.description}
            </Text>
          </Animated.View>

          <View style={styles.trustCard}>
            {features.map((item, index) => {
              const entrance = trustRows[index];
              return (
                <Animated.View
                  key={item.key}
                  style={[
                    styles.trustRow,
                    index < features.length - 1 && styles.trustRowDivider,
                    {
                      flexDirection: rowDirection,
                      opacity: entrance.opacity,
                      transform: [{ translateY: entrance.translateY }],
                    },
                  ]}>
                  <View
                    accessible={false}
                    accessibilityElementsHidden
                    importantForAccessibility="no-hide-descendants"
                    style={styles.featureIconCircle}>
                    {item.icon}
                  </View>
                  <View style={styles.featureCopy}>
                    <Text style={[styles.featureTitle, { textAlign, writingDirection }]}>
                      {item.title}
                    </Text>
                    <Text style={[styles.featureDescription, { textAlign, writingDirection }]}>
                      {item.description}
                    </Text>
                  </View>
                </Animated.View>
              );
            })}
          </View>

          <Animated.View
            style={[
              styles.paymentCard,
              {
                alignItems: alignStart,
                opacity: paymentOpacity,
                transform: [{ scale: paymentScale }],
              },
            ]}>
            <View style={[styles.eyebrowRow, { flexDirection: rowDirection }]}>
              <EyebrowDiamondIcon size={8} color={PAYMENT_EYEBROW} />
              <Text style={[styles.paymentEyebrow, { writingDirection }]}>
                {t.payment.eyebrow}
              </Text>
            </View>
            <Text style={[styles.paymentTitle, { textAlign, writingDirection }]}>
              {t.payment.heading}
            </Text>
            <View style={[styles.paymentChips, { flexDirection: rowDirection }]}>
              {paymentOptions.map((option) => {
                return (
                  <View
                    key={option.key}
                    style={[
                      styles.paymentChip,
                      { flexDirection: rowDirection },
                    ]}>
                    <View
                      accessible={false}
                      accessibilityElementsHidden
                      importantForAccessibility="no-hide-descendants">
                      {option.icon}
                    </View>
                    <Text
                      numberOfLines={1}
                      style={[styles.paymentChipText, { writingDirection }]}>
                      {option.label}
                    </Text>
                  </View>
                );
              })}
            </View>
          </Animated.View>
        </View>
      </ScrollView>

      <View
        style={[
          styles.footer,
          { paddingBottom: Math.max(insets.bottom, 16) },
        ]}>
        <Animated.View
          style={[
            styles.startButtonWrap,
            {
              opacity: buttonOpacity,
              transform: [{ scale: buttonScale }],
            },
          ]}>
          <Pressable
          accessibilityRole="button"
          accessibilityLabel={t.welcome.startExploring}
          onPressIn={() => animateButtonScale(0.98)}
          onPressOut={() => animateButtonScale(1)}
          onPress={handleStartExploring}
          style={styles.startButton}>
            <Text style={[styles.startButtonText, { writingDirection }]}>
              {t.welcome.startExploring}
            </Text>
          </Pressable>
        </Animated.View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    justifyContent: 'space-between',
    backgroundColor: '#F3F5F4',
  },
  topBar: {
    paddingTop: Spacing.sm,
    paddingHorizontal: Spacing.screenGutter,
    paddingBottom: Spacing.sm,
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  mainContent: {
    flex: 1,
    flexShrink: 1,
  },
  scrollContent: {
    paddingHorizontal: Spacing.screenGutter,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.sm,
  },
  content: {
    gap: 16,
  },
  welcomeHeading: {
    gap: Spacing.sm,
  },
  welcomeEyebrow: {
    ...Typography.eyebrow,
    color: Palette.primary,
    textTransform: 'uppercase',
  },
  welcomeTitle: {
    ...Typography.heroTitle,
    color: Palette.textPrimary,
    fontFamily: FontFamilies.semiBold,
    fontWeight: '600',
    fontSize: 25,
    lineHeight: 31,
  },
  welcomeDescription: {
    ...Typography.heroSubtitle,
    color: '#6B7280',
    fontFamily: FontFamilies.regular,
    fontWeight: '400',
  },
  eyebrowRow: {
    alignItems: 'center',
    gap: Spacing.xs,
  },
  trustCard: {
    width: '100%',
  },
  trustRow: {
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
    paddingHorizontal: 0,
  },
  trustRowDivider: {
    borderBottomWidth: 1,
    borderBottomColor: '#DDE4E0',
  },
  featureIconCircle: {
    width: 32,
    height: 32,
    borderRadius: Radii.pill,
    backgroundColor: MARKETING_ICON_SURFACE,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  featureCopy: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  featureTitle: {
    ...Typography.featureTitle,
    color: Palette.textPrimary,
    fontFamily: FontFamilies.medium,
    fontWeight: '500',
    fontSize: 15,
    lineHeight: 20,
  },
  featureDescription: {
    ...Typography.featureDescription,
    color: '#6B7280',
    fontFamily: FontFamilies.regular,
    fontWeight: '400',
    fontSize: 13,
    lineHeight: 18.5,
  },
  paymentCard: {
    width: '100%',
    backgroundColor: PAYMENT_FOREST,
    borderRadius: 18,
    padding: 12,
    gap: 6,
  },
  paymentEyebrow: {
    ...Typography.eyebrow,
    color: PAYMENT_EYEBROW,
    textTransform: 'uppercase',
  },
  paymentTitle: {
    ...Typography.sectionTitle,
    color: Palette.surface,
    fontFamily: FontFamilies.semiBold,
    fontWeight: '600',
    fontSize: 19,
    lineHeight: 24,
  },
  paymentChips: {
    width: '100%',
    flexWrap: 'wrap',
    gap: 6,
  },
  paymentChip: {
    maxWidth: '100%',
    paddingHorizontal: 8,
    paddingVertical: 4,
    alignItems: 'center',
    gap: 5,
    backgroundColor: PAYMENT_CHIP_SURFACE,
    borderWidth: 1,
    borderColor: PAYMENT_CHIP_BORDER,
    borderRadius: Radii.pill,
  },
  paymentChipText: {
    ...Typography.paymentLabel,
    color: Palette.surface,
    flexShrink: 1,
  },
  footer: {
    flexShrink: 0,
    paddingHorizontal: Spacing.screenGutter,
    paddingTop: 12,
    backgroundColor: '#F3F5F4',
  },
  startButtonWrap: {
    width: '100%',
  },
  startButton: {
    width: '100%',
    minHeight: 52,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.four,
    backgroundColor: Palette.primary,
    borderRadius: 16,
  },
  startButtonText: {
    fontFamily: FontFamilies.semiBold,
    fontWeight: '600',
    fontSize: 15,
    lineHeight: 20,
    color: Palette.surface,
  },
});
