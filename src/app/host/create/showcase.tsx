import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { type Href, useLocalSearchParams, useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  Platform,
  ScrollView,
  StyleSheet,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import { scheduleOnRN } from 'react-native-worklets';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Path, Rect } from 'react-native-svg';

import { PressableScale } from '@/components/AnimatedPrimitives';
import { SafeText as Text } from '@/components/SafeText';
import {
  HostAmenityIcon,
  HostCheckbox,
  HostHeader,
  HostStepFooter,
} from '@/components/host/HostChrome';
import { FontFamilies, Palette, Radii, Shadows } from '@/constants/theme';
import {
  AMENITY_SECTIONS,
  type HostPhotoCategory,
  type HostListingPhoto,
  resolveHostListingPhotos,
  useHost,
} from '@/context/HostContext';
import { useLanguage } from '@/context/LanguageContext';
import { hapticLight } from '@/utils/haptics';

const SPACE_HERO = require('../../../../assets/images/apartments/kazanchis.png');

function DraggablePhotoCard({
  photo,
  index,
  total,
  photoLabel,
  coverLabel,
  onPromoteCover,
  onRemove,
  onMove,
  removeLabel,
}: {
  photo: Extract<HostListingPhoto, { kind: 'upload' }>;
  index: number;
  total: number;
  photoLabel: string;
  coverLabel: string;
  onPromoteCover: (photo: Extract<HostListingPhoto, { kind: 'upload' }>) => void;
  onRemove: (id: string) => void;
  onMove: (idx: number, delta: number) => void;
  removeLabel: string;
}) {
  const tx = useSharedValue(0);
  const ty = useSharedValue(0);
  const dragging = useSharedValue(0);
  const reduceMotion = useReducedMotion();
  const panGesture = usePanGesture({
    onActivate: () => {
      dragging.set(1);
    },
    onUpdate: (event) => {
      tx.set(event.translationX);
      ty.set(event.translationY);
    },
    onDeactivate: (event) => {
      let delta = 0;
      if (!event.canceled) {
        const direction = 1;
        if (Math.abs(event.translationX) >= Math.abs(event.translationY)) {
          if (event.translationX > 36) delta = direction;
          else if (event.translationX < -36) delta = -direction;
        } else if (event.translationY > 48) {
          delta = 2;
        } else if (event.translationY < -48) {
          delta = -2;
        }
        const nextIndex = Math.max(0, Math.min(total - 1, index + delta));
        if (delta !== 0 && nextIndex !== index) {
          scheduleOnRN(onMove, index, nextIndex - index);
        }
      }
      const settle = reduceMotion
        ? 0
        : withTiming(0, {
            duration: 180,
            easing: Easing.bezier(0.23, 1, 0.32, 1),
          });
      tx.set(settle);
      ty.set(settle);
      dragging.set(0);
    },
  });

  const animStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: tx.get() },
      { translateY: ty.get() },
    ],
    zIndex: dragging.get() ? 20 : 1,
  }));

  return (
    <GestureDetector gesture={panGesture}>
      <Animated.View style={[styles.photoCard, animStyle]}>
        <View style={styles.photoTile}>
          <PressableScale
            containerStyle={styles.photoTilePressableContainer}
            onPress={() => onPromoteCover(photo)}
            style={styles.photoTilePressable}>
            <Image
              source={photo.source}
              style={styles.photoTileImg}
              contentFit="cover"
            />
            {index === 0 ? (
              <View style={styles.coverBadge}>
                <Text style={styles.coverBadgeText}>
                  {coverLabel}
                </Text>
              </View>
            ) : (
              <View style={styles.indexBadge}>
                <Text style={styles.indexBadgeText}>{index + 1}</Text>
              </View>
            )}
          </PressableScale>
          <PressableScale
            accessibilityRole="button"
            accessibilityLabel={removeLabel}
            accessibilityHint="Removes this photo from your listing"
            hitSlop={4}
            onPress={() => onRemove(photo.id)}
            containerStyle={styles.photoRemoveButtonPosition}
            style={styles.photoRemoveButton}>
            <Svg width={14} height={14} viewBox="0 0 24 24" fill="none">
              <Path
                d="M6 6L18 18M18 6L6 18"
                stroke={Palette.textPrimary}
                strokeWidth={2}
                strokeLinecap="round"
              />
            </Svg>
          </PressableScale>
        </View>

        <View style={styles.photoMetaBar}>
          <View style={styles.roomTagPill}>
            <Text style={styles.roomTagText}>{photoLabel}</Text>
          </View>

          <View style={styles.dragGripBadge}>
            <Text style={styles.dragGripText}>⋮⋮</Text>
          </View>
        </View>
      </Animated.View>
    </GestureDetector>
  );
}

const PERSONALITY_OPTIONS: {
  key: string;
  icon: 'peaceful' | 'stylish' | 'family' | 'central' | 'spacious';
}[] = [
  { key: 'Peaceful', icon: 'peaceful' },
  { key: 'Stylish', icon: 'stylish' },
  { key: 'Family-friendly', icon: 'family' },
  { key: 'Central', icon: 'central' },
  { key: 'Spacious', icon: 'spacious' },
];

const NEIGHBORHOOD_HOOKS = ['Bole', 'Kazanchis', 'CMC', 'Old Airport'];
const WIFI_SPEED_PRESETS = [25, 50, 100, 200];

const TITLE_SUGGESTIONS = [
  'A furnished two-bedroom retreat',
  'Bright Bole terrace apartment',
  'Calm family suite in Kazanchis',
];

const STORY_TEMPLATE =
  'Settle into a sunlit furnished residence with space to unwind, reliable high-speed Wi-Fi, and easy access to cafés and dining in Addis Ababa.';

const MAX_LISTING_PHOTOS = 24;

