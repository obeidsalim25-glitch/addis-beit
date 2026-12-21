import { Image } from 'expo-image';
import { type Href, useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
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
import type { HostPhotoCategory } from '@/context/HostContext';
import { useLanguage } from '@/context/LanguageContext';
import { DEMO_LISTING_IDS } from '@/data/listings';
import { supabase } from '@/lib/supabase';
import { getPhotoCategoryForImage } from '@/utils/photoCategories';

type PhotoCategoryKey = 'all' | HostPhotoCategory;

type PhotoEntry = {
  key: string;
  sectionTitle: string;
  category: HostPhotoCategory;
  source: { uri: string };
};

const PHOTO_CATEGORIES: HostPhotoCategory[] = [
  'livingRoom',
  'bedroom',
  'kitchen',
  'fullBathroom',
  'additionalPhotos',
];

function getCategoryFromSection(section?: string): PhotoCategoryKey {
  if (section === 'kitchenette' || section === 'kitchenAndDining' || section === 'diningArea') {
    return 'kitchen';
  }
  if (PHOTO_CATEGORIES.includes(section as HostPhotoCategory)) {
    return section as HostPhotoCategory;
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
  const { isRTL, t, rowDirection, textAlign, writingDirection } = useLanguage();
  const listingId = DEMO_LISTING_IDS[id] ?? id;

  const [activeCategory, setActiveCategory] = useState<PhotoCategoryKey>(() =>
    getCategoryFromSection(initialSection),
  );
  const [photoResult, setPhotoResult] = useState<{
    listingId: string;
    photos: PhotoEntry[];
  } | null>(null);
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [photoError, setPhotoError] = useState<{
    listingId: string;
    attempt: number;
  } | null>(null);
  const [viewerVisible, setViewerVisible] = useState(false);
  const [viewerIndex, setViewerIndex] = useState(0);
  const viewerListRef = useRef<FlatList<PhotoEntry> | null>(null);

  useEffect(() => {
    if (!listingId) return;
    let active = true;
    const loadPhotos = async () => {
      try {
        const { data, error } = await supabase
          .from('listings')
          .select('images, photo_categories')
          .eq('id', listingId)
          .in('status', ['active', 'listed'])
          .maybeSingle();
        if (error) throw error;
        if (!active) return;
        const categoryMap = data?.photo_categories ?? {};
        const photos = (data?.images ?? [])
          .filter((uri): uri is string => typeof uri === 'string' && uri.length > 0)
          .map((uri, index) => {
            const category =
              getPhotoCategoryForImage(categoryMap, uri) ?? 'additionalPhotos';
            return {
              key: `${listingId}-${index}`,
              category,
              sectionTitle: t.photoTour.sections[category],
              source: { uri },
            };
          });
        setPhotoResult({ listingId, photos });
        setPhotoError(null);
      } catch (error: unknown) {
        console.error('Unable to load uploaded listing photos.', error);
        if (active) setPhotoError({ listingId, attempt: loadAttempt });
      }
    };
    void loadPhotos();
    return () => {
      active = false;
    };
  }, [listingId, loadAttempt, t.photoTour.allPhotos, t.photoTour.sections]);

  const uploadedPhotos = useMemo(
    () => (photoResult?.listingId === listingId ? photoResult.photos : []),
    [listingId, photoResult],
  );
  const availableCategories = useMemo(
    () => PHOTO_CATEGORIES.filter((category) =>
      uploadedPhotos.some((photo) => photo.category === category),
    ),
    [uploadedPhotos],
  );
  const categories: { key: PhotoCategoryKey; title: string }[] = [
    { key: 'all', title: t.photoTour.allPhotos },
    ...availableCategories.map((category) => ({
      key: category as PhotoCategoryKey,
      title: t.photoTour.sections[category],
    })),
  ];
  const effectiveCategory =
    activeCategory !== 'all' &&
    availableCategories.includes(activeCategory as HostPhotoCategory)
      ? activeCategory
      : 'all';
  const selectedCategory = categories.find((category) => category.key === effectiveCategory);
  const photos = effectiveCategory === 'all'
    ? uploadedPhotos
    : uploadedPhotos.filter((photo) => photo.category === effectiveCategory);
  const isLoadingPhotos = photoResult?.listingId !== listingId && !(
    photoError?.listingId === listingId && photoError.attempt === loadAttempt
  );
  const hasPhotoError =
    photoError?.listingId === listingId && photoError.attempt === loadAttempt;
  const photoRows: PhotoEntry[][] = [];
  for (let index = 0; index < photos.length; index += 2) {
    photoRows.push(photos.slice(index, index + 2));
  }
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
  ) => (
    <Pressable
      key={photo.key}
      accessibilityRole="imagebutton"
      accessibilityLabel={photo.sectionTitle}
      onPress={() => openViewer(index)}
      style={({ pressed }) => [
        styles.photoCard,
        pressed && styles.pressed,
      ]}>
      <Image source={photo.source} style={styles.photoImage} contentFit="cover" />
      <Text style={[styles.photoCaption, { textAlign, writingDirection }]}>
        {photo.sectionTitle}
      </Text>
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
          { paddingBottom: Math.max(insets.bottom, Spacing.four) + 112 },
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
              const isSelected = category.key === effectiveCategory;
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
          </View>
        </View>

        {photos.length > 0 ? (
          <View style={styles.photoGrid}>
            {photoRows.map((row, rowIndex) => (
              <View
                key={`photo-row-${rowIndex}`}
                style={[styles.photoRow, { flexDirection: rowDirection }]}>
                {row.map((photo, columnIndex) =>
                  renderPhoto(photo, rowIndex * 2 + columnIndex),
                )}
              </View>
            ))}
          </View>
        ) : hasPhotoError ? (
          <View style={styles.emptyPhotos}>
            <Text style={[styles.emptyPhotosText, { textAlign, writingDirection }]}>
              {t.photoTour.loadError}
            </Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => setLoadAttempt((attempt) => attempt + 1)}
              style={({ pressed }) => [styles.retryButton, pressed && styles.pressed]}>
              <Text style={[styles.retryButtonText, { writingDirection }]}>
                {t.photoTour.retry}
              </Text>
            </Pressable>
          </View>
        ) : isLoadingPhotos ? (
          <ActivityIndicator color={Palette.primary} style={styles.emptyPhotos} />
        ) : (
          <Text style={[styles.emptyPhotosText, { textAlign, writingDirection }]}>
            {t.photoTour.emptyPhotos}
          </Text>
        )}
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
    gap: 10,
  },
  emptyPhotos: {
    alignItems: 'center',
    gap: 10,
    justifyContent: 'center',
    paddingVertical: 36,
  },
  emptyPhotosText: {
    color: Palette.textSecondary,
    fontFamily: FontFamilies.regular,
    fontSize: 14,
    lineHeight: 21,
    textAlign: 'center',
  },
  retryButton: {
    alignItems: 'center',
    backgroundColor: Palette.primary,
    borderRadius: Radii.pill,
    justifyContent: 'center',
    minHeight: 40,
    paddingHorizontal: 16,
  },
  retryButtonText: {
    color: Palette.textInverse,
    fontFamily: FontFamilies.medium,
    fontSize: 13,
    lineHeight: 18,
  },
  photoRow: {
    width: '100%',
    gap: 10,
  },
  photoCard: {
    flex: 1,
    minWidth: 0,
    overflow: 'hidden',
    borderRadius: 12,
  },
  photoImage: {
    width: '100%',
    aspectRatio: 4 / 3,
    backgroundColor: Palette.surfaceMuted,
    borderRadius: 12,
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
