import React, { useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CloseCircleIcon } from '@/components/DetailIcons';
import { SearchIcon } from '@/components/Icons';
import { SafeText as Text } from '@/components/SafeText';
import { SafeTextInput as TextInput } from '@/components/SafeTextInput';
import {
  BookingDate,
  DateRangeCalendar,
} from '@/components/booking/DateRangeCalendar';
import {
  GuestCounts,
  GuestCountersCard,
} from '@/components/booking/GuestCountersCard';
import { FontFamilies, Palette, Radii, Shadows, Spacing } from '@/constants/theme';
import { NeighborhoodKey, useLanguage } from '@/context/LanguageContext';
import { APARTMENTS, type Apartment } from '@/data/apartments';
import { hapticLight, hapticSelection } from '@/utils/haptics';
import { getNeighborhoodLabel as formatNeighborhoodLabel } from '@/utils/neighborhoodLabels';

export type FilterNeighborhood = 'all' | NeighborhoodKey;

export interface ExploreFilters {
  neighborhood: FilterNeighborhood;
  query: string;
  checkIn: BookingDate | null;
  checkOut: BookingDate | null;
  guests: GuestCounts;
}

export const DEFAULT_EXPLORE_FILTERS: ExploreFilters = {
  neighborhood: 'all',
  query: '',
  checkIn: null,
  checkOut: null,
  guests: { adults: 1, children: 0, infants: 0 },
};

