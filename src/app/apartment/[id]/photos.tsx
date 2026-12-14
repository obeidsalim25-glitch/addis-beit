import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { type ComponentRef, useRef, useState } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackArrowIcon } from '@/components/DetailIcons';
import { SafeText as Text } from '@/components/SafeText';
import { FontFamilies, Palette, Radii, Shadows, Spacing } from '@/constants/theme';
import { useLanguage } from '@/context/LanguageContext';
import {
  PHOTO_TOUR_SECTIONS,
  PHOTO_TOUR_THUMBNAILS,
  type TourSection,
} from '@/data/apartments';

export default function PhotoTourScreen() {
  const { section: initialSection } = useLocalSearchParams<{ id: string; section?: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { language, isRTL, t, rowDirection, alignStart, textAlign, writingDirection } =
    useLanguage();

  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const [sectionOffsets, setSectionOffsets] = useState<Record<string, number>>({});

  const scrollToSection = (key: string) => {
    const mappedKey = key === 'kitchenette' ? 'kitchen' : key;
    const y = sectionOffsets[mappedKey];
    if (typeof y === 'number') {
      scrollRef.current?.scrollTo({ y: Math.max(0, y - 16), animated: true });
    }
  };

  const renderSectionPhotos = (section: TourSection) => {
    const photos = section.photos;
    const rows: React.ReactNode[] = [];
    let i = 0;

    while (i < photos.length) {
      rows.push(
        <Image
          key={`${section.key}-full-${i}`}
          source={photos[i]}
          style={styles.fullPhoto}
          contentFit="cover"
        />,
      );
      i += 1;

      if (i + 1 < photos.length) {
        rows.push(
          <View key={`${section.key}-pair-${i}`} style={[styles.pairRow, { flexDirection: rowDirection }]}>
            <Image source={photos[i]} style={styles.halfPhoto} contentFit="cover" />
            <Image source={photos[i + 1]} style={styles.halfPhoto} contentFit="cover" />
          </View>,
        );
        i += 2;
      }
    }
    return rows;
  };

  return (
    <View style={styles.screen}>
      <View style={[styles.topSafeArea, { paddingTop: insets.top }]}>
        <View style={[styles.header, { flexDirection: rowDirection }]}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Back"
            onPress={() => router.back()}
            style={({ pressed }) => [styles.backBtn, pressed && styles.pressed]}>
            <BackArrowIcon size={20} color={Palette.textPrimary} mirrored={isRTL} />
          </Pressable>

          <Text style={[styles.headerTitle, { writingDirection }]}>{t.photoTour.title}</Text>

          <View style={styles.headerSpacer} />
        </View>
        <View style={styles.headerDivider} />
      </View>

      <ScrollView
        ref={scrollRef}
        showsVerticalScrollIndicator={false}
        onLayout={() => {
          if (initialSection) {
            setTimeout(() => scrollToSection(initialSection), 120);
          }
        }}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom, Spacing.four) + 84 },
        ]}>
        {/* Horizontal room category strip */}
        <FlatList
          key={isRTL ? 'thumbs-rtl' : 'thumbs-ltr'}
          data={PHOTO_TOUR_THUMBNAILS}
          keyExtractor={(thumb) => thumb.key}
          horizontal
          inverted={isRTL}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.thumbsStrip}
          renderItem={({ item: thumb }) => (
            <Pressable
              onPress={() => scrollToSection(thumb.key)}
              style={({ pressed }) => [
                styles.thumbItem,
                { alignItems: alignStart },
                pressed && styles.pressed,
              ]}>
              <Image source={thumb.thumb} style={styles.thumbImage} contentFit="cover" />
              <Text style={[styles.thumbLabel, { textAlign, writingDirection }]}>
                {t.photoTour.sections[thumb.key]}
              </Text>
            </Pressable>
          )}
        />

        {/* Grouped room sections */}
        <View style={styles.sectionsStack}>
          {PHOTO_TOUR_SECTIONS.map((section) => (
            <View
              key={section.key}
              onLayout={(e) => {
                const y = e.nativeEvent.layout.y;
                setSectionOffsets((prev) => ({ ...prev, [section.key]: y }));
              }}
              style={[styles.sectionBlock, { alignItems: alignStart }]}>
              <View style={[styles.sectionTitleGroup, { alignItems: alignStart }]}>
                <Text style={[styles.sectionTitle, { textAlign, writingDirection }]}>
                  {t.photoTour.sections[section.key]}
                </Text>
                {section.subtitle ? (
                  <Text style={[styles.sectionSubtitle, { textAlign, writingDirection }]}>
                    {section.subtitle[language]}
                  </Text>
                ) : null}
              </View>

              <View style={styles.collageStack}>{renderSectionPhotos(section)}</View>
            </View>
          ))}
        </View>
      </ScrollView>

      <View
        style={[
          styles.floatingCtaWrap,
          { bottom: Math.max(insets.bottom, Spacing.three) + 8 },
        ]}>
        <Pressable
          accessibilityRole="button"
          onPress={() => router.back()}
          style={({ pressed }) => [styles.ctaButton, pressed && styles.pressed]}>
          <Text style={[styles.ctaText, { writingDirection }]}>
            {t.photoTour.checkAvailability}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Palette.surfaceAlt,
  },
  topSafeArea: {
    backgroundColor: Palette.surface,
  },
  header: {
    height: 64,
    paddingHorizontal: Spacing.base,
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: Radii.pill,
    backgroundColor: Palette.surfaceSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 16,
    lineHeight: 23,
    color: Palette.textPrimary,
    textAlign: 'center',
  },
  headerSpacer: {
    width: 40,
  },
  headerDivider: {
    height: 1,
    marginHorizontal: Spacing.base,
    backgroundColor: Palette.dividerLight,
  },
  scrollContent: {
    paddingTop: Spacing.three,
    gap: 28,
  },
  thumbsStrip: {
    paddingHorizontal: Spacing.base,
    gap: 12,
  },
  thumbItem: {
    width: 111,
    gap: 8,
  },
  thumbImage: {
    width: 111,
    height: 108,
    borderRadius: Radii.sm,
    backgroundColor: Palette.surfaceMuted,
  },
  thumbLabel: {
    fontFamily: FontFamilies.regular,
    fontSize: 14,
    lineHeight: 22,
    color: Palette.textSecondary,
  },
  sectionsStack: {
    paddingHorizontal: Spacing.base,
    gap: 32,
  },
  sectionBlock: {
    gap: Spacing.three,
    width: '100%',
  },
  sectionTitleGroup: {
    gap: 4,
  },
  sectionTitle: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 20,
    lineHeight: 24,
    color: Palette.textPrimary,
  },
  sectionSubtitle: {
    fontFamily: FontFamilies.regular,
    fontSize: 15,
    lineHeight: 22,
    color: Palette.textSecondary,
  },
  collageStack: {
    width: '100%',
    gap: 4,
  },
  fullPhoto: {
    width: '100%',
    height: 266,
    borderRadius: Radii.sm,
    backgroundColor: Palette.surfaceMuted,
  },
  pairRow: {
    gap: 4,
    width: '100%',
  },
  halfPhoto: {
    flex: 1,
    height: 132,
    borderRadius: Radii.sm,
    backgroundColor: Palette.surfaceMuted,
  },
  floatingCtaWrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  ctaButton: {
    backgroundColor: Palette.primary,
    borderRadius: Radii.md,
    paddingHorizontal: 20,
    paddingVertical: 14,
    ...Shadows.cta,
  },
  ctaText: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 15,
    lineHeight: 22,
    color: Palette.textInverse,
  },
  pressed: {
    opacity: 0.82,
  },
});
