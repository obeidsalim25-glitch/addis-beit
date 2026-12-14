import { Image } from 'expo-image';
import { type Href, useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect } from 'react';
import {
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import Animated, {
  FadeInDown,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PressableScale } from '@/components/AnimatedPrimitives';
import { CheckCircleIcon } from '@/components/DetailIcons';
import { ListingStatus } from '@/components/ListingStatus';
import { SafeText as Text } from '@/components/SafeText';

import {
  calculatePriceBreakdown,
  computeNights,
  formatDateWithYear,
  formatShortDate,
  parseBookingDate,
} from '@/components/booking/DateRangeCalendar';
import { FontFamilies, Palette, Radii, Shadows, Spacing } from '@/constants/theme';
import { useAuthGate } from '@/context/AuthGateContext';
import { useLanguage } from '@/context/LanguageContext';
import { useUser } from '@/context/UserContext';
import { getApartmentById } from '@/data/apartments';
import { SETTINGS_COPY } from '@/data/settingsCopy';
import { hapticLight, hapticSuccess } from '@/utils/haptics';
import {
  buildWhatsAppContactUrl,
  openWhatsAppBooking,
} from '@/utils/whatsapp';
import { useApartmentListing } from '@/hooks/useApartmentListing';
import { formatBookingReference } from '@/utils/bookingReference';

const WHATSAPP_HELP_URL = buildWhatsAppContactUrl(
  'Hello Addis Beit, I need help with a booking.',
);

export default function BookingReservedScreen() {
  const params = useLocalSearchParams<{
    id: string;
    checkIn?: string;
    checkOut?: string;
    adults?: string;
    children?: string;
    infants?: string;
    bookingId?: string;
    guestName?: string;
    guestEmail?: string;
    guestPhone?: string;
  }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { language, t, rowDirection, alignStart, textAlign, writingDirection } =
    useLanguage();
  const { profile, hydrated } = useUser();
  const { showAuthGate } = useAuthGate();
  const bookingId = typeof params.bookingId === 'string' ? params.bookingId : '';
  const bookingReference = bookingId ? formatBookingReference(bookingId) : '';

  const {
    apartment: loadedApartment,
    loading: remoteListingLoading,
    error: remoteListingError,
    retry: retryRemoteListing,
  } = useApartmentListing(params.id);
  const listingCopy = SETTINGS_COPY[language].listings;
  const apartment = loadedApartment ?? getApartmentById(undefined);

  const badgeScale = useSharedValue(0.72);
  const badgeAnimStyle = useAnimatedStyle(() => ({
    transform: [{ scale: badgeScale.value }],
  }));

  useEffect(() => {
    if (!hydrated || !profile.isSignedIn) return;
    if (!bookingId) {
      router.replace('/(tabs)/trips' as Href);
      return;
    }
    hapticSuccess();
    badgeScale.value = withSpring(1, { damping: 12, stiffness: 220 });
  }, [badgeScale, bookingId, hydrated, profile.isSignedIn, router]);

  const checkIn = parseBookingDate(params.checkIn);
  const checkOut = parseBookingDate(params.checkOut);
  const nights = computeNights(checkIn, checkOut);
  const breakdown = calculatePriceBreakdown(
    apartment.pricePerNight,
    apartment.cleaningFee,
    nights,
  );

  const adults = Number(params.adults ?? 2) || 2;
  const children = Number(params.children ?? 0) || 0;
  const infants = Number(params.infants ?? 0) || 0;
  const guestName = params.guestName || '';
  const guestEmail = params.guestEmail || '';
  const guestPhone = params.guestPhone || '';

  const checkInText = checkIn
    ? formatShortDate(checkIn, t.details.months.shortNames)
    : null;
  const checkOutText = checkOut
    ? formatShortDate(checkOut, t.details.months.shortNames)
    : null;

  const handleOpenPaymentWhatsApp = () => {
    hapticLight();
    if (!profile.isSignedIn) {
      showAuthGate('booking');
      return;
    }
    const checkInLabel = checkIn
      ? formatDateWithYear(checkIn, t.details.months.shortNames)
      : t.details.addDate;
    const checkOutLabel = checkOut
      ? formatDateWithYear(checkOut, t.details.months.shortNames)
      : t.details.addDate;
    void openWhatsAppBooking({
      apartmentName: apartment.title[language],
      checkInLabel,
      checkOutLabel,
      nights,
      guestsCount: adults + children + infants,
      totalUsd: nights > 0 ? breakdown.total : apartment.pricePerNight,
      depositUsd:
        nights > 0 ? breakdown.deposit30 : Math.round(apartment.pricePerNight * 0.3),
      bookingReference,
      language,
    });
  };

  if (!hydrated || !profile.isSignedIn || !bookingId) {
    return <View style={styles.screen} />;
  }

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
      {/* Navigation Header */}
      <View style={[styles.topSafeArea, { paddingTop: insets.top }]}>
        <View style={[styles.header, { flexDirection: rowDirection }]}>
          <View style={styles.headerSpacer} />
          <Text style={[styles.headerTitle, { writingDirection }]}>{t.brandFull}</Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => Linking.openURL(WHATSAPP_HELP_URL).catch(() => {})}
            hitSlop={8}>
            <Text style={[styles.helpText, { writingDirection }]}>{t.checkout.help}</Text>
          </Pressable>
        </View>
        <View style={styles.headerDivider} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom, Spacing.four) + Spacing.three },
        ]}>
        {/* Confirmation Hero */}
        <View style={styles.confirmationBlock}>
          <Animated.View style={[styles.celebrateCheck, badgeAnimStyle]}>
            <CheckCircleIcon size={44} color={Palette.primary} />
          </Animated.View>
          <Animated.View
            entering={FadeInDown.delay(80).duration(300)}
            style={styles.refPill}>
            <Text style={[styles.refPillText, { writingDirection }]}>
              {t.reserved.badge(bookingReference)}
            </Text>
          </Animated.View>

          <Text style={[styles.confirmTitle, { writingDirection }]}>
            {t.reserved.title}
          </Text>
          <Text style={[styles.confirmSubtitle, { writingDirection }]}>
            {t.reserved.subtitle}
          </Text>
        </View>

        {/* Confirmed Stay Card */}
        <View style={[styles.summaryCard, { flexDirection: rowDirection }]}>
          <Image source={apartment.image} style={styles.summaryPhoto} contentFit="cover" />
          <View style={[styles.summaryCopy, { alignItems: alignStart }]}>
            <Text style={[styles.summaryLocation, { textAlign, writingDirection }]}>
              {apartment.checkoutLocation[language]}
            </Text>
            <Text style={[styles.summaryTitle, { textAlign, writingDirection }]}>
              {apartment.fullTitle[language]}
            </Text>
            <View style={{ marginTop: 'auto', gap: 4, width: '100%' }}>
              <Text style={[styles.summaryMeta, { textAlign, writingDirection }]}>
                {t.checkout.specSummary(apartment.bedrooms, apartment.beds, apartment.baths)}
              </Text>
              <Text style={[styles.summaryManaged, { textAlign, writingDirection }]}>
                {t.details.managedBy}
              </Text>
            </View>
          </View>
        </View>

        {/* Your Trip Card */}
        <View style={styles.sectionStack}>
          <Text style={[styles.sectionHeading, { textAlign, writingDirection }]}>
            {t.checkout.yourTrip}
          </Text>

          <View style={styles.tripCard}>
            <View style={[styles.tripDatesRow, { flexDirection: rowDirection }]}>
              <View style={[styles.tripDateCell, { alignItems: alignStart }]}>
                <Text style={[styles.tripMicroLabel, { writingDirection }]}>
                  {t.details.checkInLabel}
                </Text>
                <Text style={[styles.tripDateValue, { writingDirection }]}>
                  {checkInText ?? t.details.addDate}
                </Text>
              </View>

              <View style={[styles.tripDateCell, { alignItems: alignStart }]}>
                <Text style={[styles.tripMicroLabel, { writingDirection }]}>
                  {t.details.checkOutLabel}
                </Text>
                <Text style={[styles.tripDateValue, { writingDirection }]}>
                  {checkOutText ?? t.details.addDate}
                </Text>
              </View>
            </View>

            <View style={styles.cardDivider} />

            <View style={[styles.tripFooterRow, { flexDirection: rowDirection }]}>
              <Text style={[styles.tripFooterText, { writingDirection }]}>
                {nights > 0
                  ? t.details.nightsSelected(nights)
                  : t.checkout.chooseYourDates}
              </Text>
              <Text style={[styles.tripFooterText, { writingDirection }]}>
                {t.guestModal.summary(adults, children, infants)}
              </Text>
            </View>
          </View>
        </View>

        {/* Booking Summary Card */}
        <View style={styles.sectionStack}>
          <Text style={[styles.sectionHeading, { textAlign, writingDirection }]}>
            {t.reserved.bookingSummary}
          </Text>

          <View style={styles.bookingSummaryCard}>
            <View style={{ gap: 4 }}>
              <Text style={[styles.leadLabel, { textAlign, writingDirection }]}>
                {t.reserved.leadGuest}
              </Text>
              <Text style={[styles.leadName, { textAlign, writingDirection }]}>
                {guestName}
              </Text>
              <Text style={[styles.leadEmail, { textAlign, writingDirection }]}>
                {guestEmail}
              </Text>
              {guestPhone ? (
                <>
                  <Text style={[styles.leadLabel, { textAlign, writingDirection }]}>
                    {t.checkout.phoneNumber}
                  </Text>
                  <Text style={[styles.leadEmail, { textAlign, writingDirection }]}>
                    {guestPhone}
                  </Text>
                </>
              ) : null}
            </View>

            <View style={styles.cardDivider} />

            <View style={[styles.totalRow, { flexDirection: rowDirection }]}>
              <Text style={[styles.totalLabel, { textAlign, writingDirection }]}>
                {t.priceModal.totalUsd}
              </Text>
              <Text style={styles.totalValue}>
                {nights > 0 ? `$${breakdown.total}` : '—'}
              </Text>
            </View>

            {nights > 0 && (
              <View style={[styles.depositBadgeRow, { flexDirection: rowDirection }]}>
                <Text style={[styles.depositBadgeLabel, { textAlign, writingDirection }]}>
                  {t.priceModal.deposit30}
                </Text>
                <Text style={styles.depositBadgeValue}>${breakdown.deposit30}</Text>
              </View>
            )}

            <Text style={[styles.includesFeeText, { textAlign, writingDirection }]}>
              {t.reserved.includesCleaning(apartment.cleaningFee)}
            </Text>
          </View>
        </View>

        {/* What Happens Next Timeline */}
        <View style={styles.sectionStack}>
          <Text style={[styles.sectionHeading, { textAlign, writingDirection }]}>
            {t.reserved.whatHappensNext}
          </Text>

          <View style={styles.timelineWrap}>
            {/* Step 1 — Active */}
            <View style={[styles.timelineRow, { flexDirection: rowDirection }]}>
              <View style={styles.timelineIndicatorCol}>
                <View style={styles.stepCircleActive}>
                  <Text style={styles.stepNumberActive}>1</Text>
                </View>
                <View style={styles.timelineLine} />
              </View>
              <Pressable
                onPress={handleOpenPaymentWhatsApp}
                style={[styles.timelineCopy, { alignItems: alignStart }]}>
                <Text style={[styles.step1Title, { textAlign, writingDirection }]}>
                  {t.reserved.steps.step1Title}
                </Text>
                <Text style={[styles.step1Desc, { textAlign, writingDirection }]}>
                  {t.reserved.steps.step1Desc}
                </Text>
              </Pressable>
            </View>

            {/* Step 2 */}
            <View style={[styles.timelineRow, { flexDirection: rowDirection }]}>
              <View style={styles.timelineIndicatorCol}>
                <View style={styles.stepCircleIdle}>
                  <Text style={styles.stepNumberIdle}>2</Text>
                </View>
                <View style={styles.timelineLine} />
              </View>
              <View style={[styles.timelineCopy, { alignItems: alignStart }]}>
                <Text style={[styles.stepTitleIdle, { textAlign, writingDirection }]}>
                  {t.reserved.steps.step2Title}
                </Text>
              </View>
            </View>

            {/* Step 3 */}
            <View style={[styles.timelineRow, { flexDirection: rowDirection }]}>
              <View style={styles.timelineIndicatorCol}>
                <View style={styles.stepCircleIdle}>
                  <Text style={styles.stepNumberIdle}>3</Text>
                </View>
                <View style={styles.timelineLine} />
              </View>
              <View style={[styles.timelineCopy, { alignItems: alignStart }]}>
                <Text style={[styles.stepTitleIdle, { textAlign, writingDirection }]}>
                  {t.reserved.steps.step3Title}
                </Text>
              </View>
            </View>

            {/* Step 4 */}
            <View style={[styles.timelineRow, { flexDirection: rowDirection }]}>
              <View style={styles.timelineIndicatorCol}>
                <View style={styles.stepCircleIdle}>
                  <Text style={styles.stepNumberIdle}>4</Text>
                </View>
              </View>
              <View style={[styles.timelineCopy, { alignItems: alignStart }]}>
                <Text style={[styles.stepTitleIdle, { textAlign, writingDirection }]}>
                  {t.reserved.steps.step4Title}
                </Text>
              </View>
            </View>
          </View>

          <View style={[styles.cancellationBox, { alignItems: alignStart }]}>
            <Text style={[styles.cancellationTitle, { textAlign, writingDirection }]}>
              {t.reserved.freeCancellationTitle}
            </Text>
            <Text style={[styles.cancellationDesc, { textAlign, writingDirection }]}>
              {t.reserved.freeCancellationDesc}
            </Text>
          </View>
        </View>

        {/* Booking Actions */}
        <View style={styles.actionsBlock}>
          <PressableScale
            accessibilityRole="button"
            onPress={handleOpenPaymentWhatsApp}
            style={styles.primaryActionBtn}>
            <Text style={[styles.primaryActionText, { writingDirection }]}>
              {t.reserved.payOnWhatsApp}
            </Text>
          </PressableScale>

          <Pressable
            accessibilityRole="button"
            onPress={() => router.replace('/(tabs)' as Href)}
            style={({ pressed }) => [styles.backHomeBtn, pressed && styles.pressed]}>
            <Text style={[styles.backHomeText, { writingDirection }]}>
              {t.reserved.backToHome}
            </Text>
          </Pressable>

          <Text style={[styles.helpFooter, { writingDirection }]}>
            {t.reserved.helpFooter}
          </Text>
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
  celebrateCheck: {
    marginBottom: 4,
  },
  header: {
    height: 64,
    paddingHorizontal: Spacing.base,
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerSpacer: {
    width: 36,
  },
  headerTitle: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 16,
    lineHeight: 23,
    color: Palette.textPrimary,
  },
  helpText: {
    fontFamily: FontFamilies.medium,
    fontSize: 13,
    lineHeight: 19,
    color: Palette.textSecondary,
  },
  headerDivider: {
    height: 1,
    marginHorizontal: Spacing.base,
    backgroundColor: Palette.border,
  },
  scrollContent: {
    paddingHorizontal: Spacing.base,
    paddingTop: Spacing.four,
    gap: 24,
  },
  confirmationBlock: {
    alignItems: 'center',
    gap: Spacing.md,
  },
  refPill: {
    backgroundColor: Palette.surface,
    borderRadius: Radii.md,
    paddingHorizontal: 12,
    paddingVertical: 6,
    ...Shadows.card,
  },
  refPillText: {
    fontFamily: FontFamilies.medium,
    fontSize: 11,
    lineHeight: 16,
    color: Palette.primary,
  },
  confirmTitle: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 28,
    lineHeight: 38,
    color: Palette.textPrimary,
    textAlign: 'center',
  },
  confirmSubtitle: {
    fontFamily: FontFamilies.regular,
    fontSize: 13,
    lineHeight: 20,
    color: Palette.textPrimary,
    textAlign: 'center',
  },
  summaryCard: {
    backgroundColor: Palette.surface,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Palette.border,
    padding: 13,
    gap: 14,
    minHeight: 164,
    ...Shadows.card,
  },
  summaryPhoto: {
    width: 104,
    height: 138,
    borderRadius: Radii.sm,
    backgroundColor: Palette.surfaceMuted,
  },
  summaryCopy: {
    flex: 1,
    minWidth: 0,
    flexShrink: 1,
    gap: 6,
  },
  summaryLocation: {
    fontFamily: FontFamilies.medium,
    fontSize: 10,
    lineHeight: 15,
    color: Palette.primary,
  },
  summaryTitle: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 14,
    lineHeight: 20,
    color: Palette.textPrimary,
  },
  summaryMeta: {
    fontFamily: FontFamilies.regular,
    fontSize: 10,
    lineHeight: 15,
    color: Palette.textSecondary,
  },
  summaryManaged: {
    fontFamily: FontFamilies.medium,
    fontSize: 10,
    lineHeight: 15,
    color: Palette.textSecondary,
  },
  sectionStack: {
    gap: Spacing.md,
  },
  sectionHeading: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 19,
    lineHeight: 26,
    color: Palette.textPrimary,
  },
  tripCard: {
    backgroundColor: Palette.surface,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Palette.border,
    paddingHorizontal: Spacing.three,
    paddingVertical: 13,
    gap: 12,
    ...Shadows.card,
  },
  tripDatesRow: {
    gap: Spacing.two,
  },
  tripDateCell: {
    flex: 1,
    minWidth: 0,
    paddingHorizontal: 10,
    paddingVertical: 6,
    gap: 4,
  },
  tripMicroLabel: {
    fontFamily: FontFamilies.medium,
    fontSize: 10,
    lineHeight: 14,
    color: Palette.textSecondary,
  },
  tripDateValue: {
    fontFamily: FontFamilies.medium,
    fontSize: 14,
    lineHeight: 20,
    color: Palette.primary,
  },
  cardDivider: {
    height: 1,
    backgroundColor: Palette.border,
    width: '100%',
  },
  tripFooterRow: {
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  tripFooterText: {
    minWidth: 0,
    flexShrink: 1,
    fontFamily: FontFamilies.regular,
    fontSize: 11,
    lineHeight: 16,
    color: Palette.textSecondary,
  },
  bookingSummaryCard: {
    backgroundColor: Palette.surface,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Palette.border,
    padding: Spacing.three,
    gap: 14,
    ...Shadows.card,
  },
  leadLabel: {
    fontFamily: FontFamilies.medium,
    fontSize: 10,
    lineHeight: 15,
    color: Palette.textSecondary,
  },
  leadName: {
    fontFamily: FontFamilies.regular,
    fontSize: 14,
    lineHeight: 20,
    color: Palette.textPrimary,
  },
  leadEmail: {
    fontFamily: FontFamilies.regular,
    fontSize: 11,
    lineHeight: 17,
    color: Palette.textSecondary,
  },
  totalRow: {
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  totalLabel: {
    minWidth: 0,
    flexShrink: 1,
    fontFamily: FontFamilies.semiBold,
    fontSize: 15,
    lineHeight: 21,
    color: Palette.textPrimary,
  },
  totalValue: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 20,
    lineHeight: 26,
    color: Palette.textPrimary,
  },
  includesFeeText: {
    fontFamily: FontFamilies.regular,
    fontSize: 11,
    lineHeight: 17,
    color: Palette.textPrimary,
  },
  depositBadgeRow: {
    backgroundColor: Palette.primarySoft,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  depositBadgeLabel: {
    fontFamily: FontFamilies.medium,
    fontSize: 12,
    lineHeight: 17,
    color: Palette.primary,
    flex: 1,
    minWidth: 0,
    flexShrink: 1,
  },
  depositBadgeValue: {
    fontFamily: FontFamilies.bold,
    fontSize: 14,
    lineHeight: 18,
    color: Palette.primary,
  },
  timelineWrap: {
    gap: 0,
  },
  timelineRow: {
    gap: 16,
    minHeight: 44,
  },
  timelineIndicatorCol: {
    alignItems: 'center',
    width: 24,
  },
  stepCircleActive: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: Palette.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepNumberActive: {
    fontFamily: FontFamilies.medium,
    fontSize: 11,
    lineHeight: 15,
    color: Palette.textInverse,
  },
  stepCircleIdle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: Palette.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepNumberIdle: {
    fontFamily: FontFamilies.medium,
    fontSize: 11,
    lineHeight: 15,
    color: Palette.textSecondary,
  },
  timelineLine: {
    width: 2,
    flex: 1,
    minHeight: 20,
    backgroundColor: Palette.border,
  },
  timelineCopy: {
    flex: 1,
    minWidth: 0,
    flexShrink: 1,
    paddingBottom: 18,
    gap: 4,
  },
  step1Title: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 14,
    lineHeight: 21,
    color: Palette.primary,
  },
  step1Desc: {
    fontFamily: FontFamilies.regular,
    fontSize: 12,
    lineHeight: 18,
    color: Palette.textSecondary,
  },
  stepTitleIdle: {
    fontFamily: FontFamilies.medium,
    fontSize: 14,
    lineHeight: 21,
    color: Palette.textPrimary,
  },
  cancellationBox: {
    backgroundColor: Palette.primarySoft,
    borderRadius: Radii.md,
    paddingHorizontal: Spacing.three,
    paddingVertical: 14,
    gap: 4,
  },
  cancellationTitle: {
    fontFamily: FontFamilies.medium,
    fontSize: 14,
    lineHeight: 20,
    color: Palette.primary,
  },
  cancellationDesc: {
    fontFamily: FontFamilies.regular,
    fontSize: 12,
    lineHeight: 17,
    color: Palette.textSecondary,
  },
  actionsBlock: {
    gap: Spacing.md,
  },
  primaryActionBtn: {
    height: 52,
    borderRadius: Radii.lg,
    backgroundColor: Palette.primary,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadows.cta,
  },
  primaryActionText: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 14,
    lineHeight: 21,
    color: Palette.textInverse,
  },
  backHomeBtn: {
    height: 52,
    borderRadius: Radii.lg,
    backgroundColor: Palette.surface,
    borderWidth: 1,
    borderColor: Palette.border,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadows.card,
  },
  backHomeText: {
    fontFamily: FontFamilies.medium,
    fontSize: 14,
    lineHeight: 21,
    color: Palette.primary,
  },
  helpFooter: {
    fontFamily: FontFamilies.regular,
    fontSize: 11,
    lineHeight: 17,
    color: Palette.textPrimary,
    textAlign: 'center',
  },
  pressed: {
    opacity: 0.82,
  },
});