export function filterApartmentsList(
  filters: ExploreFilters,
  apartments: Apartment[] = APARTMENTS,
) {
  const q = filters.query.trim().toLowerCase();
  const seatedGuests = filters.guests.adults + filters.guests.children;

  return apartments.filter((apt) => {
    if (filters.neighborhood !== 'all' && apt.neighborhood !== filters.neighborhood) {
      return false;
    }
    if (seatedGuests > apt.guests) {
      return false;
    }
    if (q) {
      const hay = [
        apt.title.en,
        apt.title.ar,
        apt.fullTitle.en,
        apt.fullTitle.ar,
        apt.checkoutLocation.en,
        apt.checkoutLocation.ar,
        apt.address ?? '',
        apt.neighborhood.replace(/([a-z])([A-Z])/g, '$1 $2'),
        apt.neighborhoodName ?? '',
        apt.neighborhood === 'oldAirport' ? 'old airport المطار القديم' : '',
      ]
        .join(' ')
        .toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

interface SearchFilterModalProps {
  visible: boolean;
  filters: ExploreFilters;
  apartments?: Apartment[];
  onClose: () => void;
  onApply: (next: ExploreFilters) => void;
}

const NEIGHBORHOOD_OPTIONS: FilterNeighborhood[] = [
  'all',
  'bole',
  'fiyalBet',
  'kazanchis',
  'cmc',
  'oldAirport',
];

export function SearchFilterModal({
  visible,
  filters,
  apartments = APARTMENTS,
  onClose,
  onApply,
}: SearchFilterModalProps) {
  const insets = useSafeAreaInsets();
  const { language, isRTL, t, rowDirection, alignStart, textAlign, writingDirection } =
    useLanguage();

  const [draft, setDraft] = useState<ExploreFilters>(filters);

  React.useEffect(() => {
    if (visible) {
      setDraft(filters);
    }
  }, [visible, filters]);

  const matchingCount = useMemo(
    () => filterApartmentsList(draft, apartments).length,
    [apartments, draft],
  );

  const getNeighborhoodLabel = (key: FilterNeighborhood): string => {
    if (key === 'all') return t.searchModal.allNeighborhoods;
    return formatNeighborhoodLabel(key, language, t.neighborhoods[key]);
  };

  const handleClearAll = () => {
    hapticSelection();
    setDraft(DEFAULT_EXPLORE_FILTERS);
  };

  const handleApply = () => {
    hapticLight();
    onApply(draft);
    onClose();
  };

  return (
    <Modal
      transparent
      visible={visible}
      statusBarTranslucent
      animationType="fade"
      presentationStyle="overFullScreen"
      onRequestClose={onClose}>
      <View
        style={[
          styles.overlayBackdrop,
          { direction: Platform.OS === 'web' && isRTL ? 'rtl' : 'ltr' },
        ]}>
        <Pressable style={styles.topTapDismiss} onPress={onClose} />
        <KeyboardAvoidingView
          style={styles.sheetContainer}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          {/* Top bar */}
          <View
            style={[
              styles.headerRow,
              {
                flexDirection: rowDirection,
                paddingTop: Spacing.three,
              },
            ]}>
          <View style={styles.headerSpacer} />
          <Text style={[styles.headerTitle, { writingDirection }]}>
            {t.searchModal.title}
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close search filters"
            onPress={onClose}
            style={styles.closeBtn}>
            <CloseCircleIcon size={40} />
          </Pressable>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.scrollContent}>
          {/* Keyword Search */}
          <View style={styles.sectionBlock}>
            <Text style={[styles.sectionTitle, { textAlign, writingDirection }]}>
              {t.searchModal.keywordLabel}
            </Text>
            <View style={[styles.searchInputBox, { flexDirection: rowDirection }]}>
              <SearchIcon size={18} color={Palette.primary} />
              <TextInput
                value={draft.query}
                onChangeText={(text) => setDraft((prev) => ({ ...prev, query: text }))}
                placeholder={t.searchInputPlaceholder}
                placeholderTextColor={Palette.textMuted}
                returnKeyType="search"
                style={[styles.textInput, { textAlign, writingDirection }]}
              />
              {draft.query.length > 0 && (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={t.clearSearch}
                  onPress={() => {
                    hapticSelection();
                    setDraft((prev) => ({ ...prev, query: '' }));
                  }}>
                  <Text style={styles.clearInlineText}>{t.clearSearch}</Text>
                </Pressable>
              )}
            </View>
          </View>

          {/* Neighborhood Filter Chips */}
          <View style={styles.sectionBlock}>
            <Text style={[styles.sectionTitle, { textAlign, writingDirection }]}>
              {t.searchModal.neighborhoodLabel}
            </Text>
            <View style={[styles.chipsWrap, { flexDirection: rowDirection }]}>
              {NEIGHBORHOOD_OPTIONS.map((option) => {
                const isSelected = draft.neighborhood === option;
                return (
                  <Pressable
                    key={option}
                    accessibilityRole="button"
                    accessibilityState={{ selected: isSelected }}
                    onPress={() => {
                      hapticSelection();
                      setDraft((prev) => ({ ...prev, neighborhood: option }));
                    }}
                    style={[styles.chip, isSelected && styles.chipSelected]}>
                    <Text
                      style={[
                        styles.chipLabel,
                        isSelected && styles.chipLabelSelected,
                        { writingDirection },
                      ]}>
                      {getNeighborhoodLabel(option)}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* Dynamic 12-Month Dates */}
          <View style={styles.sectionBlock}>
            <Text style={[styles.sectionTitle, { textAlign, writingDirection }]}>
              {t.searchModal.datesLabel}
            </Text>
            <DateRangeCalendar
              checkIn={draft.checkIn}
              checkOut={draft.checkOut}
              showInlinePricing={false}
              onChangeRange={(checkIn, checkOut) =>
                setDraft((prev) => ({ ...prev, checkIn, checkOut }))
              }
            />
          </View>

          {/* Guest Counters */}
          <View style={[styles.sectionBlock, { alignItems: alignStart }]}>
            <Text style={[styles.sectionTitle, { textAlign, writingDirection }]}>
              {t.searchModal.guestsLabel}
            </Text>
            <View style={styles.fullWidth}>
              <GuestCountersCard
                guests={draft.guests}
                maxGuests={6}
                onChange={(guests) => setDraft((prev) => ({ ...prev, guests }))}
              />
            </View>
          </View>
        </ScrollView>

        {/* Bottom sticky footer */}
        <View
          style={[
            styles.footerBar,
            {
              flexDirection: rowDirection,
              paddingBottom: Math.max(insets.bottom, Spacing.three),
            },
          ]}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t.searchModal.clearAll}
            onPress={handleClearAll}
            style={styles.clearAllBtn}>
            <Text style={styles.clearAllText}>{t.searchModal.clearAll}</Text>
          </Pressable>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t.searchModal.showStays(matchingCount)}
            onPress={handleApply}
            style={({ pressed }) => [
              styles.applyBtn,
              pressed && styles.applyBtnPressed,
            ]}>
            <Text style={styles.applyBtnText}>
              {t.searchModal.showStays(matchingCount)}
            </Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlayBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    justifyContent: 'flex-end',
  },
  topTapDismiss: {
    height: '8%',
  },
  sheetContainer: {
    flex: 1,
    backgroundColor: Palette.background,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    overflow: 'hidden',
  },
  headerRow: {
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.base,
    paddingBottom: Spacing.md,
    backgroundColor: Palette.surface,
    borderBottomWidth: 1,
    borderBottomColor: Palette.border,
  },
  headerSpacer: {
    width: 40,
  },
  headerTitle: {
    flex: 1,
    minWidth: 0,
    fontFamily: FontFamilies.semiBold,
    fontSize: 16,
    lineHeight: 22,
    color: Palette.textPrimary,
  },
  closeBtn: {
    width: 40,
    height: 40,
  },
  scrollContent: {
    paddingHorizontal: Spacing.base,
    paddingTop: Spacing.base,
    paddingBottom: Spacing.four,
    gap: Spacing.four,
  },
  sectionBlock: {
    gap: Spacing.sm,
  },
  sectionTitle: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 15,
    lineHeight: 21,
    color: Palette.textPrimary,
  },
  searchInputBox: {
    alignItems: 'center',
    backgroundColor: Palette.surface,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: Radii.card,
    paddingHorizontal: 14,
    height: 50,
    gap: 10,
    ...Shadows.card,
  },
  textInput: {
    flex: 1,
    fontFamily: FontFamilies.regular,
    fontSize: 14,
    lineHeight: 20,
    color: Palette.textPrimary,
    paddingVertical: 0,
  },
  clearInlineText: {
    fontFamily: FontFamilies.medium,
    fontSize: 12,
    color: Palette.primary,
  },
  chipsWrap: {
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    backgroundColor: Palette.surface,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: Radii.pill,
    paddingHorizontal: 16,
    paddingVertical: 8,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadows.card,
  },
  chipSelected: {
    backgroundColor: Palette.surface,
    borderColor: Palette.primary,
  },
  chipLabel: {
    fontFamily: FontFamilies.medium,
    fontSize: 13,
    lineHeight: 18.5,
    color: Palette.textPrimary,
  },
  chipLabelSelected: {
    color: Palette.primary,
  },
  fullWidth: {
    width: '100%',
  },
  footerBar: {
    backgroundColor: Palette.surface,
    borderTopWidth: 1,
    borderTopColor: Palette.border,
    paddingHorizontal: Spacing.base,
    paddingTop: Spacing.md,
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.md,
  },
  clearAllBtn: {
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  clearAllText: {
    fontFamily: FontFamilies.medium,
    fontSize: 14,
    color: Palette.textPrimary,
    textDecorationLine: 'underline',
  },
  applyBtn: {
    flex: 1,
    minWidth: 0,
    flexShrink: 1,
    height: 50,
    borderRadius: Radii.md,
    backgroundColor: Palette.primary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.three,
  },
  applyBtnPressed: {
    opacity: 0.9,
  },
  applyBtnText: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 15,
    lineHeight: 20,
    color: Palette.textInverse,
  },
});
