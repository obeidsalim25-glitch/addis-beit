import { type Href, useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import {
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import Animated, { FadeInDown } from 'react-native-reanimated';

import { PressableScale } from '@/components/AnimatedPrimitives';
import { ApartmentCard } from '@/components/ApartmentCard';
import { Header } from '@/components/Header';
import { HeartIcon } from '@/components/Icons';
import { type FilterNeighborhood } from '@/components/booking/SearchFilterModal';
import { FontFamilies, Palette, Radii, Shadows, Spacing } from '@/constants/theme';
import { useLanguage } from '@/context/LanguageContext';
import { useSaved } from '@/context/SavedContext';
import { APARTMENTS } from '@/data/apartments';
import { hapticLight, hapticSelection } from '@/utils/haptics';

const SAVED_FILTERS: FilterNeighborhood[] = [
  'all',
  'bole',
  'kazanchis',
  'cmc',
  'oldAirport',
];

export default function SavedScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width: screenWidth } = useWindowDimensions();
  const { language, isRTL, t, alignStart, textAlign, writingDirection } = useLanguage();
  const { savedIds } = useSaved();

  const [selectedNeighborhood, setSelectedNeighborhood] =
    useState<FilterNeighborhood>('all');

  const filteredSavedApartments = useMemo(() => {
    return APARTMENTS.filter((apt) => {
      if (!savedIds.includes(apt.id)) return false;
      if (selectedNeighborhood !== 'all' && apt.neighborhood !== selectedNeighborhood) {
        return false;
      }
      return true;
    });
  }, [savedIds, selectedNeighborhood]);

  const cardWidth = Math.max(280, screenWidth - Spacing.base * 2);

  const getChipLabel = (option: FilterNeighborhood): string => {
    if (option === 'all') return t.searchModal.allNeighborhoods;
    const raw = t.neighborhoods[option];
    return language === 'en' && raw === raw.toUpperCase()
      ? raw.charAt(0) + raw.slice(1).toLowerCase()
      : raw;
  };

  return (
    <View style={styles.screen}>
      <Header />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.content,
          filteredSavedApartments.length === 0 && styles.contentEmptyGrow,
          { paddingBottom: 24 },
        ]}>
        {/* Heading */}
        <View style={[styles.titleBlock, { alignItems: alignStart }]}>
          <Text style={[styles.title, { textAlign, writingDirection }]}>
            {t.savedScreen.title}
          </Text>
          <Text style={[styles.subtitle, { textAlign, writingDirection }]}>
            {t.savedScreen.subtitle}
          </Text>
        </View>

        {/* Neighborhood Filters */}
        <FlatList
          key={isRTL ? 'saved-filters-rtl' : 'saved-filters-ltr'}
          data={SAVED_FILTERS}
          keyExtractor={(item) => item}
          horizontal
          inverted={isRTL}
          showsHorizontalScrollIndicator={false}
          style={styles.filtersList}
          contentContainerStyle={styles.filtersContent}
          renderItem={({ item }) => {
            const isActive = selectedNeighborhood === item;
            return (
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ selected: isActive }}
                onPress={() => {
                  hapticSelection();
                  setSelectedNeighborhood(item);
                }}
                style={[styles.filterPill, isActive && styles.filterPillActive]}>
                <Text
                  style={[
                    styles.filterPillText,
                    isActive && styles.filterPillTextActive,
                    { writingDirection },
                  ]}>
                  {getChipLabel(item)}
                </Text>
              </Pressable>
            );
          }}
        />

        {/* Saved List or Empty State (`1432:3916`) */}
        {filteredSavedApartments.length === 0 ? (
          <View style={styles.emptyWrapper}>
            <View style={styles.heartBadgeCircle}>
              <HeartIcon size={30} filled={false} color={Palette.primary} />
            </View>

            <View style={styles.emptyCopy}>
              <Text style={[styles.emptyTitle, { writingDirection }]}>
                {t.savedScreen.emptyTitle}
              </Text>
              <Text style={[styles.emptyBody, { writingDirection }]}>
                {t.savedScreen.emptyBody}
              </Text>
            </View>

            <PressableScale
              accessibilityRole="button"
              accessibilityLabel={t.savedScreen.exploreStays}
              onPress={() => {
                hapticLight();
                router.push('/(tabs)' as Href);
              }}
              style={styles.exploreBtn}>
              <Text style={[styles.exploreBtnText, { writingDirection }]}>
                {t.savedScreen.exploreStays}
              </Text>
            </PressableScale>
          </View>
        ) : (
          <View style={styles.cardsList}>
            {filteredSavedApartments.map((apartment, index) => (
              <Animated.View
                key={apartment.id}
                entering={FadeInDown.delay(Math.min(index, 5) * 65).duration(300)}>
                <ApartmentCard
                  apartment={apartment}
                  width={cardWidth}
                  onPress={(apt) => router.push(`/apartment/${apt.id}` as Href)}
                />
              </Animated.View>
            ))}
          </View>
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
  content: {
    paddingTop: Spacing.base,
    gap: 18,
  },
  contentEmptyGrow: {
    flexGrow: 1,
  },
  titleBlock: {
    paddingHorizontal: Spacing.base,
    gap: 4,
  },
  title: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 28,
    lineHeight: 38,
    color: Palette.textPrimary,
  },
  subtitle: {
    fontFamily: FontFamilies.regular,
    fontSize: 13,
    lineHeight: 19,
    color: Palette.textSecondary,
  },
  filtersList: {
    overflow: 'visible',
    flexGrow: 0,
    marginTop: -8,
    marginBottom: -10,
  },
  filtersContent: {
    paddingHorizontal: Spacing.base,
    paddingTop: 8,
    paddingBottom: 12,
    gap: 6,
  },
  filterPill: {
    minWidth: 52,
    height: 34,
    paddingHorizontal: 14,
    borderRadius: 17,
    backgroundColor: Palette.surface,
    borderWidth: 1,
    borderColor: Palette.border,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadows.card,
  },
  filterPillActive: {
    backgroundColor: Palette.primary,
    borderColor: Palette.primary,
  },
  filterPillText: {
    fontFamily: FontFamilies.medium,
    fontSize: 11,
    lineHeight: 18,
    color: Palette.textSecondary,
    textAlign: 'center',
  },
  filterPillTextActive: {
    fontFamily: FontFamilies.semiBold,
    color: Palette.textInverse,
  },
  cardsList: {
    paddingHorizontal: Spacing.base,
    gap: 17,
    overflow: 'visible',
  },
  emptyWrapper: {
    flex: 1,
    paddingHorizontal: 36,
    paddingVertical: 32,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
  },
  heartBadgeCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: Palette.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyCopy: {
    gap: 4,
    alignItems: 'center',
  },
  emptyTitle: {
    fontFamily: FontFamilies.medium,
    fontSize: 16,
    lineHeight: 26,
    color: Palette.textPrimary,
    textAlign: 'center',
  },
  emptyBody: {
    fontFamily: FontFamilies.regular,
    fontSize: 12,
    lineHeight: 20,
    color: Palette.textSecondary,
    textAlign: 'center',
  },
  exploreBtn: {
    marginTop: 6,
    width: '100%',
    height: 48,
    borderRadius: 12,
    backgroundColor: Palette.primary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  exploreBtnText: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 14,
    lineHeight: 21,
    color: Palette.textInverse,
  },
  pressed: {
    opacity: 0.85,
  },
});
