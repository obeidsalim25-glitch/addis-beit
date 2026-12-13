import React from 'react';
import { Image } from 'expo-image';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import { PressableScale } from '@/components/AnimatedPrimitives';
import {
  AddedAmenityIcon,
  BackArrowIcon,
  BedLinenIcon,
  CityViewIcon,
  CoffeeIcon,
  DoorLockIcon,
  EssentialsIcon,
  FridgeIcon,
  HangersIcon,
  HomeSmallIcon,
  IronIcon,
  KeypadIcon,
  KitchenIcon,
  MiniFridgeIcon,
  ParkingIcon,
  PowerLgIcon,
  ShieldIcon,
  TvIcon,
  WasherIcon,
  WaterIcon,
  WifiIcon,
} from '@/components/DetailIcons';
import { FontFamilies, Palette, Radii, Shadows } from '@/constants/theme';
import { useLanguage } from '@/context/LanguageContext';
import { hapticLight } from '@/utils/haptics';

interface HostHeaderProps {
  onBack?: () => void;
  showBack?: boolean;
  onExit?: () => void;
  exitLabel?: string;
  rightSlot?: React.ReactNode;
  transparent?: boolean;
}

export function HostHeader({
  onBack,
  showBack = true,
  onExit,
  exitLabel,
  rightSlot,
  transparent = false,
}: HostHeaderProps) {
  const insets = useSafeAreaInsets();
  const { language, isRTL, rowDirection, writingDirection } = useLanguage();
  const resolvedExitLabel = exitLabel ?? (language === 'ar' ? 'إنهاء الإعداد' : 'Exit setup');

  return (
    <View
      style={[
        styles.headerOuter,
        { paddingTop: insets.top + 12 },
        transparent ? styles.headerTransparent : styles.headerWhite,
      ]}>
      <View style={[styles.headerRow, { flexDirection: rowDirection }]}>
        {showBack && onBack ? (
          <PressableScale
            accessibilityRole="button"
            accessibilityLabel={language === 'ar' ? 'رجوع' : 'Back'}
            onPress={() => {
              hapticLight();
              onBack();
            }}
            hitSlop={2}
            style={styles.backBtn}>
            <BackArrowIcon size={20} color={Palette.textPrimary} mirrored={isRTL} />
          </PressableScale>
        ) : (
          <View style={styles.spacer} />
        )}

        {rightSlot ? (
          rightSlot
        ) : onExit ? (
          <PressableScale
            accessibilityRole="button"
            onPress={() => {
              hapticLight();
              onExit();
            }}
            hitSlop={4}
            style={styles.exitBtn}>
            <Text style={[styles.exitLabel, { writingDirection }]}>{resolvedExitLabel}</Text>
          </PressableScale>
        ) : null}
      </View>
    </View>
  );
}

interface HostStepFooterProps {
  stepLabel: string;
  ctaLabel?: string;
  disabled?: boolean;
  onContinue: () => void;
}

export function HostStepFooter({
  stepLabel,
  ctaLabel,
  disabled = false,
  onContinue,
}: HostStepFooterProps) {
  const insets = useSafeAreaInsets();
  const { language, rowDirection, writingDirection } = useLanguage();
  const resolvedCta = ctaLabel ?? (language === 'ar' ? 'متابعة' : 'Continue');

  return (
    <View
      style={[
        styles.footer,
        {
          flexDirection: rowDirection,
          paddingBottom: Math.max(insets.bottom, 20),
        },
      ]}>
      <Text style={[styles.stepLabel, { writingDirection }]}>{stepLabel}</Text>
      <PressableScale
        accessibilityRole="button"
        disabled={disabled}
        onPress={() => {
          if (disabled) return;
          hapticLight();
          onContinue();
        }}
        style={[styles.continueBtn, disabled && styles.continueBtnDisabled]}>
        <Text
          style={[
            styles.continueText,
            disabled && styles.continueTextDisabled,
            { writingDirection },
          ]}>
          {resolvedCta}
        </Text>
      </PressableScale>
    </View>
  );
}

export function HostCheckbox({ checked }: { checked: boolean }) {
  return (
    <View style={[styles.checkbox, checked && styles.checkboxChecked]}>
      {checked ? (
        <Svg width={14} height={14} viewBox="0 0 14 14" fill="none">
          <Path
            d="M3 7.2L5.6 9.8L11 4.2"
            stroke="#FFFFFF"
            strokeWidth={1.8}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      ) : null}
    </View>
  );
}

