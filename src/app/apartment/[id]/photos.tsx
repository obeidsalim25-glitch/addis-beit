import { Image } from 'expo-image';
import { type Href, useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useRef, useState } from 'react';
import {
  FlatList,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackArrowIcon } from '@/components/DetailIcons';
import { SafeText as Text } from '@/components/SafeText';
import { FontFamilies, Palette, Radii, Spacing } from '@/constants/theme';
import { useLanguage } from '@/context/LanguageContext';
import { PHOTO_TOUR_SECTIONS, type TourSection } from '@/data/apartments';

type PhotoCategoryKey =
  | 'all'
  | 'bedroom'
  | 'livingRoom'
  | 'kitchenAndDining'
  | 'fullBathroom'
  | 'balcony'
  | 'additionalPhotos';

type PhotoEntry = {
  key: string;
  sectionTitle: string;
  source: TourSection['photos'][number];
};

const CATEGORY_SECTION_KEYS: Record<PhotoCategoryKey, TourSection['key'][] | null> = {
  all: null,
  bedroom: ['bedroom'],
  livingRoom: ['livingRoom'],
  kitchenAndDining: ['kitchen', 'diningArea'],
  fullBathroom: ['fullBathroom'],
  balcony: ['balcony', 'exterior'],
  additionalPhotos: ['additionalPhotos'],
};

function getCategoryFromSection(section?: string): PhotoCategoryKey {
  if (section === 'kitchenette' || section === 'kitchen' || section === 'diningArea') {
    return 'kitchenAndDining';
  }
  if (section === 'exterior' || section === 'balcony') return 'balcony';
  if (
    section === 'bedroom' ||
    section === 'livingRoom' ||
    section === 'fullBathroom' ||
    section === 'additionalPhotos'
  ) {
    return section;
  }
  return 'all';
}

