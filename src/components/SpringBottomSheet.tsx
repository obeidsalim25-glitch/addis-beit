import React, { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  type ViewStyle,
  View,
} from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Palette, Shadows, Spacing } from '@/constants/theme';
import { useLanguage } from '@/context/LanguageContext';

interface SpringBottomSheetProps {
  visible: boolean;
  onClose: () => void;
  children: React.ReactNode;
  sheetStyle?: ViewStyle;
  contentStyle?: ViewStyle;
  avoidKeyboard?: boolean;
}

/**
 * Full-screen bottom sheet with a translucent backdrop covering the status bar
 * and a spring-animated inner card (`damping: 22, stiffness: 220`).
 */
export function SpringBottomSheet({
  visible,
  onClose,
  children,
  sheetStyle,
  contentStyle,
  avoidKeyboard = false,
}: SpringBottomSheetProps) {
  const insets = useSafeAreaInsets();
  const { isRTL } = useLanguage();
  const reduceMotion = useReducedMotion();
  const [rendered, setRendered] = useState(visible);

  const backdropOpacity = useSharedValue(0);
  const translateY = useSharedValue(480);

  useEffect(() => {
    if (visible) {
      setRendered(true);
      backdropOpacity.value = reduceMotion ? 1 : 0;
      translateY.value = reduceMotion ? 0 : 480;
      if (reduceMotion) return;
      backdropOpacity.value = withTiming(1, {
        duration: 200,
        easing: Easing.out(Easing.quad),
      });
      translateY.value = withTiming(0, {
        duration: 220,
        easing: Easing.out(Easing.cubic),
      });
    } else if (rendered) {
      if (reduceMotion) {
        backdropOpacity.value = 0;
        translateY.value = 480;
        setRendered(false);
        return;
      }
      backdropOpacity.value = withTiming(0, {
        duration: 180,
        easing: Easing.in(Easing.quad),
      });
      translateY.value = withTiming(
        480,
        { duration: 180, easing: Easing.in(Easing.cubic) },
        (finished) => {
          if (finished) {
            scheduleOnRN(setRendered, false);
          }
        },
      );
    }
  }, [backdropOpacity, reduceMotion, rendered, translateY, visible]);

  const backdropAnimStyle = useAnimatedStyle(() => ({
    opacity: backdropOpacity.value,
  }));

  const sheetAnimStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  if (!rendered) return null;

  const content = (
    <View
      style={[
        styles.container,
        { direction: Platform.OS === 'web' && isRTL ? 'rtl' : 'ltr' },
      ]}>
      <Animated.View
        pointerEvents="none"
        style={[styles.backdrop, backdropAnimStyle]}
      />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Dismiss bottom sheet"
        onPress={onClose}
        style={styles.backdropDismiss}
      />
      <Animated.View
        style={[
          styles.sheetBase,
          { paddingBottom: Math.max(insets.bottom, Spacing.four) },
          sheetStyle,
          sheetAnimStyle,
        ]}>
        <View style={[styles.innerPressable, contentStyle]}>
          {children}
        </View>
      </Animated.View>
    </View>
  );

  return (
    <Modal
      transparent
      visible={rendered}
      statusBarTranslucent
      animationType="none"
      presentationStyle="overFullScreen"
      onRequestClose={onClose}>
      {avoidKeyboard ? (
        <KeyboardAvoidingView
          style={styles.flexOne}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          {content}
        </KeyboardAvoidingView>
      ) : (
        content
      )}
    </Modal>
  );
}

interface FullScreenDialogProps {
  visible: boolean;
  onClose: () => void;
  children: React.ReactNode;
  cardStyle?: ViewStyle;
  motion?: 'scale' | 'subtle';
}

/**
 * Full-screen centered dialog with a 100%-coverage dim backdrop over the status bar.
 */
export function FullScreenDialog({
  visible,
  onClose,
  children,
  cardStyle,
  motion = 'scale',
}: FullScreenDialogProps) {
  const { isRTL } = useLanguage();
  const [rendered, setRendered] = useState(visible);

  const backdropOpacity = useSharedValue(0);
  const scale = useSharedValue(0.92);
  const translateY = useSharedValue(12);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (visible) {
      setRendered(true);
      backdropOpacity.value = reduceMotion ? 1 : 0;
      scale.value = reduceMotion ? 1 : 0.94;
      translateY.value = reduceMotion ? 0 : 12;
      if (reduceMotion) return;
      backdropOpacity.value = withTiming(1, { duration: 200 });
      if (motion === 'subtle') {
        translateY.value = withTiming(0, {
          duration: 200,
          easing: Easing.bezier(0.23, 1, 0.32, 1),
        });
      } else {
        scale.value = withTiming(1, {
          duration: 220,
          easing: Easing.out(Easing.cubic),
        });
      }
    } else if (rendered) {
      if (reduceMotion) {
        backdropOpacity.value = 0;
        setRendered(false);
        return;
      }
      backdropOpacity.value = withTiming(0, { duration: 160 });
      const finish = (finished?: boolean) => {
        if (finished) {
          scheduleOnRN(setRendered, false);
        }
      };
      if (motion === 'subtle') {
        translateY.value = withTiming(12, { duration: 160 }, finish);
      } else {
        scale.value = withTiming(0.94, { duration: 160 }, finish);
      }
    }
  }, [backdropOpacity, motion, reduceMotion, rendered, scale, translateY, visible]);

  const backdropAnimStyle = useAnimatedStyle(() => ({
    opacity: backdropOpacity.value,
  }));

  const cardAnimStyle = useAnimatedStyle(() => ({
    opacity: backdropOpacity.value,
    transform:
      motion === 'subtle'
        ? [{ translateY: translateY.value }]
        : [{ scale: scale.value }],
  }), [motion]);

  if (!rendered) return null;

  return (
    <Modal
      transparent
      visible={rendered}
      statusBarTranslucent
      animationType="none"
      presentationStyle="overFullScreen"
      onRequestClose={onClose}>
      <Pressable
        style={[
          styles.dialogContainer,
          { direction: Platform.OS === 'web' && isRTL ? 'rtl' : 'ltr' },
        ]}
        onPress={onClose}>
        <Animated.View style={[styles.backdrop, backdropAnimStyle]} />
        <Animated.View style={[styles.dialogCard, cardStyle, cardAnimStyle]}>
          <Pressable onPress={(e) => e.stopPropagation()}>{children}</Pressable>
        </Animated.View>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  flexOne: {
    flex: 1,
  },
  container: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
  },
  backdropDismiss: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  sheetBase: {
    backgroundColor: Palette.surface,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    paddingHorizontal: Spacing.base,
    paddingTop: Spacing.three,
    maxHeight: '90%',
    ...Shadows.soft,
  },
  innerPressable: {
    width: '100%',
  },
  dialogContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: Spacing.base,
  },
  dialogCard: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: Palette.surface,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E3E7E4',
    paddingHorizontal: 20,
    paddingVertical: 24,
    ...Shadows.soft,
  },
});
