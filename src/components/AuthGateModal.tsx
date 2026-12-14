import React from 'react';
import { Modal, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { SafeText as Text } from '@/components/SafeText';
import { FontFamilies, Palette, Radii } from '@/constants/theme';
import { useLanguage } from '@/context/LanguageContext';
import { hapticLight } from '@/utils/haptics';

export type AuthGateReason = 'booking' | 'listing';

interface AuthGateModalProps {
  visible: boolean;
  reason: AuthGateReason;
  onClose: () => void;
  onSignUp: () => void;
  onLogIn: () => void;
}

export function AuthGateModal({
  visible,
  reason,
  onClose,
  onSignUp,
  onLogIn,
}: AuthGateModalProps) {
  const insets = useSafeAreaInsets();
  const { isRTL } = useLanguage();
  const isBooking = reason === 'booking';

  const handleClose = () => {
    hapticLight();
    onClose();
  };

  const handleSignUp = () => {
    hapticLight();
    onSignUp();
  };

  const handleLogIn = () => {
    hapticLight();
    onLogIn();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      presentationStyle="overFullScreen"
      onRequestClose={handleClose}>
      <View
        style={[
          styles.overlay,
          { direction: Platform.OS === 'web' && isRTL ? 'rtl' : 'ltr' },
        ]}
        accessibilityViewIsModal>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close sign-in prompt"
          onPress={handleClose}
          style={StyleSheet.absoluteFill}
        />
        <View style={styles.sheet}>
          <ScrollView
            bounces={false}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={[
              styles.sheetContent,
              { paddingBottom: Math.max(insets.bottom, 24) },
            ]}>
            <View style={styles.handle} />
            <Text style={styles.title}>
              {isBooking ? 'Sign in to book your stay' : 'Sign in to list your property'}
            </Text>
            <Text style={styles.body}>
              {isBooking
                ? 'Create an account or log in to continue with your booking.'
                : 'Create an account or log in before listing your property.'}
            </Text>

            <Pressable
              accessibilityRole="button"
              onPress={handleSignUp}
              style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed]}>
              <Text style={styles.primaryButtonText}>Sign up</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              onPress={handleLogIn}
              style={({ pressed }) => [styles.secondaryButton, pressed && styles.pressed]}>
              <Text style={styles.secondaryButtonText}>Log in</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              onPress={handleClose}
              style={({ pressed }) => [styles.laterButton, pressed && styles.pressed]}>
              <Text style={styles.laterButtonText}>Maybe later</Text>
            </Pressable>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: Palette.scrim,
  },
  sheet: {
    width: '100%',
    maxWidth: 560,
    maxHeight: '90%',
    alignSelf: 'center',
    backgroundColor: Palette.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },
  sheetContent: {
    gap: 12,
    paddingTop: 12,
    paddingHorizontal: 24,
  },
  handle: {
    alignSelf: 'center',
    width: 36,
    height: 4,
    marginBottom: 8,
    borderRadius: Radii.pill,
    backgroundColor: Palette.border,
  },
  title: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 21,
    lineHeight: 28,
    color: Palette.textPrimary,
  },
  body: {
    marginBottom: 4,
    fontFamily: FontFamilies.regular,
    fontSize: 14,
    lineHeight: 21,
    color: Palette.textSecondary,
  },
  primaryButton: {
    minHeight: 50,
    paddingHorizontal: 20,
    borderRadius: Radii.xs,
    backgroundColor: Palette.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButtonText: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 15,
    color: Palette.textInverse,
  },
  secondaryButton: {
    minHeight: 50,
    paddingHorizontal: 20,
    borderRadius: Radii.xs,
    borderWidth: 1,
    borderColor: Palette.border,
    backgroundColor: Palette.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryButtonText: {
    fontFamily: FontFamilies.medium,
    fontSize: 15,
    color: Palette.primary,
  },
  laterButton: {
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  laterButtonText: {
    fontFamily: FontFamilies.medium,
    fontSize: 14,
    color: Palette.textSecondary,
  },
  pressed: {
    opacity: 0.82,
  },
});
