import { Tabs } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  NavExploreIcon,
  NavProfileIcon,
  NavSavedIcon,
  NavTripsIcon,
} from '@/components/Icons';
import { Palette, Typography } from '@/constants/theme';
import { useLanguage } from '@/context/LanguageContext';
import { hapticSelection } from '@/utils/haptics';

const INDICATOR_WIDTH = 32;

type TabBarProps = Parameters<NonNullable<React.ComponentProps<typeof Tabs>['tabBar']>>[0];

function AnimatedTabButton({
  routeName,
  label,
  isFocused,
  onPress,
}: {
  routeName: string;
  label: string;
  isFocused: boolean;
  onPress: () => void;
}) {
  const handlePress = () => {
    hapticSelection();
    onPress();
  };

  const renderIcon = () => {
    const color = isFocused ? Palette.primary : Palette.textMuted;
    switch (routeName) {
      case 'index':
        return <NavExploreIcon size={21.5} color={color} />;
      case 'saved':
        return <NavSavedIcon size={21.5} color={color} />;
      case 'trips':
        return <NavTripsIcon size={21} color={color} />;
      case 'profile':
      default:
        return <NavProfileIcon size={20} color={color} />;
    }
  };

  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityState={{ selected: isFocused }}
      accessibilityLabel={label}
      onPress={handlePress}
      style={styles.tabItem}>
      {renderIcon()}
      <Text
        style={[
          styles.tabLabel,
          { color: isFocused ? Palette.primary : Palette.textMuted },
        ]}>
        {label}
      </Text>
    </Pressable>
  );
}

function CustomTabBar({ state, emitter, navigateToTab }: TabBarProps) {
  const insets = useSafeAreaInsets();
  const { isRTL, t, rowDirection } = useLanguage();
  const [barWidth, setBarWidth] = useState(0);

  const tabCount = state.routes.length;
  const visualIndex = isRTL ? tabCount - 1 - state.index : state.index;
  const indicatorX = useSharedValue(0);

  useEffect(() => {
    if (barWidth <= 0) return;
    const slotWidth = barWidth / tabCount;
    const targetX = visualIndex * slotWidth + (slotWidth - INDICATOR_WIDTH) / 2;
    indicatorX.value = targetX;
  }, [barWidth, indicatorX, tabCount, visualIndex]);

  const indicatorStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: indicatorX.value }],
  }));

  const labels: Record<string, string> = {
    index: t.tabs.explore,
    saved: t.tabs.saved,
    trips: t.tabs.trips,
    profile: t.tabs.profile,
  };

  return (
    <View style={[styles.barContainer, { paddingBottom: insets.bottom }]}>
      <View
        onLayout={(e) => setBarWidth(e.nativeEvent.layout.width)}
        style={[styles.tabRow, { flexDirection: rowDirection }]}>
        {barWidth > 0 && (
          <Animated.View style={[styles.activeIndicator, indicatorStyle]} />
        )}

        {state.routes.map((route, index) => {
          const isFocused = state.index === index;

          const onPress = () => {
            const event = emitter.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });
            if (!isFocused && !event.defaultPrevented) {
              navigateToTab(route.key);
            }
          };

          return (
            <AnimatedTabButton
              key={route.key}
              routeName={route.name}
              label={labels[route.name] ?? route.name}
              isFocused={isFocused}
              onPress={onPress}
            />
          );
        })}
      </View>
    </View>
  );
}

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{ headerShown: false }}
      tabBar={(props) => <CustomTabBar {...props} />}>
      <Tabs.Screen name="index" />
      <Tabs.Screen name="saved" />
      <Tabs.Screen name="trips" />
      <Tabs.Screen name="profile" />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  barContainer: {
    backgroundColor: Palette.surface,
    minHeight: 64,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: Palette.border,
  },
  tabRow: {
    height: 64,
    alignItems: 'center',
    justifyContent: 'space-around',
    position: 'relative',
  },
  activeIndicator: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: INDICATOR_WIDTH,
    height: 4,
    borderRadius: 2,
    backgroundColor: Palette.primary,
  },
  tabItem: {
    flex: 1,
    minWidth: 0,
    height: 64,
    minHeight: 48,
    paddingHorizontal: 2,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  tabLabel: {
    ...Typography.tabLabel,
    width: '100%',
    minWidth: 0,
    flexShrink: 1,
    textAlign: 'center',
  },
});
