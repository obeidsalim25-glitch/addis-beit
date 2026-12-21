import { type Href, useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';

import Animated, { FadeInDown } from 'react-native-reanimated';

import { PressableScale } from '@/components/AnimatedPrimitives';
import { ApartmentCard } from '@/components/ApartmentCard';
import { Header } from '@/components/Header';
import { HeartIcon } from '@/components/Icons';
import { SafeText as Text } from '@/components/SafeText';
import { type FilterNeighborhood } from '@/components/booking/SearchFilterModal';
import { FontFamilies, Palette, Spacing } from '@/constants/theme';
import { useLanguage } from '@/context/LanguageContext';
import { useSaved } from '@/context/SavedContext';
import { hapticLight, hapticSelection } from '@/utils/haptics';

const SAVED_FILTERS: FilterNeighborhood[] = [
  'all',
  'bole',
  'fiyalBet',
  'kazanchis',
  'cmc',
  'oldAirport',
];

export default function SavedScreen() {
  const router = useRouter();
  const { width: screenWidth } = useWindowDimensions();
  const { language, isRTL, t, alignStart, textAlign, writingDirection } = useLanguage();
  const { savedIds, savedApartments, loading, error, reload } = useSaved();

  const [selectedNeighborhood, setSelectedNeighborhood] =
    useState<FilterNeighborhood>('all');

  const filteredSavedApartments = useMemo(() => {
    return savedApartments.filter((apt) => {
      if (!savedIds.includes(apt.id)) return false;
      if (selectedNeighborhood !== 'all' && apt.neighborhood !== selectedNeighborhood) {
        return false;
      }
      return true;
    });
  }, [savedApartments, savedIds, selectedNeighborhood]);

  const cardWidth = Math.min(720, Math.max(0, screenWidth - Spacing.base * 2));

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
          savedIds.length === 0 && !loading && !error && styles.contentEmptyGrow,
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

        {loading ? (
          <View style={styles.feedbackState}>
            <ActivityIndicator color={Palette.primary} />
            <Text style={[styles.feedbackText, { writingDirection }]}>
              {t.savedScreen.loading}
            </Text>
          </View>
        ) : error ? (
          <View style={styles.feedbackState}>
            <Text style={[styles.feedbackText, { textAlign, writingDirection }]}>
              {t.savedScreen.loadError}
            </Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => void reload()}
              style={({ pressed }) => [styles.retryButton, pressed && styles.pressed]}>
              <Text style={[styles.retryButtonText, { writingDirection }]}>
                {t.savedScreen.retry}
              </Text>
            </Pressable>
          </View>
        ) : savedIds.length === 0 ? (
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
          <>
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
            {filteredSavedApartments.length === 0 ? (
              <View style={styles.emptyWrapper}>
                <Text style={[styles.emptyTitle, { writingDirection }]}>
                  {t.noSearchResults}
                </Text>
              </View>
            ) : (
              <View style={styles.cardsList}>
                {filteredSavedApartments.map((apartment, index) => (
                  <Animated.View
                    key={apartment.id}
                    entering={FadeInDown.delay(Math.min(index, 5) * 65).duration(240)}>
                    <ApartmentCard
                      apartment={apartment}
                      width={cardWidth}
                      onPress={(apt) => router.push(`/apartment/${apt.id}` as Href)}
                    />
                  </Animated.View>
                ))}
              </View>
            )}
          </>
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
    width: '100%',
    maxWidth: 840,
    alignSelf: 'center',
    paddingTop: Spacing.base,
    gap: Spacing.three,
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
    lineHeight: 36,
    color: Palette.textPrimary,
  },
  subtitle: {
    fontFamily: FontFamilies.regular,
    fontSize: 13,
    lineHeight: 18.5,
    color: Palette.textSecondary,
  },
  filtersList: {
    overflow: 'visible',
    flexGrow: 0,
  },
  filtersContent: {
    paddingHorizontal: Spacing.base,
    paddingEnd: 32,
    paddingVertical: Spacing.one,
    gap: Spacing.two,
  },
  filterPill: {
    minHeight: 44,
    paddingHorizontal: 16,
    paddingVertical: Spacing.two,
    borderRadius: 999,
    backgroundColor: Palette.surface,
    borderWidth: 1,
    borderColor: Palette.border,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  filterPillActive: {
    backgroundColor: Palette.surface,
    borderColor: Palette.primary,
  },
  filterPillText: {
    fontFamily: FontFamilies.medium,
    fontSize: 12,
    lineHeight: 17,
    color: Palette.textSecondary,
    textAlign: 'center',
    flexShrink: 0,
  },
  filterPillTextActive: {
    fontFamily: FontFamilies.semiBold,
    color: Palette.primary,
  },
  cardsList: {
    paddingHorizontal: Spacing.base,
    gap: Spacing.three,
    overflow: 'visible',
  },
  feedbackState: {
    minHeight: 180,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.base,
    gap: Spacing.md,
  },
  feedbackText: {
    fontFamily: FontFamilies.regular,
    fontSize: 14,
    lineHeight: 20,
    color: Palette.textSecondary,
    textAlign: 'center',
  },
  retryButton: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: Spacing.four,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: Palette.border,
    backgroundColor: Palette.surface,
  },
  retryButtonText: {
    fontFamily: FontFamilies.medium,
    fontSize: 13,
    lineHeight: 18.5,
    color: Palette.primary,
  },
  emptyWrapper: {
    flex: 1,
    paddingHorizontal: Spacing.four,
    paddingVertical: 32,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.three,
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
    gap: Spacing.one,
    alignItems: 'center',
  },
  emptyTitle: {
    fontFamily: FontFamilies.medium,
    fontSize: 16,
    lineHeight: 21,
    color: Palette.textPrimary,
    textAlign: 'center',
  },
  emptyBody: {
    fontFamily: FontFamilies.regular,
    fontSize: 14,
    lineHeight: 20,
    color: Palette.textSecondary,
    textAlign: 'center',
  },
  exploreBtn: {
    marginTop: 6,
    width: '100%',
    height: 48,
    borderRadius: 14,
    backgroundColor: Palette.primary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  exploreBtnText: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 15,
    lineHeight: 21,
    color: Palette.textInverse,
  },
  pressed: {
    opacity: 0.85,
  },
});
