import { Image } from 'expo-image';
import { type Href, useRouter } from 'expo-router';
import React, { type ComponentRef, useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { PressableScale } from '@/components/AnimatedPrimitives';
import { Header } from '@/components/Header';
import { FullScreenDialog } from '@/components/SpringBottomSheet';
import {
  addDaysToBookingDate,
  calculatePriceBreakdown,
  formatDateWithYear,
  formatShortDate,
  getTodayBookingDate,
} from '@/components/booking/DateRangeCalendar';
import { FontFamilies, Palette, Radii, Shadows, Spacing } from '@/constants/theme';
import { useLanguage } from '@/context/LanguageContext';
import { getApartmentById } from '@/data/apartments';
import { hapticLight, hapticSelection } from '@/utils/haptics';
import { openWhatsAppBooking } from '@/utils/whatsapp';

type TripsTab = 'upcoming' | 'past' | 'canceled';

const UPCOMING_REF = 'AS-4829';
const PAST_REF = 'AS-3716';

export default function TripsScreen() {
  const router = useRouter();
  const { language, t, rowDirection, alignStart, textAlign, writingDirection } =
    useLanguage();

  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const [activeTab, setActiveTab] = useState<TripsTab>('upcoming');
  const [guideSectionY, setGuideSectionY] = useState<number>(0);
  const [showWhatsAppModal, setShowWhatsAppModal] = useState(false);

  const [lookupRef, setLookupRef] = useState('');
  const [lookupPhone, setLookupPhone] = useState('');
  const [lookupFeedback, setLookupFeedback] = useState<string | null>(null);

  const upcomingApartment = getApartmentById('bole-modern-suite');
  const pastApartment = getApartmentById('old-airport-garden');

  const today = getTodayBookingDate();
  const upcomingCheckIn = addDaysToBookingDate(today, 3);
  const upcomingCheckOut = addDaysToBookingDate(today, 6);
  const upcomingBreakdown = calculatePriceBreakdown(
    upcomingApartment.pricePerNight,
    upcomingApartment.cleaningFee,
    3,
  );
  const upcomingDatesSummary = `${formatShortDate(upcomingCheckIn, t.details.months.shortNames)} – ${formatShortDate(upcomingCheckOut, t.details.months.shortNames)}, ${upcomingCheckOut.year}`;

  const pastTotalUsd = 1630;
  const pastDatesLabel =
    language === 'ar' ? 'أكتوبر 4 - أكتوبر 28, 2026' : 'Oct 4 - Oct 28, 2026';

  const handleOpenWhatsAppNow = () => {
    hapticLight();
    void openWhatsAppBooking({
      apartmentName: upcomingApartment.title[language],
      checkInLabel: formatDateWithYear(upcomingCheckIn, t.details.months.shortNames),
      checkOutLabel: formatDateWithYear(upcomingCheckOut, t.details.months.shortNames),
      nights: 3,
      guestsCount: 2,
      totalUsd: upcomingBreakdown.total,
      depositUsd: upcomingBreakdown.deposit30,
      bookingReference: UPCOMING_REF,
      language,
    });
  };

  const handleLookupBooking = () => {
    hapticSelection();
    const cleaned = lookupRef.trim().toUpperCase();
    if (cleaned === PAST_REF) {
      setLookupFeedback(null);
      setActiveTab('past');
      scrollRef.current?.scrollTo({ y: 0, animated: true });
    } else if (cleaned === UPCOMING_REF || cleaned === '') {
      setLookupFeedback(null);
      setActiveTab('upcoming');
      scrollRef.current?.scrollTo({ y: 0, animated: true });
    } else {
      setLookupFeedback(t.tripsScreen.lookupNotFound);
    }
  };

  const tabs: { key: TripsTab; label: string }[] = [
    { key: 'upcoming', label: t.tripsScreen.tabUpcoming(1) },
    { key: 'past', label: t.tripsScreen.tabPast(1) },
    { key: 'canceled', label: t.tripsScreen.tabCanceled(0) },
  ];

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Header />

      <ScrollView
        ref={scrollRef}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[
          styles.content,
          activeTab === 'canceled' && styles.contentGrow,
          { paddingBottom: 24 },
        ]}>
        {/* Heading */}
        <View style={[styles.headingBlock, { alignItems: alignStart }]}>
          <Text style={[styles.title, { textAlign, writingDirection }]}>
            {t.tripsScreen.title}
          </Text>
          <Text style={[styles.subtitle, { textAlign, writingDirection }]}>
            {t.tripsScreen.subtitle}
          </Text>
        </View>

        {/* Segmented Underlined Tabs */}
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

        {/* UPCOMING TAB */}
        {activeTab === 'upcoming' && (
          <Animated.View entering={FadeInDown.duration(280)} style={styles.sectionStack}>
            <Pressable
              onPress={() =>
                router.push(`/apartment/${upcomingApartment.id}` as Href)
              }
              style={styles.tripCard}>
              <View style={styles.photoBox}>
                <Image
                  source={upcomingApartment.image}
                  style={styles.tripPhoto}
                  contentFit="cover"
                />
                <View style={styles.statusPill}>
                  <Text
                    numberOfLines={1}
                    style={[styles.statusPillText, { writingDirection }]}>
                    {t.tripsScreen.awaitingBadge(UPCOMING_REF)}
                  </Text>
                </View>
              </View>

              <View style={styles.tripMetaBody}>
                <View style={[styles.tripTitleBlock, { alignItems: alignStart }]}>
                  <Text style={[styles.tripAptTitle, { textAlign, writingDirection }]}>
                    {upcomingApartment.title[language]}
                  </Text>
                  <View style={[styles.datesGuestsRow, { flexDirection: rowDirection }]}>
                    <Text style={[styles.metaSubtext, { writingDirection }]}>
                      {upcomingDatesSummary}
                    </Text>
                    <Text style={[styles.metaSubtext, { writingDirection }]}>
                      {t.guestModal.summary(2, 0, 0)}
                    </Text>
                  </View>
                </View>

                <View style={[styles.totalDepositRow, { flexDirection: rowDirection }]}>
                  <View style={[styles.stayTotalWrap, { flexDirection: rowDirection }]}>
                    <Text style={[styles.stayTotalLabel, { writingDirection }]}>
                      {t.priceModal.totalUsd}
                    </Text>
                    <Text style={styles.stayTotalAmount}>
                      ${upcomingBreakdown.total}
                    </Text>
                  </View>
                  <Text style={[styles.depositDueText, { writingDirection }]}>
                    {t.tripsScreen.depositDue(upcomingBreakdown.deposit30)}
                  </Text>
                </View>
              </View>

              <View style={styles.cardDivider} />

              <View style={styles.cardActionsStack}>
                <Pressable
                  accessibilityRole="button"
                  onPress={(e) => {
                    e.stopPropagation();
                    hapticLight();
                    setShowWhatsAppModal(true);
                  }}
                  style={({ pressed }) => [
                    styles.primaryPillBtn,
                    pressed && styles.pressed,
                  ]}>
                  <Text style={[styles.primaryPillBtnText, { writingDirection }]}>
                    {t.tripsScreen.completePaymentCta}
                  </Text>
                </Pressable>

                <Pressable
                  accessibilityRole="button"
                  onPress={(e) => {
                    e.stopPropagation();
                    hapticSelection();
                    scrollRef.current?.scrollTo({
                      y: Math.max(0, guideSectionY - 12),
                      animated: true,
                    });
                  }}
                  style={({ pressed }) => [
                    styles.secondaryPillBtn,
                    pressed && styles.pressed,
                  ]}>
                  <Text style={[styles.secondaryPillBtnText, { writingDirection }]}>
                    {t.tripsScreen.viewGuideCta}
                  </Text>
                </Pressable>
              </View>
            </Pressable>

            {/* Check-in & Guide */}
            <View
              onLayout={(e) => setGuideSectionY(e.nativeEvent.layout.y)}
              style={[styles.infoCard, { alignItems: alignStart }]}>
              <Text style={[styles.infoCardTitle, { textAlign, writingDirection }]}>
                {t.tripsScreen.checkInGuideTitle}
              </Text>
              <Text style={[styles.infoCardLine, { textAlign, writingDirection }]}>
                {t.tripsScreen.checkInOutLine}
              </Text>
              <Text style={[styles.infoCardBody, { textAlign, writingDirection }]}>
                {t.tripsScreen.accessWifiLine}
              </Text>
              <View style={[styles.locationBlock, { alignItems: alignStart }]}>
                <Text style={[styles.infoCardBody, { textAlign, writingDirection }]}>
                  {t.tripsScreen.locationLine}
                </Text>
                <Pressable
                  onPress={() => {
                    hapticSelection();
                    router.push(`/apartment/${upcomingApartment.id}` as Href);
                  }}
                  hitSlop={6}>
                  <Text style={[styles.viewLocationLink, { writingDirection }]}>
                    {t.tripsScreen.viewLocation}
                  </Text>
                </Pressable>
              </View>
            </View>

            {/* House Rules */}
            <View style={[styles.infoCard, { alignItems: alignStart }]}>
              <Text style={[styles.infoCardTitle, { textAlign, writingDirection }]}>
                {t.tripsScreen.houseRulesTitle}
              </Text>
              <Text style={[styles.infoCardBody, { textAlign, writingDirection }]}>
                {t.tripsScreen.houseRulesBody}
              </Text>
            </View>
          </Animated.View>
        )}

        {/* PAST TAB */}
        {activeTab === 'past' && (
          <View style={styles.sectionStack}>
            <Pressable
              onPress={() => router.push(`/apartment/${pastApartment.id}` as Href)}
              style={styles.tripCard}>
              <View style={styles.photoBox}>
                <Image
                  source={pastApartment.image}
                  style={styles.tripPhoto}
                  contentFit="cover"
                />
                <View style={styles.statusPill}>
                  <Text
                    numberOfLines={1}
                    style={[styles.statusPillText, { writingDirection }]}>
                    {t.tripsScreen.completedBadge(PAST_REF)}
                  </Text>
                </View>
              </View>

              <View style={styles.tripMetaBody}>
                <View style={[styles.tripTitleBlock, { alignItems: alignStart }]}>
                  <Text style={[styles.tripAptTitle, { textAlign, writingDirection }]}>
                    {pastApartment.title[language]}
                  </Text>
                  <View style={[styles.datesGuestsRow, { flexDirection: rowDirection }]}>
                    <Text style={[styles.metaSubtext, { writingDirection }]}>
                      {pastDatesLabel}
                    </Text>
                    <Text style={[styles.metaSubtext, { writingDirection }]}>
                      {t.guestModal.summary(4, 0, 0)}
                    </Text>
                  </View>
                </View>

                <View style={[styles.totalDepositRow, { flexDirection: rowDirection }]}>
                  <View style={[styles.stayTotalWrap, { flexDirection: rowDirection }]}>
                    <Text style={[styles.stayTotalLabel, { writingDirection }]}>
                      {t.priceModal.totalUsd}
                    </Text>
                    <Text style={styles.stayTotalAmount}>${pastTotalUsd}</Text>
                  </View>
                  <Text style={[styles.depositDueText, { writingDirection }]}>
                    {t.tripsScreen.paidInFull(pastTotalUsd)}
                  </Text>
                </View>
              </View>
            </Pressable>
          </View>
        )}

        {/* CANCELED TAB */}
        {activeTab === 'canceled' && (
          <View style={styles.canceledEmptyWrap}>
            <Text style={[styles.canceledTitle, { writingDirection }]}>
              {t.tripsScreen.canceledEmptyTitle}
            </Text>
            <Text style={[styles.canceledBody, { writingDirection }]}>
              {t.tripsScreen.canceledEmptyBody}
            </Text>
          </View>
        )}

        {/* Find a booking lookup card (shown on Upcoming & Past tabs) */}
        {activeTab !== 'canceled' && (
          <View style={[styles.findBookingCard, { alignItems: alignStart }]}>
            <View style={{ gap: 4, width: '100%' }}>
              <Text style={[styles.findTitle, { textAlign, writingDirection }]}>
                {t.tripsScreen.findBookingTitle}
              </Text>
              <Text style={[styles.findSubtitle, { textAlign, writingDirection }]}>
                {t.tripsScreen.findBookingSubtitle}
              </Text>
            </View>

            <View style={styles.inputsStack}>
              <TextInput
                value={lookupRef}
                onChangeText={setLookupRef}
                autoCapitalize="characters"
                placeholder={t.tripsScreen.referencePlaceholder}
                placeholderTextColor={Palette.textSecondary}
                style={[styles.lookupInput, { textAlign, writingDirection }]}
              />
              <TextInput
                value={lookupPhone}
                onChangeText={setLookupPhone}
                keyboardType="phone-pad"
                placeholder={t.tripsScreen.whatsappPlaceholder}
                placeholderTextColor={Palette.textSecondary}
                style={[styles.lookupInput, { textAlign }]}
              />
            </View>

            {lookupFeedback && (
              <Text style={[styles.lookupFeedbackText, { textAlign, writingDirection }]}>
                {lookupFeedback}
              </Text>
            )}

            <Pressable
              accessibilityRole="button"
              onPress={handleLookupBooking}
              style={({ pressed }) => [styles.lookupBtn, pressed && styles.pressed]}>
              <Text style={[styles.lookupBtnText, { writingDirection }]}>
                {t.tripsScreen.lookupCta}
              </Text>
            </Pressable>
          </View>
        )}
      </ScrollView>

      {/* WhatsApp Payment Overlay (`1044:4674`) */}
      <FullScreenDialog
        visible={showWhatsAppModal}
        onClose={() => setShowWhatsAppModal(false)}>
        <View style={[styles.whatsappModalInner, { alignItems: alignStart }]}>
          <View style={{ gap: 4, width: '100%' }}>
            <Text style={[styles.modalTitle, { textAlign, writingDirection }]}>
              {t.tripsScreen.whatsappModalTitle}
            </Text>
            <Text style={[styles.modalBodyText, { textAlign, writingDirection }]}>
              {t.tripsScreen.whatsappModalBody(
                UPCOMING_REF,
                upcomingBreakdown.deposit30,
              )}
            </Text>
          </View>

          <View style={[styles.depositReminderBox, { alignItems: alignStart }]}>
            <Text style={styles.reminderRef}>{UPCOMING_REF}</Text>
            <Text style={[styles.reminderAmount, { textAlign, writingDirection }]}>
              {t.tripsScreen.depositDueLabel(upcomingBreakdown.deposit30)}
            </Text>
          </View>

          <PressableScale
            accessibilityRole="button"
            onPress={handleOpenWhatsAppNow}
            style={styles.modalPrimaryBtn}>
            <Text style={[styles.modalPrimaryBtnText, { writingDirection }]}>
              {t.tripsScreen.openWhatsAppCta}
            </Text>
          </PressableScale>

          <Pressable
            accessibilityRole="button"
            onPress={() => {
              hapticSelection();
              setShowWhatsAppModal(false);
            }}
            style={({ pressed }) => [styles.modalSecondaryBtn, pressed && styles.pressed]}>
            <Text style={[styles.modalSecondaryBtnText, { writingDirection }]}>
              {t.tripsScreen.backToTripCta}
            </Text>
          </Pressable>
        </View>
      </FullScreenDialog>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Palette.surfaceAlt,
  },
  content: {
    paddingHorizontal: Spacing.base,
    paddingTop: Spacing.base,
    gap: Spacing.base,
  },
  contentGrow: {
    flexGrow: 1,
  },
  headingBlock: {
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
  tabsBar: {
    width: '100%',
  },
  tabItem: {
    flex: 1,
    minHeight: 46,
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 10,
  },
  tabLabel: {
    fontFamily: FontFamilies.medium,
    fontSize: 12,
    lineHeight: 18,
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
  sectionStack: {
    gap: 18,
    overflow: 'visible',
  },
  tripCard: {
    backgroundColor: Palette.surface,
    borderRadius: 18,
    paddingTop: 4,
    paddingBottom: 14,
    paddingHorizontal: 7,
    gap: 12,
    ...Shadows.card,
  },
  photoBox: {
    width: '100%',
    height: 159,
    borderRadius: 18,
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
    backgroundColor: Palette.surface,
    borderRadius: 88,
    paddingHorizontal: 14,
    paddingVertical: 6,
    maxWidth: '92%',
  },
  statusPillText: {
    fontFamily: FontFamilies.regular,
    fontSize: 11,
    lineHeight: 16,
    color: Palette.primary,
    textAlign: 'center',
  },
  tripMetaBody: {
    paddingHorizontal: 8,
    gap: 14,
  },
  tripTitleBlock: {
    gap: 4,
  },
  tripAptTitle: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 18,
    lineHeight: 25,
    color: Palette.textPrimary,
  },
  datesGuestsRow: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    flexWrap: 'wrap',
  },
  metaSubtext: {
    fontFamily: FontFamilies.regular,
    fontSize: 11,
    lineHeight: 16,
    color: Palette.textSecondary,
  },
  totalDepositRow: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  stayTotalWrap: {
    alignItems: 'baseline',
    gap: 6,
  },
  stayTotalLabel: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 15,
    lineHeight: 21,
    color: Palette.textPrimary,
  },
  stayTotalAmount: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 19,
    lineHeight: 24,
    color: Palette.textPrimary,
  },
  depositDueText: {
    fontFamily: FontFamilies.medium,
    fontSize: 13,
    lineHeight: 20,
    color: Palette.primary,
  },
  cardDivider: {
    height: 1,
    backgroundColor: '#E3E7E4',
    marginHorizontal: 8,
  },
  cardActionsStack: {
    paddingHorizontal: 8,
    gap: 12,
  },
  primaryPillBtn: {
    minHeight: 46,
    borderRadius: 20,
    backgroundColor: Palette.primary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 18,
    paddingVertical: 12,
    ...Shadows.card,
  },
  primaryPillBtnText: {
    fontFamily: FontFamilies.medium,
    fontSize: 12,
    lineHeight: 18,
    color: Palette.textInverse,
  },
  secondaryPillBtn: {
    minHeight: 46,
    borderRadius: 20,
    backgroundColor: Palette.surface,
    borderWidth: 1,
    borderColor: Palette.border,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 18,
    paddingVertical: 12,
    ...Shadows.card,
  },
  secondaryPillBtnText: {
    fontFamily: FontFamilies.medium,
    fontSize: 12,
    lineHeight: 18,
    color: Palette.primary,
  },
  infoCard: {
    backgroundColor: Palette.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Palette.border,
    padding: 16,
    gap: 10,
    ...Shadows.card,
  },
  infoCardTitle: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 16,
    lineHeight: 24,
    color: Palette.textPrimary,
  },
  infoCardLine: {
    fontFamily: FontFamilies.medium,
    fontSize: 13,
    lineHeight: 20,
    color: Palette.textPrimary,
  },
  infoCardBody: {
    fontFamily: FontFamilies.regular,
    fontSize: 13,
    lineHeight: 20,
    color: Palette.textSecondary,
  },
  locationBlock: {
    gap: 4,
    width: '100%',
  },
  viewLocationLink: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 13,
    lineHeight: 20,
    color: Palette.primary,
  },
  canceledEmptyWrap: {
    flex: 1,
    minHeight: 260,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    gap: 6,
  },
  canceledTitle: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 20,
    lineHeight: 30,
    color: Palette.textPrimary,
    textAlign: 'center',
  },
  canceledBody: {
    fontFamily: FontFamilies.regular,
    fontSize: 13,
    lineHeight: 19,
    color: Palette.textSecondary,
    textAlign: 'center',
  },
  findBookingCard: {
    backgroundColor: Palette.surface,
    borderRadius: 18,
    paddingHorizontal: 16,
    paddingVertical: 20,
    gap: 14,
    ...Shadows.card,
  },
  findTitle: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 16,
    lineHeight: 24,
    color: Palette.textPrimary,
  },
  findSubtitle: {
    fontFamily: FontFamilies.regular,
    fontSize: 12,
    lineHeight: 19,
    color: Palette.textSecondary,
  },
  inputsStack: {
    width: '100%',
    gap: 12,
  },
  lookupInput: {
    height: 46,
    borderRadius: 12,
    backgroundColor: Palette.surface,
    borderWidth: 1,
    borderColor: Palette.border,
    paddingHorizontal: 15,
    fontFamily: FontFamilies.regular,
    fontSize: 12,
    lineHeight: 18,
    color: Palette.textPrimary,
    ...Shadows.card,
  },
  lookupFeedbackText: {
    fontFamily: FontFamilies.regular,
    fontSize: 12,
    color: '#B91C1C',
  },
  lookupBtn: {
    width: '100%',
    height: 46,
    borderRadius: 12,
    backgroundColor: Palette.surface,
    borderWidth: 1,
    borderColor: Palette.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lookupBtnText: {
    fontFamily: FontFamilies.medium,
    fontSize: 14,
    lineHeight: 20,
    color: Palette.primary,
  },
  whatsappModalInner: {
    width: '100%',
    gap: 16,
  },
  modalTitle: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 21,
    lineHeight: 30,
    color: Palette.primary,
  },
  modalBodyText: {
    fontFamily: FontFamilies.regular,
    fontSize: 14,
    lineHeight: 21,
    color: Palette.textSecondary,
  },
  depositReminderBox: {
    width: '100%',
    backgroundColor: Palette.primarySoft,
    borderRadius: 12,
    padding: 12,
    gap: 4,
  },
  reminderRef: {
    fontFamily: FontFamilies.medium,
    fontSize: 12,
    lineHeight: 18,
    color: Palette.textSecondary,
  },
  reminderAmount: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 16,
    lineHeight: 24,
    color: Palette.primary,
  },
  modalPrimaryBtn: {
    width: '100%',
    height: 48,
    borderRadius: 12,
    backgroundColor: Palette.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalPrimaryBtnText: {
    fontFamily: FontFamilies.medium,
    fontSize: 13,
    lineHeight: 19,
    color: Palette.textInverse,
  },
  modalSecondaryBtn: {
    width: '100%',
    height: 48,
    borderRadius: 12,
    backgroundColor: Palette.surface,
    borderWidth: 1,
    borderColor: Palette.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalSecondaryBtnText: {
    fontFamily: FontFamilies.medium,
    fontSize: 13,
    lineHeight: 19,
    color: Palette.primary,
  },
  pressed: {
    opacity: 0.85,
  },
});
