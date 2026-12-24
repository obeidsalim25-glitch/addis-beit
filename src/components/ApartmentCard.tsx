import { Image } from 'expo-image';
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';

import { AnimatedHeartButton } from '@/components/AnimatedPrimitives';
import {
  BathIcon,
  BedIcon,
  GuestsIcon,
  HeartIcon,
  KeyIcon,
  LocationIcon,
} from '@/components/Icons';
import { ListingLanguageIndicator } from '@/components/ListingLanguageIndicator';
import { SafeText as Text } from '@/components/SafeText';
import {
  FontFamilies,
  Palette,
  Radii,
  Spacing,
  Typography,
} from '@/constants/theme';
import { useLanguage } from '@/context/LanguageContext';
import { useSaved } from '@/context/SavedContext';
import { findApartmentById, type Apartment } from '@/data/apartments';
import { hapticSelection } from '@/utils/haptics';
import { getNeighborhoodLabel } from '@/utils/neighborhoodLabels';
import { getLocalizedListingText } from '@/utils/listingText';

const CARD_IMAGE_ASPECT_RATIO = 1.82;
const CARD_NON_IMAGE_HEIGHT = 132;

interface ApartmentCardProps {
  apartment: Apartment;
  width: number;
  onPress: (apartment: Apartment) => void;
  uniformHeight?: boolean;
}

