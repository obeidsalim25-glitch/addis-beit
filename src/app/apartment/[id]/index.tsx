import { Image } from 'expo-image';
import { type Href, useLocalSearchParams, useRouter } from 'expo-router';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
  type ViewProps,
  type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import { scheduleOnRN } from 'react-native-worklets';

import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { AnimatedHeartButton, PressableScale } from '@/components/AnimatedPrimitives';
import { SafeText as Text } from '@/components/SafeText';
import { ListingStatus } from '@/components/ListingStatus';
import { NeighborhoodMap } from '@/components/NeighborhoodMap';
import { AboutSpaceModal } from '@/components/booking/AboutSpaceModal';
import {
  type BookingDate,
  calculatePriceBreakdown,
  computeNights,
  DateRangeCalendar,
  formatShortDate,
  parseBookingDate,
  serializeBookingDate,
} from '@/components/booking/DateRangeCalendar';
import { PriceDetailsModal } from '@/components/booking/PriceDetailsModal';
import { LeaveReviewModal } from '@/components/reviews/LeaveReviewModal';
import { ListingLanguageIndicator } from '@/components/ListingLanguageIndicator';
import {
  BackArrowIcon,
  CalendarOutlineIcon,
  CheckCircleIcon,
  CctvIcon,
  ClockIcon,
  DeskIcon,
  HeartOutlineIcon,
  HomeSmallIcon,
  IdCardIcon,
  KeypadIcon,
  KitchenIcon,
  ListingAmenityIcon,
  NoSmokingIcon,
  ParkingIcon,
  PowerLgIcon,
  ShieldIcon,
  StarIcon,
  WasherIcon,
  WaterIcon,
  WifiIcon,
} from '@/components/DetailIcons';
import {
  FontFamilies,
  Palette,
  Radii,
  Shadows,
  Spacing,
  Typography,
} from '@/constants/theme';
import { useLanguage } from '@/context/LanguageContext';
import { useSaved } from '@/context/SavedContext';
import { useAuthGate } from '@/context/AuthGateContext';
import { useUser } from '@/context/UserContext';
import { findApartmentById, getApartmentById } from '@/data/apartments';
import { getLocalizedListingText } from '@/utils/listingText';
import {
  type ListingReview,
  type ListingReviewRating,
  loadListingReviews,
  saveListingReviews,
} from '@/data/reviews';
import { SETTINGS_COPY } from '@/data/settingsCopy';
import { hapticLight } from '@/utils/haptics';
import { useMapScrollLock } from '@/hooks/useMapScrollLock';
import { useApartmentListing } from '@/hooks/useApartmentListing';
import { localizeAmenityLabel } from '@/utils/amenityLocalization';
import { getDistanceToBoleAirport } from '@/utils/distance';
import { hasStandardRule } from '@/utils/houseRules';

function HeroPaginationDot({
  active,
  activeWidth,
}: {
  active: boolean;
  activeWidth: number;
}) {
  const animStyle = useAnimatedStyle(() => ({
    width: withTiming(active ? activeWidth : 8, { duration: 240 }),
    opacity: withTiming(active ? 1 : 0.45, { duration: 220 }),
  }));

  return <Animated.View style={[styles.heroIndicatorSeg, animStyle]} />;
}

