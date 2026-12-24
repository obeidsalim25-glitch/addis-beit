import { Image } from 'expo-image';
import { type Href, useLocalSearchParams, useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PressableScale } from '@/components/AnimatedPrimitives';
import { ListingStatus } from '@/components/ListingStatus';
import { SafeText as Text } from '@/components/SafeText';
import { SafeTextInput as TextInput } from '@/components/SafeTextInput';
import { SpringBottomSheet } from '@/components/SpringBottomSheet';

import {
  type BookingDate,
  calculatePriceBreakdown,
  computeNights,
  DateRangeCalendar,
  formatShortDate,
  parseBookingDate,
  serializeBookingDate,
} from '@/components/booking/DateRangeCalendar';
import {
  GuestCountersCard,
  type GuestCounts,
} from '@/components/booking/GuestCountersCard';
import { BackArrowIcon, CloseCircleIcon } from '@/components/DetailIcons';
import { ListingLanguageIndicator } from '@/components/ListingLanguageIndicator';
import { FontFamilies, Palette, Radii, Shadows, Spacing } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { useAuthGate } from '@/context/AuthGateContext';
import { useLanguage } from '@/context/LanguageContext';
import { useUser } from '@/context/UserContext';
import { getApartmentById } from '@/data/apartments';
import { getLocalizedListingText } from '@/utils/listingText';
import { SETTINGS_COPY } from '@/data/settingsCopy';
import { supabase } from '@/lib/supabase';
import { hapticLight, hapticSelection } from '@/utils/haptics';
import { buildWhatsAppContactUrl } from '@/utils/whatsapp';
import { useApartmentListing } from '@/hooks/useApartmentListing';

type ArrivalSlot = 'morning' | 'afternoon' | 'evening' | 'lateNight';

const WHATSAPP_HELP_URL = buildWhatsAppContactUrl(
  'Hello Addis Beit, I need help with my checkout.',
);