export default function PhotoTourScreen() {
  const { id, section: initialSection } = useLocalSearchParams<{
    id: string;
    section?: string;
  }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const { language, isRTL, t, rowDirection, textAlign, writingDirection } = useLanguage();

  const [activeCategory, setActiveCategory] = useState<PhotoCategoryKey>(() =>
    getCategoryFromSection(initialSection),
  );
  const [viewerVisible, setViewerVisible] = useState(false);
  const [viewerIndex, setViewerIndex] = useState(0);
  const viewerListRef = useRef<FlatList<PhotoEntry> | null>(null);

  const categories: { key: PhotoCategoryKey; title: string }[] = [
    { key: 'all', title: t.photoTour.allPhotos },
    { key: 'bedroom', title: t.photoTour.sections.bedroom },
    { key: 'livingRoom', title: t.photoTour.sections.livingRoom },
    { key: 'kitchenAndDining', title: t.photoTour.kitchenAndDining },
    { key: 'fullBathroom', title: t.photoTour.sections.fullBathroom },
    { key: 'balcony', title: t.photoTour.sections.balcony },
    { key: 'additionalPhotos', title: t.photoTour.sections.additionalPhotos },
  ];
  const selectedCategory = categories.find((category) => category.key === activeCategory);
  const selectedSectionKeys = CATEGORY_SECTION_KEYS[activeCategory];
  const selectedSections = PHOTO_TOUR_SECTIONS.filter(
    (photoSection) =>
      selectedSectionKeys === null || selectedSectionKeys.includes(photoSection.key),
  );
  const photos: PhotoEntry[] = selectedSections.flatMap((photoSection) =>
    photoSection.photos.map((source, index) => ({
      key: `${photoSection.key}-${index}`,
      sectionTitle: t.photoTour.sections[photoSection.key],
      source,
    })),
  );
  const photoRows: PhotoEntry[][] = [];
  for (let index = 1; index < photos.length; index += 2) {
    photoRows.push(photos.slice(index, index + 2));
  }
  const subtitle =
    activeCategory === 'all'
      ? undefined
      : selectedSections.find((photoSection) => photoSection.subtitle)?.subtitle?.[language];
  const viewerPageHeight = Math.max(0, height - insets.top - insets.bottom - 56);

  const returnToListing = () => {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace(`/apartment/${id}` as Href);
  };

  const openViewer = (index: number) => {
    setViewerIndex(index);
    setViewerVisible(true);
  };

  const moveViewer = (direction: -1 | 1) => {
    const nextIndex = viewerIndex + direction;
    if (nextIndex < 0 || nextIndex >= photos.length) return;
    setViewerIndex(nextIndex);
    viewerListRef.current?.scrollToIndex({ index: nextIndex, animated: true });
  };

  const renderPhoto = (
    photo: PhotoEntry,
    index: number,
    size: 'featured' | 'grid' | 'wide',
  ) => (
    <Pressable
      key={photo.key}
      accessibilityRole="imagebutton"
      accessibilityLabel={photo.sectionTitle}
      onPress={() => openViewer(index)}
      style={({ pressed }) => [
        styles.photoCard,
        size === 'featured' && styles.featuredCard,
        size === 'grid' && styles.gridCard,
        size === 'wide' && styles.wideCard,
        pressed && styles.pressed,
      ]}>
      <Image
        source={photo.source}
        style={[
          styles.photoImage,
          size === 'featured' && styles.featuredImage,
          size === 'grid' && styles.gridImage,
          size === 'wide' && styles.wideImage,
        ]}
        contentFit="cover"
      />
      {activeCategory === 'all' ? (
        <Text style={[styles.photoCaption, { textAlign, writingDirection }]}>
          {photo.sectionTitle}
        </Text>
      ) : null}
    </Pressable>
  );

  return (
    <View style={styles.screen}>
      <View style={[styles.topSafeArea, { paddingTop: insets.top }]}>
        <View style={[styles.header, { flexDirection: rowDirection }]}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Back"
            onPress={returnToListing}
            style={({ pressed }) => [styles.backBtn, pressed && styles.pressed]}>
            <BackArrowIcon size={20} color={Palette.textPrimary} mirrored={isRTL} />
          </Pressable>

          <Text style={[styles.headerTitle, { writingDirection }]}>{t.photoTour.title}</Text>

          <View style={styles.headerSpacer} />
        </View>
        <View style={styles.headerDivider} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom, Spacing.four) + 84 },
        ]}>
        <View style={styles.categoryStrip}>
          <FlatList
            key={isRTL ? 'categories-rtl' : 'categories-ltr'}
            data={categories}
            keyExtractor={(category) => category.key}
            horizontal
            inverted={isRTL}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoryContent}
            renderItem={({ item: category }) => {
              const isSelected = category.key === activeCategory;
              return (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={category.title}
                  accessibilityState={{ selected: isSelected }}
                  onPress={() => setActiveCategory(category.key)}
                  style={({ pressed }) => [
                    styles.categoryTab,
                    pressed && styles.pressed,
                  ]}>
                  <Text
                    style={[
                      styles.categoryLabel,
                      isSelected && styles.categoryLabelSelected,
                      { writingDirection },
                    ]}>
                    {category.title}
                  </Text>
                  {isSelected ? <View style={styles.categoryIndicator} /> : null}
                </Pressable>
              );
            }}
          />
        </View>

        <View style={styles.galleryHeading}>
          <Text
            accessibilityRole="header"
            style={[styles.sectionTitle, { textAlign, writingDirection }]}>
            {selectedCategory?.title}
          </Text>
          <View style={[styles.galleryMeta, { flexDirection: rowDirection }]}>
            <Text style={[styles.photoCount, { writingDirection }]}>
              {t.photoTour.photoCount(photos.length)}
            </Text>
            {subtitle ? (
              <Text style={[styles.sectionSubtitle, { textAlign, writingDirection }]}>
                {subtitle}
              </Text>
            ) : null}
          </View>
        </View>

        {photos.length > 0 ? (
          <View style={styles.photoGrid}>
            {renderPhoto(photos[0], 0, 'featured')}
            {photoRows.map((row, rowIndex) => (
              <View
                key={`photo-row-${rowIndex}`}
                style={[styles.photoRow, { flexDirection: rowDirection }]}>
                {row.length === 1
                  ? renderPhoto(row[0], rowIndex * 2 + 1, 'wide')
                  : row.map((photo, columnIndex) =>
                      renderPhoto(photo, rowIndex * 2 + columnIndex + 1, 'grid'),
                    )}
              </View>
            ))}
          </View>
        ) : null}
      </ScrollView>

      <View
        style={[
          styles.floatingCtaWrap,
          { bottom: Math.max(insets.bottom, Spacing.three) + 8 },
        ]}>
        <Pressable
          accessibilityRole="button"
          onPress={returnToListing}
          style={({ pressed }) => [styles.ctaButton, pressed && styles.pressed]}>
          <Text style={[styles.ctaText, { writingDirection }]}>
            {t.photoTour.checkAvailability}
          </Text>
        </Pressable>
      </View>

      <Modal
        visible={viewerVisible}
        animationType="fade"
        presentationStyle="fullScreen"
        onRequestClose={() => setViewerVisible(false)}>
        <View
          style={[
            styles.viewer,
            { paddingTop: insets.top, paddingBottom: insets.bottom },
          ]}>
          <StatusBar style="light" />
          <View style={[styles.viewerHeader, { flexDirection: rowDirection }]}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Back"
              onPress={() => setViewerVisible(false)}
              style={({ pressed }) => [styles.viewerControl, pressed && styles.pressed]}>
              <BackArrowIcon size={20} color={Palette.textInverse} mirrored={isRTL} />
            </Pressable>
            <View style={[styles.viewerNavigation, { flexDirection: rowDirection }]}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t.photoTour.previousPhoto}
                accessibilityState={{ disabled: viewerIndex === 0 }}
                disabled={viewerIndex === 0}
                onPress={() => moveViewer(-1)}
                style={({ pressed }) => [
                  styles.viewerControl,
                  viewerIndex === 0 && styles.viewerControlDisabled,
                  pressed && styles.pressed,
                ]}>
                <BackArrowIcon size={20} color={Palette.textInverse} mirrored={isRTL} />
              </Pressable>
              <Text style={styles.viewerCounter}>
                {viewerIndex + 1} / {photos.length}
              </Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t.photoTour.nextPhoto}
                accessibilityState={{ disabled: viewerIndex === photos.length - 1 }}
                disabled={viewerIndex === photos.length - 1}
                onPress={() => moveViewer(1)}
                style={({ pressed }) => [
                  styles.viewerControl,
                  viewerIndex === photos.length - 1 && styles.viewerControlDisabled,
                  pressed && styles.pressed,
                ]}>
                <BackArrowIcon size={20} color={Palette.textInverse} mirrored={!isRTL} />
              </Pressable>
            </View>
          </View>

          <FlatList
            ref={viewerListRef}
            data={photos}
            style={styles.viewerList}
            horizontal
            pagingEnabled
            bounces={false}
            showsHorizontalScrollIndicator={false}
            initialScrollIndex={viewerIndex}
            getItemLayout={(_, index) => ({
              length: width,
              offset: width * index,
              index,
            })}
            keyExtractor={(photo) => photo.key}
            onMomentumScrollEnd={(event) => {
              const nextIndex = Math.round(event.nativeEvent.contentOffset.x / width);
              setViewerIndex(Math.max(0, Math.min(nextIndex, photos.length - 1)));
            }}
            renderItem={({ item }) => (
              <View style={[styles.viewerPage, { width, height: viewerPageHeight }]}>
                <Image source={item.source} style={styles.viewerImage} contentFit="contain" />
                <Text style={[styles.viewerCaption, { writingDirection }]}>
                  {item.sectionTitle}
                </Text>
              </View>
            )}
          />
        </View>
      </Modal>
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
    width: 48,
    height: 48,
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
    width: 48,
  },
  headerDivider: {
    height: 1,
    marginHorizontal: Spacing.base,
    backgroundColor: Palette.dividerLight,
  },
  scrollContent: {
    paddingHorizontal: Spacing.base,
    paddingTop: Spacing.three,
    gap: Spacing.four,
  },
  categoryStrip: {
    marginHorizontal: -Spacing.base,
  },
  categoryContent: {
    paddingHorizontal: Spacing.base,
    gap: 20,
  },
  categoryTab: {
    minHeight: 48,
    justifyContent: 'center',
    paddingHorizontal: 2,
  },
  categoryLabel: {
    fontFamily: FontFamilies.medium,
    fontSize: 14,
    lineHeight: 21,
    color: Palette.textSecondary,
  },
  categoryLabelSelected: {
    color: Palette.primary,
    fontFamily: FontFamilies.semiBold,
  },
  categoryIndicator: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 2,
    borderRadius: 1,
    backgroundColor: Palette.primary,
  },
  galleryHeading: {
    gap: 4,
  },
  sectionTitle: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 20,
    lineHeight: 27,
    color: Palette.textPrimary,
  },
  galleryMeta: {
    alignItems: 'center',
    gap: 10,
  },
  photoCount: {
    fontFamily: FontFamilies.regular,
    fontSize: 13,
    lineHeight: 19,
    color: Palette.textSecondary,
  },
  sectionSubtitle: {
    fontFamily: FontFamilies.regular,
    fontSize: 13,
    lineHeight: 19,
    color: Palette.textSecondary,
  },
  photoGrid: {
    gap: 12,
  },
  photoRow: {
    width: '100%',
    gap: 12,
  },
  photoCard: {
    overflow: 'hidden',
  },
  featuredCard: {
    width: '100%',
  },
  gridCard: {
    flex: 1,
  },
  wideCard: {
    width: '100%',
  },
  photoImage: {
    width: '100%',
    backgroundColor: Palette.surfaceMuted,
  },
  featuredImage: {
    height: 248,
    borderRadius: Radii.sm,
  },
  gridImage: {
    height: 156,
    borderRadius: Radii.sm,
  },
  wideImage: {
    height: 210,
    borderRadius: Radii.sm,
  },
  photoCaption: {
    paddingTop: 6,
    fontFamily: FontFamilies.regular,
    fontSize: 12,
    lineHeight: 18,
    color: Palette.textSecondary,
  },
  floatingCtaWrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  ctaButton: {
    minWidth: 240,
    alignItems: 'center',
    backgroundColor: Palette.primary,
    borderRadius: Radii.md,
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  ctaText: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 15,
    lineHeight: 22,
    color: Palette.textInverse,
  },
  viewer: {
    flex: 1,
    backgroundColor: '#000000',
  },
  viewerHeader: {
    height: 56,
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.base,
  },
  viewerNavigation: {
    alignItems: 'center',
    gap: 4,
  },
  viewerControl: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  viewerControlDisabled: {
    opacity: 0.35,
  },
  viewerCounter: {
    fontFamily: FontFamilies.medium,
    fontSize: 14,
    lineHeight: 20,
    color: Palette.textInverse,
  },
  viewerList: {
    flex: 1,
  },
  viewerPage: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  viewerImage: {
    width: '100%',
    flex: 1,
  },
  viewerCaption: {
    paddingTop: 12,
    paddingBottom: 16,
    fontFamily: FontFamilies.medium,
    fontSize: 14,
    lineHeight: 20,
    color: Palette.textInverse,
    textAlign: 'center',
  },
  pressed: {
    opacity: 0.82,
  },
});
