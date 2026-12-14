import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { AddisBeitLogoMark } from '@/components/Icons';
import { SafeText as Text } from '@/components/SafeText';
import { FontFamilies } from '@/constants/theme';

const BRAND_GREEN = '#0B4F32';

interface AnimatedSplashProps {
  ready: boolean;
  onComplete: () => void;
}

export function AnimatedSplash({ ready, onComplete }: AnimatedSplashProps) {
  const reducedMotion = useReducedMotion();
  const opacity = useSharedValue(0);
  const scale = useSharedValue(reducedMotion ? 1 : 0.95);
  const [entranceFinished, setEntranceFinished] = useState(false);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.get(),
    transform: [{ scale: scale.get() }],
  }));

  useEffect(() => {
    if (Platform.OS !== 'web') {
      SplashScreen.hideAsync().catch((error: unknown) => {
        console.error('Unable to hide the native splash screen.', error);
      });
    }

    opacity.set(
      withTiming(
        1,
        { duration: 450, easing: Easing.out(Easing.cubic) },
        (finished) => {
          if (finished) scheduleOnRN(setEntranceFinished, true);
        }
      )
    );

    if (!reducedMotion) {
      scale.set(withTiming(1, { duration: 450, easing: Easing.out(Easing.cubic) }));
    }

    return () => {
      cancelAnimation(opacity);
      cancelAnimation(scale);
    };
  }, [opacity, reducedMotion, scale]);

  useEffect(() => {
    if (!ready || !entranceFinished) return;

    opacity.set(
      withDelay(
        450,
        withTiming(0, { duration: 300, easing: Easing.out(Easing.cubic) }, (finished) => {
          if (finished) scheduleOnRN(onComplete);
        })
      )
    );

    return () => cancelAnimation(opacity);
  }, [entranceFinished, onComplete, opacity, ready]);

  return (
    <Animated.View
      accessible
      accessibilityLabel="Addis Beit"
      pointerEvents="auto"
      style={[styles.overlay, animatedStyle]}>
      <StatusBar style="dark" />
      <View style={styles.brand}>
        <AddisBeitLogoMark size={72} color={BRAND_GREEN} />
        <Text style={styles.wordmark}>Addis Beit</Text>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFill,
    zIndex: 1000,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  brand: {
    alignItems: 'center',
    gap: 14,
  },
  wordmark: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 24,
    lineHeight: 32,
    color: BRAND_GREEN,
  },
});