export function HostAmenityIcon({ name, size = 22 }: { name: string; size?: number }) {
  const color = Palette.primary;
  switch (name) {
    case 'Hot water':
      return <WaterIcon size={size} color={color} />;
    case 'Bed linen':
      return <BedLinenIcon size={size} color={color} />;
    case 'Coffee maker':
      return <CoffeeIcon size={size} color={color} />;
    case 'Mini fridge':
      return <MiniFridgeIcon size={size} color={color} />;
    case 'Wi-Fi':
      return <WifiIcon size={size} color={color} />;
    case 'Fridge':
      return <FridgeIcon size={size} color={color} />;
    case 'TV':
      return <TvIcon size={size} color={color} />;
    case 'Essentials':
      return <EssentialsIcon size={size} color={color} />;
    case 'Hangers':
      return <HangersIcon size={size} color={color} />;
    case 'Washing machine':
      return <WasherIcon size={size} color={color} />;
    case 'Iron':
      return <IronIcon size={size} color={color} />;
    case 'Kitchen':
      return <KitchenIcon size={size} color={color} />;
    case 'Workspace':
      return <KeypadIcon size={size} color={color} />;
    case 'EV charger':
      return <PowerLgIcon size={size} color={color} />;
    case 'Skyline views':
      return <CityViewIcon size={size} color={color} />;
    case 'Free parking':
      return <ParkingIcon size={size} color={color} />;
    case 'Lock on every door':
      return <DoorLockIcon size={size} color={color} />;
    case 'Towels':
    case 'Hair dryer':
    case 'Air conditioning':
    case 'Microwave':
    case 'Cooking basics':
    case 'Dishes & cutlery':
    case 'Private entrance':
    case 'Luggage storage':
    case 'Balcony':
    case 'Outdoor security cameras':
    case 'Smoke alarm':
    case 'First aid kit':
    case 'Fire extinguisher':
    case 'Carbon monoxide alarm':
      return (
        <AddedAmenityIcon
          name={name}
          size={size}
          color={color}
        />
      );
    case 'Gym':
    case 'Pool':
      return <ShieldIcon size={size} color={color} />;
    default:
      return <HomeSmallIcon size={size} color={color} />;
  }
}

const PROPERTY_GLYPHS = {
  House: { source: require('../../../assets/svg/host-create/house.svg'), width: 28.3, height: 26 },
  Apartment: {
    source: require('../../../assets/svg/host-create/apartment.svg'),
    width: 32.5,
    height: 26,
  },
  Mansion: {
    source: require('../../../assets/svg/host-create/mansion.svg'),
    width: 28,
    height: 26.5,
  },
  'Guest house': {
    source: require('../../../assets/svg/host-create/guest-house.svg'),
    width: 29.2,
    height: 30.9,
  },
  Townhouse: {
    source: require('../../../assets/svg/host-create/townhouse.svg'),
    width: 27,
    height: 27,
  },
  Studio: { source: require('../../../assets/svg/host-create/studio.svg'), width: 27.5, height: 27.5 },
  Villa: { source: require('../../../assets/svg/host-create/villa.svg'), width: 28, height: 26 },
  Duplex: { source: require('../../../assets/svg/host-create/duplex.svg'), width: 21.6, height: 27 },
} as const;

type PropertyType = keyof typeof PROPERTY_GLYPHS;

export function HostPropertyGlyph({ name }: { name: PropertyType }) {
  const glyph = PROPERTY_GLYPHS[name];
  return (
    <Image
      source={glyph.source}
      style={{ width: glyph.width, height: glyph.height }}
      contentFit="contain"
    />
  );
}

export function HostStayTypeGlyph({
  name,
}: {
  name: 'The whole place' | 'A shared room' | 'A private room';
}) {
  const source =
    name === 'The whole place'
      ? PROPERTY_GLYPHS.House.source
      : name === 'A shared room'
        ? require('../../../assets/svg/host-create/shared-room.svg')
        : require('../../../assets/svg/host-create/private-room.svg');

  return <Image source={source} style={styles.stayTypeGlyph} contentFit="contain" />;
}

const styles = StyleSheet.create({
  headerOuter: {
    width: '100%',
    paddingHorizontal: 22,
    paddingBottom: 8,
  },
  headerWhite: {
    backgroundColor: Palette.surface,
  },
  headerTransparent: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 20,
    backgroundColor: 'transparent',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 44,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Palette.surfaceSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  spacer: {
    width: 40,
    height: 40,
  },
  exitBtn: {
    height: 37,
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 6,
    backgroundColor: Palette.surfaceSubtle,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  exitLabel: {
    fontFamily: FontFamilies.regular,
    fontSize: 13,
    color: Palette.textPrimary,
  },
  footer: {
    backgroundColor: Palette.surfaceAlt,
    borderTopWidth: 1,
    borderTopColor: Palette.border,
    minHeight: 108,
    paddingTop: 20,
    paddingBottom: 20,
    paddingHorizontal: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    ...Shadows.navbar,
  },
  stepLabel: {
    fontFamily: FontFamilies.regular,
    fontSize: 11,
    color: Palette.primary,
    flexShrink: 1,
  },
  continueBtn: {
    height: 54,
    minWidth: 128,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: Radii.xs,
    backgroundColor: Palette.primary,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  continueBtnDisabled: {
    backgroundColor: Palette.surfaceSubtle,
  },
  continueText: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 16,
    color: Palette.textInverse,
  },
  continueTextDisabled: {
    color: Palette.textSecondary,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 4,
    borderWidth: 1.5,
    borderColor: Palette.primary,
    backgroundColor: Palette.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxChecked: {
    backgroundColor: Palette.primary,
  },
  stayTypeGlyph: {
    width: 28,
    height: 28,
  },
});