export default function CheckoutScreen() {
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
  const { language, isRTL, t, rowDirection, alignStart, textAlign, writingDirection } =
    useLanguage();
  const { session } = useAuth();
  const { profile, updateProfile } = useUser();
  const { showAuthGate } = useAuthGate();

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

  const [checkIn, setCheckIn] = useState<BookingDate | null>(() =>
    parseBookingDate(params.checkIn),
  );
  const [checkOut, setCheckOut] = useState<BookingDate | null>(() =>
    parseBookingDate(params.checkOut),
  );
  const [guests, setGuests] = useState<GuestCounts>(() => ({
    adults: Math.max(1, Number(params.adults ?? 2) || 2),
    children: Math.max(0, Number(params.children ?? 0) || 0),
    infants: Math.max(0, Number(params.infants ?? 0) || 0),
  }));

  const [fullName, setFullName] = useState<string | null>(null);
  const [email, setEmail] = useState<string | null>(null);
  const [phone, setPhone] = useState('');
  const [arrivalSlot, setArrivalSlot] = useState<ArrivalSlot | null>(null);
  const [showEditTripModal, setShowEditTripModal] = useState(false);
  const [savingBooking, setSavingBooking] = useState(false);
  const [bookingError, setBookingError] = useState<string | null>(null);

  const guestName = fullName ?? (profile.legalName.trim() || profile.preferredName.trim());
  const guestEmail = email ?? profile.email.trim();
  const nights = computeNights(checkIn, checkOut);
  const canContinue =
    nights > 0 &&
    guestName.trim().length > 0 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(guestEmail.trim()) &&
    phone.trim().length > 0;
  const breakdown = calculatePriceBreakdown(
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

  const handleNext = async () => {
    if (!canContinue || savingBooking) return;
    if (!profile.isSignedIn) {
      showAuthGate('booking');
      return;
    }
    if (!session?.user.id) {
      showAuthGate('booking');
      return;
    }
    if (!apartment.ownerId) {
      setBookingError(t.checkout.listingUnavailable);
      return;
    }

    hapticLight();
    setBookingError(null);
    setSavingBooking(true);
    try {
      const { data: bookingId, error } = await supabase.rpc(
        'create_booking_request',
        {
          p_listing_id: apartment.id,
          p_check_in: serializeBookingDate(checkIn),
          p_check_out: serializeBookingDate(checkOut),
          p_total_amount: breakdown.total,
          p_adults: guests.adults,
          p_children: guests.children,
          p_infants: guests.infants,
          p_guest_name: guestName.trim(),
          p_guest_phone: phone.trim(),
          p_guest_email: guestEmail.trim(),
        },
      );

      if (error) throw error;
      if (!bookingId) throw new Error('Booking request was not created.');

      updateProfile({ phone: phone.trim() });
      const query = new URLSearchParams({
        bookingId,
        checkIn: serializeBookingDate(checkIn),
        checkOut: serializeBookingDate(checkOut),
        adults: String(guests.adults),
        children: String(guests.children),
        infants: String(guests.infants),
        guestName: guestName.trim(),
        guestEmail: guestEmail.trim(),
        guestPhone: phone.trim(),
      });
      router.push(`/apartment/${apartment.id}/reserved?${query.toString()}` as Href);
    } catch (error) {
      console.error('Could not create the booking in Supabase.', error);
      setBookingError(t.checkout.bookingCreateError);
    } finally {
      setSavingBooking(false);
    }
  };

  const arrivalOptions: { key: ArrivalSlot; label: string }[] = [
    { key: 'morning', label: t.checkout.arrivalSlots.morning },
    { key: 'afternoon', label: t.checkout.arrivalSlots.afternoon },
    { key: 'evening', label: t.checkout.arrivalSlots.evening },
    { key: 'lateNight', label: t.checkout.arrivalSlots.lateNight },
  ];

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
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      {/* Navigation */}
      <View style={[styles.topSafeArea, { paddingTop: insets.top }]}>
        <View style={[styles.header, { flexDirection: rowDirection }]}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Back"
            onPress={() => router.back()}
            style={({ pressed }) => [styles.backBtn, pressed && styles.pressed]}>
            <BackArrowIcon size={20} color={Palette.textPrimary} mirrored={isRTL} />
          </Pressable>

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
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[styles.scrollContent, { paddingBottom: 32 }]}>
        {/* Heading */}
        <View style={[styles.headingBlock, { alignItems: alignStart }]}>
          <Text style={[styles.eyebrow, { textAlign, writingDirection }]}>
            {t.checkout.eyebrow}
          </Text>
          <Text style={[styles.pageTitle, { textAlign, writingDirection }]}>
            {t.checkout.title}
          </Text>
        </View>

        {/* Stay Summary Card */}
        <View style={[styles.summaryCard, { flexDirection: rowDirection }]}>
          <Image source={apartment.image} style={styles.summaryPhoto} contentFit="cover" />
          <View style={[styles.summaryCopy, { alignItems: alignStart }]}>
            <Text style={[styles.summaryLocation, { textAlign, writingDirection }]}>
              {apartment.checkoutLocation[language]}
            </Text>
            <View
              style={[
                styles.summaryTitleRow,
                { flexDirection: rowDirection },
              ]}>
              <Text
                style={[
                  styles.summaryTitle,
                  { flex: 1, textAlign, writingDirection },
                ]}>
                {localizedTitle.text}
              </Text>
              <ListingLanguageIndicator language={localizedTitle.originalLanguage} />
            </View>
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

        {/* Your Trip */}
        <View style={styles.sectionStack}>
          <View style={[styles.sectionHeaderRow, { flexDirection: rowDirection }]}>
            <Text style={[styles.sectionHeading, { textAlign, writingDirection }]}>
              {t.checkout.yourTrip}
            </Text>
            <Pressable onPress={() => setShowEditTripModal(true)} hitSlop={8}>
              <Text style={[styles.editLink, { writingDirection }]}>{t.checkout.edit}</Text>
            </Pressable>
          </View>

          <Pressable
            onPress={() => setShowEditTripModal(true)}
            style={styles.tripCard}>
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
                {t.guestModal.summary(guests.adults, guests.children, guests.infants)}
              </Text>
            </View>
          </Pressable>
        </View>

        {/* Guest Details */}
        <View style={styles.sectionStack}>
          <View style={{ gap: 4 }}>
            <Text style={[styles.sectionHeading, { textAlign, writingDirection }]}>
              {t.checkout.guestDetails}
            </Text>
            <Text style={[styles.leadGuestHint, { textAlign, writingDirection }]}>
              {t.checkout.leadGuestHint}
            </Text>
          </View>

          <View style={styles.fieldsStack}>
            <View style={[styles.inputCard, { alignItems: alignStart }]}>
              <Text style={[styles.inputLabel, { textAlign, writingDirection }]}>
                {t.checkout.fullName}
              </Text>
              <TextInput
                value={guestName}
                onChangeText={setFullName}
                style={[styles.inputField, { textAlign, writingDirection }]}
                placeholderTextColor={Palette.textMuted}
              />
            </View>

            <View style={[styles.inputCard, { alignItems: alignStart }]}>
              <Text style={[styles.inputLabel, { textAlign, writingDirection }]}>
                {t.checkout.emailAddress}
              </Text>
              <TextInput
                value={guestEmail}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                style={[styles.inputField, { textAlign, writingDirection }]}
                placeholderTextColor={Palette.textMuted}
              />
            </View>

            <View style={[styles.inputCard, { alignItems: alignStart }]}>
              <Text style={[styles.inputLabel, { textAlign, writingDirection }]}>
                {t.checkout.phoneNumber}
              </Text>
              <TextInput
                value={phone}
                onChangeText={setPhone}
                keyboardType="phone-pad"
                style={[styles.inputField, styles.ltrValue, { textAlign }]}
                placeholderTextColor={Palette.textMuted}
              />
            </View>
          </View>
        </View>

        {/* Price Details */}
        <View style={styles.sectionStack}>
          <Text style={[styles.sectionHeading, { textAlign, writingDirection }]}>
            {t.checkout.priceDetails}
          </Text>

          <View style={styles.priceCard}>
            <View style={[styles.priceRow, { flexDirection: rowDirection }]}>
              <Text style={[styles.priceLabel, { textAlign, writingDirection }]}>
                {nights > 0
                  ? t.priceModal.nightsCalculation(apartment.pricePerNight, nights)
                  : t.priceModal.nightlyRate}
              </Text>
              <Text style={styles.priceValue}>
                ${nights > 0 ? breakdown.subtotal : apartment.pricePerNight}
              </Text>
            </View>

            <View style={[styles.priceRow, { flexDirection: rowDirection }]}>
              <Text style={[styles.priceLabel, { textAlign, writingDirection }]}>
                {t.priceModal.cleaningFee}
              </Text>
              <Text style={styles.priceValue}>${apartment.cleaningFee}</Text>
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
          </View>
        </View>

        {/* Expected Arrival Time */}
        <View style={styles.sectionStack}>
          <Text style={[styles.arrivalHeading, { textAlign, writingDirection }]}>
            {t.checkout.arrivalTimeTitle}
          </Text>

          <View style={[styles.arrivalRow, { flexDirection: rowDirection }]}>
            {arrivalOptions.map((slot) => {
              const selected = arrivalSlot === slot.key;
              return (
                <Pressable
                  key={slot.key}
                  onPress={() => {
                    hapticSelection();
                    setArrivalSlot(slot.key);
                  }}
                  style={[
                    styles.arrivalChip,
                    selected && styles.arrivalChipSelected,
                  ]}>
                  <Text
                    style={[
                      styles.arrivalChipText,
                      selected && styles.arrivalChipTextSelected,
                    ]}>
                    {slot.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      </ScrollView>

      {/* Sticky Bottom CTA */}
      <View
        style={[
          styles.stickyFooter,
          { paddingBottom: Math.max(insets.bottom, Spacing.three) },
        ]}>
        {bookingError ? (
          <Text
            accessibilityLiveRegion="polite"
            style={[styles.bookingError, { textAlign, writingDirection }]}>
            {bookingError}
          </Text>
        ) : null}
        <PressableScale
          accessibilityRole="button"
          accessibilityState={{ disabled: !canContinue || savingBooking }}
          disabled={!canContinue || savingBooking}
          onPress={() => void handleNext()}
          style={[
            styles.nextBtn,
            (!canContinue || savingBooking) && styles.nextBtnDisabled,
          ]}>
          <Text style={[styles.nextBtnText, { writingDirection }]}>
            {savingBooking ? t.checkout.creatingBooking : t.checkout.nextButton}
          </Text>
        </PressableScale>

      </View>

      {/* Edit Dates & Guests Modal */}
      <SpringBottomSheet
        visible={showEditTripModal}
        onClose={() => setShowEditTripModal(false)}
        sheetStyle={styles.modalSheet}
        contentStyle={styles.modalContent}>
        <View style={[styles.modalHeader, { flexDirection: rowDirection }]}>
          <View style={{ width: 40 }} />
          <Text style={[styles.modalTitle, { writingDirection }]}>
            {t.checkout.editModalTitle}
          </Text>
          <Pressable onPress={() => setShowEditTripModal(false)}>
            <CloseCircleIcon size={40} />
          </Pressable>
        </View>

        <ScrollView
          style={styles.modalScrollView}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.modalBody}>
          <DateRangeCalendar
            nightlyRate={apartment.pricePerNight}
            cleaningFee={apartment.cleaningFee}
            showInlinePricing={false}
            checkIn={checkIn}
            checkOut={checkOut}
            onChangeRange={(nextIn, nextOut) => {
              setCheckIn(nextIn);
              setCheckOut(nextOut);
            }}
          />

          <GuestCountersCard
            guests={guests}
            maxGuests={apartment.guests}
            onChange={setGuests}
          />

          <Pressable
            onPress={() => {
              hapticLight();
              setShowEditTripModal(false);
            }}
            style={styles.saveModalBtn}>
            <Text style={styles.nextBtnText}>{t.checkout.saveChanges}</Text>
          </Pressable>
        </ScrollView>
      </SpringBottomSheet>
    </KeyboardAvoidingView>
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
    backgroundColor: Palette.dividerLight,
  },
  scrollContent: {
    paddingHorizontal: Spacing.base,
    paddingTop: Spacing.base,
    gap: Spacing.four,
  },
  headingBlock: {
    gap: Spacing.two,
  },
  eyebrow: {
    fontFamily: FontFamilies.medium,
    fontSize: 12,
    lineHeight: 18,
    color: Palette.primary,
    textTransform: 'uppercase',
  },
  pageTitle: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 28,
    lineHeight: 38,
    color: Palette.textPrimary,
  },
  summaryCard: {
    backgroundColor: Palette.surface,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Palette.border,
    padding: Spacing.md,
    gap: Spacing.three,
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
    fontSize: 12,
    lineHeight: 18,
    color: Palette.textSecondary,
  },
  summaryTitle: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 14,
    lineHeight: 20,
    color: Palette.textPrimary,
  },
  summaryTitleRow: {
    width: '100%',
    alignItems: 'center',
    gap: Spacing.two,
  },
  summaryMeta: {
    fontFamily: FontFamilies.regular,
    fontSize: 12,
    lineHeight: 18,
    color: Palette.textSecondary,
  },
  summaryManaged: {
    fontFamily: FontFamilies.medium,
    fontSize: 12,
    lineHeight: 18,
    color: Palette.textSecondary,
  },
  sectionStack: {
    gap: Spacing.md,
  },
  sectionHeaderRow: {
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionHeading: {
    flex: 1,
    minWidth: 0,
    flexShrink: 1,
    fontFamily: FontFamilies.semiBold,
    fontSize: 19,
    lineHeight: 26,
    color: Palette.textPrimary,
  },
  editLink: {
    fontFamily: FontFamilies.medium,
    fontSize: 12,
    lineHeight: 17,
    color: Palette.primary,
  },
  tripCard: {
    backgroundColor: Palette.surface,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Palette.border,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.md,
    gap: Spacing.md,
    ...Shadows.card,
  },
  tripDatesRow: {
    gap: Spacing.two,
  },
  tripDateCell: {
    flex: 1,
    minWidth: 0,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    gap: Spacing.one,
  },
  tripMicroLabel: {
    fontFamily: FontFamilies.medium,
    fontSize: 12,
    lineHeight: 18,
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
    fontSize: 12,
    lineHeight: 18,
    color: Palette.textSecondary,
  },
  leadGuestHint: {
    fontFamily: FontFamilies.regular,
    fontSize: 12,
    lineHeight: 18,
    color: Palette.textSecondary,
  },
  fieldsStack: {
    gap: Spacing.two,
  },
  inputCard: {
    backgroundColor: Palette.surface,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Palette.border,
    height: 58,
    paddingHorizontal: 15,
    justifyContent: 'center',
    gap: 2,
    ...Shadows.card,
  },
  inputLabel: {
    fontFamily: FontFamilies.medium,
    fontSize: 12,
    lineHeight: 18,
    color: Palette.textSecondary,
  },
  inputField: {
    fontFamily: FontFamilies.regular,
    fontSize: 14,
    lineHeight: 20,
    color: Palette.textPrimary,
    paddingVertical: 0,
    width: '100%',
  },
  ltrValue: {
    writingDirection: 'ltr',
  },
  priceCard: {
    backgroundColor: Palette.surface,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Palette.border,
    paddingHorizontal: Spacing.three,
    paddingVertical: 14,
    gap: 10,
    ...Shadows.card,
  },
  priceRow: {
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  priceLabel: {
    fontFamily: FontFamilies.regular,
    fontSize: 13,
    lineHeight: 18,
    color: Palette.textSecondary,
    flex: 1,
    minWidth: 0,
    flexShrink: 1,
  },
  priceValue: {
    fontFamily: FontFamilies.medium,
    fontSize: 13,
    lineHeight: 18,
    color: Palette.textPrimary,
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
  arrivalHeading: {
    fontFamily: FontFamilies.medium,
    fontSize: 15,
    lineHeight: 22,
    color: Palette.textPrimary,
  },
  arrivalRow: {
    gap: 10,
    flexWrap: 'wrap',
  },
  arrivalChip: {
    width: '47%',
    minWidth: 78,
    minHeight: 44,
    borderRadius: Radii.lg,
    backgroundColor: Palette.surface,
    borderWidth: 1,
    borderColor: Palette.border,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
    paddingVertical: 10,
    ...Shadows.card,
  },
  arrivalChipSelected: {
    backgroundColor: Palette.surface,
    borderColor: Palette.primary,
  },
  arrivalChipText: {
    fontFamily: FontFamilies.regular,
    fontSize: 12,
    lineHeight: 18,
    color: Palette.primary,
    textAlign: 'center',
  },
  arrivalChipTextSelected: {
    color: Palette.primary,
    fontFamily: FontFamilies.medium,
  },
  stickyFooter: {
    backgroundColor: Palette.surface,
    borderTopWidth: 1,
    borderTopColor: Palette.borderSubtle,
    paddingHorizontal: Spacing.base,
    paddingTop: Spacing.md,
    gap: Spacing.two,
    ...Shadows.navbar,
  },
  bookingError: {
    fontFamily: FontFamilies.regular,
    fontSize: 13,
    lineHeight: 20,
    color: '#B42318',
  },
  depositBadgeRow: {
    marginTop: 2,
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
  nextBtn: {
    minHeight: 52,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 26,
    backgroundColor: Palette.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nextBtnDisabled: {
    opacity: 0.5,
  },
  nextBtnText: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 14,
    lineHeight: 21,
    color: Palette.textInverse,
  },
  modalSheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: Spacing.sm,
    height: '88%',
    maxHeight: '88%',
    gap: Spacing.three,
  },
  modalContent: {
    flex: 1,
    minHeight: 0,
  },
  modalScrollView: {
    flex: 1,
    minHeight: 0,
  },
  modalHeader: {
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  modalTitle: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 16,
    lineHeight: 22,
    color: Palette.textPrimary,
  },
  modalBody: {
    gap: Spacing.three,
    paddingTop: Spacing.three,
    paddingBottom: Spacing.three,
  },
  saveModalBtn: {
    height: 50,
    borderRadius: 25,
    backgroundColor: Palette.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.82,
  },
});
