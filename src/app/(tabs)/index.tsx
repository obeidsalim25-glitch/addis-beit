import { type Href, useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import React, { type ComponentRef, useCallback, useMemo, useRef, useState } from 'react';
import {
  FlatList,
  Linking,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Switch,
  useWindowDimensions,
  View,
} from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { PressableScale } from '@/components/AnimatedPrimitives';
import { ApartmentCard } from '@/components/ApartmentCard';
import { Header } from '@/components/Header';
import {
  ArrowRightIcon,
  BookingProtectionIcon,
  ClearPricingIcon,
  CtaArrowIcon,
  DirectChatIcon,
  EyebrowDiamondIcon,
  LocationIcon,
  PayBankIcon,
  PayDepositIcon,
  PayTelebirrIcon,
  PayWhatsAppIcon,
  SearchIcon,
  VerifiedHostsIcon,
} from '@/components/Icons';
import {
  formatShortDate,
  serializeBookingDate,
} from '@/components/booking/DateRangeCalendar';
import {
  DEFAULT_EXPLORE_FILTERS,
  type ExploreFilters,
  type FilterNeighborhood,
  filterApartmentsList,
  SearchFilterModal,
} from '@/components/booking/SearchFilterModal';
import { SpringBottomSheet } from '@/components/SpringBottomSheet';
import {
  FontFamilies,
  Palette,
  Radii,
  Shadows,
  Spacing,
  Typography,
} from '@/constants/theme';
import { SafeText as Text } from '@/components/SafeText';
import { buildWhatsAppContactUrl } from '@/utils/whatsapp';
import { getNeighborhoodLabel } from '@/utils/neighborhoodLabels';
import { useLanguage } from '@/context/LanguageContext';
import { useUser } from '@/context/UserContext';
import {
  APARTMENTS,
  type Apartment,
  getApartmentsByCategory,
} from '@/data/apartments';
import { fetchActiveListings, mapListingToApartment } from '@/data/listings';
import { SETTINGS_COPY } from '@/data/settingsCopy';
import { hapticLight, hapticSelection, hapticSuccess } from '@/utils/haptics';

const WHATSAPP_GUEST_URL = buildWhatsAppContactUrl(
  'Hello Addis Beit, I would like to inquire about a stay.',
);
const QUICK_NEIGHBORHOODS: FilterNeighborhood[] = [
  'all',
  'bole',
  'fiyalBet',
  'kazanchis',
  'cmc',
  'oldAirport',
];

const CAROUSEL_GAP = 18;

interface ApartmentCarouselProps {
  title: string;
  apartments: Apartment[];
  cardWidth: number;
  onCardPress: (apartment: Apartment) => void;
  rightActionLabel?: string;
  onRightAction?: () => void;
}

function ApartmentCarousel({
  title,
  apartments,
  cardWidth,
  onCardPress,
  rightActionLabel,
  onRightAction,
}: ApartmentCarouselProps) {
  const { isRTL, rowDirection, textAlign, writingDirection } = useLanguage();
  const listRef = useRef<ComponentRef<typeof FlatList<Apartment>>>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const itemStride = cardWidth + CAROUSEL_GAP;

  const handleAdvance = () => {
    if (apartments.length <= 1) return;
    hapticSelection();
    const nextIdx = activeIndex + 1 >= apartments.length ? 0 : activeIndex + 1;
    setActiveIndex(nextIdx);
    listRef.current?.scrollToOffset({
      offset: nextIdx * itemStride,
      animated: true,
    });
  };

  return (
    <View style={styles.carouselSection}>
      <View style={[styles.sectionHeaderRow, { flexDirection: rowDirection }]}>
        <Text style={[styles.sectionHeading, { textAlign, writingDirection }]}>{title}</Text>

        {rightActionLabel && onRightAction ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={rightActionLabel}
            onPress={onRightAction}
            style={({ pressed }) => [styles.clearFilterPill, pressed && styles.pressed]}>
            <Text style={styles.clearFilterPillText}>{rightActionLabel}</Text>
          </Pressable>
        ) : (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Scroll ${title}`}
            onPress={handleAdvance}
            style={({ pressed }) => [styles.arrowCircleButton, pressed && styles.pressed]}>
            <ArrowRightIcon
              size={16}
              color={Palette.textPrimary}
              mirrored={isRTL}
            />
          </Pressable>
        )}
      </View>

      <FlatList
        ref={listRef}
        key={isRTL ? 'carousel-rtl' : 'carousel-ltr'}
        data={apartments}
        keyExtractor={(item) => item.id}
        horizontal
        inverted={isRTL}
        showsHorizontalScrollIndicator={false}
        decelerationRate="fast"
        snapToInterval={itemStride}
        snapToAlignment="start"
        style={styles.carouselList}
        contentContainerStyle={styles.carouselContent}
        onMomentumScrollEnd={(e) => {
          const idx = Math.round(e.nativeEvent.contentOffset.x / itemStride);
          if (!Number.isNaN(idx)) {
            setActiveIndex(Math.max(0, Math.min(apartments.length - 1, idx)));
          }
        }}
        renderItem={({ item, index }) => (
          <Animated.View entering={FadeInDown.delay(Math.min(index, 4) * 65).duration(300)}>
            <ApartmentCard
              apartment={item}
              width={cardWidth}
              uniformHeight
              onPress={onCardPress}
            />
          </Animated.View>
        )}
      />
    </View>
  );
}

export default function ExploreScreen() {
  const router = useRouter();
  const { showNotificationPrompt: notificationPromptParam } =
    useLocalSearchParams<{ showNotificationPrompt?: string }>();
  const { width: screenWidth } = useWindowDimensions();
  const { language, isRTL, t, rowDirection, alignStart, textAlign, writingDirection } =
    useLanguage();
  const { profile, updateProfile } = useUser();
  const notificationCopy = SETTINGS_COPY[language].settings;
  const listingsCopy = SETTINGS_COPY[language].listings;
  const isAr = language === 'ar';

  const [filters, setFilters] = useState<ExploreFilters>(DEFAULT_EXPLORE_FILTERS);
  const [filterModalVisible, setFilterModalVisible] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [remoteListings, setRemoteListings] = useState<Apartment[]>([]);
  const [listingLoadError, setListingLoadError] = useState(false);
  const listingRequestVersion = useRef(0);
  const showNotificationPrompt = notificationPromptParam === '1';

  const finishOnboarding = (enableAlerts: boolean) => {
    hapticSuccess();
    updateProfile({
      notificationsEnabled: enableAlerts,
      hasCompletedOnboarding: true,
    });
    router.replace('/(tabs)' as Href);
  };

  const reloadActiveListings = useCallback(async (showRefreshIndicator = false) => {
    const requestVersion = ++listingRequestVersion.current;
    if (showRefreshIndicator) setRefreshing(true);

    try {
      const rows = await fetchActiveListings();
      if (requestVersion === listingRequestVersion.current) {
        setRemoteListings(rows.map(mapListingToApartment));
        setListingLoadError(false);
      }
    } catch (error) {
      console.error('Unable to load active listings for Explore.', error);
      if (requestVersion === listingRequestVersion.current) {
        setListingLoadError(true);
      }
    } finally {
      if (requestVersion === listingRequestVersion.current) {
        setRefreshing(false);
      }
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void reloadActiveListings();
      return () => {
        listingRequestVersion.current += 1;
      };
    }, [reloadActiveListings]),
  );

  const cardWidth = Math.min(
    360,
    Math.max(240, screenWidth - Spacing.screenGutter * 2 - 24),
  );

  const allApartments = useMemo(() => {
    return remoteListings.length > 0 ? remoteListings : APARTMENTS;
  }, [remoteListings]);
  const relevantApartments = useMemo(
    () => getApartmentsByCategory('relevant', allApartments),
    [allApartments],
  );
  const boleApartments = useMemo(
    () => getApartmentsByCategory('bole', allApartments),
    [allApartments],
  );
  const fiyalBetApartments = useMemo(
    () => getApartmentsByCategory('fiyalBet', allApartments),
    [allApartments],
  );
  const kazanchisApartments = useMemo(
    () => getApartmentsByCategory('kazanchis', allApartments),
    [allApartments],
  );

  const hasActiveFilters = useMemo(() => {
    const seatedGuests = filters.guests.adults + filters.guests.children + filters.guests.infants;
    return (
      filters.neighborhood !== 'all' ||
      filters.query.trim().length > 0 ||
      Boolean(filters.checkIn) ||
      Boolean(filters.checkOut) ||
      seatedGuests > 1
    );
  }, [filters]);

  const filteredApartments = useMemo(
    () => filterApartmentsList(filters, allApartments),
    [allApartments, filters],
  );

  const searchSummaryLabel = useMemo(() => {
    if (!hasActiveFilters) return t.searchPlaceholder;
    const parts: string[] = [];
    if (filters.neighborhood !== 'all') {
      const raw = t.neighborhoods[filters.neighborhood];
      parts.push(
        language === 'en' && raw === raw.toUpperCase()
          ? raw.charAt(0) + raw.slice(1).toLowerCase()
          : raw,
      );
    }
    if (filters.query.trim()) {
      parts.push(filters.query.trim());
    }
    if (filters.checkIn && filters.checkOut) {
      parts.push(
        `${formatShortDate(filters.checkIn, t.details.months.shortNames)} – ${formatShortDate(filters.checkOut, t.details.months.shortNames)}`,
      );
    } else if (filters.checkIn) {
      parts.push(formatShortDate(filters.checkIn, t.details.months.shortNames));
    }
    const guestTotal = filters.guests.adults + filters.guests.children;
    if (guestTotal > 1 || filters.guests.infants > 0) {
      parts.push(t.details.guestsPill(guestTotal));
    }
    return parts.join(' · ') || t.searchPlaceholder;
  }, [filters, hasActiveFilters, language, t]);

  const getChipLabel = (option: FilterNeighborhood): string => {
    if (option === 'all') return t.searchModal.allNeighborhoods;
    return getNeighborhoodLabel(option, language, t.neighborhoods[option]);
  };

  const handleApartmentPress = (apartment: Apartment) => {
    const params: Record<string, string> = {};
    if (filters.checkIn) params.checkIn = serializeBookingDate(filters.checkIn);
    if (filters.checkOut) params.checkOut = serializeBookingDate(filters.checkOut);
    if (filters.guests.adults > 1) params.adults = String(filters.guests.adults);
    if (filters.guests.children > 0) params.children = String(filters.guests.children);
    if (filters.guests.infants > 0) params.infants = String(filters.guests.infants);

    router.push({
      pathname: '/apartment/[id]',
      params: { id: apartment.id, ...params },
    } as Href);
  };

  const handleOpenWhatsApp = (url: string) => {
    hapticLight();
    Linking.openURL(url).catch(() => {});
  };

  const handleRefresh = useCallback(() => {
    hapticLight();
    void reloadActiveListings(true);
  }, [reloadActiveListings]);

  const features = [
    {
      key: 'verifiedHosts',
      icon: <VerifiedHostsIcon size={20} color={Palette.primary} />,
      title: t.whyBook.items.verifiedHostsTitle,
      description: t.whyBook.items.verifiedHostsDesc,
    },
    {
      key: 'directChat',
      icon: <DirectChatIcon size={20} color={Palette.primary} />,
      title: t.whyBook.items.directChatTitle,
      description: t.whyBook.items.directChatDesc,
    },
    {
      key: 'clearPricing',
      icon: <ClearPricingIcon size={20} color={Palette.primary} />,
      title: t.whyBook.items.clearPricingTitle,
      description: t.whyBook.items.clearPricingDesc,
    },
    {
      key: 'bookingProtection',
      icon: <BookingProtectionIcon size={20} color={Palette.primary} />,
      title: t.whyBook.items.bookingProtectionTitle,
      description: t.whyBook.items.bookingProtectionDesc,
    },
  ];
  const payments = [
    {
      key: 'telebirr',
      label: t.payment.telebirr,
      icon: <PayTelebirrIcon size={16} color={Palette.primary} />,
      accent: false,
    },
    {
      key: 'bank',
      label: t.payment.bankTransfer,
      icon: <PayBankIcon size={16} color={Palette.primary} />,
      accent: false,
    },
    {
      key: 'whatsapp',
      label: t.payment.whatsapp,
      icon: <PayWhatsAppIcon size={16} color={Palette.primary} />,
      accent: false,
    },
    {
      key: 'deposit',
      label: t.payment.deposit,
      icon: <PayDepositIcon size={16} color={Palette.primary} />,
      accent: true,
    },
  ];

  return (
    <View style={styles.screen}>
      <Header />

      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={Palette.primary}
            colors={[Palette.primary]}
          />
        }
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: 24 },
        ]}>
        {listingLoadError ? (
          <View style={[styles.listingLoadError, { alignItems: alignStart }]}>
            <Text style={[styles.listingLoadErrorText, { textAlign, writingDirection }]}>
              {listingsCopy.loadError}
            </Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => void reloadActiveListings()}
              style={styles.listingRetryButton}>
              <Text style={styles.listingRetryText}>{listingsCopy.retry}</Text>
            </Pressable>
          </View>
        ) : null}

        {/* Hero & Search */}
        <View style={styles.heroSection}>
          <View style={[styles.heroTextGroup, { alignItems: alignStart }]}>
            <View
              style={[
                styles.eyebrowRow,
                styles.heroEyebrowRow,
                { flexDirection: rowDirection, gap: Spacing.one },
              ]}>
              <LocationIcon size={14} color={Palette.primary} />
              <Text
                style={[
                  styles.heroEyebrow,
                  { textAlign, writingDirection },
                ]}>
                {t.heroEyebrow}
              </Text>
            </View>

            <View style={styles.heroHeadlineWrap}>
              <Text style={[styles.heroTitle, { textAlign, writingDirection }]}>
                {t.heroTitleLine1}
              </Text>
              <Text style={[styles.heroTitle, { textAlign, writingDirection }]}>
                {t.heroTitleLine2}
              </Text>
            </View>

            <Text style={[styles.heroSubtitle, { textAlign, writingDirection }]}>
              {t.heroSubtitle}
            </Text>
          </View>

          <Pressable
            accessibilityRole="search"
            accessibilityLabel={t.searchPlaceholder}
            onPress={() => {
              hapticLight();
              setFilterModalVisible(true);
            }}
            style={({ pressed }) => [
              styles.searchBar,
              hasActiveFilters && styles.searchBarFiltered,
              {
                flexDirection: rowDirection,
                justifyContent: isRTL
                  ? 'flex-start'
                  : hasActiveFilters
                    ? 'space-between'
                    : 'center',
              },
              pressed && styles.pressed,
            ]}>
            <SearchIcon size={16} color={hasActiveFilters ? Palette.primary : Palette.textPrimary} />
            <Text
              style={[
                styles.searchLabel,
                hasActiveFilters && styles.searchLabelActive,
                { textAlign, writingDirection },
              ]}>
              {searchSummaryLabel}
            </Text>
            {hasActiveFilters && (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t.clearSearch}
                hitSlop={8}
                onPress={(e) => {
                  e.stopPropagation();
                  hapticSelection();
                  setFilters(DEFAULT_EXPLORE_FILTERS);
                }}>
                <Text style={styles.clearText}>{t.clearSearch}</Text>
              </Pressable>
            )}
          </Pressable>
        </View>

        {/* Quick Neighborhood Filter Strip */}
        <ScrollView
          key={isRTL ? 'chips-rtl' : 'chips-ltr'}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={[
            styles.quickChipsContent,
            { flexDirection: rowDirection },
          ]}>
          {QUICK_NEIGHBORHOODS.map((item) => {
            const isSelected = filters.neighborhood === item;
            return (
              <Pressable
                key={item}
                accessibilityRole="button"
                accessibilityState={{ selected: isSelected }}
                hitSlop={4}
                onPress={() => {
                  hapticSelection();
                  setFilters((prev) => ({ ...prev, neighborhood: item }));
                }}
                style={[styles.quickChip, isSelected && styles.quickChipSelected]}>
                <Text
                  style={[
                    styles.quickChipText,
                    isSelected && styles.quickChipTextSelected,
                    { writingDirection },
                  ]}>
                  {getChipLabel(item)}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Apartment Carousels / Filtered Matches */}
        {hasActiveFilters ? (
          filteredApartments.length > 0 ? (
            <ApartmentCarousel
              title={`${t.sections.searchResults} (${filteredApartments.length})`}
              apartments={filteredApartments}
              cardWidth={cardWidth}
              onCardPress={handleApartmentPress}
              rightActionLabel={t.searchModal.clearAll}
              onRightAction={() => {
                hapticSelection();
                setFilters(DEFAULT_EXPLORE_FILTERS);
              }}
            />
          ) : (
            <View style={[styles.emptySearchBox, { alignItems: alignStart }]}>
              <Text style={[styles.emptySearchTitle, { textAlign, writingDirection }]}>
                {t.noSearchResults}
              </Text>
              <Text style={[styles.emptySearchHint, { textAlign, writingDirection }]}>
                {t.searchModal.noMatchesHint}
              </Text>
              <View style={[styles.emptyActionsRow, { flexDirection: rowDirection }]}>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => {
                    hapticSelection();
                    setFilters(DEFAULT_EXPLORE_FILTERS);
                  }}
                  style={styles.emptyResetBtn}>
                  <Text style={styles.emptyResetText}>{t.searchModal.clearAll}</Text>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => {
                    hapticLight();
                    setFilterModalVisible(true);
                  }}
                  style={styles.emptyAdjustBtn}>
                  <Text style={styles.emptyAdjustText}>{t.searchModal.title}</Text>
                </Pressable>
              </View>
            </View>
          )
        ) : (
          <View style={styles.carouselsStack}>
            <ApartmentCarousel
              title={t.sections.mostRelevant}
              apartments={relevantApartments}
              cardWidth={cardWidth}
              onCardPress={handleApartmentPress}
            />

            <ApartmentCarousel
              title={t.sections.popularBole}
              apartments={boleApartments}
              cardWidth={cardWidth}
              onCardPress={handleApartmentPress}
            />

            {fiyalBetApartments.length > 0 ? (
              <ApartmentCarousel
                title={t.sections.popularFiyalBet}
                apartments={fiyalBetApartments}
                cardWidth={cardWidth}
                onCardPress={handleApartmentPress}
              />
            ) : null}

            <ApartmentCarousel
              title={t.sections.popularKazanchis}
              apartments={kazanchisApartments}
              cardWidth={cardWidth}
              onCardPress={handleApartmentPress}
            />
          </View>
        )}

        {/* Why Book With Us */}
        <View style={styles.sectionBlock}>
          <View style={[styles.sectionHeadingGroup, { alignItems: alignStart }]}>
            <View style={[styles.eyebrowRow, { flexDirection: rowDirection }]}>
              <EyebrowDiamondIcon size={8} color={Palette.primary} />
              <Text style={[styles.sectionEyebrow, { writingDirection }]}>
                {t.whyBook.eyebrow}
              </Text>
            </View>
            <Text style={[styles.sectionHeadingLarge, { textAlign, writingDirection }]}>
              {t.whyBook.heading}
            </Text>
            <Text style={[styles.trustIntro, { textAlign, writingDirection }]}>
              {t.whyBook.description}
            </Text>
          </View>

          <View style={styles.featureGrid}>
            {features.map((item) => (
              <View
                key={item.key}
                style={[styles.featureCard, { flexDirection: rowDirection }]}>
                <View style={styles.featureIconCircle}>{item.icon}</View>
                <View style={styles.featureCopy}>
                  <Text style={[styles.featureTitle, { textAlign, writingDirection }]}>
                    {item.title}
                  </Text>
                  <Text style={[styles.featureDescription, { textAlign, writingDirection }]}>
                    {item.description}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        </View>

        {/* Flexible Payment Options */}
        <View style={styles.sectionBlock}>
          <View style={[styles.sectionHeadingGroup, { alignItems: alignStart }]}>
            <View style={[styles.eyebrowRow, { flexDirection: rowDirection }]}>
              <EyebrowDiamondIcon size={8} color={Palette.primary} />
              <Text style={[styles.sectionEyebrow, { writingDirection }]}>
                {t.payment.eyebrow}
              </Text>
            </View>
            <Text style={[styles.sectionHeadingLarge, { textAlign, writingDirection }]}>
              {t.payment.heading}
            </Text>
          </View>

          <View style={[styles.paymentGrid, { flexDirection: rowDirection }]}>
            {payments.map((item) => (
              <View
                key={item.key}
                style={[
                  styles.paymentCard,
                  item.accent && styles.paymentCardAccent,
                  { flexDirection: rowDirection },
                ]}>
                <View
                  style={[
                    styles.paymentIconCircle,
                    item.accent && styles.paymentIconCircleAccent,
                  ]}>
                  {item.icon}
                </View>
                <Text
                  style={[
                    styles.paymentLabel,
                    item.accent && styles.paymentLabelAccent,
                    { textAlign, writingDirection },
                  ]}>
                  {item.label}
                </Text>
              </View>
            ))}
          </View>
        </View>

        {/* For Owners Banner */}
        <View style={styles.ownersSection}>
          <View style={styles.ownersCard}>
            <View style={[styles.ownersContent, { alignItems: alignStart }]}>
              <View style={[styles.eyebrowRow, { flexDirection: rowDirection }]}>
                <EyebrowDiamondIcon size={8} color={Palette.primary} />
                <Text style={[styles.sectionEyebrow, { writingDirection }]}>
                  {t.owners.eyebrow}
                </Text>
              </View>

              <Text
                style={[
                  styles.ownersTitle,
                  { alignSelf: 'center', textAlign: 'center', writingDirection },
                ]}>
                {t.owners.heading}
              </Text>

              <Text style={[styles.ownersDescription, { textAlign, writingDirection }]}>
                {t.owners.description}
              </Text>

              <View style={styles.ownersCtaWrap}>
                <PressableScale
                  accessibilityRole="button"
                  onPress={() => {
                    hapticLight();
                    router.push('/host' as Href);
                  }}
                  style={[styles.ownersCta, { flexDirection: rowDirection }]}>
                  <Text style={[styles.ownersCtaText, { writingDirection }]}>{t.owners.cta}</Text>
                  <CtaArrowIcon size={18} color={Palette.textInverse} mirrored={isRTL} />
                </PressableScale>
              </View>
            </View>
          </View>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Pressable
            accessibilityRole="link"
            onPress={() => handleOpenWhatsApp(WHATSAPP_GUEST_URL)}
            style={({ pressed }) => [
              styles.whatsappPill,
              { flexDirection: rowDirection },
              pressed && styles.pressed,
            ]}>
            <PayWhatsAppIcon size={18} color={Palette.primary} />
            <Text style={[styles.whatsappText, { writingDirection }]}>
              {t.footer.whatsappPrefix}
            </Text>
            <Text style={styles.whatsappPhone}>{t.footer.phone}</Text>
          </Pressable>

          <Text style={[styles.copyrightText, { writingDirection }]}>
            {t.footer.copyright}
          </Text>
        </View>
      </ScrollView>

      <SearchFilterModal
        visible={filterModalVisible}
        filters={filters}
        apartments={allApartments}
        onClose={() => setFilterModalVisible(false)}
        onApply={setFilters}
      />

      <SpringBottomSheet
        visible={showNotificationPrompt}
        onClose={() => finishOnboarding(profile.notificationsEnabled)}
        sheetStyle={styles.onboardingNotifSheet}>
        <View style={styles.onboardingNotifBody}>
          <View style={styles.onboardingNotifTextBlock}>
            <Text style={[styles.onboardingNotifTitle, { writingDirection }]}>
              {notificationCopy.notifModalTitle}
            </Text>
            <Text style={[styles.onboardingNotifSubtitle, { writingDirection }]}>
              {notificationCopy.notifModalSubtitle}
            </Text>
          </View>

          <View style={[styles.onboardingNotifToggleBox, { flexDirection: rowDirection }]}>
            <Text style={[styles.onboardingNotifToggleLabel, { textAlign, writingDirection }]}>
              {notificationCopy.notifToggleCopy}
            </Text>
            <Switch
              value={profile.notificationsEnabled}
              onValueChange={(enabled) => {
                hapticSelection();
                updateProfile({ notificationsEnabled: enabled });
              }}
              trackColor={{ false: '#D1D5DB', true: Palette.primary }}
              thumbColor={Palette.surface}
            />
          </View>

          <View style={styles.onboardingNotifActions}>
            <PressableScale
              accessibilityRole="button"
              onPress={() => {
                hapticLight();
                finishOnboarding(true);
              }}
              style={styles.onboardingNotifPrimaryBtn}>
              <Text style={[styles.onboardingNotifPrimaryText, { writingDirection }]}>
                {notificationCopy.notifButton}
              </Text>
            </PressableScale>

            <PressableScale
              accessibilityRole="button"
              onPress={() => {
                hapticSelection();
                finishOnboarding(false);
              }}
              style={styles.onboardingNotifLaterBtn}>
              <Text style={[styles.onboardingNotifLaterText, { writingDirection }]}>
                {isAr ? 'ربما لاحقاً' : 'Maybe later'}
              </Text>
            </PressableScale>
          </View>
        </View>
      </SpringBottomSheet>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Palette.background,
  },
  scrollContent: {
    paddingTop: Spacing.three,
    gap: Spacing.four,
  },
  listingLoadError: {
    marginHorizontal: Spacing.base,
    padding: Spacing.md,
    gap: Spacing.sm,
    borderWidth: 1,
    borderColor: Palette.border,
    borderRadius: Radii.md,
    backgroundColor: Palette.surface,
  },
  listingLoadErrorText: {
    fontFamily: FontFamilies.regular,
    fontSize: 13,
    lineHeight: 18.5,
    color: Palette.textSecondary,
  },
  listingRetryButton: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: Spacing.one,
  },
  listingRetryText: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 14,
    color: Palette.primary,
  },
  onboardingNotifSheet: {
    backgroundColor: Palette.surfaceAlt,
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.md + Spacing.sm,
  },
  onboardingNotifBody: {
    gap: Spacing.four,
    paddingBottom: Spacing.one,
  },
  onboardingNotifTextBlock: {
    alignItems: 'center',
    gap: Spacing.sm,
    paddingHorizontal: Spacing.one,
  },
  onboardingNotifTitle: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 23,
    lineHeight: 30,
    color: Palette.textPrimary,
    textAlign: 'center',
  },
  onboardingNotifSubtitle: {
    fontFamily: FontFamilies.regular,
    fontSize: 15,
    lineHeight: 21.5,
    color: Palette.textSecondary,
    textAlign: 'center',
  },
  onboardingNotifToggleBox: {
    backgroundColor: Palette.primarySoft,
    borderRadius: Radii.md,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.three,
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  onboardingNotifToggleLabel: {
    flex: 1,
    minWidth: 0,
    flexShrink: 1,
    fontFamily: FontFamilies.regular,
    fontSize: 14,
    lineHeight: 20,
    color: Palette.textSecondary,
  },
  onboardingNotifActions: {
    gap: Spacing.md,
    marginTop: Spacing.one,
  },
  onboardingNotifPrimaryBtn: {
    minHeight: 48,
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.md,
    borderRadius: 10,
    backgroundColor: Palette.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  onboardingNotifPrimaryText: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 16,
    color: Palette.textInverse,
  },
  onboardingNotifLaterBtn: {
    minHeight: 44,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.sm,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  onboardingNotifLaterText: {
    fontFamily: FontFamilies.medium,
    fontSize: 15,
    color: Palette.textSecondary,
  },
  heroSection: {
    paddingHorizontal: Spacing.screenGutter,
    gap: Spacing.four,
  },
  heroTextGroup: {
    width: '100%',
    minWidth: 0,
    gap: 6,
  },
  heroHeadlineWrap: {
    width: '100%',
  },
  eyebrowRow: {
    alignItems: 'center',
    gap: Spacing.two,
  },
  heroEyebrowRow: {
    width: '100%',
  },
  heroEyebrow: {
    ...Typography.heroEyebrow,
    color: Palette.primary,
    textTransform: 'uppercase',
    minWidth: 0,
    flexShrink: 0,
    paddingHorizontal: 0,
  },
  heroTitle: {
    ...Typography.heroTitle,
    color: Palette.textPrimary,
    paddingHorizontal: 0,
  },
  heroSubtitle: {
    ...Typography.heroSubtitle,
    color: Palette.textSecondary,
    paddingHorizontal: 0,
    width: '100%',
    minWidth: 0,
    flexShrink: 1,
  },
  searchBar: {
    backgroundColor: Palette.surface,
    borderWidth: 1,
    borderColor: Palette.border,
    borderRadius: Radii.lg,
    minHeight: 54,
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.three,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
  },
  searchBarFiltered: {
    borderColor: Palette.primary,
    justifyContent: 'space-between',
  },
  searchLabel: {
    ...Typography.searchLabel,
    color: Palette.textPrimary,
    flex: 1,
    minWidth: 0,
    flexShrink: 1,
  },
  searchLabelActive: {
    flex: 1,
    fontFamily: FontFamilies.medium,
  },
  clearText: {
    ...Typography.cardBadge,
    color: Palette.primary,
  },
  quickChipsContent: {
    paddingHorizontal: Spacing.screenGutter,
    paddingEnd: 32,
    paddingVertical: 0,
    gap: 10,
  },
  quickChip: {
    backgroundColor: Palette.surface,
    borderWidth: 1,
    borderColor: Palette.border,
    borderRadius: Radii.pill,
    paddingHorizontal: 18,
    paddingVertical: 4,
    minHeight: 36,
    alignSelf: 'flex-start',
    flexShrink: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickChipSelected: {
    backgroundColor: Palette.surface,
    borderColor: Palette.primary,
  },
  quickChipText: {
    fontFamily: FontFamilies.medium,
    fontSize: 13,
    lineHeight: 18.5,
    color: Palette.textPrimary,
    flexShrink: 0,
  },
  quickChipTextSelected: {
    color: Palette.primary,
  },
  emptySearchBox: {
    marginHorizontal: Spacing.base,
    padding: Spacing.base,
    backgroundColor: Palette.surface,
    borderRadius: Radii.card,
    borderWidth: 1,
    borderColor: Palette.border,
    gap: Spacing.sm,
    ...Shadows.card,
  },
  emptySearchTitle: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 15,
    lineHeight: 20,
    color: Palette.textPrimary,
  },
  emptySearchHint: {
    fontFamily: FontFamilies.regular,
    fontSize: 13,
    lineHeight: 18.5,
    color: Palette.textSecondary,
  },
  emptyActionsRow: {
    gap: Spacing.sm,
    marginTop: Spacing.one,
  },
  emptyResetBtn: {
    backgroundColor: Palette.primarySoft,
    borderRadius: Radii.pill,
    paddingHorizontal: 14,
    paddingVertical: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyResetText: {
    fontFamily: FontFamilies.medium,
    fontSize: 12,
    lineHeight: 17,
    color: Palette.primary,
  },
  emptyAdjustBtn: {
    backgroundColor: Palette.primary,
    borderRadius: Radii.pill,
    paddingHorizontal: 14,
    paddingVertical: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyAdjustText: {
    fontFamily: FontFamilies.medium,
    fontSize: 12,
    lineHeight: 17,
    color: Palette.textInverse,
  },
  carouselsStack: {
    gap: Spacing.four,
    overflow: 'visible',
  },
  carouselSection: {
    gap: Spacing.three,
    overflow: 'visible',
  },
  carouselList: {
    overflow: 'visible',
  },
  sectionHeaderRow: {
    paddingHorizontal: Spacing.screenGutter,
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.three,
  },
  sectionHeading: {
    ...Typography.sectionTitle,
    color: Palette.textPrimary,
    flex: 1,
    minWidth: 0,
    flexShrink: 1,
  },
  clearFilterPill: {
    backgroundColor: Palette.primarySoft,
    borderRadius: Radii.pill,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  clearFilterPillText: {
    fontFamily: FontFamilies.medium,
    fontSize: 12,
    color: Palette.primary,
  },
  arrowCircleButton: {
    width: 30,
    height: 30,
    borderRadius: Radii.pill,
    backgroundColor: Palette.surfaceSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  carouselContent: {
    paddingHorizontal: Spacing.screenGutter,
    paddingTop: 8,
    paddingBottom: 14,
    gap: CAROUSEL_GAP,
  },
  sectionBlock: {
    paddingHorizontal: Spacing.screenGutter,
    gap: Spacing.base,
  },
  sectionHeadingGroup: {
    gap: Spacing.xs,
  },
  sectionEyebrow: {
    ...Typography.eyebrow,
    color: Palette.primary,
    textTransform: 'uppercase',
    flexShrink: 0,
  },
  sectionHeadingLarge: {
    ...Typography.sectionTitle,
    color: Palette.textPrimary,
    alignSelf: 'stretch',
    minWidth: 0,
    flexShrink: 1,
  },
  trustIntro: {
    ...Typography.bodySmall,
    color: Palette.textSecondary,
    maxWidth: 560,
  },
  featureGrid: {
    borderTopWidth: 1,
    borderTopColor: Palette.border,
  },
  featureCard: {
    alignItems: 'center',
    paddingVertical: Spacing.md,
    gap: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Palette.border,
  },
  featureIconCircle: {
    width: 34,
    height: 34,
    borderRadius: Radii.pill,
    backgroundColor: Palette.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  featureCopy: {
    flex: 1,
    minWidth: 0,
    flexShrink: 1,
    gap: Spacing.one,
  },
  featureTitle: {
    ...Typography.featureTitle,
    color: Palette.textPrimary,
    fontSize: 15,
    lineHeight: 20,
  },
  featureDescription: {
    ...Typography.featureDescription,
    color: Palette.textSecondary,
    fontSize: 13,
    lineHeight: 18.5,
  },
  paymentGrid: {
    flexWrap: 'wrap',
    gap: Spacing.sm,
    overflow: 'visible',
    paddingVertical: 4,
    marginVertical: -4,
  },
  paymentCard: {
    flex: 1,
    minWidth: 140,
    minHeight: 60,
    backgroundColor: Palette.surface,
    borderWidth: 1,
    borderColor: Palette.border,
    borderRadius: Radii.lg,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    alignItems: 'center',
    gap: Spacing.sm,
    ...Shadows.card,
  },
  paymentCardAccent: {
    backgroundColor: Palette.primary,
    borderColor: Palette.primary,
    borderRadius: Radii.md,
  },
  paymentIconCircle: {
    width: 32,
    height: 32,
    borderRadius: Radii.pill,
    backgroundColor: Palette.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  paymentIconCircleAccent: {
    backgroundColor: Palette.surface,
  },
  paymentLabel: {
    ...Typography.paymentLabel,
    color: Palette.textPrimary,
    flex: 1,
    minWidth: 0,
    flexShrink: 1,
  },
  paymentLabelAccent: {
    color: Palette.textInverse,
  },
  ownersSection: {
    paddingHorizontal: Spacing.screenGutter,
  },
  ownersCard: {
    backgroundColor: Palette.surface,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Palette.border,
    overflow: 'hidden',
    position: 'relative',
    ...Shadows.soft,
  },
  ownersContent: {
    paddingTop: Spacing.four,
    paddingBottom: Spacing.four,
    paddingHorizontal: Spacing.base,
  },
  ownersTitle: {
    ...Typography.ownersTitle,
    color: Palette.textPrimary,
    width: '100%',
    marginTop: Spacing.two,
  },
  ownersDescription: {
    ...Typography.ownersDescription,
    color: Palette.textSecondary,
    marginTop: Spacing.two,
  },
  ownersCta: {
    width: '100%',
    minHeight: 52,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: Radii.sm,
    backgroundColor: Palette.primary,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.two,
    ...Shadows.cta,
  },
  ownersCtaWrap: {
    alignSelf: 'center',
    width: '100%',
    maxWidth: 314,
    marginTop: Spacing.four,
  },
  ownersCtaPressed: {
    opacity: 0.9,
  },
  ownersCtaText: {
    ...Typography.ctaButton,
    color: Palette.textInverse,
    textAlign: 'center',
    fontSize: 14,
    flexShrink: 1,
    minWidth: 0,
    paddingEnd: 2,
  },
  footer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.two,
    paddingHorizontal: Spacing.screenGutter,
    gap: Spacing.md,
    overflow: 'visible',
  },
  whatsappPill: {
    minHeight: 44,
    paddingHorizontal: Spacing.three,
    backgroundColor: Palette.surface,
    borderWidth: 1,
    borderColor: Palette.borderSubtle,
    borderRadius: Radii.lg,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.two,
    ...Shadows.whatsapp,
  },
  whatsappText: {
    ...Typography.whatsappLabel,
    color: Palette.textPrimary,
  },
  whatsappPhone: {
    ...Typography.whatsappLabel,
    color: Palette.textPrimary,
    writingDirection: 'ltr',
  },
  copyrightText: {
    ...Typography.copyright,
    color: Palette.textSecondary,
    textAlign: 'center',
  },
  pressed: {
    opacity: 0.78,
  },
});
