import React from 'react';
import {
  type GestureResponderEvent,
  Pressable,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import Animated, {
  Easing,
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

interface AnimatedHeartButtonProps {
  onToggle: () => void | Promise<void>;
  accessibilityLabel: string;
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  hitSlop?: number;
  disabled?: boolean;
}

export function AnimatedHeartButton({
  onToggle,
  accessibilityLabel,
  children,
  style,
  hitSlop = 6,
  disabled = false,
}: AnimatedHeartButtonProps) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.get() }],
  }));

  const handlePress = (e: GestureResponderEvent) => {
    if (disabled) return;
    e.stopPropagation();
    scale.set(withSequence(
      withTiming(1.12, {
        duration: 100,
        easing: Easing.out(Easing.quad),
        reduceMotion: ReduceMotion.System,
      }),
      withTiming(1, {
        duration: 110,
        easing: Easing.out(Easing.quad),
        reduceMotion: ReduceMotion.System,
      }),
    ));
    onToggle();
  };

  return (
    <Animated.View style={animatedStyle}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        accessibilityState={{ disabled }}
        disabled={disabled}
        hitSlop={hitSlop}
        onPress={handlePress}
        style={[style, disabled && { opacity: 0.55 }]}>
        {children}
      </Pressable>
    </Animated.View>
  );
}

interface PressableScaleProps extends Omit<PressableProps, 'style'> {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  containerStyle?: StyleProp<ViewStyle>;
  scaleTo?: number;
}

/**
 * Subtle tactile press-scale wrapper (`0.97` default) for CTAs, cards, and settings rows.
 */
export function PressableScale({
  children,
  style,
  containerStyle,
  scaleTo = 0.97,
  onPressIn,
  onPressOut,
  ...rest
}: PressableScaleProps) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.get() }],
  }));

  return (
    <Animated.View style={[containerStyle, animatedStyle]}>
      <Pressable
        onPressIn={(e) => {
          scale.set(withSpring(scaleTo, { damping: 20, stiffness: 300 }));
          onPressIn?.(e);
        }}
        onPressOut={(e) => {
          scale.set(withSpring(1, { damping: 18, stiffness: 260 }));
          onPressOut?.(e);
        }}
        style={style}
        {...rest}>
        {children}
      </Pressable>
    </Animated.View>
  );
}