function PersonalityGlyph({ icon, selected }: { icon: string; selected: boolean }) {
  const color = selected ? Palette.primary : Palette.textPrimary;
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
      {icon === 'peaceful' ? (
        <Path
          d="M12 3C7.5 3 4 6.8 4 11.5C4 16.5 8 20.5 12 21C16 20.5 20 16.5 20 11.5C20 6.8 16.5 3 12 3ZM12 8V15M9 12H15"
          stroke={color}
          strokeWidth={1.6}
          strokeLinecap="round"
        />
      ) : icon === 'stylish' ? (
        <Path
          d="M12 3L14.5 8.5L20 9.5L16 13.5L17 19L12 16.2L7 19L8 13.5L4 9.5L9.5 8.5L12 3Z"
          stroke={color}
          strokeWidth={1.6}
          strokeLinejoin="round"
        />
      ) : icon === 'family' ? (
        <Path
          d="M3 10.5L12 3.5L21 10.5M5 9.2V20H19V9.2M9.5 20V14.5H14.5V20"
          stroke={color}
          strokeWidth={1.6}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ) : icon === 'central' ? (
        <Path
          d="M12 21C16 16.8 18 13.2 18 9.8C18 6.4 15.3 3.8 12 3.8C8.7 3.8 6 6.4 6 9.8C6 13.2 8 16.8 12 21Z"
          stroke={color}
          strokeWidth={1.6}
        />
      ) : icon === 'spacious' ? (
        <Path
          d="M4 9V4H9M15 4H20V9M20 15V20H15M9 20H4V15"
          stroke={color}
          strokeWidth={1.6}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ) : (
        <Rect x={3} y={5} width={18} height={12} rx={2.5} stroke={color} strokeWidth={1.6} />
      )}
    </Svg>
  );
}