export function ApartmentCard({
  apartment,
  width,
  onPress,
  uniformHeight = false,
}: ApartmentCardProps) {
  const { language, t, rowDirection, textAlign, writingDirection } = useLanguage();
  const { isSaved, isSaving, toggleSaved } = useSaved();
  const saved = isSaved(apartment.id);
  const saving = isSaving(apartment.id);
  const canSave = Boolean(apartment.ownerId) || Boolean(findApartmentById(apartment.id));
  const [saveError, setSaveError] = useState(false);
  const [activePhotoIndex, setActivePhotoIndex] = useState(0);
  const subarea = apartment.neighborhoodName?.trim();
  const normalizeLocation = (value: string) =>
    value.toLowerCase().replace(/[\s_-]+/g, '');
  const normalizedSubarea = subarea ? normalizeLocation(subarea) : '';
  const canonicalNeighborhoodKey =
    ['fiyalbet', 'feyelbet', 'فيالبيت'].includes(normalizedSubarea)
      ? 'fiyalBet'
      : apartment.neighborhood;
  const canonicalNeighborhood = getNeighborhoodLabel(
    canonicalNeighborhoodKey,
    language,
    t.neighborhoods[canonicalNeighborhoodKey],
  );
  const isCanonicalNeighborhood = [
    canonicalNeighborhoodKey,
    canonicalNeighborhood,
    t.neighborhoods[canonicalNeighborhoodKey],
  ].some((label) => normalizeLocation(label) === normalizedSubarea);
  const isAlreadyQualified =
    Boolean(subarea) &&
    normalizedSubarea.endsWith(normalizeLocation(canonicalNeighborhood));
  const locationLabel =
    subarea && !isCanonicalNeighborhood
      ? isAlreadyQualified
        ? subarea
        : `${subarea} · ${canonicalNeighborhood}`
      : canonicalNeighborhood;
  const localizedTitle = getLocalizedListingText(apartment, 'title', language);
  const priceSuffixLabel = t.card.perNight
    .replace(/^\s*\/\s*/, '')
    .trim()
    .replace(/^([a-z])/, (letter) => letter.toUpperCase());
  const gallery = apartment.heroGallery.length > 0
    ? apartment.heroGallery
    : [apartment.image];
  const galleryImageWidth = Math.max(1, width - 16);
  const cardHeight = uniformHeight
    ? Math.ceil(galleryImageWidth / CARD_IMAGE_ASPECT_RATIO + CARD_NON_IMAGE_HEIGHT)
    : undefined;

  const scale = useSharedValue(1);
  const animatedCardStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.get() }],
  }));

  const handlePressIn = () => {
    scale.set(withSpring(0.975, { damping: 18, stiffness: 260 }));
  };

  const handlePressOut = () => {
    scale.set(withSpring(1, { damping: 16, stiffness: 240 }));
  };

  return (
    <Animated.View
      style={[
        { width },
        cardHeight !== undefined ? { height: cardHeight } : null,
        animatedCardStyle,
      ]}>
      <View style={[styles.card, cardHeight !== undefined ? styles.fixedHeightCard : null]}>
        <Pressable
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          onPress={() => {
            hapticSelection();
            onPress(apartment);
          }}
          style={[
            styles.cardContent,
            cardHeight !== undefined ? styles.fixedHeightCardContent : null,
          ]}>
          <View style={styles.photoWrapper}>
            <ScrollView
              horizontal
              nestedScrollEnabled
              pagingEnabled
              directionalLockEnabled
              scrollEnabled={gallery.length > 1}
              showsHorizontalScrollIndicator={false}
              style={styles.photoGallery}
              onMomentumScrollEnd={(event) => {
                const nextIndex = Math.round(
                  event.nativeEvent.contentOffset.x / galleryImageWidth,
                );
                setActivePhotoIndex(Math.max(0, Math.min(gallery.length - 1, nextIndex)));
              }}>
              {gallery.map((image, index) => (
                <Image
                  key={`${apartment.id}-photo-${index}`}
                  source={image}
                  style={[styles.galleryImage, { width: galleryImageWidth }]}
                  contentFit="cover"
                  transition={200}
                />
              ))}
            </ScrollView>
            {gallery.length > 1 ? (
              <View pointerEvents="none" style={styles.galleryCount}>
                <Text style={styles.galleryCountText}>
                  {activePhotoIndex + 1} / {gallery.length}
                </Text>
              </View>
            ) : null}
          </View>

          <View style={[styles.body, cardHeight !== undefined ? styles.fixedHeightBody : null]}>
            <View
              style={[
                styles.headerBlock,
                cardHeight !== undefined ? styles.fixedHeightHeaderBlock : null,
              ]}>
              <View style={styles.cardHeader}>
                <View style={[styles.titlePriceRow, { flexDirection: rowDirection }]}>
                  <Text
                    numberOfLines={1}
                    ellipsizeMode="tail"
                    style={[styles.title, { textAlign, writingDirection }]}>
                    {localizedTitle.text}
                  </Text>
                  <ListingLanguageIndicator language={localizedTitle.originalLanguage} />
                  <Text
                    numberOfLines={1}
                    style={[styles.priceSuffix, { textAlign, writingDirection }]}>
                    {priceSuffixLabel}
                  </Text>
                </View>

                <View
                  style={[styles.locationPriceRow, { flexDirection: rowDirection }]}>
                  <View style={[styles.locationRow, { flexDirection: rowDirection }]}>
                    <LocationIcon size={18} color={Palette.primary} />
                    <Text
                      numberOfLines={1}
                      ellipsizeMode="tail"
                      style={[styles.neighborhood, { textAlign, writingDirection }]}>
                      {locationLabel}
                    </Text>
                  </View>
                  <Text numberOfLines={1} style={styles.priceValue}>
                    ${apartment.pricePerNight}
                  </Text>
                </View>
              </View>
            </View>

            <View style={[styles.amenitiesRow, { flexDirection: rowDirection }]}>
              <View style={[styles.amenityPill, { flexDirection: rowDirection }]}>
                <BedIcon size={16} color={Palette.textSecondary} />
                <Text
                  numberOfLines={1}
                  ellipsizeMode="tail"
                  style={[styles.amenityText, { writingDirection }]}>
                  {t.card.beds(apartment.beds)}
                </Text>
              </View>

              <View style={[styles.amenityPill, { flexDirection: rowDirection }]}>
                <BathIcon size={16} color={Palette.textSecondary} />
                <Text
                  numberOfLines={1}
                  ellipsizeMode="tail"
                  style={[styles.amenityText, { writingDirection }]}>
                  {t.card.baths(apartment.baths)}
                </Text>
              </View>

              <View style={[styles.amenityPill, { flexDirection: rowDirection }]}>
                <GuestsIcon size={16} color={Palette.textSecondary} />
                <Text
                  numberOfLines={1}
                  ellipsizeMode="tail"
                  style={[styles.amenityText, { writingDirection }]}>
                  {t.card.guests(apartment.guests)}
                </Text>
              </View>
            </View>
          </View>
        </Pressable>

        <View
          pointerEvents="box-none"
          style={[styles.photoOverlayRow, { flexDirection: rowDirection }]}>
          {apartment.selfCheckIn ? (
            <View style={[styles.badge, { flexDirection: rowDirection }]}>
              <KeyIcon size={13} color={Palette.primary} />
              <Text style={[styles.badgeText, { writingDirection }]}>{t.card.selfCheckIn}</Text>
            </View>
          ) : (
            <View />
          )}

          <AnimatedHeartButton
            accessibilityLabel={
              !canSave
                ? t.savedScreen.unavailable
                : language === 'ar'
                ? saved
                  ? 'إزالة من المحفوظات'
                  : 'حفظ الشقة'
                : saved
                  ? 'Remove from saved'
                  : 'Save apartment'
            }
            disabled={!canSave || saving}
            onToggle={() => {
              if (!canSave || saving) return;
              setSaveError(false);
              void toggleSaved(apartment.id).catch((error: unknown) => {
                console.error('Unable to update saved listing.', error);
                setSaveError(true);
              });
            }}
            style={styles.favoriteButton}>
            <HeartIcon size={19} filled={saved} color={Palette.primary} />
          </AnimatedHeartButton>
        </View>

        {saveError ? (
          <Text style={[styles.saveError, { writingDirection }]}>
            {t.savedScreen.saveError}
          </Text>
        ) : null}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Palette.surface,
    borderRadius: Radii.card,
    paddingTop: Spacing.one,
    paddingBottom: 14,
    paddingHorizontal: 7,
    justifyContent: 'space-between',
    position: 'relative',
    borderWidth: 1,
    borderColor: Palette.border,
  },
  fixedHeightCard: {
    height: '100%',
  },
  cardContent: {
    gap: Spacing.md,
  },
  fixedHeightCardContent: {
    flex: 1,
  },
  cardPressed: {
    opacity: 0.94,
    transform: [{ scale: 0.99 }],
  },
  photoWrapper: {
    width: '100%',
    aspectRatio: CARD_IMAGE_ASPECT_RATIO,
    borderRadius: Radii.card,
    overflow: 'hidden',
    backgroundColor: Palette.surfaceMuted,
  },
  photoGallery: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  galleryImage: {
    height: '100%',
  },
  galleryCount: {
    position: 'absolute',
    right: 10,
    bottom: 10,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: Radii.pill,
    backgroundColor: 'rgba(0, 0, 0, 0.62)',
  },
  galleryCountText: {
    ...Typography.cardBadge,
    color: Palette.surface,
  },
  photoOverlayRow: {
    position: 'absolute',
    top: 7,
    left: 7,
    right: 7,
    aspectRatio: CARD_IMAGE_ASPECT_RATIO,
    paddingHorizontal: 11,
    paddingTop: 11,
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    zIndex: 1,
  },
  badge: {
    backgroundColor: Palette.surface,
    borderRadius: Radii.pill,
    paddingHorizontal: 9,
    paddingVertical: Spacing.xs,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    flexShrink: 1,
    maxWidth: '80%',
  },
  badgeText: {
    ...Typography.cardBadge,
    color: Palette.textPrimary,
    flexShrink: 1,
  },
  favoriteButton: {
    width: 36,
    height: 36,
    borderRadius: Radii.pill,
    backgroundColor: Palette.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveError: {
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.one,
    fontFamily: Typography.caption.fontFamily,
    fontSize: 12,
    lineHeight: 17,
    color: Palette.textSecondary,
  },
  body: {
    paddingHorizontal: 5,
    gap: Spacing.md,
  },
  fixedHeightBody: {
    flex: 1,
  },
  headerBlock: {
    gap: Spacing.half,
  },
  fixedHeightHeaderBlock: {
    flex: 1,
  },
  cardHeader: {
    width: '100%',
    gap: Spacing.one,
    minWidth: 0,
  },
  titlePriceRow: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.two,
    minWidth: 0,
  },
  locationPriceRow: {
    width: '100%',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: Spacing.two,
    minWidth: 0,
  },
  title: {
    ...Typography.cardTitle,
    color: Palette.textPrimary,
    fontFamily: FontFamilies.medium,
    fontWeight: '500',
    flex: 1,
    minWidth: 0,
    flexShrink: 1,
  },
  locationRow: {
    flex: 1,
    minWidth: 0,
    alignItems: 'center',
    gap: Spacing.one,
  },
  priceValue: {
    ...Typography.cardPriceValue,
    color: Palette.textPrimary,
    fontSize: 19,
    lineHeight: 23,
    flexShrink: 0,
  },
  priceSuffix: {
    ...Typography.cardPriceSuffix,
    color: Palette.textSecondary,
    flexShrink: 0,
    lineHeight: 17,
  },
  neighborhood: {
    ...Typography.cardNeighborhood,
    color: Palette.primary,
    fontSize: 13,
    lineHeight: 18,
    flexShrink: 1,
    minWidth: 0,
  },
  amenitiesRow: {
    gap: 8,
    alignItems: 'center',
  },
  amenityPill: {
    flex: 1,
    minHeight: 37,
    backgroundColor: Palette.surfaceMuted,
    borderRadius: Radii.xs,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingHorizontal: 6,
    paddingVertical: 6,
    minWidth: 0,
  },
  amenityText: {
    ...Typography.cardAmenity,
    color: Palette.textSecondary,
    flexShrink: 1,
    minWidth: 0,
  },
});
