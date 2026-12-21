import { Tabs } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  NavExploreIcon,
  NavProfileIcon,
  NavSavedIcon,
  NavTripsIcon,
} from '@/components/Icons';
import { SafeText as Text } from '@/components/SafeText';
import { Palette, Shadows, Typography } from '@/constants/theme';
import {
  getTabBarLayout,
  TAB_BAR_HEIGHT,
  TAB_BAR_ICON_LABEL_GAP,
  TAB_BAR_INDICATOR_WIDTH,
} from '@/constants/tabBar';
import { useLanguage } from '@/context/LanguageContext';
import { hapticSelection } from '@/utils/haptics';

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
      <View style={styles.tabItemContent}>
        {renderIcon()}
        <Text
          style={[
            styles.tabLabel,
            { color: isFocused ? Palette.primary : Palette.textMuted },
          ]}>
          {label}
        </Text>
      </View>
    </Pressable>
  );
}

function CustomTabBar({ state, emitter, navigateToTab }: TabBarProps) {
  const insets = useSafeAreaInsets();
  const tabBarLayout = getTabBarLayout(insets.bottom);
  const { isRTL, t, rowDirection } = useLanguage();
  const [barWidth, setBarWidth] = useState(0);

  const tabCount = state.routes.length;
  const visualIndex = isRTL ? tabCount - 1 - state.index : state.index;
  const indicatorX = useSharedValue(0);

  useEffect(() => {
    if (barWidth <= 0) return;
    const slotWidth = barWidth / tabCount;
    const targetX =
      visualIndex * slotWidth + (slotWidth - TAB_BAR_INDICATOR_WIDTH) / 2;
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
    <View
      style={[
        styles.barContainer,
        tabBarLayout,
      ]}>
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
    backgroundColor: Palette.surfaceAlt,
    ...Shadows.navbar,
  },
  tabRow: {
    height: TAB_BAR_HEIGHT,
    alignItems: 'center',
    justifyContent: 'space-around',
    position: 'relative',
  },
  activeIndicator: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: TAB_BAR_INDICATOR_WIDTH,
    height: 4,
    borderRadius: 2,
    backgroundColor: Palette.primary,
  },
  tabItem: {
    flex: 1,
    minWidth: 0,
    height: TAB_BAR_HEIGHT,
    minHeight: 48,
    paddingHorizontal: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabItemContent: {
    alignItems: 'center',
    gap: TAB_BAR_ICON_LABEL_GAP,
    transform: [{ translateY: 3 }],
  },
  tabLabel: {
    ...Typography.tabLabel,
    width: '100%',
    minWidth: 0,
    flexShrink: 1,
    textAlign: 'center',
  },
});