export default function ApartmentDetailScreen() {
  const params = useLocalSearchParams<{
    id: string;
    checkIn?: string;
    checkOut?: string;
    adults?: string;
    children?: string;
    infants?: string;
  }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width: screenWidth } = useWindowDimensions();
  const { language, isRTL, t, rowDirection, alignStart, textAlign, writingDirection } =
    useLanguage();
  const { profile } = useUser();
  const { showAuthGate } = useAuthGate();
  const { isSaved, isSaving, toggleSaved } = useSaved();

  const {
    apartment: loadedApartment,
    loading: remoteListingLoading,
    error: remoteListingError,
    retry: retryRemoteListing,
  } = useApartmentListing(params.id);
  const listingCopy = SETTINGS_COPY[language].listings;
  const apartment = loadedApartment ?? getApartmentById(undefined);
  const localizedTitle = getLocalizedListingText(
    apartment,
    'title',
    language,
    apartment.fullTitle[language],
  );
  const localizedDescription = getLocalizedListingText(
    apartment,
    'description',
    language,
  );
  const airportDistance =
    apartment.hasSavedCoordinates === false
      ? null
      : getDistanceToBoleAirport(apartment.latitude, apartment.longitude);
  const airportDistanceLabel = airportDistance
    ? t.details.airportDriveEstimate(
        airportDistance.distanceKm.toFixed(1),
        airportDistance.estimatedMinutes,
      )
    : undefined;
  const saved = isSaved(apartment.id);
  const canSave = Boolean(apartment.ownerId) || Boolean(findApartmentById(apartment.id));
  const saving = isSaving(apartment.id);
  const [savedActionError, setSavedActionError] = useState(false);

  const heroGalleryKey = `${apartment.id}-${apartment.heroGallery.length}-${isRTL ? 'rtl' : 'ltr'}`;
  const [heroGalleryState, setHeroGalleryState] = useState(() => ({
    key: heroGalleryKey,
    index: 0,
  }));
  const heroIndex =
    heroGalleryState.key === heroGalleryKey ? heroGalleryState.index : 0;
  const maxGalleryIndex = apartment.heroGallery.length - 1;
  const galleryOffset = isRTL
    ? -(maxGalleryIndex - heroIndex) * screenWidth
    : -heroIndex * screenWidth;
  const galleryWidth = useSharedValue(screenWidth);
  const galleryOffsetX = useSharedValue(galleryOffset);
  const galleryStartX = useSharedValue(galleryOffset);
  const reduceMotion = useReducedMotion();
  const galleryPointer = useRef<{
    startX: number;
    startY: number;
    lastX: number;
    lastTime: number;
    velocityX: number;
    active: boolean;
  } | null>(null);
  const ignoreGalleryPress = useRef(false);
  const commitHeroGalleryIndex = useCallback(
    (index: number) => setHeroGalleryState({ key: heroGalleryKey, index }),
    [heroGalleryKey],
  );
  const galleryTrackStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: galleryOffsetX.get() }],
  }));
  const galleryGesture = usePanGesture({
    activeOffsetX: [-10, 10],
    failOffsetY: [-10, 10],
    activeCursor: 'grabbing',
    onActivate: () => {
      galleryStartX.set(galleryOffsetX.get());
    },
    onUpdate: (event) => {
      const width = galleryWidth.get();
      const minOffset = -width * maxGalleryIndex;
      const nextOffset = galleryStartX.get() + event.translationX;
      galleryOffsetX.set(
        nextOffset > 0
          ? nextOffset * 0.25
          : nextOffset < minOffset
            ? minOffset + (nextOffset - minOffset) * 0.25
            : nextOffset,
      );
    },
    onDeactivate: (event) => {
      const width = galleryWidth.get();
      const projectedTranslation = event.translationX + event.velocityX * 0.18;
      const passedDistance = Math.abs(event.translationX) >= width * 0.2;
      const passedVelocity = Math.abs(event.velocityX) >= 550;
      let nextIndex = heroIndex;

      if (!event.canceled && (passedDistance || passedVelocity)) {
        const logicalDirection = isRTL ? -1 : 1;
        const physicalDirection = projectedTranslation < 0 ? 1 : -1;
        nextIndex = Math.max(
          0,
          Math.min(maxGalleryIndex, heroIndex + physicalDirection * logicalDirection),
        );
      }

      const nextOffset = isRTL
        ? -(maxGalleryIndex - nextIndex) * width
        : -nextIndex * width;
      galleryOffsetX.set(
        reduceMotion
          ? nextOffset
          : withSpring(nextOffset, {
              duration: 400,
              dampingRatio: 0.8,
              velocity: event.velocityX,
            }),
      );

      if (nextIndex !== heroIndex) {
        scheduleOnRN(commitHeroGalleryIndex, nextIndex);
      }
    },
  });
  const onGalleryPointerDown: NonNullable<ViewProps['onPointerDown']> = (event) => {
    ignoreGalleryPress.current = false;
    if (
      event.nativeEvent.pointerType === 'mouse' &&
      event.nativeEvent.button !== 0
    ) {
      galleryPointer.current = null;
      return;
    }

    const pointerTarget = event.currentTarget;
    if (
      event.isTrusted &&
      typeof pointerTarget === 'object' &&
      pointerTarget !== null &&
      'setPointerCapture' in pointerTarget &&
      typeof pointerTarget.setPointerCapture === 'function'
    ) {
      pointerTarget.setPointerCapture(event.nativeEvent.pointerId);
    }

    const { pageX, pageY } = event.nativeEvent;
    galleryPointer.current = {
      startX: pageX,
      startY: pageY,
      lastX: pageX,
      lastTime: event.timeStamp,
      velocityX: 0,
      active: false,
    };
  };
  const onGalleryPointerMove: NonNullable<ViewProps['onPointerMove']> = (event) => {
    const pointer = galleryPointer.current;
    if (!pointer) return;

    const { pageX, pageY } = event.nativeEvent;
    const deltaX = pageX - pointer.startX;
    const deltaY = pageY - pointer.startY;
    const elapsed = event.timeStamp - pointer.lastTime;
    if (elapsed > 0) {
      pointer.velocityX = ((pageX - pointer.lastX) / elapsed) * 1000;
    }
    pointer.lastX = pageX;
    pointer.lastTime = event.timeStamp;

    if (!pointer.active && Math.max(Math.abs(deltaX), Math.abs(deltaY)) >= 10) {
      ignoreGalleryPress.current = true;
      if (Math.abs(deltaY) > Math.abs(deltaX)) return;
      pointer.active = true;
      galleryStartX.set(galleryOffsetX.get());
    }
    if (!pointer.active) return;

    event.preventDefault();
    const width = galleryWidth.get();
    const minOffset = -width * maxGalleryIndex;
    const nextOffset = galleryStartX.get() + deltaX;
    galleryOffsetX.set(
      nextOffset > 0
        ? nextOffset * 0.25
        : nextOffset < minOffset
          ? minOffset + (nextOffset - minOffset) * 0.25
          : nextOffset,
    );
  };
  const onGalleryPointerUp: NonNullable<ViewProps['onPointerUp']> = (event) => {
    const pointer = galleryPointer.current;
    galleryPointer.current = null;
    if (!pointer?.active) return;

    const width = galleryWidth.get();
    const translationX = event.nativeEvent.pageX - pointer.startX;
    const elapsed = event.timeStamp - pointer.lastTime;
    const velocityX =
      elapsed > 0
        ? ((event.nativeEvent.pageX - pointer.lastX) / elapsed) * 1000
        : pointer.velocityX;
    const projectedTranslation = translationX + velocityX * 0.18;
    const passedDistance = Math.abs(translationX) >= width * 0.12;
    const passedVelocity = Math.abs(velocityX) >= 550;
    let nextIndex = heroIndex;

    if (passedDistance || passedVelocity) {
      const logicalDirection = isRTL ? -1 : 1;
      const physicalDirection = projectedTranslation < 0 ? 1 : -1;
      nextIndex = Math.max(
        0,
        Math.min(maxGalleryIndex, heroIndex + physicalDirection * logicalDirection),
      );
    }

    const nextOffset = isRTL
      ? -(maxGalleryIndex - nextIndex) * width
      : -nextIndex * width;
    galleryOffsetX.set(
      reduceMotion
        ? nextOffset
        : withSpring(nextOffset, {
            duration: 400,
            dampingRatio: 0.8,
            velocity: velocityX,
          }),
    );

    if (nextIndex !== heroIndex) commitHeroGalleryIndex(nextIndex);
  };
  const onGalleryPointerCancel: NonNullable<ViewProps['onPointerCancel']> = () => {
    const pointer = galleryPointer.current;
    galleryPointer.current = null;
    if (!pointer?.active) return;

    const width = galleryWidth.get();
    const offset = isRTL
      ? -(maxGalleryIndex - heroIndex) * width
      : -heroIndex * width;
    galleryOffsetX.set(
      reduceMotion
        ? offset
        : withSpring(offset, { duration: 400, dampingRatio: 0.8 }),
    );
  };
  const [aboutExpanded, setAboutExpanded] = useState(false);
  const hasExpandableAbout =
    apartment.aboutFull[language] !== apartment.aboutSummary[language];
  const [checkIn, setCheckIn] = useState<BookingDate | null>(() =>
    parseBookingDate(params.checkIn),
  );
  const [checkOut, setCheckOut] = useState<BookingDate | null>(() =>
    parseBookingDate(params.checkOut),
  );
  const [showAboutModal, setShowAboutModal] = useState(false);
  const [showPriceModal, setShowPriceModal] = useState(false);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [reviews, setReviews] = useState<ListingReview[]>([]);
  const [reviewsLoading, setReviewsLoading] = useState(true);
  const [reviewsLoadFailed, setReviewsLoadFailed] = useState(false);
  const [reviewLoadAttempt, setReviewLoadAttempt] = useState(0);
  const mapScrollLock = useMapScrollLock();

  useEffect(() => {
    if (!loadedApartment) return;
    let active = true;

    loadListingReviews(apartment.id)
      .then((loadedReviews) => {
        if (active) {
          setReviews(loadedReviews);
          setReviewsLoadFailed(false);
        }
      })
      .catch((error: unknown) => {
        console.error('Unable to load listing reviews.', error);
        if (active) setReviewsLoadFailed(true);
      })
      .finally(() => {
        if (active) setReviewsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [apartment.id, loadedApartment, reviewLoadAttempt]);

  const handleSubmitReview = useCallback(
    async (rating: ListingReviewRating, comment: string) => {
      const newReview: ListingReview = {
        id: String(Date.now()),
        rating,
        comment,
        createdAt: new Date().toISOString(),
      };
      const nextReviews = [newReview, ...reviews];

      await saveListingReviews(apartment.id, nextReviews);
      setReviews(nextReviews);
    },
    [apartment.id, reviews],
  );

  const reviewAverage =
    reviews.length > 0
      ? reviews.reduce((total, review) => total + review.rating, 0) / reviews.length
      : 0;
  const reviewBadgeText =
    reviews.length > 0
      ? t.details.reviewSummary(
          new Intl.NumberFormat('en-US', {
            minimumFractionDigits: 1,
            maximumFractionDigits: 1,
          }).format(reviewAverage),
          reviews.length,
        )
      : t.details.newApartmentBadge;

  const nights = computeNights(checkIn, checkOut);
  const pricing = calculatePriceBreakdown(
    apartment.pricePerNight,
    apartment.cleaningFee,
    nights,
  );
  const checkInText = checkIn
    ? formatShortDate(checkIn, t.details.months.shortNames)
    : null;
  const checkOutText = checkOut
    ? formatShortDate(checkOut, t.details.months.shortNames)
    : null;

  const handleOpenPhotos = (section?: string) => {
    const query = section ? `?section=${section}` : '';
    router.push(`/apartment/${apartment.id}/photos${query}` as Href);
  };

  const handleOpenCheckout = () => {
    hapticLight();
    if (!profile.isSignedIn) {
      showAuthGate('booking');
      return;
    }
    const qsParams = new URLSearchParams();
    if (checkIn) qsParams.set('checkIn', serializeBookingDate(checkIn));
    if (checkOut) qsParams.set('checkOut', serializeBookingDate(checkOut));
    if (params.adults) qsParams.set('adults', params.adults);
    if (params.children) qsParams.set('children', params.children);
    if (params.infants) qsParams.set('infants', params.infants);
    const qs = qsParams.toString();
    router.push(`/apartment/${apartment.id}/checkout${qs ? `?${qs}` : ''}` as Href);
  };

  const getAmenityIcon = (label: string) => {
    return <ListingAmenityIcon label={label} size={21} />;
  };

  const previewAmenities = apartment.amenities?.slice(0, 5);
  const amenityLeft = previewAmenities
    ? previewAmenities
        .map((label, index) => ({ key: `listing-${index}`, label, index }))
        .filter((item) => item.index % 2 === 0)
        .map(({ key, label }) => ({
          key,
          label:
            language === 'ar'
              ? localizeAmenityLabel(label, t.amenitiesModal.items)
              : label,
          icon: getAmenityIcon(label),
        }))
    : [
      { key: 'wifi', icon: <WifiIcon size={21} />, label: t.details.amenityLabels.wifi },
      { key: 'washer', icon: <WasherIcon size={21} />, label: t.details.amenityLabels.washer },
      { key: 'power', icon: <PowerLgIcon size={21} />, label: t.details.amenityLabels.backupPower },
      { key: 'guard', icon: <ShieldIcon size={21} />, label: t.details.amenityLabels.securityGuard },
    ];

  const amenityRight = previewAmenities
    ? previewAmenities
        .map((label, index) => ({ key: `listing-${index}`, label, index }))
        .filter((item) => item.index % 2 === 1)
        .map(({ key, label }) => ({
          key,
          label:
            language === 'ar'
              ? localizeAmenityLabel(label, t.amenitiesModal.items)
              : label,
          icon: getAmenityIcon(label),
        }))
    : [
      { key: 'kitchen', icon: <KitchenIcon size={21} />, label: t.details.amenityLabels.kitchen },
      { key: 'water', icon: <WaterIcon size={21} />, label: t.details.amenityLabels.hotWater },
      { key: 'parking', icon: <ParkingIcon size={21} />, label: t.details.amenityLabels.backupParking },
      { key: 'desk', icon: <DeskIcon size={21} />, label: t.details.amenityLabels.workspace },
    ];

  const selectedHouseRules = [
    {
      value: 'No smoking',
      key: 'noSmoking',
      icon: <NoSmokingIcon size={16} color={Palette.textSecondary} />,
      label: t.details.rules.noSmoking,
    },
    {
      value: 'No parties or events',
      key: 'noParties',
      icon: <CalendarOutlineIcon size={16} color={Palette.textSecondary} />,
      label: t.details.rules.noParties,
    },
    {
      value: 'Quiet hours after 10 PM',
      key: 'quietHours',
      icon: <ClockIcon size={16} color={Palette.textSecondary} />,
      label: t.details.rules.quietHours,
    },
  ]
    .filter((rule) => hasStandardRule(apartment.standardRules, rule.value))
    .map(({ key, icon, label }) => ({ key, icon, label }));

  const rules = [
    {
      key: 'checkIn',
      icon: <ClockIcon size={16} color={Palette.textSecondary} />,
      label: t.details.rules.checkIn,
    },
    ...selectedHouseRules,
    {
      key: 'id',
      icon: <IdCardIcon size={16} color={Palette.textSecondary} />,
      label: t.details.rules.idRequired,
    },
  ];

  const safetyDisclosures = [
    {
      key: 'outdoorCameras',
      enabled: apartment.safety?.outdoorCameras,
      icon: <CctvIcon size={16} color={Palette.textSecondary} />,
      label: t.details.rules.outdoorCameras,
      detail: apartment.safety?.outdoorCameraDetails.trim(),
    },
    {
      key: 'noiseMonitor',
      enabled: apartment.safety?.noiseMonitor,
      icon: <WifiIcon size={16} color={Palette.textSecondary} />,
      label: t.details.rules.noiseMonitor,
      detail: undefined,
    },
    {
      key: 'weapons',
      enabled: apartment.safety?.weapons,
      icon: <ShieldIcon size={16} color={Palette.textSecondary} />,
      label: t.details.rules.weapons,
      detail: undefined,
    },
  ].filter((disclosure) => disclosure.enabled);

  const galleryTrack = (
    <Animated.View
      onLayout={(event) => {
        const width = event.nativeEvent.layout.width / apartment.heroGallery.length;
        galleryWidth.set(width);
        galleryOffsetX.set(
          isRTL
            ? -(maxGalleryIndex - heroIndex) * width
            : -heroIndex * width,
        );
      }}
      {...(Platform.OS === 'web'
        ? {
            onPointerDown: onGalleryPointerDown,
            onPointerMove: onGalleryPointerMove,
            onPointerUp: onGalleryPointerUp,
            onPointerCancel: onGalleryPointerCancel,
          }
        : {})}
      style={[
        styles.heroGalleryTrack,
        {
          width: screenWidth * apartment.heroGallery.length,
          flexDirection: isRTL ? 'row-reverse' : 'row',
          ...(Platform.OS === 'web'
            ? { touchAction: 'pan-y', userSelect: 'none' }
            : {}),
        } as ViewStyle,
        galleryTrackStyle,
      ]}>
      {apartment.heroGallery.map((img, idx) => (
        <Pressable
          key={`hero-${idx}`}
          accessibilityRole="imagebutton"
          accessibilityLabel={`${t.details.showAllPhotos} ${idx + 1}`}
          onPress={() => {
            if (ignoreGalleryPress.current) {
              ignoreGalleryPress.current = false;
              return;
            }
            handleOpenPhotos();
          }}
          style={{ width: screenWidth, height: 375 }}>
          <Image
            source={img}
            style={styles.heroPhoto}
            contentFit="cover"
            draggable={false}
          />
        </Pressable>
      ))}
    </Animated.View>
  );

  if (!loadedApartment) {
    return (
      <ListingStatus
        loading={remoteListingLoading}
        error={remoteListingError}
        copy={listingCopy}
        onRetry={retryRemoteListing}
      />
    );
  }

  return (
    <View style={styles.screen}>
      <ScrollView
        scrollEnabled={mapScrollLock.scrollEnabled}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}>
        {/* 01 · Hero Gallery */}
        <View style={styles.heroContainer}>
          {Platform.OS === 'web' ? (
            galleryTrack
          ) : (
            <GestureDetector gesture={galleryGesture}>{galleryTrack}</GestureDetector>
          )}

          {/* Top Floating Navigation */}
          <View
            style={[
              styles.floatingNav,
              { top: insets.top + 12, flexDirection: rowDirection },
            ]}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Back"
              onPress={() => {
                if (router.canGoBack()) {
                  router.back();
                } else {
                  router.replace('/');
                }
              }}
              style={({ pressed }) => [styles.circleNavBtn, pressed && styles.pressed]}>
              <BackArrowIcon size={22} color={Palette.textPrimary} mirrored={isRTL} />
            </Pressable>

            <AnimatedHeartButton
              accessibilityLabel={
                canSave
                  ? saved
                    ? language === 'ar'
                      ? 'إزالة من المحفوظات'
                      : 'Remove from saved'
                    : language === 'ar'
                      ? 'حفظ الشقة'
                      : 'Save apartment'
                  : t.savedScreen.unavailable
              }
              disabled={!canSave || saving}
              onToggle={() => {
                if (!canSave || saving) return;
                setSavedActionError(false);
                void toggleSaved(apartment.id).catch((error: unknown) => {
                  console.error('Unable to update saved listing.', error);
                  setSavedActionError(true);
                });
              }}
              style={styles.circleNavBtn}>
              <HeartOutlineIcon size={22} filled={saved} color={Palette.textPrimary} />
            </AnimatedHeartButton>
          </View>

          {/* Photo Counter Pill & Show All Photos CTA */}
          <View style={[styles.heroControlsRow, { flexDirection: rowDirection }]}>
            <View style={styles.photoCounterPill}>
              <Text style={styles.photoCounterText}>
                {heroIndex + 1} / {apartment.heroGallery.length}
              </Text>
            </View>

            <PressableScale
              accessibilityRole="button"
              onPress={() => handleOpenPhotos()}
              style={styles.showAllPhotosBtn}>
              <Text style={[styles.showAllPhotosText, { writingDirection }]}>
                {t.details.showAllPhotos}
              </Text>
            </PressableScale>
          </View>

          {/* Segmented Gallery Indicator */}
          <View style={[styles.heroIndicatorRow, { flexDirection: rowDirection }]}>
            {apartment.heroGallery.map((_, idx) => {
              const segCount = apartment.heroGallery.length;
              const activeW = Math.max(24, screenWidth - 40 - (segCount - 1) * 12);
              return (
                <HeroPaginationDot
                  key={`dot-${idx}`}
                  active={idx === heroIndex}
                  activeWidth={activeW}
                />
              );
            })}
          </View>
        </View>

        {/* White Details Sheet */}
        <View style={styles.sheetBody}>
          {savedActionError ? (
            <Text style={[styles.savedActionError, { textAlign, writingDirection }]}>
              {t.savedScreen.saveError}
            </Text>
          ) : null}
          {/* 02 · Property Title & Specs */}
          <View style={[styles.titleSpecsSection, { alignItems: alignStart }]}>
            <Text style={[styles.neighborhoodLabel, { textAlign, writingDirection }]}>
              {apartment.neighborhoodName ?? t.neighborhoods[apartment.neighborhood]}
            </Text>
            <View
              style={[
                styles.localizedListingTitleRow,
                { flexDirection: rowDirection },
              ]}>
              <Text
                style={[
                  styles.detailTitle,
                  { flex: 1, textAlign, writingDirection },
                ]}>
                {localizedTitle.text}
              </Text>
              <ListingLanguageIndicator language={localizedTitle.originalLanguage} />
            </View>

            <View style={[styles.specsRow, { flexDirection: rowDirection }]}>
              {[
                t.details.guestsPill(apartment.guests),
                t.details.bedroomsPill(apartment.bedrooms),
                t.details.bedsPill(apartment.beds),
                t.details.bathsPill(apartment.baths),
              ].map((pill) => (
                <View key={pill} style={styles.specPill}>
                  <Text style={[styles.specPillText, { writingDirection }]}>{pill}</Text>
                </View>
              ))}
            </View>

            <View style={[styles.managedRow, { flexDirection: rowDirection }]}>
              <View style={styles.managedIconCircle}>
                <HomeSmallIcon size={16} color={Palette.primary} />
              </View>
              <Text style={[styles.managedText, { writingDirection }]}>
                {t.details.managedBy}
              </Text>
              <View style={[styles.verifiedHostPill, { flexDirection: rowDirection }]}>
                <CheckCircleIcon size={14} color={Palette.primary} />
                <Text style={[styles.verifiedHostText, { writingDirection }]}>
                  {t.details.verifiedHost}
                </Text>
              </View>
            </View>
          </View>

          <View style={styles.divider} />

          {/* 03 · Highlights */}
          {apartment.selfCheckIn || apartment.utilitiesReady || apartment.workReady ? (
            <>
              <View style={styles.highlightsList}>
                {apartment.selfCheckIn ? (
                  <View style={[styles.highlightRow, { flexDirection: rowDirection }]}>
                    <KeypadIcon size={24} color={Palette.primary} />
                    <View style={[styles.highlightCopy, { alignItems: alignStart }]}>
                      <Text style={[styles.highlightTitle, { textAlign, writingDirection }]}>
                        {t.details.highlights.selfCheckInTitle}
                      </Text>
                      <Text style={[styles.highlightDesc, { textAlign, writingDirection }]}>
                        {t.details.highlights.selfCheckInDesc}
                      </Text>
                    </View>
                  </View>
                ) : null}
                {apartment.utilitiesReady ? (
                  <View style={[styles.highlightRow, { flexDirection: rowDirection }]}>
                    <PowerLgIcon size={24} color={Palette.primary} />
                    <View style={[styles.highlightCopy, { alignItems: alignStart }]}>
                      <Text style={[styles.highlightTitle, { textAlign, writingDirection }]}>
                        {t.details.highlights.utilitiesTitle}
                      </Text>
                      <Text style={[styles.highlightDesc, { textAlign, writingDirection }]}>
                        {t.details.highlights.utilitiesDesc}
                      </Text>
                    </View>
                  </View>
                ) : null}
                {apartment.workReady ? (
                  <View style={[styles.highlightRow, { flexDirection: rowDirection }]}>
                    <DeskIcon size={24} color={Palette.primary} />
                    <View style={[styles.highlightCopy, { alignItems: alignStart }]}>
                      <Text style={[styles.highlightTitle, { textAlign, writingDirection }]}>
                        {t.details.highlights.workReadyTitle}
                      </Text>
                      <Text style={[styles.highlightDesc, { textAlign, writingDirection }]}>
                        {t.details.highlights.workReadyDesc}
                      </Text>
                    </View>
                  </View>
                ) : null}
              </View>
              <View style={styles.divider} />
            </>
          ) : null}

          {/* 04 · About This Space */}
          <View style={[styles.sectionStack, { alignItems: alignStart }]}>
            <View
              style={[
                styles.localizedSectionHeadingRow,
                { flexDirection: rowDirection },
              ]}>
              <Text style={[styles.sectionHeading, { textAlign, writingDirection }]}>
                {t.details.aboutTitle}
              </Text>
              <ListingLanguageIndicator
                language={localizedDescription.originalLanguage}
              />
            </View>
            <Text style={[styles.bodyText, { textAlign, writingDirection }]}>
              {aboutExpanded
                ? localizedDescription.text
                : apartment.aboutSummary[language]}
            </Text>
            {hasExpandableAbout ? (
              <Pressable
                accessibilityRole="button"
                onPress={() => {
                  hapticLight();
                  setAboutExpanded((prev) => !prev);
                }}
                style={({ pressed }) => [styles.outlineButton, pressed && styles.pressed]}>
                <Text style={[styles.outlineButtonText, { writingDirection }]}>
                  {aboutExpanded ? t.details.showLess : t.details.showMore}
                </Text>
              </Pressable>
            ) : null}
          </View>

          {/* 05 · Where You'll Sleep */}
          <View style={[styles.sectionStack, { alignItems: alignStart }]}>
            <Text style={[styles.sectionHeading, { textAlign, writingDirection }]}>
              {t.details.whereSleep}
            </Text>
            <View style={[styles.sleepRow, { flexDirection: rowDirection }]}>
              <Pressable
                onPress={() => handleOpenPhotos('bedroom')}
                style={({ pressed }) => [styles.sleepCard, pressed && styles.pressed]}>
                <Image
                  source={apartment.sleepRooms.bedroomImage}
                  style={styles.sleepPhoto}
                  contentFit="cover"
                />
                <View style={[styles.sleepMeta, { alignItems: alignStart }]}>
                  <Text style={[styles.sleepTitle, { textAlign, writingDirection }]}>
                    {t.details.bedroomTitle}
                  </Text>
                  <Text style={[styles.sleepDesc, { textAlign, writingDirection }]}>
                    {apartment.sleepRooms.bedroomDesc[language]}
                  </Text>
                </View>
              </Pressable>

              <Pressable
                onPress={() => handleOpenPhotos('livingRoom')}
                style={({ pressed }) => [styles.sleepCard, pressed && styles.pressed]}>
                <Image
                  source={apartment.sleepRooms.livingImage}
                  style={styles.sleepPhoto}
                  contentFit="cover"
                />
                <View style={[styles.sleepMeta, { alignItems: alignStart }]}>
                  <Text style={[styles.sleepTitle, { textAlign, writingDirection }]}>
                    {t.details.livingRoomTitle}
                  </Text>
                  <Text style={[styles.sleepDesc, { textAlign, writingDirection }]}>
                    {apartment.sleepRooms.livingDesc[language]}
                  </Text>
                </View>
              </Pressable>
            </View>
          </View>

          <View style={styles.divider} />

          {/* 06 · Amenities */}
          <View style={[styles.sectionStack, { alignItems: alignStart }]}>
            <Text style={[styles.sectionHeading, { textAlign, writingDirection }]}>
              {t.details.amenitiesTitle}
            </Text>

            {amenityLeft.length || amenityRight.length ? (
              <>
                <View style={[styles.amenitiesGrid, { flexDirection: rowDirection }]}>
                  <View style={styles.amenitiesCol}>
                    {amenityLeft.map((item) => (
                      <View
                        key={item.key}
                        style={[styles.amenityRow, { flexDirection: rowDirection }]}>
                        {item.icon}
                        <Text style={[styles.amenityLabel, { textAlign, writingDirection }]}>
                          {item.label}
                        </Text>
                      </View>
                    ))}
                  </View>

                  <View style={styles.amenitiesCol}>
                    {amenityRight.map((item) => (
                      <View
                        key={item.key}
                        style={[styles.amenityRow, { flexDirection: rowDirection }]}>
                        {item.icon}
                        <Text style={[styles.amenityLabel, { textAlign, writingDirection }]}>
                          {item.label}
                        </Text>
                      </View>
                    ))}
                  </View>
                </View>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => router.push(`/apartment/${apartment.id}/amenities` as Href)}
                  style={({ pressed }) => [styles.outlineButton, pressed && styles.pressed]}>
                  <Text style={[styles.outlineButtonText, { writingDirection }]}>
                    {t.details.showAllAmenities}
                  </Text>
                </Pressable>
              </>
            ) : (
              <Text style={[styles.amenityLabel, { textAlign, writingDirection }]}>
                {listingCopy.noAmenities}
              </Text>
            )}
          </View>

          <View style={styles.divider} />

          {/* 07 · Select Dates & Calendar */}
          <View style={styles.sectionStack}>
            <Text style={[styles.sectionHeading, { textAlign, writingDirection }]}>
              {t.details.selectDates}
            </Text>

            <DateRangeCalendar
              nightlyRate={apartment.pricePerNight}
              cleaningFee={apartment.cleaningFee}
              checkIn={checkIn}
              checkOut={checkOut}
              onChangeRange={(nextIn, nextOut) => {
                setCheckIn(nextIn);
                setCheckOut(nextOut);
              }}
            />
          </View>

          <View style={styles.divider} />

          {/* 08 · Where You'll Be */}
          <View style={[styles.sectionStack, { alignItems: alignStart }]}>
            <Text style={[styles.sectionHeading, { textAlign, writingDirection }]}>
              {t.details.locationTitle}
            </Text>
            <NeighborhoodMap
              neighborhood={apartment.neighborhood}
              latitude={apartment.latitude}
              longitude={apartment.longitude}
              airportDistanceLabel={airportDistanceLabel}
              title={`${apartment.neighborhoodName ?? t.neighborhoods[apartment.neighborhood]} · Addis Ababa`}
              subtitle={apartment.neighborhoodName ?? t.neighborhoods[apartment.neighborhood]}
              onMapGestureStart={mapScrollLock.onMapGestureStart}
              onMapGestureEnd={mapScrollLock.onMapGestureEnd}
            />
          </View>

          <View style={styles.divider} />

          {/* 09 · House Rules & Cancellation */}
          <View style={[styles.sectionStack, { alignItems: alignStart }]}>
            <Text style={[styles.sectionHeading, { textAlign, writingDirection }]}>
              {t.details.rulesTitle}
            </Text>

            <View style={styles.rulesList}>
              {rules.map((rule) => (
                <View
                  key={rule.key}
                  style={[styles.ruleRow, { flexDirection: rowDirection }]}>
                  <View style={styles.ruleIcon}>{rule.icon}</View>
                  <Text style={[styles.ruleText, { textAlign, writingDirection }]}>
                    {rule.label}
                  </Text>
                </View>
              ))}
            </View>

            {safetyDisclosures.length > 0 ? (
              <View style={styles.safetyDisclosures}>
                <Text style={[styles.safetyDisclosureTitle, { textAlign, writingDirection }]}>
                  {t.details.rules.safetyDisclosures}
                </Text>
                {safetyDisclosures.map((disclosure) => (
                  <View
                    key={disclosure.key}
                    style={[styles.safetyDisclosureRow, { flexDirection: rowDirection }]}>
                    <View style={styles.safetyDisclosureIcon}>{disclosure.icon}</View>
                    <View style={styles.safetyDisclosureCopy}>
                      <Text style={[styles.safetyDisclosureText, { textAlign, writingDirection }]}>
                        {disclosure.label}
                      </Text>
                      {disclosure.detail ? (
                        <Text
                          style={[
                            styles.safetyDisclosureDetail,
                            { textAlign, writingDirection },
                          ]}>
                          {disclosure.detail}
                        </Text>
                      ) : null}
                    </View>
                  </View>
                ))}
              </View>
            ) : null}

            <View style={[styles.cancellationCard, { flexDirection: rowDirection }]}>
              <View style={styles.cancellationIcon}>
                <ShieldIcon size={18} color={Palette.primary} />
              </View>
              <Text style={[styles.cancellationText, { textAlign, writingDirection }]}>
                <Text style={styles.cancellationLead}>{t.details.cancellationLead} </Text>
                {t.details.cancellationBanner}
              </Text>
            </View>
          </View>

          <View style={styles.divider} />

          {/* 10 · Reviews */}
          <View style={[styles.sectionStack, { alignItems: alignStart }]}>
            <View style={[styles.reviewsHeaderRow, { flexDirection: rowDirection }]}>
              <Text style={[styles.sectionHeading, { textAlign, writingDirection }]}>
                {t.details.reviewsTitle}
              </Text>
              <View style={[styles.newBadgePill, { flexDirection: rowDirection }]}>
                <StarIcon size={17} color={Palette.primary} filled={reviews.length > 0} />
                <Text style={[styles.newBadgeText, { writingDirection }]}>
                  {reviewBadgeText}
                </Text>
              </View>
            </View>

            <Text style={[styles.reviewsNote, { textAlign, writingDirection }]}>
              {t.details.reviewsNote}
            </Text>

            <Pressable
              accessibilityRole="button"
              accessibilityState={{ disabled: reviewsLoading || reviewsLoadFailed }}
              disabled={reviewsLoading || reviewsLoadFailed}
              onPress={() => setShowReviewModal(true)}
              style={[
                styles.leaveReviewButton,
                { flexDirection: rowDirection },
                (reviewsLoading || reviewsLoadFailed) && styles.leaveReviewButtonDisabled,
              ]}>
              <StarIcon size={17} color={Palette.primary} />
              <Text style={[styles.leaveReviewButtonText, { writingDirection }]}>
                {t.details.leaveReview}
              </Text>
            </Pressable>

            {reviewsLoading ? (
              <View style={[styles.reviewsLoadingRow, { flexDirection: rowDirection }]}>
                <ActivityIndicator size="small" color={Palette.primary} />
                <Text style={[styles.reviewsLoadingText, { writingDirection }]}>
                  {t.details.reviewsLoading}
                </Text>
              </View>
            ) : reviewsLoadFailed ? (
              <View style={styles.reviewsLoadError}>
                <Text style={[styles.reviewsLoadErrorText, { textAlign, writingDirection }]}>
                  {t.details.reviewLoadError}
                </Text>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => {
                    setReviewsLoading(true);
                    setReviewsLoadFailed(false);
                    setReviewLoadAttempt((attempt) => attempt + 1);
                  }}
                  style={styles.retryReviewsButton}>
                  <Text style={styles.retryReviewsText}>{t.details.retryReviews}</Text>
                </Pressable>
              </View>
            ) : reviews.length > 0 ? (
              <View style={styles.reviewList}>
                {reviews.map((review) => (
                  <View key={review.id} style={styles.reviewCard}>
                    <View style={[styles.reviewCardHeader, { flexDirection: rowDirection }]}>
                      <Text style={[styles.reviewAuthorText, { textAlign, writingDirection }]}>
                        {t.details.reviewAuthor}
                      </Text>
                      <View
                        style={[
                          styles.reviewCardStars,
                          { flexDirection: rowDirection },
                        ]}>
                        {Array.from({ length: 5 }, (_, index) => (
                          <StarIcon
                            key={index}
                            size={14}
                            color={index < review.rating ? Palette.primary : Palette.textMuted}
                            filled={index < review.rating}
                          />
                        ))}
                      </View>
                    </View>
                    {review.comment.length > 0 ? (
                      <Text style={[styles.reviewComment, { textAlign, writingDirection }]}>
                        {review.comment}
                      </Text>
                    ) : null}
                  </View>
                ))}
              </View>
            ) : (
              <View style={styles.emptyReviewCard}>
                <Text style={[styles.emptyReviewTitle, { writingDirection }]}>
                  {t.details.reviewsEmptyTitle}
                </Text>
                <Text style={[styles.emptyReviewSubtitle, { writingDirection }]}>
                  {t.details.reviewsEmptySubtitle}
                </Text>
              </View>
            )}
          </View>
        </View>
      </ScrollView>

      {/* Sticky Bottom Booking Bar */}
      <View
        style={[
          styles.stickyBar,
          {
            paddingBottom: Math.max(insets.bottom, Spacing.three),
            flexDirection: rowDirection,
          },
        ]}>
        <Pressable
          accessibilityRole="button"
          onPress={() => setShowPriceModal(true)}
          style={[styles.stickyPriceCol, { alignItems: alignStart }]}>
          <View style={[styles.stickyPriceLine, { flexDirection: rowDirection }]}>
            <Text style={styles.stickyPriceBold}>
              ${nights > 0 ? pricing.total : apartment.pricePerNight}
            </Text>
            <Text style={[styles.stickyPriceSuffix, { writingDirection }]}>
              {nights > 0 ? ` · ${t.details.nightsSelected(nights)}` : ` ${t.card.perNight}`}
            </Text>
          </View>
          <Text style={[styles.stickyDatesLink, { writingDirection }]}>
            {checkInText && checkOutText
              ? `${checkInText} – ${checkOutText}`
              : t.details.chooseDatesPrompt}
          </Text>
        </Pressable>

        <PressableScale
          accessibilityRole="button"
          onPress={handleOpenCheckout}
          style={styles.bookButton}>
          <Text style={[styles.bookButtonText, { writingDirection }]}>
            {t.details.reserveButton}
          </Text>
        </PressableScale>
      </View>

      <AboutSpaceModal
        visible={showAboutModal}
        onClose={() => setShowAboutModal(false)}
        title={t.details.aboutTitle}
        body={localizedDescription.text}
      />

      <PriceDetailsModal
        visible={showPriceModal}
        onClose={() => setShowPriceModal(false)}
        nightlyRate={apartment.pricePerNight}
        cleaningFee={apartment.cleaningFee}
        nights={nights}
      />

      <LeaveReviewModal
        visible={showReviewModal}
        onClose={() => setShowReviewModal(false)}
        onSubmit={handleSubmitReview}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Palette.surfaceAlt,
  },
  scrollContent: {
    paddingBottom: 24,
  },
  savedActionError: {
    fontFamily: FontFamilies.medium,
    fontSize: 13,
    lineHeight: 20,
    color: '#A12A2A',
    paddingBottom: Spacing.md,
  },
  heroContainer: {
    position: 'relative',
    height: 375,
    overflow: 'hidden',
    backgroundColor: Palette.surfaceMuted,
  },
  heroGalleryTrack: {
    height: '100%',
  },
  heroPhoto: {
    width: '100%',
    height: '100%',
  },
  floatingNav: {
    position: 'absolute',
    left: Spacing.base,
    right: Spacing.base,
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  circleNavBtn: {
    width: 44,
    height: 44,
    borderRadius: Radii.pill,
    backgroundColor: Palette.surface,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadows.card,
  },
  heroControlsRow: {
    position: 'absolute',
    bottom: 60,
    left: 20,
    right: 20,
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  photoCounterPill: {
    backgroundColor: 'rgba(24, 24, 27, 0.72)',
    borderRadius: Radii.pill,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  photoCounterText: {
    fontFamily: FontFamilies.medium,
    fontSize: 12,
    color: Palette.textInverse,
    writingDirection: 'ltr',
  },
  showAllPhotosBtn: {
    backgroundColor: 'rgba(255, 255, 255, 0.94)',
    borderRadius: Radii.pill,
    paddingHorizontal: 14,
    paddingVertical: 8,
    minHeight: 36,
    justifyContent: 'center',
    ...Shadows.card,
  },
  showAllPhotosText: {
    fontFamily: FontFamilies.medium,
    fontSize: 12,
    color: Palette.textPrimary,
  },
  heroIndicatorRow: {
    position: 'absolute',
    bottom: 44,
    left: 20,
    right: 20,
    flexDirection: 'row',
    gap: 4,
  },
  heroIndicatorSeg: {
    height: 3.5,
    borderRadius: 3,
    backgroundColor: Palette.surface,
  },
  heroIndicatorActive: {
    flex: 1,
  },
  heroIndicatorInactive: {
    width: 8,
    opacity: 0.45,
  },
  sheetBody: {
    marginTop: -28,
    backgroundColor: Palette.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: Spacing.base,
    paddingTop: 22,
    gap: Spacing.four,
  },
  titleSpecsSection: {
    gap: 14,
  },
  neighborhoodLabel: {
    fontFamily: FontFamilies.regular,
    fontSize: 12,
    lineHeight: 18,
    color: Palette.primary,
  },
  detailTitle: {
    ...Typography.detailTitle,
    color: Palette.textPrimary,
  },
  localizedListingTitleRow: {
    width: '100%',
    alignItems: 'center',
    gap: Spacing.two,
  },
  specsRow: {
    flexWrap: 'wrap',
    gap: 10,
  },
  specPill: {
    backgroundColor: Palette.surfaceSubtle,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  specPillText: {
    fontFamily: FontFamilies.regular,
    fontSize: 13,
    lineHeight: 17,
    color: Palette.primary,
  },
  managedRow: {
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 4,
  },
  verifiedHostPill: {
    backgroundColor: Palette.primarySoft,
    borderRadius: Radii.pill,
    paddingHorizontal: 12,
    paddingVertical: 6,
    alignItems: 'center',
    gap: 5,
  },
  verifiedHostText: {
    fontFamily: FontFamilies.medium,
    fontSize: 12,
    color: Palette.primary,
  },
  managedIconCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Palette.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  managedText: {
    fontFamily: FontFamilies.regular,
    fontSize: 13,
    lineHeight: 20,
    color: Palette.textSecondary,
  },
  divider: {
    height: 1,
    backgroundColor: Palette.border,
    width: '100%',
  },
  highlightsList: {
    gap: Spacing.three,
  },
  highlightRow: {
    alignItems: 'flex-start',
    gap: Spacing.md,
  },
  highlightCopy: {
    flex: 1,
    minWidth: 0,
    flexShrink: 1,
    gap: 2,
  },
  highlightTitle: {
    fontFamily: FontFamilies.medium,
    fontSize: 15,
    lineHeight: 22,
    color: Palette.textPrimary,
  },
  highlightDesc: {
    fontFamily: FontFamilies.regular,
    fontSize: 13,
    lineHeight: 20,
    color: Palette.textSecondary,
  },
  sectionStack: {
    gap: Spacing.three,
  },
  localizedSectionHeadingRow: {
    alignItems: 'center',
    gap: Spacing.two,
  },
  sectionHeading: {
    ...Typography.detailHeading,
    color: Palette.textPrimary,
  },
  bodyText: {
    ...Typography.body,
    color: Palette.textSecondary,
  },
  outlineButton: {
    width: '100%',
    minHeight: 48,
    paddingHorizontal: 18,
    paddingVertical: 13,
    borderRadius: Radii.sm,
    backgroundColor: Palette.surface,
    borderWidth: 1,
    borderColor: Palette.border,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadows.card,
  },
  outlineButtonText: {
    fontFamily: FontFamilies.medium,
    fontSize: 15,
    lineHeight: 22,
    color: Palette.primary,
  },
  sleepRow: {
    gap: 14,
    width: '100%',
  },
  sleepCard: {
    flex: 1,
    minWidth: 0,
    flexShrink: 1,
    gap: 12,
  },
  sleepPhoto: {
    width: '100%',
    height: 108,
    borderRadius: Radii.sm,
    backgroundColor: Palette.surfaceMuted,
  },
  sleepMeta: {
    gap: 2,
  },
  sleepTitle: {
    fontFamily: FontFamilies.medium,
    fontSize: 15,
    lineHeight: 22,
    color: Palette.textPrimary,
  },
  sleepDesc: {
    fontFamily: FontFamilies.regular,
    fontSize: 13,
    lineHeight: 20,
    color: Palette.textSecondary,
  },
  amenitiesGrid: {
    gap: Spacing.three,
    width: '100%',
  },
  amenitiesCol: {
    flex: 1,
    minWidth: 0,
    flexShrink: 1,
    gap: 20,
  },
  amenityRow: {
    alignItems: 'center',
    gap: 8,
  },
  amenityLabel: {
    fontFamily: FontFamilies.regular,
    fontSize: 13,
    lineHeight: 20,
    color: Palette.textPrimary,
    flex: 1,
    minWidth: 0,
    flexShrink: 1,
  },
  dateFieldsRow: {
    gap: 10,
    width: '100%',
  },
  dateFieldBox: {
    flex: 1,
    minWidth: 0,
    flexShrink: 1,
    height: 60,
    borderRadius: Radii.sm,
    borderWidth: 1,
    borderColor: Palette.border,
    paddingHorizontal: 13,
    justifyContent: 'center',
    gap: 4,
    backgroundColor: Palette.surface,
    ...Shadows.card,
  },
  dateFieldMicro: {
    fontFamily: FontFamilies.medium,
    fontSize: 10,
    lineHeight: 14,
    color: Palette.textSecondary,
  },
  dateFieldValue: {
    fontFamily: FontFamilies.medium,
    fontSize: 14,
    lineHeight: 20,
    color: Palette.primary,
  },
  calendarHint: {
    fontFamily: FontFamilies.regular,
    fontSize: 12,
    lineHeight: 17,
    color: Palette.textSecondary,
  },
  mapImage: {
    width: '100%',
    height: 161,
    borderRadius: Radii.card,
    backgroundColor: Palette.surfaceMuted,
  },
  locationNote: {
    fontFamily: FontFamilies.regular,
    fontSize: 13,
    lineHeight: 20,
    color: Palette.textSecondary,
  },
  rulesList: {
    gap: 12,
    width: '100%',
  },
  ruleRow: {
    alignItems: 'flex-start',
    gap: 12,
  },
  ruleIcon: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Palette.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ruleText: {
    fontFamily: FontFamilies.regular,
    fontSize: 13,
    lineHeight: 20,
    color: Palette.textPrimary,
    flex: 1,
    minWidth: 0,
    flexShrink: 1,
  },
  safetyDisclosures: {
    width: '100%',
    gap: 8,
    marginTop: 4,
  },
  safetyDisclosureTitle: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 12,
    lineHeight: 18,
    color: Palette.textSecondary,
  },
  safetyDisclosureRow: {
    alignItems: 'flex-start',
    gap: 8,
  },
  safetyDisclosureIcon: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: Palette.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  safetyDisclosureCopy: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  safetyDisclosureText: {
    fontFamily: FontFamilies.regular,
    fontSize: 12,
    lineHeight: 18,
    color: Palette.textPrimary,
  },
  safetyDisclosureDetail: {
    fontFamily: FontFamilies.regular,
    fontSize: 12,
    lineHeight: 18,
    color: Palette.textSecondary,
  },
  cancellationCard: {
    width: '100%',
    backgroundColor: Palette.surface,
    borderRadius: Radii.md,
    borderWidth: 1,
    borderColor: Palette.border,
    paddingHorizontal: 14,
    paddingVertical: 14,
    alignItems: 'flex-start',
    gap: 12,
  },
  cancellationIcon: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Palette.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancellationText: {
    fontFamily: FontFamilies.regular,
    fontSize: 14,
    lineHeight: 22,
    color: Palette.textPrimary,
    flex: 1,
    minWidth: 0,
    flexShrink: 1,
  },
  cancellationLead: {
    fontFamily: FontFamilies.semiBold,
    color: Palette.textPrimary,
  },
  reviewsHeaderRow: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  newBadgePill: {
    backgroundColor: Palette.primarySoft,
    borderRadius: Radii.pill,
    paddingHorizontal: 12,
    paddingVertical: 6,
    alignItems: 'center',
    gap: 5,
  },
  newBadgeText: {
    fontFamily: FontFamilies.medium,
    fontSize: 12,
    lineHeight: 18,
    color: Palette.textPrimary,
  },
  reviewsNote: {
    fontFamily: FontFamilies.regular,
    fontSize: 13,
    lineHeight: 21,
    color: Palette.textSecondary,
  },
  leaveReviewButton: {
    width: '100%',
    minHeight: 48,
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Palette.primary,
    backgroundColor: Palette.surface,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    ...Shadows.soft,
  },
  leaveReviewButtonDisabled: {
    opacity: 0.55,
  },
  leaveReviewButtonText: {
    fontFamily: FontFamilies.medium,
    fontSize: 14,
    lineHeight: 21,
    color: Palette.primary,
  },
  reviewsLoadingRow: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: Spacing.two,
  },
  reviewsLoadingText: {
    fontFamily: FontFamilies.regular,
    fontSize: 13,
    lineHeight: 20,
    color: Palette.textSecondary,
  },
  reviewsLoadError: {
    width: '100%',
    alignItems: 'center',
    gap: 4,
  },
  reviewsLoadErrorText: {
    fontFamily: FontFamilies.regular,
    fontSize: 13,
    lineHeight: 20,
    color: Palette.textSecondary,
  },
  retryReviewsButton: {
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.three,
  },
  retryReviewsText: {
    fontFamily: FontFamilies.medium,
    fontSize: 13,
    lineHeight: 20,
    color: Palette.primary,
    textDecorationLine: 'underline',
  },
  reviewList: {
    width: '100%',
    gap: Spacing.two,
  },
  reviewCard: {
    width: '100%',
    borderWidth: 1,
    borderColor: Palette.border,
    borderRadius: Radii.md,
    padding: Spacing.three,
    gap: Spacing.two,
    backgroundColor: Palette.surface,
    ...Shadows.card,
  },
  reviewCardHeader: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.two,
  },
  reviewAuthorText: {
    flexShrink: 1,
    fontFamily: FontFamilies.medium,
    fontSize: 13,
    lineHeight: 20,
    color: Palette.textPrimary,
  },
  reviewCardStars: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  reviewComment: {
    fontFamily: FontFamilies.regular,
    fontSize: 14,
    lineHeight: 22,
    color: Palette.textPrimary,
  },
  emptyReviewCard: {
    width: '100%',
    borderRadius: Radii.md,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: Palette.primary,
    paddingHorizontal: Spacing.three,
    paddingVertical: 23,
    alignItems: 'center',
    gap: 5,
    backgroundColor: Palette.surface,
    ...Shadows.card,
  },
  emptyReviewTitle: {
    fontFamily: FontFamilies.medium,
    fontSize: 14,
    lineHeight: 22,
    color: Palette.textPrimary,
    textAlign: 'center',
  },
  emptyReviewSubtitle: {
    fontFamily: FontFamilies.regular,
    fontSize: 12,
    lineHeight: 20,
    color: Palette.textSecondary,
    textAlign: 'center',
  },
  stickyBar: {
    height: 114,
    backgroundColor: Palette.surface,
    borderTopWidth: 1,
    borderTopColor: Palette.border,
    paddingHorizontal: Spacing.four,
    paddingTop: 14,
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.three,
    ...Shadows.navbar,
  },
  stickyPriceCol: {
    flex: 1,
    minWidth: 0,
    flexShrink: 1,
    gap: 3,
  },
  stickyPriceLine: {
    alignItems: 'baseline',
  },
  stickyPriceBold: {
    fontFamily: FontFamilies.bold,
    fontSize: 16,
    lineHeight: 24,
    color: Palette.textPrimary,
  },
  stickyPriceSuffix: {
    fontFamily: FontFamilies.regular,
    fontSize: 14,
    lineHeight: 22,
    color: Palette.textSecondary,
  },
  stickyDatesLink: {
    fontFamily: FontFamilies.regular,
    fontSize: 11,
    lineHeight: 15,
    color: Palette.textSecondary,
    textDecorationLine: 'underline',
  },
  bookButton: {
    minWidth: 128,
    minHeight: 48,
    paddingHorizontal: 22,
    paddingVertical: 13,
    borderRadius: Radii.md,
    backgroundColor: Palette.primary,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  bookButtonText: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 15,
    lineHeight: 22,
    color: Palette.textInverse,
  },
  pressed: {
    opacity: 0.82,
  },
});