export default function HostCreateShowcaseScreen() {
  const router = useRouter();
  const { height: windowHeight } = useWindowDimensions();
  const heroHeight = Math.min(510, Math.max(220, windowHeight * 0.52));
  const { step } = useLocalSearchParams<{ step?: string }>();
  const { draft, updateDraft } = useHost();
  const { language, textAlign, writingDirection, t } = useLanguage();

  const parsedStep = step ? parseInt(step, 10) : 0;
  const initialStep = !isNaN(parsedStep) && parsedStep >= 0 && parsedStep <= 5 ? parsedStep : 0;
  const [stepIndex, setStepIndex] = useState(initialStep); // 0: Intro, 1: Comforts, 2: Photos, 3: Name, 4: Personality, 5: Story
  const [isPhotoTour, setIsPhotoTour] = useState(false);
  const [activePhotoCategory, setActivePhotoCategory] = useState<HostPhotoCategory | null>(null);
  const [busyAction, setBusyAction] = useState<'gallery' | 'camera' | null>(null);
  const [pickerError, setPickerError] = useState('');
  const selectedPhotos = resolveHostListingPhotos(draft);
  const remainingPhotoCount = Math.max(0, MAX_LISTING_PHOTOS - selectedPhotos.length);
  const photoCounterLabel =
    language === 'ar'
      ? `${selectedPhotos.length} / ${MAX_LISTING_PHOTOS} صور`
      : `${selectedPhotos.length} / ${MAX_LISTING_PHOTOS} Photos`;
  const photoTourCopy =
    language === 'ar'
      ? {
          subtitle: 'رتّب صورك حسب الغرفة. اختر فئة ثم أضف الصور المناسبة إليها.',
          choosePhotos: 'اختر الصور لهذه الغرفة',
          assigned: 'مضاف إلى هذه الغرفة',
          add: 'إضافة إلى هذه الغرفة',
          photo: 'الصورة',
          continue: 'متابعة',
        }
      : {
          subtitle: 'Organize your uploaded photos by room. Choose a category, then add the matching photos.',
          choosePhotos: 'Choose photos for this room',
          assigned: 'Added to this room',
          add: 'Add to this room',
          photo: 'Photo',
          continue: 'Continue',
        };
  const photoCategories: { id: HostPhotoCategory; label: string }[] = [
    { id: 'livingRoom', label: t.photoTour.sections.livingRoom },
    { id: 'bedroom', label: t.photoTour.sections.bedroom },
    { id: 'kitchen', label: t.photoTour.sections.kitchen },
    { id: 'fullBathroom', label: t.photoTour.sections.fullBathroom },
    { id: 'additionalPhotos', label: t.photoTour.sections.additionalPhotos },
  ];

  const getPhotoCategory = (uri: string): HostPhotoCategory | null =>
    draft.photoCategories?.[uri] ?? null;
  const getPhotosForCategory = (category: HostPhotoCategory) =>
    selectedPhotos.filter((photo) => getPhotoCategory(photo.uri) === category);

  const handleBack = () => {
    hapticLight();
    if (stepIndex === 2 && isPhotoTour) {
      setIsPhotoTour(false);
      setActivePhotoCategory(null);
      return;
    }
    if (stepIndex === 0) {
      router.back();
      return;
    }
    setStepIndex((prev) => prev - 1);
  };

  const handleExit = () => {
    hapticLight();
    router.replace('/host' as Href);
  };

  const handleContinue = () => {
    if (stepIndex === 2 && !isPhotoTour) {
      setIsPhotoTour(true);
      setActivePhotoCategory(null);
      return;
    }
    if (stepIndex < 5) {
      setStepIndex((prev) => prev + 1);
      return;
    }
    router.push('/host/create/pricing-publish' as Href);
  };

  const toggleAmenity = (item: string) => {
    hapticLight();
    const exists = draft.amenities.includes(item);
    updateDraft({
      amenities: exists
        ? draft.amenities.filter((a) => a !== item)
        : [...draft.amenities, item],
    });
  };

  const toggleHighlight = (tag: string) => {
    hapticLight();
    const exists = draft.highlights.includes(tag);
    updateDraft({
      highlights: exists
        ? draft.highlights.filter((t) => t !== tag)
        : [...draft.highlights, tag],
    });
  };

  const updatePhotoOrder = (photos: HostListingPhoto[]) => {
    updateDraft({
      photoUris: photos.map((photo) => photo.uri),
      photoOrder: photos.map((photo) => photo.id),
      coverPhotoUri: photos[0]?.uri,
      photoCategories: Object.fromEntries(
        Object.entries(draft.photoCategories ?? {}).filter(([uri]) =>
          photos.some((photo) => photo.uri === uri),
        ),
      ),
    });
  };

  const addPhotoUris = (uris: string[]) => {
    const existingUris = new Set(draft.photoUris ?? []);
    const newUris = uris.filter((uri) => !existingUris.has(uri)).slice(0, remainingPhotoCount);
    if (newUris.length === 0) return;
    const nextPhotos = [
      ...selectedPhotos,
      ...newUris.map((uri) => ({
        id: `upload:${uri}`,
        kind: 'upload' as const,
        uri,
        source: { uri },
      })),
    ];
    updatePhotoOrder(nextPhotos);
    setPickerError('');
    hapticLight();
  };

  const chooseFromGallery = async () => {
    if (remainingPhotoCount === 0 || busyAction) return;
    setPickerError('');
    setBusyAction('gallery');
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsMultipleSelection: true,
        orderedSelection: true,
        selectionLimit: remainingPhotoCount,
        quality: 0.9,
      });
      if (!result.canceled) addPhotoUris(result.assets.map((asset) => asset.uri));
    } catch {
      setPickerError(
        'Could not open your gallery. Please try again.'
      );
    } finally {
      setBusyAction(null);
    }
  };

  const useCamera = async () => {
    if (remainingPhotoCount === 0 || busyAction) return;
    setPickerError('');
    if (Platform.OS === 'web') {
      setPickerError(
        'Camera capture is not available in the web preview. Choose photos from your gallery instead.'
      );
      return;
    }

    setBusyAction('camera');
    try {
      const permission = await ImagePicker.requestCameraPermissionsAsync();
      if (!permission.granted) {
        setPickerError(
          'Allow camera access in your device settings to take a photo.'
        );
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ['images'],
        quality: 0.9,
      });
      if (!result.canceled && result.assets.length > 0) {
        addPhotoUris(result.assets.map((asset) => asset.uri));
      }
    } catch {
      setPickerError(
        'Camera is not available on this device. Choose photos from your gallery instead.'
      );
    } finally {
      setBusyAction(null);
    }
  };

  const promotePhotoToCover = (
    photo: Extract<HostListingPhoto, { kind: 'upload' }>,
  ) => {
    hapticLight();
    const nextPhotos = selectedPhotos.filter((item) => item.id !== photo.id);
    nextPhotos.unshift(photo);
    updatePhotoOrder(nextPhotos);
  };

  const removePhoto = (id: string) => {
    hapticLight();
    updatePhotoOrder(selectedPhotos.filter((photo) => photo.id !== id));
    setPickerError('');
  };

  const movePhoto = (index: number, delta: number) => {
    const target = index + delta;
    if (target < 0 || target >= selectedPhotos.length) return;
    hapticLight();
    const next = [...selectedPhotos];
    const [item] = next.splice(index, 1);
    next.splice(target, 0, item);
    updatePhotoOrder(next);
  };

  const applyNeighborhoodHook = (hood: string) => {
    hapticLight();
    const trimmed = draft.title.trim();
    if (!trimmed) {
      updateDraft({ title: `Sunlit ${hood} residence`.slice(0, 50) });
      return;
    }
    if (trimmed.toLowerCase().includes(hood.toLowerCase())) return;
    const candidate = `${trimmed} in ${hood}`;
    updateDraft({
      title: candidate.length <= 50 ? candidate : `${hood} · ${trimmed}`.slice(0, 50),
    });
  };

  const stepLabels = [
    '07 / 15 · Details',
    '08 / 15 · Comforts',
    photoCounterLabel,
    '10 / 15 · The name',
    '11 / 15 · Personality',
    '12 / 15 · Your story',
  ];

  const isContinueDisabled =
    (stepIndex === 2 && selectedPhotos.length < 5) ||
    (stepIndex === 3 && draft.title.trim().length === 0) ||
    (stepIndex === 5 && draft.description.trim().length === 0);

  if (stepIndex === 0) {
    return (
      <View style={styles.root}>
        <View style={[styles.heroWrap, { height: heroHeight }]}>
          <Image
            source={SPACE_HERO}
            style={styles.heroImg}
            contentFit="cover"
            accessibilityLabel="Bright open-plan living area with a kitchen and large windows"
          />
          <HostHeader onBack={handleBack} onExit={handleExit} transparent />
        </View>

        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.introBody}
          showsVerticalScrollIndicator={false}>
          <Text style={styles.eyebrow}>
            02 · The details
          </Text>
          <Text style={styles.heroTitle}>
            Let your space shine
          </Text>
          <Text style={styles.subtitle}>
            The everyday comforts, favourite corners and little details that make a stay yours.
          </Text>
        </ScrollView>

        <HostStepFooter stepLabel={stepLabels[0]} onContinue={handleContinue} />
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <HostHeader onBack={handleBack} onExit={handleExit} />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        {stepIndex === 1 ? (
          <View style={styles.section}>
            <Text style={styles.title}>What’s waiting for guests?</Text>
            <Text style={styles.subtitle}>
              Choose the comforts you offer. You can always add more later.
            </Text>

            {AMENITY_SECTIONS.map((group) => (
              <View key={group.title} style={styles.amenityGroup}>
                <Text style={styles.groupHeading}>{group.title}</Text>
                <View style={styles.amenityGrid}>
                  {group.items.map((item) => {
                    const selected = draft.amenities.includes(item);
                    return (
                      <View key={item} style={styles.gridCol}>
                        <PressableScale
                          onPress={() => toggleAmenity(item)}
                          style={[styles.amenityCard, selected && styles.cardSelected]}>
                          <HostAmenityIcon name={item} size={22} />
                          <Text style={styles.amenityLabel}>
                            {item}
                          </Text>
                        </PressableScale>
                      </View>
                    );
                  })}
                </View>
              </View>
            ))}

            {/* Addis-Specific Proof Specs */}
            <View style={styles.specsCard}>
              <Text style={styles.groupHeading}>Addis readiness & proof specs</Text>
              <Text style={styles.specsSub}>
                Details guests filter for most in Addis Ababa.
              </Text>

              {[
                { key: 'backupPower' as const, label: 'Backup power / inverter' },
                { key: 'waterTank' as const, label: 'Reserve water tank' },
                { key: 'workDesk' as const, label: 'Dedicated work desk' },
                { key: 'blackoutCurtains' as const, label: 'Blackout curtains' },
              ].map((spec, idx) => {
                const checked = Boolean(draft.addisSpecs?.[spec.key]);
                return (
                  <React.Fragment key={spec.key}>
                    {idx > 0 ? <View style={styles.specDivider} /> : null}
                    <PressableScale
                      onPress={() => {
                        hapticLight();
                        updateDraft({
                          addisSpecs: {
                            ...draft.addisSpecs,
                            [spec.key]: !checked,
                          },
                        });
                      }}
                      style={styles.specRow}>
                      <Text style={styles.specLabel}>{spec.label}</Text>
                      <HostCheckbox checked={checked} />
                    </PressableScale>
                  </React.Fragment>
                );
              })}

              <View style={styles.specDivider} />

              <View style={styles.specFieldBlock}>
                <View style={styles.specFieldHeader}>
                  <Text style={styles.specLabel}>Fiber Wi-Fi speed (Mbps)</Text>
                  <Text style={styles.specValuePill}>{draft.addisSpecs?.wifiMbps ?? 50} Mbps</Text>
                </View>
                <View style={styles.speedChipsRow}>
                  {WIFI_SPEED_PRESETS.map((mbps) => {
                    const active = draft.addisSpecs?.wifiMbps === mbps;
                    return (
                      <PressableScale
                        key={mbps}
                        onPress={() => {
                          hapticLight();
                          updateDraft({
                            addisSpecs: { ...draft.addisSpecs, wifiMbps: mbps },
                          });
                        }}
                        style={[styles.speedChip, active && styles.speedChipActive]}>
                        <Text
                          style={[
                            styles.speedChipText,
                            active && styles.speedChipTextActive,
                          ]}>
                          {mbps} Mbps
                        </Text>
                      </PressableScale>
                    );
                  })}
                </View>
              </View>

              <View style={styles.specDivider} />

              <View style={styles.specFieldBlock}>
                <Text style={styles.specLabel}>Elevator / floor number</Text>
                <TextInput
                  value={draft.addisSpecs?.elevatorFloor ?? ''}
                  onChangeText={(txt) =>
                    updateDraft({
                      addisSpecs: { ...draft.addisSpecs, elevatorFloor: txt },
                    })
                  }
                  placeholder="e.g. 3rd floor · Elevator"
                  placeholderTextColor={Palette.textSecondary}
                  style={styles.specInput}
                />
              </View>
            </View>
          </View>
        ) : null}

        {stepIndex === 2 && !isPhotoTour ? (
          <View style={styles.section}>
            <Text style={styles.title}>
              Give guests a first look
            </Text>
            <Text style={styles.subtitle}>
              Start with at least 5 photos. Show the rooms, the light and the details you love.
            </Text>

            <View style={styles.stackList}>
              <PressableScale
                disabled={remainingPhotoCount === 0 || busyAction !== null}
                onPress={chooseFromGallery}
                style={[styles.photoActionCard, { flexDirection: 'row' }]}>
                <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
                  <Path
                    d="M12 5V19M5 12H19"
                    stroke={Palette.primary}
                    strokeWidth={1.8}
                    strokeLinecap="round"
                  />
                </Svg>
                <Text style={styles.photoActionText}>
                  {busyAction === 'gallery'
                    ? 'Opening gallery...'
                    : 'Choose from gallery'}
                </Text>
              </PressableScale>

              <PressableScale
                disabled={remainingPhotoCount === 0 || busyAction !== null}
                onPress={useCamera}
                style={[styles.photoActionCard, { flexDirection: 'row' }]}>
                <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
                  <Path
                    d="M4 8.5C4 7.67 4.67 7 5.5 7H8L9.5 5H14.5L16 7H18.5C19.33 7 20 7.67 20 8.5V17.5C20 18.33 19.33 19 18.5 19H5.5C4.67 19 4 18.33 4 17.5V8.5Z"
                    stroke={Palette.primary}
                    strokeWidth={1.6}
                    strokeLinejoin="round"
                  />
                  <Path
                    d="M12 15.5A3 3 0 1 0 12 9.5A3 3 0 0 0 12 15.5Z"
                    stroke={Palette.primary}
                    strokeWidth={1.6}
                  />
                </Svg>
                <Text style={styles.photoActionText}>
                  {busyAction === 'camera'
                    ? 'Opening camera...'
                    : 'Use your camera'}
                </Text>
              </PressableScale>
            </View>

            {pickerError ? (
              <Text
                accessibilityRole="alert"
                style={styles.pickerError}>
                {pickerError}
              </Text>
            ) : null}
            <View style={[styles.selectedHeader, { flexDirection: 'row' }]}>
              <Text style={styles.groupHeading}>
                {photoCounterLabel}
              </Text>
              <Text style={styles.photoHint}>
                Drag/swipe to reorder · Tap for Cover
              </Text>
            </View>

            <View style={styles.walkthroughBanner}>
              <Text style={styles.walkthroughText}>
                Walkthrough tip: Cover → Living → Kitchen → Bedroom → Bath
              </Text>
            </View>

            <View style={[styles.photoGrid, { flexDirection: 'row' }]}>
              {selectedPhotos.map((photo, idx) => {
                return (
                  <View key={photo.id} style={styles.photoGridCol}>
                    <DraggablePhotoCard
                      photo={photo}
                      index={idx}
                      total={selectedPhotos.length}
                      photoLabel="Your photo"
                      coverLabel="Cover"
                      onPromoteCover={promotePhotoToCover}
                      onRemove={removePhoto}
                      onMove={movePhoto}
                      removeLabel="Remove photo"
                    />
                  </View>
                );
              })}
            </View>
          </View>
        ) : null}

        {stepIndex === 2 && isPhotoTour ? (
          <View style={styles.section}>
            <Text style={[styles.title, { textAlign, writingDirection }]}>
              {t.photoTour.title}
            </Text>
            <Text style={[styles.subtitle, { textAlign, writingDirection }]}>
              {photoTourCopy.subtitle}
            </Text>

            <View
              style={[
                styles.photoCategoryGrid,
                {
                  flexDirection: 'row',
                  direction: language === 'ar' ? 'rtl' : 'ltr',
                },
              ]}>
              {photoCategories.map((category) => {
                const photos = getPhotosForCategory(category.id);
                const isActive = activePhotoCategory === category.id;

                return (
                  <PressableScale
                    key={category.id}
                    containerStyle={styles.photoCategoryGridItem}
                    accessibilityRole="button"
                    accessibilityState={{ selected: isActive }}
                    onPress={() => {
                      hapticLight();
                      setActivePhotoCategory(category.id);
                    }}
                    style={[
                      styles.photoCategoryCard,
                      isActive && styles.photoCategoryCardActive,
                    ]}>
                    <View style={styles.photoCategoryPreview}>
                      {photos[0] ? (
                        <Image
                          source={photos[0].source}
                          style={styles.photoCategoryPreviewImage}
                          contentFit="cover"
                        />
                      ) : (
                        <View style={styles.photoCategoryPlaceholder}>
                          <Svg width={25} height={25} viewBox="0 0 24 24" fill="none">
                            <Path
                              d="M4 8.5C4 7.67 4.67 7 5.5 7H8L9.5 5H14.5L16 7H18.5C19.33 7 20 7.67 20 8.5V17.5C20 18.33 19.33 19 18.5 19H5.5C4.67 19 4 18.33 4 17.5V8.5Z"
                              stroke={Palette.primary}
                              strokeWidth={1.6}
                              strokeLinejoin="round"
                            />
                            <Path
                              d="M12 15.5A3 3 0 1 0 12 9.5A3 3 0 0 0 12 15.5Z"
                              stroke={Palette.primary}
                              strokeWidth={1.6}
                            />
                          </Svg>
                        </View>
                      )}
                    </View>
                    <View style={styles.photoCategoryMeta}>
                      <Text
                        numberOfLines={1}
                        style={[styles.photoCategoryTitle, { textAlign, writingDirection }]}>
                        {category.label}
                      </Text>
                      <Text
                        numberOfLines={1}
                        style={[styles.photoCategoryCount, { textAlign, writingDirection }]}>
                        {t.photoTour.photoCount(photos.length)}
                      </Text>
                    </View>
                  </PressableScale>
                );
              })}
            </View>

            {activePhotoCategory ? (
              <View style={styles.photoAssignmentSection}>
                <Text style={[styles.groupHeading, { textAlign, writingDirection }]}>
                  {photoTourCopy.choosePhotos}
                </Text>
                <View
                  style={[
                    styles.photoAssignmentGrid,
                    {
                      flexDirection: 'row',
                      direction: language === 'ar' ? 'rtl' : 'ltr',
                    },
                  ]}>
                  {selectedPhotos.map((photo, index) => {
                    const isAssigned = getPhotoCategory(photo.uri) === activePhotoCategory;

                    return (
                      <PressableScale
                        key={photo.id}
                        containerStyle={styles.photoAssignmentGridItem}
                        accessibilityRole="button"
                        accessibilityLabel={`${isAssigned ? photoTourCopy.assigned : photoTourCopy.add}: ${photoTourCopy.photo} ${index + 1}`}
                        accessibilityState={{ selected: isAssigned }}
                        onPress={() => {
                          hapticLight();
                          const photoCategories = { ...draft.photoCategories };
                          if (isAssigned) {
                            delete photoCategories[photo.uri];
                          } else {
                            photoCategories[photo.uri] = activePhotoCategory;
                          }
                          updateDraft({
                            photoCategories,
                          });
                        }}
                        style={styles.photoAssignmentCard}>
                        <View style={styles.photoAssignmentImageWrap}>
                          <Image
                            source={photo.source}
                            style={styles.photoAssignmentImage}
                            contentFit="cover"
                          />
                          {isAssigned ? (
                            <View style={styles.photoAssignmentCheck}>
                              <Svg width={14} height={14} viewBox="0 0 16 16" fill="none">
                                <Path
                                  d="M3 8.5L6.2 11.5L13 4.5"
                                  stroke="#FFFFFF"
                                  strokeWidth={2}
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                />
                              </Svg>
                            </View>
                          ) : null}
                        </View>
                        <Text
                          numberOfLines={1}
                          style={[styles.photoAssignmentLabel, { textAlign, writingDirection }]}>
                          {isAssigned ? photoTourCopy.assigned : photoTourCopy.add}
                        </Text>
                      </PressableScale>
                    );
                  })}
                </View>
              </View>
            ) : null}
          </View>
        ) : null}

        {stepIndex === 3 ? (
          <View style={styles.section}>
            <Text style={styles.title}>A name with character</Text>
            <Text style={styles.subtitle}>
              Keep it short and true to your space. What would make someone pause?
            </Text>

            <View style={styles.textAreaCard}>
              <TextInput
                value={draft.title}
                onChangeText={(txt) => updateDraft({ title: txt.slice(0, 50) })}
                placeholder="e.g. A furnished two-bedroom retreat"
                placeholderTextColor={Palette.textSecondary}
                multiline
                maxLength={50}
                style={styles.textAreaInput}
              />
            </View>
            <View style={styles.charRow}>
              <Text style={styles.charCount}>{draft.title.length} / 50 characters</Text>
              <Text style={styles.photoHint}>Add neighborhood</Text>
            </View>

            <View style={styles.suggestionRow}>
              {NEIGHBORHOOD_HOOKS.map((hood) => (
                <PressableScale
                  key={hood}
                  onPress={() => applyNeighborhoodHook(hood)}
                  style={styles.hoodChip}>
                  <Text style={styles.hoodChipText}>+ {hood}</Text>
                </PressableScale>
              ))}
            </View>

            <View style={styles.suggestionRow}>
              {TITLE_SUGGESTIONS.map((sugg) => (
                <PressableScale
                  key={sugg}
                  onPress={() => {
                    hapticLight();
                    updateDraft({ title: sugg });
                  }}
                  style={styles.suggestionChip}>
                  <Text style={styles.suggestionText}>{sugg}</Text>
                </PressableScale>
              ))}
            </View>

            {/* Live Search-Card Preview */}
            <View style={styles.previewSection}>
              <Text style={styles.groupHeading}>Live guest search preview</Text>
              <View style={styles.previewCard}>
                {selectedPhotos[0] ? (
                  <Image
                    source={selectedPhotos[0].source}
                    style={styles.previewImg}
                    contentFit="cover"
                  />
                ) : (
                  <View style={[styles.previewImg, styles.previewImgEmpty]}>
                    <Text style={styles.previewImgEmptyText}>
                      Your uploaded photos will appear here
                    </Text>
                  </View>
                )}
                <View style={styles.previewBody}>
                  <Text style={styles.previewLocation}>
                    {[draft.address.street, draft.address.city]
                      .map((part) => part.trim())
                      .filter(Boolean)
                      .join(' · ') || 'Addis Ababa'}
                  </Text>
                  <Text style={styles.previewTitle}>
                    {draft.title.trim() || 'Your listing title appears here'}
                  </Text>
                  <Text style={styles.previewPrice}>${draft.nightlyRate} USD / night</Text>
                </View>
              </View>
            </View>
          </View>
        ) : null}

        {stepIndex === 4 ? (
          <View style={styles.section}>
            <Text style={styles.title}>Find your place’s personality</Text>
            <Text style={styles.subtitle}>
              Pick the qualities that feel most like your space.
            </Text>

            <View style={[styles.personalityGrid, { flexDirection: 'row' }]}>
              {PERSONALITY_OPTIONS.map((opt) => {
                const selected = draft.highlights.includes(opt.key);
                return (
                  <PressableScale
                    key={opt.key}
                    onPress={() => toggleHighlight(opt.key)}
                    style={[
                      styles.personalityTile,
                      selected && styles.cardSelected,
                    ]}>
                    <PersonalityGlyph icon={opt.icon} selected={selected} />
                    <Text style={styles.personalityTitle}>
                      {opt.key}
                    </Text>
                  </PressableScale>
                );
              })}
            </View>
          </View>
        ) : null}

        {stepIndex === 5 ? (
          <View style={styles.section}>
            <Text style={styles.title}>Tell the story of your stay</Text>
            <Text style={styles.subtitle}>
              The feeling, the details, the reasons to settle in.
            </Text>

            <View style={styles.textAreaCard}>
              <TextInput
                value={draft.description}
                onChangeText={(txt) => updateDraft({ description: txt.slice(0, 500) })}
                placeholder="Write a warm welcome describing the rooms, neighborhood, and comfort..."
                placeholderTextColor={Palette.textSecondary}
                multiline
                maxLength={500}
                style={styles.textAreaInput}
              />
            </View>
            <View style={styles.charRow}>
              <Text style={styles.charCount}>{draft.description.length}/500</Text>
              <PressableScale
                onPress={() => {
                  hapticLight();
                  updateDraft({ description: STORY_TEMPLATE });
                }}>
                <Text style={styles.useSampleText}>Use starter description</Text>
              </PressableScale>
            </View>
          </View>
        ) : null}
      </ScrollView>

      <HostStepFooter
        stepLabel={stepLabels[stepIndex]}
        ctaLabel={stepIndex === 2 && isPhotoTour ? photoTourCopy.continue : undefined}
        disabled={isContinueDisabled}
        onContinue={handleContinue}
      />

    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Palette.surfaceAlt,
  },
  heroWrap: {
    width: '100%',
    position: 'relative',
    overflow: 'hidden',
  },
  heroImg: {
    width: '100%',
    height: '100%',
  },
  introBody: {
    paddingHorizontal: 24,
    paddingTop: 32,
    paddingBottom: 24,
    gap: 8,
  },
  eyebrow: {
    fontFamily: FontFamilies.regular,
    fontSize: 12,
    color: Palette.textPrimary,
  },
  heroTitle: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 30,
    lineHeight: 37,
    color: Palette.primary,
  },
  scroll: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 22,
    paddingTop: 20,
    paddingBottom: 32,
  },
  section: {
    gap: 16,
  },
  title: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 24,
    lineHeight: 30,
    color: Palette.primary,
  },
  subtitle: {
    fontFamily: FontFamilies.regular,
    fontSize: 14,
    lineHeight: 21,
    color: Palette.textSecondary,
    marginTop: -6,
  },
  amenityGroup: {
    gap: 12,
    marginTop: 6,
  },
  groupHeading: {
    fontFamily: FontFamilies.medium,
    fontSize: 16,
    color: Palette.textPrimary,
  },
  amenityGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 12,
  },
  gridCol: {
    width: '48%',
  },
  amenityCard: {
    width: '100%',
    minHeight: 102,
    borderRadius: 18,
    backgroundColor: Palette.surface,
    borderWidth: 1,
    borderColor: Palette.border,
    paddingHorizontal: 16,
    paddingVertical: 14,
    justifyContent: 'center',
    gap: 12,
    ...Shadows.soft,
  },
  cardSelected: {
    backgroundColor: Palette.surface,
    borderColor: Palette.primary,
  },
  amenityLabel: {
    fontFamily: FontFamilies.regular,
    fontSize: 15,
    color: Palette.textPrimary,
    flexShrink: 1,
  },
  specsCard: {
    marginTop: 8,
    backgroundColor: Palette.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: Palette.border,
    padding: 18,
    gap: 12,
    ...Shadows.soft,
  },
  specsSub: {
    fontFamily: FontFamilies.regular,
    fontSize: 13,
    color: Palette.textSecondary,
    marginTop: -6,
  },
  specRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 4,
    gap: 12,
  },
  specLabel: {
    fontFamily: FontFamilies.regular,
    fontSize: 14,
    color: Palette.textPrimary,
    flex: 1,
  },
  specDivider: {
    height: 1,
    backgroundColor: Palette.border,
  },
  specFieldBlock: {
    gap: 8,
  },
  specFieldHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  specValuePill: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 13,
    color: Palette.primary,
  },
  speedChipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  speedChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Palette.border,
    backgroundColor: Palette.surface,
    ...Shadows.card,
  },
  speedChipActive: {
    backgroundColor: Palette.surface,
    borderColor: Palette.primary,
  },
  speedChipText: {
    fontFamily: FontFamilies.medium,
    fontSize: 12,
    color: Palette.textSecondary,
  },
  speedChipTextActive: {
    color: Palette.primary,
  },
  specInput: {
    height: 44,
    borderRadius: Radii.xs,
    borderWidth: 1,
    borderColor: Palette.border,
    paddingHorizontal: 12,
    fontFamily: FontFamilies.regular,
    fontSize: 14,
    color: Palette.textPrimary,
    backgroundColor: Palette.surface,
    ...Shadows.card,
  },
  stackList: {
    gap: 14,
  },
  photoActionCard: {
    height: 70,
    borderRadius: 18,
    backgroundColor: Palette.surface,
    borderWidth: 1,
    borderColor: Palette.border,
    paddingHorizontal: 18,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    ...Shadows.soft,
  },
  photoActionText: {
    fontFamily: FontFamilies.medium,
    fontSize: 15,
    color: Palette.textPrimary,
  },
  pickerError: {
    fontFamily: FontFamilies.regular,
    fontSize: 13,
    lineHeight: 19,
    color: '#B42318',
  },
  samplePhotosButton: {
    minHeight: 44,
    justifyContent: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: 4,
  },
  samplePhotosText: {
    fontFamily: FontFamilies.medium,
    fontSize: 13,
    color: Palette.primary,
  },
  selectedHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  photoHint: {
    fontFamily: FontFamilies.regular,
    fontSize: 12,
    color: Palette.textSecondary,
  },
  walkthroughBanner: {
    backgroundColor: Palette.primarySoft,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  walkthroughText: {
    fontFamily: FontFamilies.medium,
    fontSize: 12,
    color: Palette.primary,
  },
  photoCategoryGrid: {
    flexWrap: 'wrap',
    gap: 12,
  },
  photoCategoryGridItem: {
    width: '48%',
    flexBasis: '48%',
    flexGrow: 0,
    flexShrink: 0,
  },
  photoCategoryCard: {
    width: '100%',
    borderRadius: 16,
    backgroundColor: Palette.surface,
    borderWidth: 1,
    borderColor: Palette.border,
    overflow: 'hidden',
    ...Shadows.soft,
  },
  photoCategoryCardActive: {
    borderColor: Palette.primary,
  },
  photoCategoryPreview: {
    height: 104,
    width: '100%',
  },
  photoCategoryPreviewImage: {
    width: '100%',
    height: '100%',
  },
  photoCategoryPlaceholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Palette.primarySoft,
  },
  photoCategoryMeta: {
    paddingHorizontal: 10,
    paddingVertical: 10,
    gap: 4,
  },
  photoCategoryTitle: {
    minHeight: 19,
    fontFamily: FontFamilies.medium,
    fontSize: 14,
    lineHeight: 19,
    color: Palette.textPrimary,
    flexShrink: 1,
  },
  photoCategoryCount: {
    fontFamily: FontFamilies.regular,
    fontSize: 12,
    color: Palette.textSecondary,
  },
  photoAssignmentSection: {
    gap: 12,
    marginTop: 8,
  },
  photoAssignmentGrid: {
    flexWrap: 'wrap',
    gap: 12,
  },
  photoAssignmentGridItem: {
    width: '48%',
    flexBasis: '48%',
    flexGrow: 0,
    flexShrink: 0,
  },
  photoAssignmentCard: {
    width: '100%',
    borderRadius: 14,
    backgroundColor: Palette.surface,
    borderWidth: 1,
    borderColor: Palette.border,
    overflow: 'hidden',
    ...Shadows.soft,
  },
  photoAssignmentImageWrap: {
    width: '100%',
    aspectRatio: 4 / 3,
    position: 'relative',
  },
  photoAssignmentImage: {
    width: '100%',
    height: '100%',
  },
  photoAssignmentCheck: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Palette.primary,
    borderWidth: 2,
    borderColor: Palette.surface,
  },
  photoAssignmentLabel: {
    paddingHorizontal: 8,
    paddingVertical: 8,
    fontFamily: FontFamilies.medium,
    fontSize: 12,
    color: Palette.textSecondary,
  },
  photoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 12,
  },
  photoGridCol: {
    width: '48%',
  },
  photoCard: {
    width: '100%',
    borderRadius: 14,
    backgroundColor: Palette.surface,
    borderWidth: 1,
    borderColor: Palette.border,
    overflow: 'hidden',
    ...Shadows.soft,
  },
  photoTile: {
    width: '100%',
    aspectRatio: 4 / 3,
    position: 'relative',
  },
  photoTilePressableContainer: {
    flex: 1,
  },
  photoTilePressable: {
    flex: 1,
    position: 'relative',
  },
  photoRemoveButtonPosition: {
    position: 'absolute',
    top: 6,
    right: 6,
    zIndex: 2,
  },
  photoRemoveButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Palette.surface,
    borderWidth: 1,
    borderColor: Palette.border,
  },
  photoTileImg: {
    width: '100%',
    height: '100%',
  },
  coverBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    backgroundColor: Palette.surface,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radii.pill,
    ...Shadows.soft,
  },
  coverBadgeText: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 11,
    color: Palette.primary,
  },
  indexBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    minWidth: 24,
    height: 24,
    paddingHorizontal: 6,
    borderRadius: 12,
    backgroundColor: 'rgba(0,0,0,0.55)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  indexBadgeText: {
    fontFamily: FontFamilies.medium,
    fontSize: 11,
    color: '#FFFFFF',
  },
  photoMetaBar: {
    paddingHorizontal: 8,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
  },
  roomTagPill: {
    flex: 1,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: Radii.pill,
    backgroundColor: Palette.surfaceSubtle,
  },
  roomTagText: {
    fontFamily: FontFamilies.medium,
    fontSize: 11,
    color: Palette.textPrimary,
  },
  dragGripBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
    backgroundColor: Palette.surfaceAlt,
    borderWidth: 1,
    borderColor: Palette.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dragGripText: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 12,
    color: Palette.textSecondary,
  },
  textAreaCard: {
    height: 179,
    borderRadius: 18,
    backgroundColor: Palette.surface,
    borderWidth: 1,
    borderColor: Palette.border,
    padding: 16,
    ...Shadows.soft,
  },
  textAreaInput: {
    fontFamily: FontFamilies.regular,
    fontSize: 15,
    lineHeight: 22,
    color: Palette.textPrimary,
    minHeight: 132,
    textAlignVertical: 'top',
  },
  charRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  charCount: {
    fontFamily: FontFamilies.regular,
    fontSize: 12,
    color: Palette.textSecondary,
  },
  useSampleText: {
    fontFamily: FontFamilies.medium,
    fontSize: 13,
    color: Palette.primary,
  },
  suggestionRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  suggestionChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: Radii.pill,
    backgroundColor: Palette.primarySoft,
  },
  suggestionText: {
    fontFamily: FontFamilies.medium,
    fontSize: 12,
    color: Palette.primary,
  },
  hoodChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: Radii.pill,
    backgroundColor: Palette.surface,
    borderWidth: 1,
    borderColor: Palette.border,
    ...Shadows.card,
  },
  hoodChipText: {
    fontFamily: FontFamilies.medium,
    fontSize: 12,
    color: Palette.textPrimary,
  },
  previewSection: {
    marginTop: 6,
    gap: 10,
  },
  previewCard: {
    borderRadius: 16,
    backgroundColor: Palette.surface,
    borderWidth: 1,
    borderColor: Palette.border,
    overflow: 'hidden',
    flexDirection: 'row',
    alignItems: 'center',
    ...Shadows.soft,
  },
  previewImg: {
    width: 104,
    height: 92,
  },
  previewImgEmpty: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 10,
    backgroundColor: Palette.surfaceMuted,
  },
  previewImgEmptyText: {
    fontFamily: FontFamilies.medium,
    fontSize: 11,
    lineHeight: 16,
    textAlign: 'center',
    color: Palette.textSecondary,
  },
  previewBody: {
    flex: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 3,
  },
  previewLocation: {
    fontFamily: FontFamilies.regular,
    fontSize: 11,
    color: Palette.textSecondary,
  },
  previewTitle: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 14,
    color: Palette.textPrimary,
  },
  previewPrice: {
    fontFamily: FontFamilies.medium,
    fontSize: 13,
    color: Palette.primary,
    marginTop: 2,
  },
  personalityGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-start',
    columnGap: 12,
    rowGap: 10,
  },
  personalityTile: {
    minHeight: 50,
    maxWidth: '100%',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 18,
    backgroundColor: Palette.surface,
    borderWidth: 1,
    borderColor: Palette.border,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    ...Shadows.soft,
  },
  personalityTitle: {
    fontFamily: FontFamilies.medium,
    fontSize: 14,
    lineHeight: 20,
    color: Palette.textPrimary,
    flexShrink: 1,
  },
  sheetWrap: {
    gap: 12,
  },
  sheetTopClose: {
    alignItems: 'flex-end',
  },
  sheetScroll: {
    maxHeight: 340,
  },
  catalogGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 12,
    paddingVertical: 4,
  },
  catalogTile: {
    width: '100%',
    borderRadius: 14,
    overflow: 'hidden',
    borderWidth: 1.5,
    borderColor: Palette.border,
    backgroundColor: Palette.surface,
    ...Shadows.card,
  },
  catalogTileSelected: {
    borderColor: Palette.primary,
  },
  catalogImg: {
    width: '100%',
    aspectRatio: 4 / 3,
  },
  catalogCaption: {
    paddingHorizontal: 10,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
  },
  catalogTagTap: {
    flex: 1,
  },
  catalogLabel: {
    fontFamily: FontFamilies.medium,
    fontSize: 12,
    color: Palette.textPrimary,
  },
  catalogCheck: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 11,
    color: Palette.primary,
  },
  catalogCheckDisabled: {
    color: Palette.textMuted,
  },
  sheetDoneBtn: {
    height: 50,
    borderRadius: Radii.xs,
    backgroundColor: Palette.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 6,
  },
  sheetDoneText: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 15,
    color: Palette.textInverse,
  },
});
