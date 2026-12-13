import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { type Href, useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
  type ViewStyle,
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
import { CloseCircleIcon } from '@/components/DetailIcons';
import {
  HostAmenityIcon,
  HostCheckbox,
  HostHeader,
  HostStepFooter,
} from '@/components/host/HostChrome';
import { SpringBottomSheet } from '@/components/SpringBottomSheet';
import { FontFamilies, Palette, Radii, Shadows } from '@/constants/theme';
import {
  AMENITY_SECTIONS,
  HOST_PHOTO_CATALOG,
  HOST_PHOTO_ROOM_TAGS,
  type HostListingPhoto,
  type HostPhotoKey,
  type HostPhotoRoomTag,
  resolveHostListingPhotos,
  resolveHostPhotoSource,
  useHost,
} from '@/context/HostContext';
import { useLanguage } from '@/context/LanguageContext';
import { hapticLight } from '@/utils/haptics';

const SPACE_HERO = require('../../../../assets/images/apartments/kazanchis.png');

const ROOM_TAG_AR: Record<HostPhotoRoomTag, string> = {
  'Living room': 'غرفة المعيشة',
  Bedroom: 'غرفة النوم',
  Kitchen: 'المطبخ',
  Bathroom: 'الحمام',
  Balcony: 'الشرفة',
  Building: 'المبنى',
};

function DraggablePhotoCard({
  photo,
  index,
  total,
  roomTagLabel,
  coverLabel,
  isRTL,
  rowDirection,
  onPromoteCover,
  onRemove,
  onCycleTag,
  onMove,
  removeLabel,
}: {
  photo: HostListingPhoto;
  index: number;
  total: number;
  roomTagLabel: string;
  coverLabel: string;
  isRTL: boolean;
  rowDirection: ViewStyle['flexDirection'];
  onPromoteCover: (photo: HostListingPhoto) => void;
  onRemove: (id: string) => void;
  onCycleTag: (key: HostPhotoKey) => void;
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
        const direction = isRTL ? -1 : 1;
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
            accessibilityHint={
              isRTL ? 'إزالة هذه الصورة من إعلانك' : 'Removes this photo from your listing'
            }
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

        <View style={[styles.photoMetaBar, { flexDirection: rowDirection }]}>
          {photo.kind === 'catalog' ? (
            <PressableScale
              onPress={() => onCycleTag(photo.key)}
              style={styles.roomTagPill}>
              <Text style={styles.roomTagText}>
                {roomTagLabel}
              </Text>
            </PressableScale>
          ) : (
            <View style={styles.roomTagPill}>
              <Text style={styles.roomTagText}>
                Your photo
              </Text>
            </View>
          )}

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
  const { language, isRTL, rowDirection, textAlign, writingDirection } = useLanguage();
  const isAr = language === 'ar';
  const { draft, updateDraft } = useHost();

  const parsedStep = step ? parseInt(step, 10) : 0;
  const initialStep = !isNaN(parsedStep) && parsedStep >= 0 && parsedStep <= 5 ? parsedStep : 0;
  const [stepIndex, setStepIndex] = useState(initialStep); // 0: Intro, 1: Comforts, 2: Photos, 3: Name, 4: Personality, 5: Story
  const [photoSheetVisible, setPhotoSheetVisible] = useState(false);
  const [busyAction, setBusyAction] = useState<'gallery' | 'camera' | null>(null);
  const [pickerError, setPickerError] = useState('');
  const selectedPhotos = resolveHostListingPhotos(draft);
  const remainingPhotoCount = Math.max(0, 12 - selectedPhotos.length);

  useEffect(() => {
    if (step !== undefined) {
      const next = parseInt(step, 10);
      if (!isNaN(next) && next >= 0 && next <= 5) {
        setStepIndex(next);
      }
    }
  }, [step]);

  const handleBack = () => {
    hapticLight();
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

  const togglePhoto = (key: HostPhotoKey) => {
    hapticLight();
    const photos = resolveHostListingPhotos(draft);
    const exists = photos.some((photo) => photo.id === `catalog:${key}`);
    if (!exists && photos.length >= 12) return;
    const nextPhotos = exists
      ? photos.filter((photo) => photo.id !== `catalog:${key}`)
      : [
          ...photos,
          {
            id: `catalog:${key}`,
            kind: 'catalog' as const,
            key,
            source: resolveHostPhotoSource(key),
          },
        ];
    updatePhotoOrder(nextPhotos);
    setPickerError('');
  };

  const updatePhotoOrder = (photos: HostListingPhoto[]) => {
    updateDraft({
      photoKeys: photos.flatMap((photo) => (photo.kind === 'catalog' ? [photo.key] : [])),
      photoUris: photos.flatMap((photo) => (photo.kind === 'upload' ? [photo.uri] : [])),
      photoOrder: photos.map((photo) => photo.id),
      coverPhotoUri: photos[0]?.kind === 'upload' ? photos[0].uri : undefined,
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
        isAr
          ? 'تعذر فتح معرض الصور. حاول مرة أخرى.'
          : 'Could not open your gallery. Please try again.'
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
        isAr
          ? 'التقاط الصور غير متاح في معاينة الويب. اختر الصور من معرضك.'
          : 'Camera capture is not available in the web preview. Choose photos from your gallery instead.'
      );
      return;
    }

    setBusyAction('camera');
    try {
      const permission = await ImagePicker.requestCameraPermissionsAsync();
      if (!permission.granted) {
        setPickerError(
          isAr
            ? 'اسمح بالوصول إلى الكاميرا من إعدادات جهازك لالتقاط صورة.'
            : 'Allow camera access in your device settings to take a photo.'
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
        isAr
          ? 'الكاميرا غير متاحة على هذا الجهاز. اختر الصور من معرضك.'
          : 'Camera is not available on this device. Choose photos from your gallery instead.'
      );
    } finally {
      setBusyAction(null);
    }
  };

  const promotePhotoToCover = (photo: HostListingPhoto) => {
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

  const cyclePhotoTag = (key: HostPhotoKey) => {
    hapticLight();
    const current = draft.photoTags?.[key] ?? 'Living room';
    const idx = HOST_PHOTO_ROOM_TAGS.indexOf(current);
    const nextTag: HostPhotoRoomTag =
      HOST_PHOTO_ROOM_TAGS[(idx + 1) % HOST_PHOTO_ROOM_TAGS.length];
    updateDraft({
      photoTags: {
        ...(draft.photoTags ?? {}),
        [key]: nextTag,
      },
    });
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
    isAr ? '06 / 12 · التفاصيل' : '06 / 12 · The details',
    isAr ? '07 / 12 · وسائل الراحة' : '07 / 12 · Comforts',
    isAr ? '08 / 12 · الصور' : '08 / 12 · Photos',
    isAr ? '09 / 12 · الاسم' : '09 / 12 · The name',
    isAr ? '10 / 12 · الطابع' : '10 / 12 · Personality',
    isAr ? '11 / 12 · قصتك' : '11 / 12 · Your story',
  ];

  const isContinueDisabled =
    (stepIndex === 2 && draft.photoKeys.length < 5) ||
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
          <Text style={[styles.eyebrow, { textAlign, writingDirection }]}>
            {isAr ? '02 — التفاصيل' : '02 — THE DETAILS'}
          </Text>
          <Text style={[styles.heroTitle, { textAlign, writingDirection }]}>
            {isAr ? 'أظهر جمال مساحتك' : 'Let your space shine'}
          </Text>
          <Text style={[styles.subtitle, { textAlign, writingDirection }]}>
            {isAr
              ? 'وسائل الراحة اليومية والزوايا المفضلة والتفاصيل الصغيرة التي تجعل الإقامة مميزة.'
              : 'The everyday comforts, favourite corners and little details that make a stay yours.'}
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

        {stepIndex === 2 ? (
          <View style={styles.section}>
            <Text style={[styles.title, { textAlign, writingDirection }]}>
              {isAr ? 'أعطِ الضيوف نظرة أولى' : 'Give guests a first look'}
            </Text>
            <Text style={[styles.subtitle, { textAlign, writingDirection }]}>
              {isAr
                ? 'ابدأ بـ 5 صور على الأقل. اعرض الغرف والإضاءة والتفاصيل المميزة.'
                : 'Start with at least 5 photos. Show the rooms, the light and the details you love.'}
            </Text>

            <View style={styles.stackList}>
              <PressableScale
                disabled={remainingPhotoCount === 0 || busyAction !== null}
                onPress={chooseFromGallery}
                style={[styles.photoActionCard, { flexDirection: rowDirection }]}>
                <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
                  <Path
                    d="M12 5V19M5 12H19"
                    stroke={Palette.primary}
                    strokeWidth={1.8}
                    strokeLinecap="round"
                  />
                </Svg>
                <Text style={[styles.photoActionText, { writingDirection }]}>
                  {busyAction === 'gallery'
                    ? isAr ? 'جارٍ فتح المعرض...' : 'Opening gallery...'
                    : isAr ? 'اختر من المعرض' : 'Choose from gallery'}
                </Text>
              </PressableScale>

              <PressableScale
                disabled={remainingPhotoCount === 0 || busyAction !== null}
                onPress={useCamera}
                style={[styles.photoActionCard, { flexDirection: rowDirection }]}>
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
                <Text style={[styles.photoActionText, { writingDirection }]}>
                  {busyAction === 'camera'
                    ? isAr ? 'جارٍ فتح الكاميرا...' : 'Opening camera...'
                    : isAr ? 'استخدم الكاميرا' : 'Use your camera'}
                </Text>
              </PressableScale>
            </View>

            {pickerError ? (
              <Text
                accessibilityRole="alert"
                style={[styles.pickerError, { textAlign, writingDirection }]}>
                {pickerError}
              </Text>
            ) : null}
            <PressableScale
              onPress={() => {
                hapticLight();
                setPhotoSheetVisible(true);
              }}
              style={styles.samplePhotosButton}>
              <Text style={styles.samplePhotosText}>
                {isAr ? 'تصفح الصور النموذجية' : 'Browse sample photos'}
              </Text>
            </PressableScale>

            <View style={[styles.selectedHeader, { flexDirection: rowDirection }]}>
              <Text style={[styles.groupHeading, { writingDirection }]}>
                {isAr
                  ? `الصور المختارة (${selectedPhotos.length} / 12)`
                  : `${selectedPhotos.length} / 12 Photos`}
              </Text>
              <Text style={[styles.photoHint, { writingDirection }]}>
                {isAr ? 'اسحب لإعادة الترتيب · اضغط للغلاف' : 'Drag/swipe to reorder · Tap for Cover'}
              </Text>
            </View>

            <View style={styles.walkthroughBanner}>
              <Text style={[styles.walkthroughText, { textAlign, writingDirection }]}>
                {isAr
                  ? 'ترتيب مقترح: الغلاف ← المعيشة ← المطبخ ← النوم ← الحمام'
                  : 'Walkthrough tip: Cover → Living → Kitchen → Bedroom → Bath'}
              </Text>
            </View>

            <View style={[styles.photoGrid, { flexDirection: rowDirection }]}>
              {selectedPhotos.map((photo, idx) => {
                const roomTag = photo.kind === 'catalog'
                  ? draft.photoTags?.[photo.key] ?? 'Living room'
                  : 'Living room';
                const roomTagLabel = isAr ? ROOM_TAG_AR[roomTag] : roomTag;
                return (
                  <View key={photo.id} style={styles.photoGridCol}>
                    <DraggablePhotoCard
                      photo={photo}
                      index={idx}
                      total={selectedPhotos.length}
                      roomTagLabel={roomTagLabel}
                      coverLabel={isAr ? 'الغلاف' : 'Cover'}
                      isRTL={isRTL}
                      rowDirection={rowDirection}
                      onPromoteCover={promotePhotoToCover}
                      onRemove={removePhoto}
                      onCycleTag={cyclePhotoTag}
                      onMove={movePhoto}
                      removeLabel={isAr ? 'حذف الصورة' : 'Remove photo'}
                    />
                  </View>
                );
              })}
            </View>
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
                <Image
                  source={
                    selectedPhotos[0]?.source ??
                    resolveHostPhotoSource(draft.photoKeys[0] ?? 'bole')
                  }
                  style={styles.previewImg}
                  contentFit="cover"
                />
                <View style={styles.previewBody}>
                  <Text style={styles.previewLocation}>
                    {draft.address.street || 'Bole'} · {draft.address.city || 'Addis Ababa'}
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

            <View style={[styles.personalityGrid, { flexDirection: rowDirection }]}>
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
                      {isAr
                        ? ({
                            Peaceful: 'هادئ',
                            Stylish: 'أنيق',
                            'Family-friendly': 'مناسب للعائلات',
                            Central: 'مركزي',
                            Spacious: 'واسع',
                          } as Record<string, string>)[opt.key]
                        : opt.key}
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
        disabled={isContinueDisabled}
        onContinue={handleContinue}
      />

      <SpringBottomSheet
        visible={photoSheetVisible}
        onClose={() => setPhotoSheetVisible(false)}>
        <View style={styles.sheetWrap}>
          <View style={styles.sheetTopClose}>
            <PressableScale onPress={() => setPhotoSheetVisible(false)}>
              <CloseCircleIcon size={40} />
            </PressableScale>
          </View>
          <Text style={styles.title}>Photo Story</Text>
          <Text style={styles.subtitle}>
            Choose at least 5 photos ({selectedPhotos.length} of 12 selected). Tap a room tag to label.
          </Text>
          <Text style={styles.walkthroughText}>
            Suggested order: Cover → Living → Kitchen → Bedroom → Bath
          </Text>

          <ScrollView style={styles.sheetScroll} showsVerticalScrollIndicator={false}>
            <View style={styles.catalogGrid}>
              {HOST_PHOTO_CATALOG.map((item) => {
                const selected = draft.photoKeys.includes(item.key);
                const atPhotoLimit = selectedPhotos.length >= 12;
                const roomTag = draft.photoTags?.[item.key] ?? 'Living room';
                return (
                  <View key={item.key} style={styles.gridCol}>
                    <View
                      style={[styles.catalogTile, selected && styles.catalogTileSelected]}>
                      <PressableScale onPress={() => togglePhoto(item.key)}>
                        <Image source={item.source} style={styles.catalogImg} contentFit="cover" />
                      </PressableScale>
                      <View style={styles.catalogCaption}>
                        <PressableScale
                          onPress={() => cyclePhotoTag(item.key)}
                          style={styles.catalogTagTap}>
                          <Text style={styles.catalogLabel}>
                            {selected ? roomTag : item.label}
                          </Text>
                        </PressableScale>
                        <PressableScale
                          disabled={!selected && atPhotoLimit}
                          onPress={() => togglePhoto(item.key)}>
                          <Text style={[styles.catalogCheck, !selected && atPhotoLimit && styles.catalogCheckDisabled]}>
                            {selected ? 'Added' : atPhotoLimit ? 'Limit reached' : 'Add'}
                          </Text>
                        </PressableScale>
                      </View>
                    </View>
                  </View>
                );
              })}
            </View>
          </ScrollView>

          <PressableScale
            onPress={() => setPhotoSheetVisible(false)}
            style={styles.sheetDoneBtn}>
            <Text style={styles.sheetDoneText}>Done ({selectedPhotos.length} photos)</Text>
          </PressableScale>
        </View>
      </SpringBottomSheet>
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
    letterSpacing: 1.2,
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
    letterSpacing: -1,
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
