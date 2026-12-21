import React, { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { SettingsHeader } from '@/components/SettingsHeader';
import { SafeText as Text } from '@/components/SafeText';
import { FontFamilies, Palette, Spacing } from '@/constants/theme';
import { useLanguage } from '@/context/LanguageContext';
import { SETTINGS_COPY } from '@/data/settingsCopy';
import { hapticSelection } from '@/utils/haptics';

export default function PrivacyPolicyScreen() {
  const insets = useSafeAreaInsets();
  const { language, isRTL, rowDirection, textAlign, writingDirection } = useLanguage();
  const copy = SETTINGS_COPY[language].privacy;

  const [activeTabId, setActiveTabId] = useState(copy.tabs[0].id);
  const activeTab = copy.tabs.find((t) => t.id === activeTabId) ?? copy.tabs[0];

  return (
    <View style={styles.screen}>
      <SettingsHeader />

      <View style={styles.titleWrap}>
        <Text style={[styles.title, { textAlign, writingDirection }]}>{copy.title}</Text>
      </View>

      {/* 5 Interactive Policy Tabs (`1225:4468`) */}
      <View style={styles.tabsOuter}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={[styles.tabsContent, { flexDirection: rowDirection }]}>
          {copy.tabs.map((item, index) => {
            const isActive = item.id === activeTab.id;
            return (
              <Pressable
                key={item.id}
                accessibilityRole="tab"
                accessibilityState={{ selected: isActive }}
                onPress={() => {
                  hapticSelection();
                  setActiveTabId(item.id);
                }}
                style={[
                  styles.tabItem,
                  index === 0 &&
                    (isRTL ? styles.tabItemFirstRtl : styles.tabItemFirst),
                  index === copy.tabs.length - 1 &&
                    (isRTL ? styles.tabItemLastRtl : styles.tabItemLast),
                ]}>
                <Text
                  style={[
                    styles.tabText,
                    isActive && styles.tabTextActive,
                    { writingDirection },
                  ]}>
                  {item.label}
                </Text>
                <View style={[styles.tabIndicator, isActive && styles.tabIndicatorActive]} />
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.bodyScroll,
          { paddingBottom: Math.max(insets.bottom, Spacing.four) },
        ]}>
        <View style={[styles.headingRow, { flexDirection: rowDirection }]}>
          <Text style={styles.headingNum}>{activeTab.headingNumber}</Text>
          <Text style={[styles.sectionHeading, { textAlign, writingDirection }]}>
            {activeTab.headingTitle}
          </Text>
        </View>

        <View style={styles.paragraphsStack}>
          {activeTab.items.map((item) => (
            <View key={item.lead} style={styles.paragraphCard}>
              <Text style={[styles.paragraphLead, { textAlign, writingDirection }]}>
                {item.lead.trim()}
              </Text>
              <Text style={[styles.paragraphText, { textAlign, writingDirection }]}>
                {item.body.trim()}
              </Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Palette.surfaceAlt,
  },
  titleWrap: {
    paddingHorizontal: Spacing.base,
    paddingTop: 22,
    paddingBottom: 14,
  },
  title: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 28,
    lineHeight: 38,
    color: Palette.textPrimary,
  },
  tabsOuter: {
    borderBottomWidth: 1,
    borderBottomColor: Palette.border,
  },
  tabsContent: {
    paddingHorizontal: Spacing.base,
    gap: 8,
    alignItems: 'stretch',
  },
  tabItem: {
    flexShrink: 0,
    paddingHorizontal: 14,
    paddingTop: 12,
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  tabItemFirst: {
    paddingLeft: 0,
  },
  tabItemLast: {
    paddingRight: 0,
  },
  tabItemFirstRtl: {
    paddingRight: 0,
  },
  tabItemLastRtl: {
    paddingLeft: 0,
  },
  tabText: {
    fontFamily: FontFamilies.medium,
    fontSize: 13,
    lineHeight: 18,
    color: Palette.textSecondary,
    textAlign: 'center',
  },
  tabTextActive: {
    color: Palette.primary,
  },
  tabIndicator: {
    width: '100%',
    height: 3,
    borderTopLeftRadius: 2,
    borderTopRightRadius: 2,
    backgroundColor: 'transparent',
  },
  tabIndicatorActive: {
    backgroundColor: Palette.primary,
  },
  bodyScroll: {
    paddingHorizontal: Spacing.base,
    paddingTop: 20,
    gap: 18,
  },
  headingRow: {
    alignItems: 'flex-start',
    gap: 8,
  },
  sectionHeading: {
    flex: 1,
    fontFamily: FontFamilies.semiBold,
    fontSize: 17,
    lineHeight: 24,
    color: Palette.textPrimary,
  },
  headingNum: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 17,
    lineHeight: 24,
    color: Palette.primary,
  },
  paragraphsStack: {
    gap: 16,
  },
  paragraphCard: {
    gap: 4,
  },
  paragraphText: {
    fontFamily: FontFamilies.regular,
    fontSize: 14,
    lineHeight: 22,
    color: Palette.textSecondary,
  },
  paragraphLead: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 14,
    lineHeight: 21,
    color: Palette.textPrimary,
  },
});
