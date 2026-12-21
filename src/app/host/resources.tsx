import { type Href, useRouter } from 'expo-router';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PressableScale } from '@/components/AnimatedPrimitives';
import { ChevronForwardIcon } from '@/components/DetailIcons';
import { SafeText as Text } from '@/components/SafeText';
import { SettingsHeader } from '@/components/SettingsHeader';
import { FontFamilies, Palette, Radii, Shadows, Spacing } from '@/constants/theme';
import { HOSTING_RESOURCES_COPY } from '@/data/hostingResourcesCopy';
import { hapticLight } from '@/utils/haptics';

export default function HostingResourcesScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const copy = HOSTING_RESOURCES_COPY;

  const openAction = (action: 'listings' | 'create') => {
    hapticLight();
    router.push((action === 'create' ? '/host/create' : '/host') as Href);
  };

  return (
    <View style={styles.screen}>
      <SettingsHeader
        fallbackHref="/host"
        rightSlot={
          <Text style={styles.headerBrand}>{copy.brand}</Text>
        }
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom, Spacing.four) + 16 },
        ]}>
        <View style={styles.content}>
          <View style={styles.heading}>
            <Text style={styles.title}>{copy.title}</Text>
            <Text style={styles.subtitle}>{copy.subtitle}</Text>
          </View>

          {copy.sections.map((section) => (
            <View key={section.title} style={styles.guideCard}>
              <Text style={styles.cardTitle}>{section.title}</Text>

              <View style={styles.points}>
                {section.points.map((point) => (
                  <View
                    key={point}
                    style={styles.pointRow}>
                    <View style={styles.pointMarker} />
                    <Text style={styles.pointText}>{point}</Text>
                  </View>
                ))}
              </View>

              <PressableScale
                accessibilityRole="button"
                onPress={() => openAction(section.action)}
                style={styles.guideAction}>
                <Text style={styles.guideActionText}>{section.actionLabel}</Text>
                <ChevronForwardIcon size={16} color={Palette.primary} />
              </PressableScale>
            </View>
          ))}

          <Pressable
            accessibilityRole="button"
            onPress={() => {
              hapticLight();
              router.push('/settings/contact' as Href);
            }}
            style={({ pressed }) => [
              styles.supportButton,
              pressed && styles.pressed,
            ]}>
            <Text style={styles.supportButtonText}>{copy.support}</Text>
            <ChevronForwardIcon size={18} color={Palette.textInverse} />
          </Pressable>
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
  headerBrand: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 16,
    lineHeight: 24,
    color: Palette.primary,
  },
  scrollContent: {
    alignItems: 'center',
    paddingHorizontal: Spacing.base,
    paddingTop: 24,
  },
  content: {
    width: '100%',
    maxWidth: 680,
    gap: 16,
  },
  heading: {
    gap: 6,
    marginBottom: 4,
  },
  title: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 26,
    lineHeight: 34,
    color: Palette.textPrimary,
  },
  subtitle: {
    fontFamily: FontFamilies.regular,
    fontSize: 14,
    lineHeight: 21,
    color: Palette.textSecondary,
  },
  guideCard: {
    backgroundColor: Palette.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: Palette.border,
    padding: 18,
    gap: 14,
    ...Shadows.card,
  },
  cardTitle: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 17,
    lineHeight: 24,
    color: Palette.textPrimary,
  },
  points: {
    gap: 12,
  },
  pointRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  pointMarker: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: Palette.primary,
    marginTop: 7,
    flexShrink: 0,
  },
  pointText: {
    flex: 1,
    minWidth: 0,
    fontFamily: FontFamilies.regular,
    fontSize: 14,
    lineHeight: 22,
    color: Palette.textSecondary,
  },
  guideAction: {
    flexDirection: 'row',
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingHorizontal: 14,
    borderRadius: Radii.xs,
    backgroundColor: Palette.primarySoft,
  },
  guideActionText: {
    flex: 1,
    fontFamily: FontFamilies.medium,
    fontSize: 14,
    lineHeight: 20,
    color: Palette.primary,
  },
  supportButton: {
    flexDirection: 'row',
    minHeight: 50,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingHorizontal: 18,
    borderRadius: Radii.xs,
    backgroundColor: Palette.primary,
  },
  supportButtonText: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 15,
    lineHeight: 22,
    color: Palette.textInverse,
  },
  pressed: {
    opacity: 0.82,
  },
});
