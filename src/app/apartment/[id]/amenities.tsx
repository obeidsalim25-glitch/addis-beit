import { useLocalSearchParams, useRouter } from 'expo-router';
import React from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  AcOffIcon,
  AddedAmenityIcon,
  BackArrowIcon,
  BedLinenIcon,
  CctvIcon,
  CityViewIcon,
  CoffeeIcon,
  DeskIcon,
  DoorLockIcon,
  EssentialsIcon,
  FridgeIcon,
  HangersIcon,
  HomeSmallIcon,
  IronIcon,
  ListingAmenityIcon,
  MiniFridgeIcon,
  TvIcon,
  WasherIcon,
  WaterIcon,
  WifiIcon,
} from '@/components/DetailIcons';
import { SafeText as Text } from '@/components/SafeText';
import { FontFamilies, Palette, Radii, Spacing } from '@/constants/theme';
import { useLanguage } from '@/context/LanguageContext';
import { useApartmentListing } from '@/hooks/useApartmentListing';
import { SETTINGS_COPY } from '@/data/settingsCopy';
import { localizeAmenityLabel } from '@/utils/amenityLocalization';

type AmenityCategoryKey =
  | 'scenic'
  | 'bathroom'
  | 'bedroom'
  | 'safety'
  | 'internet'
  | 'kitchen'
  | 'utilities'
  | 'services'
  | 'notIncluded'
  | 'outdoor'
  | 'other';

type AmenityItem = {
  key: string;
  icon: React.ReactNode;
  label: string;
  muted?: boolean;
};

type AmenityCategory = {
  key: string;
  title: string;
  items: AmenityItem[];
};

const amenityCategoryOrder: AmenityCategoryKey[] = [
  'internet',
  'kitchen',
  'bedroom',
  'bathroom',
  'utilities',
  'services',
  'safety',
  'outdoor',
  'scenic',
  'other',
  'notIncluded',
];
const fallbackCategoryOrder: string[] = amenityCategoryOrder;

function getListingAmenityCategory(label: string): AmenityCategoryKey {
  const normalized = label.toLowerCase();
  if (normalized.includes('support')) return 'services';
  if (normalized.includes('air conditioning')) return 'notIncluded';
  if (
    normalized.includes('wi-fi') ||
    normalized.includes('wifi') ||
    normalized.includes('internet') ||
    normalized.includes('workspace') ||
    normalized.includes('desk')
  ) {
    return 'internet';
  }
  if (
    normalized.includes('kitchen') ||
    normalized.includes('fridge') ||
    normalized.includes('coffee') ||
    normalized.includes('microwave') ||
    normalized.includes('cooking basics') ||
    normalized.includes('dishes') ||
    normalized.includes('cutlery')
  ) {
    return 'kitchen';
  }
  if (
    normalized.includes('secure') ||
    normalized.includes('security') ||
    normalized.includes('keypad') ||
    normalized.includes('check-in') ||
    normalized.includes('lock') ||
    normalized.includes('cctv') ||
    normalized.includes('access')
  ) {
    return 'safety';
  }
  if (
    normalized.includes('hot water') ||
    normalized.includes('washing machine') ||
    normalized.includes('washer') ||
    normalized.includes('bath') ||
    normalized.includes('essentials') ||
    normalized.includes('towel') ||
    normalized.includes('hair dryer')
  ) {
    return 'bathroom';
  }
  if (
    normalized.includes('utilities') ||
    normalized.includes('generator') ||
    normalized.includes('power') ||
    normalized.includes('water')
  ) {
    return 'utilities';
  }
  if (
    normalized.includes('tv') ||
    normalized.includes('iron') ||
    normalized.includes('linen') ||
    normalized.includes('hanger') ||
    normalized.includes('bedding')
  ) {
    return 'bedroom';
  }
  if (
    normalized.includes('parking') ||
    normalized.includes('balcony') ||
    normalized.includes('garden') ||
    normalized.includes('outdoor')
  ) {
    return 'outdoor';
  }
  if (
    normalized.includes('view') ||
    normalized.includes('panorama') ||
    normalized.includes('city')
  ) {
    return 'scenic';
  }
  return 'other';
}

