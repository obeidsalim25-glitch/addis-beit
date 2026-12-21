import { Image } from 'expo-image';
import { type Href, useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { PressableScale } from '@/components/AnimatedPrimitives';
import { Header } from '@/components/Header';
import { SafeText as Text } from '@/components/SafeText';
import { FullScreenDialog } from '@/components/SpringBottomSheet';
import {
  computeNights,
  formatDateWithYear,
  formatShortDate,
  getTodayBookingDate,
  parseBookingDate,
  serializeBookingDate,
} from '@/components/booking/DateRangeCalendar';
import { NavTripsIcon } from '@/components/Icons';
import { FontFamilies, Palette, Radii, Spacing } from '@/constants/theme';
import { useLanguage, type NeighborhoodKey } from '@/context/LanguageContext';
import { useAuth } from '@/context/AuthContext';
import { APARTMENT_IMAGES } from '@/data/apartments';
import { useUserBookings, type UserBooking } from '@/hooks/useUserBookings';
import { supabase } from '@/lib/supabase';
import { hapticLight, hapticSelection } from '@/utils/haptics';
import { formatBookingReference } from '@/utils/bookingReference';
import { openWhatsAppBooking } from '@/utils/whatsapp';

type TripsTab = 'upcoming' | 'past' | 'canceled';

function getBookingTab(booking: UserBooking, today: string): TripsTab {
  if (booking.status === 'cancelled') return 'canceled';
  if (booking.status === 'completed' || booking.check_out < today) return 'past';
  return 'upcoming';
}

function resolveNeighborhood(value: string | null): NeighborhoodKey | null {
  const normalized = value?.toLowerCase().replace(/[\s_-]+/g, '');
  if (
    normalized === 'fiyalbet' ||
    normalized === 'feyelbet' ||
    normalized?.includes('فيالبيت')
  ) {
    return 'fiyalBet';
  }
  if (normalized === 'bole' || normalized?.includes('بولي')) return 'bole';
  if (normalized === 'kazanchis' || normalized?.includes('كازانشيس')) return 'kazanchis';
  if (normalized === 'cmc' || normalized?.includes('سيإمسي')) return 'cmc';
  if (normalized === 'oldairport' || normalized?.includes('المطار')) return 'oldAirport';
  return null;
}

export default function TripsScreen() {
  const router = useRouter();
  const { session } = useAuth();
  const { language, t, rowDirection, alignStart, textAlign, writingDirection } =
    useLanguage();
  const { bookings, loading, error, retry } = useUserBookings();
  const [activeTab, setActiveTab] = useState<TripsTab>('upcoming');
  const [selectedBooking, setSelectedBooking] = useState<UserBooking | null>(null);
  const [showWhatsAppModal, setShowWhatsAppModal] = useState(false);
  const [whatsAppError, setWhatsAppError] = useState(false);
  const [bookingToCancel, setBookingToCancel] = useState<UserBooking | null>(null);
  const [isCancellingBooking, setIsCancellingBooking] = useState(false);
  const [cancelBookingError, setCancelBookingError] = useState(false);

  const groupedBookings = useMemo(() => {
    const today = serializeBookingDate(getTodayBookingDate());
    const groups: Record<TripsTab, UserBooking[]> = {
      upcoming: [],
      past: [],
      canceled: [],
    };

    for (const booking of bookings) {
      groups[getBookingTab(booking, today)].push(booking);
    }

    groups.past.sort((a, b) => b.check_in.localeCompare(a.check_in));
    groups.canceled.sort((a, b) => b.created_at.localeCompare(a.created_at));
    return groups;
  }, [bookings]);

  const tabs: { key: TripsTab; label: string }[] = [
    { key: 'upcoming', label: t.tripsScreen.tabUpcoming(groupedBookings.upcoming.length) },
    { key: 'past', label: t.tripsScreen.tabPast(groupedBookings.past.length) },
    { key: 'canceled', label: t.tripsScreen.tabCanceled(groupedBookings.canceled.length) },
  ];
  const activeBookings = groupedBookings[activeTab];

  const handleOpenWhatsAppNow = async () => {
    if (!selectedBooking?.listing) return;

    hapticLight();
    const checkIn = parseBookingDate(selectedBooking.check_in);
    const checkOut = parseBookingDate(selectedBooking.check_out);
    const total = Number(selectedBooking.total_amount);
    const opened = await openWhatsAppBooking({
      apartmentName: selectedBooking.listing.title,
      checkInLabel: checkIn
        ? formatDateWithYear(checkIn, t.details.months.shortNames)
        : selectedBooking.check_in,
      checkOutLabel: checkOut
        ? formatDateWithYear(checkOut, t.details.months.shortNames)
        : selectedBooking.check_out,
      nights: computeNights(checkIn, checkOut),
      guestsCount:
        selectedBooking.adults + selectedBooking.children + selectedBooking.infants,
      totalUsd: total,
      depositUsd: Math.round(total * 0.3),
      bookingReference: formatBookingReference(selectedBooking.id),
      language,
    });

    setWhatsAppError(!opened);
  };

  const closeWhatsAppModal = () => {
    setShowWhatsAppModal(false);
    setSelectedBooking(null);
    setWhatsAppError(false);
  };

  const closeCancelDialog = () => {
    if (isCancellingBooking) return;
    setBookingToCancel(null);
    setCancelBookingError(false);
  };

  const handleCancelBooking = async () => {
    if (!bookingToCancel || isCancellingBooking) return;

    const userId = session?.user.id;
    if (!userId) {
      setCancelBookingError(true);
      return;
    }

    setIsCancellingBooking(true);
    setCancelBookingError(false);
    try {
      const { data, error: updateError } = await supabase
        .from('bookings')
        .update({ status: 'cancelled' })
        .eq('id', bookingToCancel.id)
        .eq('guest_id', userId)
        .in('status', ['pending', 'confirmed'])
        .select('id')
        .maybeSingle();

      if (updateError) throw updateError;
      if (!data) {
        retry();
        throw new Error('Booking is no longer cancellable.');
      }

      hapticLight();
      setActiveTab('canceled');
      setBookingToCancel(null);
      retry();
    } catch (cause) {
      console.error('Unable to cancel booking.', cause);
      setCancelBookingError(true);
    } finally {
      setIsCancellingBooking(false);
    }
  };

  return (
    <View style={styles.screen}>
      <Header />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}>
        <View style={[styles.headingBlock, { alignItems: alignStart }]}>
          <Text style={[styles.title, { textAlign, writingDirection }]}>
            {t.tripsScreen.title}
          </Text>
          <Text style={[styles.subtitle, { textAlign, writingDirection }]}>
            {t.tripsScreen.subtitle}
          </Text>
        </View>

        <View style={[styles.tabsBar, { flexDirection: rowDirection }]}>
          {tabs.map((tab) => {
            const isActive = activeTab === tab.key;
            return (
              <Pressable
                key={tab.key}
                accessibilityRole="tab"
                accessibilityState={{ selected: isActive }}
                onPress={() => {
                  hapticSelection();
                  setActiveTab(tab.key);
                }}
                style={styles.tabItem}>
                <Text
                  style={[
                    styles.tabLabel,
                    isActive && styles.tabLabelActive,
                    { writingDirection },
                  ]}>
                  {tab.label}
                </Text>
                <View style={[styles.tabTrack, isActive && styles.tabTrackActive]} />
              </Pressable>
            );
          })}
        </View>

        {loading ? (
          <View style={styles.feedbackState}>
            <ActivityIndicator color={Palette.primary} />
            <Text style={[styles.feedbackText, { writingDirection }]}>
              {t.tripsScreen.bookingsLoading}
            </Text>
          </View>
        ) : error ? (
          <View style={styles.feedbackState}>
            <Text style={[styles.feedbackTitle, { textAlign, writingDirection }]}>
              {t.tripsScreen.bookingsLoadError}
            </Text>
            <Pressable
              accessibilityRole="button"
              onPress={retry}
              style={({ pressed }) => [
                styles.secondaryButton,
                styles.retryButton,
                pressed && styles.pressed,
              ]}>
              <Text style={[styles.secondaryButtonText, { writingDirection }]}>
                {t.tripsScreen.retryBookings}
              </Text>
            </Pressable>
          </View>
        ) : activeBookings.length === 0 ? (
          <View style={styles.emptyState}>
            <View style={styles.emptyIcon}>
              <NavTripsIcon size={28} color={Palette.primary} />
            </View>
            <Text style={[styles.emptyTitle, { textAlign, writingDirection }]}>
              {activeTab === 'upcoming'
                ? t.tripsScreen.emptyUpcomingTitle
                : activeTab === 'past'
                  ? t.tripsScreen.emptyPastTitle
                  : t.tripsScreen.canceledEmptyTitle}
            </Text>
            <Text style={[styles.emptyBody, { textAlign: 'center', writingDirection }]}>
              {activeTab === 'upcoming'
                ? t.tripsScreen.emptyUpcomingBody
                : activeTab === 'past'
                  ? t.tripsScreen.emptyPastBody
                  : t.tripsScreen.canceledEmptyBody}
            </Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => router.replace('/(tabs)' as Href)}
              style={({ pressed }) => [
                styles.emptyButton,
                pressed && styles.pressed,
              ]}>
              <Text style={[styles.emptyButtonText, { writingDirection }]}>
                {t.tripsScreen.exploreApartments}
              </Text>
            </Pressable>
          </View>
        ) : (
          <View style={styles.sectionStack}>
            {activeBookings.map((booking) => {
              const reference = formatBookingReference(booking.id);
              const neighborhoodKey = resolveNeighborhood(
                booking.listing?.neighborhood ?? null,
              );
              const listingTitle =
                booking.listing?.title ?? t.tripsScreen.listingUnavailable;
              const listingImage = booking.listing?.images[0];
              const checkIn = parseBookingDate(booking.check_in);
              const checkOut = parseBookingDate(booking.check_out);
              const datesLabel =
                checkIn && checkOut
                  ? `${formatShortDate(checkIn, t.details.months.shortNames)} – ${formatShortDate(checkOut, t.details.months.shortNames)}, ${checkOut.year}`
                  : `${booking.check_in} – ${booking.check_out}`;
              const statusLabel =
                booking.status === 'pending'
                  ? t.tripsScreen.pendingHostBadge(reference)
                  : booking.status === 'confirmed'
                    ? t.tripsScreen.confirmedBadge(reference)
                    : booking.status === 'declined'
                      ? t.tripsScreen.declinedBadge(reference)
                      : booking.status === 'cancelled'
                        ? t.tripsScreen.canceledBadge(reference)
                        : booking.status === 'completed'
                          ? t.tripsScreen.completedBadge(reference)
                          : t.tripsScreen.pastBadge(reference);
              const total = Number(booking.total_amount);
              const canCompletePayment =
                activeTab === 'upcoming' &&
                booking.status === 'confirmed' &&
                Boolean(booking.listing);
              const canCancel =
                activeTab === 'upcoming' &&
                (booking.status === 'pending' || booking.status === 'confirmed');

              return (
                <Animated.View
                  key={booking.id}
                  entering={FadeInDown.duration(240)}
                  style={styles.tripCard}>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityState={{ disabled: !booking.listing }}
                    disabled={!booking.listing}
                    onPress={() =>
                      router.push(`/apartment/${booking.listing_id}` as Href)
                    }
                    style={({ pressed }) => [
                      styles.cardDetails,
                      pressed && styles.pressed,
                    ]}>
                    <View style={styles.photoBox}>
                      <Image
                        source={
                          listingImage
                            ? { uri: listingImage }
                            : APARTMENT_IMAGES[neighborhoodKey ?? 'bole']
                        }
                        style={styles.tripPhoto}
                        contentFit="cover"
                      />
                      <View style={styles.statusPill}>
                        <Text
                          style={[styles.statusPillText, { writingDirection }]}
                          numberOfLines={2}>
                          {statusLabel}
                        </Text>
                      </View>
                    </View>

                    <View style={[styles.tripMetaBody, { alignItems: alignStart }]}>
                      <Text
                        style={[styles.tripTitle, { textAlign, writingDirection }]}
                        numberOfLines={2}>
                        {listingTitle}
                      </Text>
                      <Text style={[styles.neighborhood, { textAlign, writingDirection }]}>
                        {neighborhoodKey
                          ? t.neighborhoods[neighborhoodKey]
                          : booking.listing?.neighborhood ??
                            t.tripsScreen.listingUnavailable}
                      </Text>

                      <View style={[styles.metaRow, { flexDirection: rowDirection }]}>
                        <Text style={[styles.metaText, { writingDirection }]}>
                          {datesLabel}
                        </Text>
                        <Text style={[styles.metaText, { writingDirection }]}>
                          {t.guestModal.summary(
                            booking.adults,
                            booking.children,
                            booking.infants,
                          )}
                        </Text>
                      </View>

                      <View style={[styles.totalRow, { flexDirection: rowDirection }]}>
                        <Text style={[styles.totalLabel, { writingDirection }]}>
                          {t.priceModal.totalUsd}
                        </Text>
                        <Text style={styles.totalAmount}>${total}</Text>
                      </View>
                      {canCompletePayment ? (
                        <Text style={[styles.depositText, { writingDirection }]}>
                          {t.tripsScreen.depositDue(Math.round(total * 0.3))}
                        </Text>
                      ) : null}
                    </View>
                  </Pressable>

                  {activeTab === 'upcoming' ? (
                    <View style={[styles.instructions, { alignItems: alignStart }]}>
                      <Text style={[styles.instructionsTitle, { textAlign, writingDirection }]}>
                        {t.tripsScreen.checkInInstructionsTitle}
                      </Text>
                      <Text style={[styles.instructionsText, { textAlign, writingDirection }]}>
                        {booking.accessDetails?.check_in_instructions.trim() ||
                          t.tripsScreen.checkInInstructionsPending}
                      </Text>
                      <Text style={[styles.instructionsTitle, { textAlign, writingDirection }]}>
                        {t.tripsScreen.checkOutInstructionsTitle}
                      </Text>
                      <Text style={[styles.instructionsText, { textAlign, writingDirection }]}>
                        {booking.accessDetails?.check_out_instructions.trim() ||
                          t.tripsScreen.checkOutInstructionsPending}
                      </Text>
                    </View>
                  ) : null}

                  <View style={[styles.actions, { flexDirection: rowDirection }]}>
                    {canCompletePayment ? (
                      <PressableScale
                        accessibilityRole="button"
                        onPress={() => {
                          setSelectedBooking(booking);
                          setWhatsAppError(false);
                          setShowWhatsAppModal(true);
                        }}
                        style={styles.primaryButton}>
                        <Text style={[styles.primaryButtonText, { writingDirection }]}>
                          {t.tripsScreen.completePaymentCta}
                        </Text>
                      </PressableScale>
                    ) : null}
                    {canCancel ? (
                      <Pressable
                        accessibilityRole="button"
                        accessibilityState={{ disabled: isCancellingBooking }}
                        disabled={isCancellingBooking}
                        onPress={() => {
                          hapticLight();
                          setCancelBookingError(false);
                          setBookingToCancel(booking);
                        }}
                        style={({ pressed }) => [
                          styles.secondaryButton,
                          pressed && styles.pressed,
                        ]}>
                        <Text style={[styles.cancelButtonText, { writingDirection }]}>
                          {booking.status === 'pending'
                            ? t.tripsScreen.cancelRequest
                            : t.tripsScreen.cancelReservation}
                        </Text>
                      </Pressable>
                    ) : null}
                    <Pressable
                      accessibilityRole="button"
                      accessibilityState={{ disabled: !booking.listing }}
                      disabled={!booking.listing}
                      onPress={() =>
                        router.push(`/apartment/${booking.listing_id}` as Href)
                      }
                      style={({ pressed }) => [
                        styles.secondaryButton,
                        pressed && styles.pressed,
                      ]}>
                      <Text style={[styles.secondaryButtonText, { writingDirection }]}>
                        {t.tripsScreen.viewListingCta}
                      </Text>
                    </Pressable>
                  </View>
                </Animated.View>
              );
            })}
          </View>
        )}
      </ScrollView>

      <FullScreenDialog
        visible={showWhatsAppModal}
        onClose={closeWhatsAppModal}>
        {selectedBooking ? (
          <View style={[styles.modalInner, { alignItems: alignStart }]}>
            <View style={{ gap: 6, width: '100%' }}>
              <Text style={[styles.modalTitle, { textAlign, writingDirection }]}>
                {t.tripsScreen.whatsappModalTitle}
              </Text>
              <Text style={[styles.modalBody, { textAlign, writingDirection }]}>
                {t.tripsScreen.whatsappModalBody(
                  formatBookingReference(selectedBooking.id),
                  Math.round(Number(selectedBooking.total_amount) * 0.3),
                )}
              </Text>
            </View>

            <View style={styles.depositBox}>
              <Text style={styles.referenceText}>
                {formatBookingReference(selectedBooking.id)}
              </Text>
              <Text style={[styles.depositText, { textAlign, writingDirection }]}>
                {t.tripsScreen.depositDueLabel(
                  Math.round(Number(selectedBooking.total_amount) * 0.3),
                )}
              </Text>
            </View>

            {whatsAppError ? (
              <Text style={[styles.errorText, { textAlign, writingDirection }]}>
                {t.tripsScreen.whatsAppOpenError}
              </Text>
            ) : null}

            <PressableScale
              accessibilityRole="button"
              onPress={() => void handleOpenWhatsAppNow()}
              style={styles.primaryButton}>
              <Text style={[styles.primaryButtonText, { writingDirection }]}>
                {t.tripsScreen.openWhatsAppCta}
              </Text>
            </PressableScale>

            <Pressable
              accessibilityRole="button"
              onPress={closeWhatsAppModal}
              style={({ pressed }) => [
                styles.secondaryButton,
                pressed && styles.pressed,
              ]}>
              <Text style={[styles.secondaryButtonText, { writingDirection }]}>
                {t.tripsScreen.backToTripCta}
              </Text>
            </Pressable>
          </View>
        ) : null}
      </FullScreenDialog>

      <FullScreenDialog
        visible={bookingToCancel !== null}
        onClose={closeCancelDialog}>
        {bookingToCancel ? (
          <View style={[styles.modalInner, { alignItems: alignStart }]}>
            <View style={{ gap: 6, width: '100%' }}>
              <Text style={[styles.modalTitle, { textAlign, writingDirection }]}>
                {t.tripsScreen.cancelConfirmTitle}
              </Text>
              <Text style={[styles.modalBody, { textAlign, writingDirection }]}>
                {t.tripsScreen.cancelConfirmBody}
              </Text>
            </View>

            {cancelBookingError ? (
              <Text style={[styles.errorText, { textAlign, writingDirection }]}>
                {t.tripsScreen.cancelBookingError}
              </Text>
            ) : null}

            <View style={[styles.actions, { flexDirection: rowDirection }]}>
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ disabled: isCancellingBooking }}
                disabled={isCancellingBooking}
                onPress={closeCancelDialog}
                style={({ pressed }) => [
                  styles.secondaryButton,
                  pressed && styles.pressed,
                ]}>
                <Text style={[styles.secondaryButtonText, { writingDirection }]}>
                  {t.tripsScreen.keepBooking}
                </Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ disabled: isCancellingBooking }}
                disabled={isCancellingBooking}
                onPress={() => void handleCancelBooking()}
                style={({ pressed }) => [
                  styles.secondaryButton,
                  pressed && styles.pressed,
                ]}>
                <Text style={[styles.cancelButtonText, { writingDirection }]}>
                  {isCancellingBooking
                    ? t.tripsScreen.cancelingBooking
                    : t.tripsScreen.cancelConfirmAction}
                </Text>
              </Pressable>
            </View>
          </View>
        ) : null}
      </FullScreenDialog>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Palette.surfaceAlt,
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: Spacing.base,
    paddingTop: Spacing.base,
    paddingBottom: Spacing.four,
    gap: Spacing.base,
  },
  headingBlock: {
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
  emptyButton: {
    width: '100%',
    maxWidth: 340,
    minHeight: 48,
    borderRadius: 9999,
    backgroundColor: Palette.primary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.base,
    paddingVertical: 10,
    marginTop: Spacing.sm,
  },
  emptyButtonText: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 14,
    lineHeight: 21,
    color: Palette.textInverse,
    textAlign: 'center',
  },
  tabsBar: {
    width: '100%',
  },
  tabItem: {
    flex: 1,
    minWidth: 0,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 10,
  },
  tabLabel: {
    fontFamily: FontFamilies.medium,
    fontSize: 12,
    lineHeight: 17,
    color: Palette.textSecondary,
    textAlign: 'center',
    width: '100%',
    minWidth: 0,
    flexShrink: 1,
  },
  tabLabelActive: {
    color: Palette.primary,
  },
  tabTrack: {
    width: '100%',
    height: 3,
    backgroundColor: Palette.primarySoft,
  },
  tabTrackActive: {
    backgroundColor: Palette.primary,
  },
  feedbackState: {
    flexGrow: 1,
    minHeight: 240,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.md,
    paddingHorizontal: Spacing.two,
  },
  feedbackText: {
    fontFamily: FontFamilies.regular,
    fontSize: 14,
    lineHeight: 20,
    color: Palette.textSecondary,
    textAlign: 'center',
  },
  feedbackTitle: {
    fontFamily: FontFamilies.medium,
    fontSize: 15,
    lineHeight: 21,
    color: Palette.textPrimary,
  },
  emptyState: {
    flexGrow: 1,
    minHeight: 280,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.md,
    paddingHorizontal: Spacing.three,
  },
  emptyIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Palette.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  emptyTitle: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 20,
    lineHeight: 26,
    color: Palette.textPrimary,
  },
  emptyBody: {
    maxWidth: 380,
    fontFamily: FontFamilies.regular,
    fontSize: 14,
    lineHeight: 20,
    color: Palette.textSecondary,
  },
  sectionStack: {
    gap: Spacing.base,
  },
  tripCard: {
    backgroundColor: Palette.surface,
    borderRadius: Radii.card,
    borderWidth: 1,
    borderColor: Palette.border,
    padding: Spacing.three,
    gap: Spacing.md,
  },
  cardDetails: {
    gap: Spacing.md,
  },
  photoBox: {
    width: '100%',
    aspectRatio: 2.05,
    maxHeight: 220,
    borderRadius: 14,
    overflow: 'hidden',
    position: 'relative',
    alignItems: 'center',
    paddingTop: 12,
    paddingHorizontal: 10,
    backgroundColor: Palette.surfaceMuted,
  },
  tripPhoto: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  statusPill: {
    maxWidth: '94%',
    backgroundColor: Palette.surface,
    borderRadius: 88,
    paddingHorizontal: 14,
    paddingVertical: 7,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusPillText: {
    fontFamily: FontFamilies.medium,
    fontSize: 11,
    lineHeight: 16,
    color: Palette.primary,
    textAlign: 'center',
  },
  tripMetaBody: {
    width: '100%',
    gap: 6,
  },
  tripTitle: {
    width: '100%',
    fontFamily: FontFamilies.semiBold,
    fontSize: 18,
    lineHeight: 24,
    color: Palette.textPrimary,
  },
  neighborhood: {
    width: '100%',
    fontFamily: FontFamilies.medium,
    fontSize: 12,
    lineHeight: 17,
    color: Palette.primary,
  },
  metaRow: {
    width: '100%',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginTop: 4,
  },
  metaText: {
    flexShrink: 1,
    fontFamily: FontFamilies.regular,
    fontSize: 12,
    lineHeight: 17,
    color: Palette.textSecondary,
  },
  totalRow: {
    width: '100%',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginTop: 4,
  },
  totalLabel: {
    fontFamily: FontFamilies.medium,
    fontSize: 14,
    lineHeight: 20,
    color: Palette.textPrimary,
  },
  totalAmount: {
    flexShrink: 0,
    fontFamily: FontFamilies.semiBold,
    fontSize: 18,
    lineHeight: 24,
    color: Palette.textPrimary,
  },
  depositText: {
    fontFamily: FontFamilies.medium,
    fontSize: 13,
    lineHeight: 18.5,
    color: Palette.primary,
  },
  instructions: {
    width: '100%',
    gap: 6,
    borderTopWidth: 1,
    borderTopColor: Palette.border,
    paddingTop: Spacing.md,
  },
  instructionsTitle: {
    width: '100%',
    fontFamily: FontFamilies.semiBold,
    fontSize: 14,
    lineHeight: 18,
    color: Palette.textPrimary,
    marginTop: 2,
  },
  instructionsText: {
    width: '100%',
    fontFamily: FontFamilies.regular,
    fontSize: 13,
    lineHeight: 18.5,
    color: Palette.textSecondary,
  },
  actions: {
    width: '100%',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  primaryButton: {
    minHeight: 48,
    flexGrow: 1,
    flexBasis: 180,
    borderRadius: 9999,
    backgroundColor: Palette.primary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.base,
    paddingVertical: 10,
  },
  primaryButtonText: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 14,
    lineHeight: 21,
    color: Palette.textInverse,
    textAlign: 'center',
  },
  secondaryButton: {
    minHeight: 48,
    flexGrow: 1,
    flexBasis: 180,
    borderRadius: 9999,
    backgroundColor: Palette.surface,
    borderWidth: 1,
    borderColor: Palette.border,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.base,
    paddingVertical: 10,
  },
  retryButton: {
    alignSelf: 'center',
    flexBasis: 48,
    flexGrow: 0,
    minWidth: 148,
  },
  secondaryButtonText: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 14,
    lineHeight: 20,
    color: Palette.primary,
    textAlign: 'center',
  },
  cancelButtonText: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 14,
    lineHeight: 20,
    color: '#B42318',
    textAlign: 'center',
  },
  pressed: {
    opacity: 0.82,
  },
  modalInner: {
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
    gap: Spacing.base,
  },
  modalTitle: {
    width: '100%',
    fontFamily: FontFamilies.semiBold,
    fontSize: 22,
    lineHeight: 29,
    color: Palette.textPrimary,
  },
  modalBody: {
    width: '100%',
    fontFamily: FontFamilies.regular,
    fontSize: 14,
    lineHeight: 20,
    color: Palette.textSecondary,
  },
  depositBox: {
    width: '100%',
    gap: 8,
    borderRadius: 14,
    backgroundColor: Palette.primarySoft,
    padding: Spacing.base,
  },
  referenceText: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 14,
    lineHeight: 20,
    color: Palette.primary,
    writingDirection: 'ltr',
  },
  errorText: {
    width: '100%',
    fontFamily: FontFamilies.regular,
    fontSize: 13,
    lineHeight: 18.5,
    color: '#B42318',
  },
});
