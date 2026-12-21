import { type Href, useRouter } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackArrowIcon } from '@/components/DetailIcons';
import { Palette, Radii, Spacing } from '@/constants/theme';
import { useLanguage } from '@/context/LanguageContext';
import { hapticSelection } from '@/utils/haptics';

interface SettingsHeaderProps {
  rightSlot?: React.ReactNode;
  onBack?: () => void;
  fallbackHref?: Href;
}

export function SettingsHeader({
  rightSlot,
  onBack,
  fallbackHref = '/(tabs)/profile',
}: SettingsHeaderProps) {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { isRTL, rowDirection } = useLanguage();

  const handleBack = () => {
    hapticSelection();
    if (onBack) {
      onBack();
    } else if (router.canGoBack()) {
      router.back();
    } else {
      router.replace(fallbackHref);
    }
  };

  return (
    <View style={[styles.wrapper, { paddingTop: insets.top }]}>
      <View style={[styles.navRow, { flexDirection: rowDirection }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Back"
          onPress={handleBack}
          style={({ pressed }) => [styles.backBtn, pressed && styles.pressed]}>
          <BackArrowIcon size={20} color={Palette.textPrimary} mirrored={isRTL} />
        </Pressable>

        {rightSlot ? <View>{rightSlot}</View> : <View style={styles.spacer} />}
      </View>
      <View style={styles.divider} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    backgroundColor: Palette.surface,
    zIndex: 10,
  },
  navRow: {
    height: 64,
    paddingHorizontal: Spacing.base,
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Palette.surface,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: Radii.pill,
    backgroundColor: Palette.surfaceSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  spacer: {
    width: 40,
  },
  divider: {
    height: 1,
    backgroundColor: Palette.dividerLight,
  },
  pressed: {
    opacity: 0.78,
  },
});
