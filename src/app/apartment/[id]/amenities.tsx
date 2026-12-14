import { useRouter } from 'expo-router';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  AcOffIcon,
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
  IronIcon,
  MiniFridgeIcon,
  TvIcon,
  WasherIcon,
  WaterIcon,
  WifiIcon,
} from '@/components/DetailIcons';
import { SafeText as Text } from '@/components/SafeText';
import { FontFamilies, Palette, Radii, Spacing } from '@/constants/theme';
import { useLanguage } from '@/context/LanguageContext';

export default function AmenitiesScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { isRTL, t, rowDirection, alignStart, textAlign, writingDirection } =
    useLanguage();

  const categories: {
    key: string;
    title: string;
    items: { key: string; icon: React.ReactNode; label: string; muted?: boolean }[];
  }[] = [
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
          icon: <DoorLockIcon size={20} />,
          label: t.amenitiesModal.items.balcony,
        },
        {
          key: 'garden',
          icon: <MiniFridgeIcon size={19} />,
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
        </View>
        <View style={styles.headerDivider} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom, Spacing.four) + Spacing.four },
        ]}>
        <Text style={[styles.pageTitle, { textAlign, writingDirection }]}>
          {t.amenitiesModal.title}
        </Text>

        <View style={styles.categoriesStack}>
          {categories.map((category) => (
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