export default function AmenitiesScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { language, isRTL, t, rowDirection, alignStart, textAlign, writingDirection } =
    useLanguage();
  const { apartment, loading, error, retry } = useApartmentListing(id);
  const listingCopy = SETTINGS_COPY[language].listings;

  const header = (
    <View style={[styles.topSafeArea, { paddingTop: insets.top }]}>
      <View style={[styles.header, { flexDirection: rowDirection }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Back"
          onPress={() => {
            if (router.canGoBack()) {
              router.back();
              return;
            }
            router.replace(`/apartment/${id}`);
          }}
          style={({ pressed }) => [styles.backBtn, pressed && styles.pressed]}>
          <BackArrowIcon size={20} color={Palette.textPrimary} mirrored={isRTL} />
        </Pressable>
      </View>
      <View style={styles.headerDivider} />
    </View>
  );

  if (!apartment) {
    return (
      <View style={styles.screen}>
        {header}
        <View style={styles.statusContent}>
          {loading ? <ActivityIndicator size="small" color={Palette.primary} /> : null}
          <Text style={[styles.statusMessage, { textAlign, writingDirection }]}>
            {loading ? listingCopy.loading : error ? listingCopy.loadError : listingCopy.notFound}
          </Text>
          {error ? (
            <Pressable
              accessibilityRole="button"
              onPress={retry}
              style={({ pressed }) => [styles.retry, pressed && styles.pressed]}>
              <Text style={styles.retryText}>{listingCopy.retry}</Text>
            </Pressable>
          ) : null}
        </View>
      </View>
    );
  }

  const categories: AmenityCategory[] = [
    {
      key: 'scenic',
      title: t.amenitiesModal.categories.scenic,
      items: [
        {
          key: 'cityView',
          icon: <CityViewIcon size={21} />,
          label: t.amenitiesModal.items.cityView,
        },
      ],
    },
    {
      key: 'bathroom',
      title: t.amenitiesModal.categories.bathroom,
      items: [
        {
          key: 'hotWater',
          icon: <WaterIcon size={21} />,
          label: t.amenitiesModal.items.hotWater,
        },
        {
          key: 'washer',
          icon: <WasherIcon size={21} />,
          label: t.amenitiesModal.items.washer,
        },
        {
          key: 'bathEssentials',
          icon: <EssentialsIcon size={20} />,
          label: t.amenitiesModal.items.essentials,
        },
      ],
    },
    {
      key: 'bedroom',
      title: t.amenitiesModal.categories.bedroom,
      items: [
        { key: 'tv', icon: <TvIcon size={22} />, label: t.amenitiesModal.items.tv },
        { key: 'iron', icon: <IronIcon size={21} />, label: t.amenitiesModal.items.iron },
        {
          key: 'bedLinen',
          icon: <BedLinenIcon size={20} />,
          label: t.amenitiesModal.items.bedLinen,
        },
        {
          key: 'hangers',
          icon: <HangersIcon size={20} />,
          label: t.amenitiesModal.items.hangers,
        },
        {
          key: 'bedEssentials',
          icon: <EssentialsIcon size={20} />,
          label: t.amenitiesModal.items.essentials,
        },
      ],
    },
    {
      key: 'safety',
      title: t.amenitiesModal.categories.safety,
      items: [
        {
          key: 'doorLock',
          icon: <DoorLockIcon size={21} />,
          label: t.amenitiesModal.items.doorLock,
        },
        { key: 'cctv', icon: <CctvIcon size={22} />, label: t.amenitiesModal.items.cctv },
      ],
    },
    {
      key: 'internet',
      title: t.amenitiesModal.categories.internet,
      items: [
        { key: 'wifi', icon: <WifiIcon size={21} />, label: t.amenitiesModal.items.wifi },
        {
          key: 'workspace',
          icon: <DeskIcon size={21} />,
          label: t.amenitiesModal.items.workspace,
        },
      ],
    },
    {
      key: 'kitchen',
      title: t.amenitiesModal.categories.kitchen,
      items: [
        { key: 'fridge', icon: <FridgeIcon size={20} />, label: t.amenitiesModal.items.fridge },
        {
          key: 'miniFridge',
          icon: <MiniFridgeIcon size={19} />,
          label: t.amenitiesModal.items.miniFridge,
        },
        {
          key: 'coffee',
          icon: <CoffeeIcon size={20} />,
          label: t.amenitiesModal.items.coffeeMaker,
        },
      ],
    },
    {
      key: 'outdoor',
      title: t.amenitiesModal.categories.outdoor,
      items: [
        {
          key: 'balcony',
          icon: <AddedAmenityIcon name="Balcony" size={20} />,
          label: t.amenitiesModal.items.balcony,
        },
        {
          key: 'garden',
          icon: <HomeSmallIcon size={20} />,
          label: t.amenitiesModal.items.backGarden,
        },
      ],
    },
    {
      key: 'notIncluded',
      title: t.amenitiesModal.categories.notIncluded,
      items: [
        {
          key: 'ac',
          icon: <AcOffIcon size={20} color={Palette.textSecondary} />,
          label: t.amenitiesModal.items.airConditioning,
          muted: true,
        },
      ],
    },
  ];

  const amenityItemsByCategory: Partial<Record<AmenityCategoryKey, AmenityItem[]>> = {};
  apartment.amenities?.forEach((label, index) => {
    const categoryKey = getListingAmenityCategory(label);
    const items = amenityItemsByCategory[categoryKey] ?? [];
    const muted = categoryKey === 'notIncluded';
    items.push({
      key: `${categoryKey}-${index}`,
      icon:
        muted && label.toLowerCase().includes('air conditioning') ? (
          <AcOffIcon size={21} color={Palette.textSecondary} />
        ) : (
          <ListingAmenityIcon label={label} size={21} />
        ),
      label:
        language === 'ar'
          ? localizeAmenityLabel(label, t.amenitiesModal.items)
          : label,
      muted,
    });
    amenityItemsByCategory[categoryKey] = items;
  });
  const listingCategories = amenityCategoryOrder.flatMap((key) => {
    const items = amenityItemsByCategory[key];
    return items?.length
      ? [{ key, title: t.amenitiesModal.categories[key], items }]
      : [];
  });
  const displayedCategories =
    apartment.amenities === undefined
      ? [...categories].sort(
          (left, right) =>
            fallbackCategoryOrder.indexOf(left.key) -
            fallbackCategoryOrder.indexOf(right.key),
        )
      : listingCategories;

  return (
    <View style={styles.screen}>
      {header}

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom, Spacing.four) + Spacing.four },
        ]}>
        <Text style={[styles.pageTitle, { textAlign, writingDirection }]}>
          {t.amenitiesModal.title}
        </Text>

        {displayedCategories.length ? (
          <View style={styles.categoriesStack}>
            {displayedCategories.map((category) => (
            <View
              key={category.key}
              style={[styles.categoryBlock, { alignItems: alignStart }]}>
              <Text style={[styles.categoryTitle, { textAlign, writingDirection }]}>
                {category.title}
              </Text>

              <View style={styles.itemsList}>
                {category.items.map((item) => (
                  <View key={item.key}>
                    <View style={[styles.itemRow, { flexDirection: rowDirection }]}>
                      {item.icon}
                      <Text
                        style={[
                          styles.itemLabel,
                          item.muted && styles.itemLabelMuted,
                          { textAlign, writingDirection },
                        ]}>
                        {item.label}
                      </Text>
                    </View>
                    <View style={styles.rowDivider} />
                  </View>
                ))}
              </View>
            </View>
            ))}
          </View>
        ) : (
          <Text style={[styles.statusMessage, { textAlign, writingDirection }]}>
            {listingCopy.noAmenities}
          </Text>
        )}
      </ScrollView>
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
  headerDivider: {
    height: 1,
    marginHorizontal: Spacing.base,
    backgroundColor: Palette.dividerLight,
  },
  scrollContent: {
    paddingHorizontal: Spacing.base,
    paddingTop: Spacing.four,
    gap: 32,
  },
  pageTitle: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 24,
    lineHeight: 30,
    color: Palette.textPrimary,
  },
  statusContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.base,
    gap: Spacing.md,
  },
  statusMessage: {
    fontFamily: FontFamilies.regular,
    fontSize: 15,
    lineHeight: 23,
    color: Palette.textSecondary,
  },
  retry: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: Spacing.md,
  },
  retryText: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 14,
    color: Palette.primary,
  },
  categoriesStack: {
    gap: 32,
  },
  categoryBlock: {
    gap: Spacing.three,
    width: '100%',
  },
  categoryTitle: {
    fontFamily: FontFamilies.regular,
    fontSize: 17,
    lineHeight: 26,
    color: Palette.textPrimary,
  },
  itemsList: {
    width: '100%',
    gap: 8,
  },
  itemRow: {
    height: 44,
    alignItems: 'center',
    gap: 14,
  },
  itemLabel: {
    fontFamily: FontFamilies.regular,
    fontSize: 14,
    lineHeight: 20,
    color: Palette.textPrimary,
    flex: 1,
    minWidth: 0,
    flexShrink: 1,
  },
  itemLabelMuted: {
    color: Palette.textSecondary,
    textDecorationLine: 'line-through',
  },
  rowDivider: {
    height: 1,
    backgroundColor: Palette.border,
    width: '100%',
  },
  pressed: {
    opacity: 0.78,
  },
});
