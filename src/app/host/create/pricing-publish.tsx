import { Image } from 'expo-image';
import { type Href, useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import { scheduleOnRN } from 'react-native-worklets';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { PressableScale } from '@/components/AnimatedPrimitives';
import { SafeText as Text } from '@/components/SafeText';
import { SafeTextInput as TextInput } from '@/components/SafeTextInput';
import {
  CheckCircleIcon,
  CloseCircleIcon,
} from '@/components/DetailIcons';
import { HostCheckbox, HostHeader, HostStepFooter } from '@/components/host/HostChrome';
import { PhoneNumberField } from '@/components/PhoneNumberField';
import { SpringBottomSheet } from '@/components/SpringBottomSheet';
import { FontFamilies, Palette, Radii, Shadows } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import {
  isConfirmedListingLocation,
  LOCATION_CONFIRMATION_ERROR,
  useHost,
} from '@/context/HostContext';
import { useLanguage } from '@/context/LanguageContext';
import { TOUR_IMAGES } from '@/data/apartments';
import { SETTINGS_COPY } from '@/data/settingsCopy';
import { hapticLight, hapticSuccess } from '@/utils/haptics';

const WEEKLY_DISCOUNT_CHIPS = [5, 10, 15, 20];
const MONTHLY_DISCOUNT_CHIPS = [10, 15, 20, 25];
const STANDARD_RULE_OPTIONS = ['No smoking', 'No parties or events', 'Quiet hours after 10 PM'];

function WeekendRateSlider({
  percent,
  maxPercent = 30,
  onChange,
}: {
  percent: number;
  maxPercent?: number;
  onChange: (nextPct: number) => void;
}) {
  const trackWidth = useSharedValue(0);
  const ratio = useSharedValue(Math.max(0, Math.min(1, percent / maxPercent)));
  const startRatio = useSharedValue(0);
  const reduceMotion = useReducedMotion();
  useEffect(() => {
    ratio.set(Math.max(0, Math.min(1, percent / maxPercent)));
  }, [maxPercent, percent, ratio]);

  const panGesture = usePanGesture({
    onActivate: () => {
      startRatio.set(ratio.get());
    },
    onUpdate: (event) => {
      const width = trackWidth.get();
      if (width <= 0) return;
      const direction = 1;
      ratio.set(
        Math.max(0, Math.min(1, startRatio.get() + (event.translationX / width) * direction))
      );
    },
    onDeactivate: () => {
      const nextPercent = Math.round(ratio.get() * maxPercent);
      ratio.set(
        reduceMotion
          ? nextPercent / maxPercent
          : withTiming(nextPercent / maxPercent, {
              duration: 180,
              easing: Easing.bezier(0.23, 1, 0.32, 1),
            })
      );
      scheduleOnRN(onChange, nextPercent);
    },
  });
  const fillStyle = useAnimatedStyle(() => ({ width: `${ratio.get() * 100}%` }));
  const thumbStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: (ratio.get()) * trackWidth.get() }],
  }));

  return (
    <View style={styles.sliderWrap}>
      <GestureDetector gesture={panGesture}>
        <View style={styles.sliderTouchArea}>
          <View
        onLayout={(e) => {
          trackWidth.set(e.nativeEvent.layout.width);
        }}
            style={styles.sliderTrack}>
            <Animated.View
              style={[styles.sliderFill, { left: 0 }, fillStyle]}
            />
          </View>
          <Animated.View style={[styles.sliderThumb, thumbStyle]} />
        </View>
      </GestureDetector>
      <View style={[styles.sliderScaleRow, { flexDirection: 'row' }]}>
        <Text style={styles.sliderScaleText}>0%</Text>
        <Text style={styles.sliderScaleText}>15%</Text>
        <Text style={styles.sliderScaleText}>30%</Text>
      </View>
    </View>
  );
}

function getNeighborhoodRange(street: string, city: string) {
  const lower = `${street} ${city}`.toLowerCase();
  if (lower.includes('kazanchis')) return { label: 'Kazanchis', min: 70, max: 120 };
  if (lower.includes('cmc')) return { label: 'CMC', min: 55, max: 95 };
  if (lower.includes('old airport')) return { label: 'Old Airport', min: 65, max: 115 };
  return { label: 'Bole', min: 75, max: 130 };
}

export default function HostCreatePricingPublishScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { step } = useLocalSearchParams<{ step?: string }>();
  const { language, rowDirection, textAlign, writingDirection } = useLanguage();
  const listingCopy = SETTINGS_COPY[language].listings;
  const { draft, updateDraft, publishDraft } = useHost();
  const { profile, updateProfile: updateAuthProfile } = useAuth();

  const parsedStep = step ? parseInt(step, 10) : 0;
  const initialStep = !isNaN(parsedStep) && parsedStep >= 0 && parsedStep <= 4 ? parsedStep : 0;
  const [stepIndex, setStepIndex] = useState(initialStep); // 0: Intro, 1: Booking settings, 2: Pricing, 3: Safety, 4: Publishing checklist

  const [rateModalMode, setRateModalMode] = useState<'nightly' | 'weekend' | null>(null);
  const [nightlyInput, setNightlyInput] = useState(String(draft.nightlyRate));
  const [cameraModalVisible, setCameraModalVisible] = useState(false);
  const [phoneValue, setPhoneValue] = useState(profile?.phone ?? '');
  const [phoneValueEdited, setPhoneValueEdited] = useState(false);
  const [phoneSaving, setPhoneSaving] = useState(false);
  const [phoneError, setPhoneError] = useState<'invalid' | 'save' | null>(null);
  const [isPublishing, setIsPublishing] = useState(false);
  const [publishError, setPublishError] = useState(false);
  const [locationError, setLocationError] = useState(false);

  const handleBack = () => {
    hapticLight();
    if (stepIndex === 0) {
      router.back();
      return;
    }
    setStepIndex((prev) => prev - 1);
  };

  const handleChecklistBack = () => setStepIndex(3);

  const handleExit = () => {
    hapticLight();
    router.replace('/host' as Href);
  };

  const phoneInputValue = phoneValueEdited ? phoneValue : profile?.phone ?? phoneValue;
  const normalizedPhone = phoneInputValue.trim();
  const phoneIsValid = /^\+[1-9]\d{6,14}$/.test(normalizedPhone);
  const phoneIsSaved = phoneIsValid && normalizedPhone === (profile?.phone ?? '');
  const completedChecksCount =
    (phoneIsSaved ? 1 : 0) +
    (draft.verification.dob ? 1 : 0);

  const handleContinue = () => {
    if (stepIndex < 4) {
      setStepIndex((prev) => prev + 1);
      return;
    }
  };

  const weekendPreviewPrice = draft.weekendRateEnabled
    ? Math.round(draft.nightlyRate * (1 + draft.weekendPercent / 100))
    : draft.nightlyRate;

  const handleSaveNightlyRate = () => {
    const parsed = parseInt(nightlyInput.replace(/[^0-9]/g, ''), 10);
    if (!isNaN(parsed) && parsed > 0) {
      updateDraft({ nightlyRate: parsed });
    }
    setRateModalMode(null);
  };

  const handleSavePhone = async () => {
    if (!phoneIsValid) {
      setPhoneError('invalid');
      return;
    }
    setPhoneSaving(true);
    setPhoneError(null);
    try {
      await updateAuthProfile({ phone: normalizedPhone });
      setPhoneValue(normalizedPhone);
      hapticSuccess();
    } catch (error) {
      console.error('Could not save the host phone number.', error);
      setPhoneError('save');
    } finally {
      setPhoneSaving(false);
    }
  };

  const handlePublish = async () => {
    if (isPublishing) return;
    if (!phoneIsValid) {
      setPhoneError('invalid');
      return;
    }
    if (!isConfirmedListingLocation(draft.address)) {
      setLocationError(true);
      setPublishError(false);
      return;
    }

    setPublishError(false);
    setLocationError(false);
    setIsPublishing(true);
    try {
      if (!phoneIsSaved) {
        try {
          await updateAuthProfile({ phone: normalizedPhone });
          setPhoneValue(normalizedPhone);
          setPhoneError(null);
        } catch (error) {
          console.error('Could not save the host phone number before publishing.', error);
          setPhoneError('save');
          return;
        }
      }

      await publishDraft();
      hapticSuccess();
      router.replace('/host' as Href);
    } catch (error) {
      if (error instanceof Error && error.message === LOCATION_CONFIRMATION_ERROR) {
        setLocationError(true);
        return;
      }
      console.error('Could not publish the host listing.', error);
      setPublishError(true);
    } finally {
      setIsPublishing(false);
    }
  };

  if (stepIndex === 0) {
    return (
      <View style={styles.root}>
        <View style={styles.heroWrap}>
          <Image source={TOUR_IMAGES.living2} style={styles.heroImg} contentFit="cover" />
          <HostHeader onBack={handleBack} onExit={handleExit} transparent />
        </View>

        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.introBody}
          showsVerticalScrollIndicator={false}>
          <Text style={styles.eyebrow}>
            3 · Final details
          </Text>
          <Text style={styles.heroTitle}>
            The final touches
          </Text>
          <Text style={styles.subtitle}>
            Choose how guests book, set your rates and share the safety details that matter.
          </Text>
        </ScrollView>

        <HostStepFooter
          stepLabel="Final details"
          onContinue={handleContinue}
        />
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <HostHeader
        onBack={stepIndex === 4 ? handleChecklistBack : handleBack}
        showBack
        onExit={stepIndex >= 4 ? undefined : handleExit}
      />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.content,
          stepIndex === 4 && { paddingHorizontal: 24, paddingTop: 16 },
        ]}
        showsVerticalScrollIndicator={false}>
        {stepIndex === 1 ? (
          <View style={styles.section}>
            <Text style={styles.title}>
              Choose how guests book
            </Text>
            <Text style={styles.subtitle}>
              You’re free to update this later.
            </Text>

            <View style={styles.stackList}>
              <PressableScale
                onPress={() => {
                  hapticLight();
                  updateDraft({ bookingSetting: 'review_first_5' });
                }}
                style={[
                  styles.bookingCard,
                  styles.bookingCardTall,
                  { flexDirection: 'row' },
                  draft.bookingSetting === 'review_first_5' && styles.cardSelected,
                ]}>
                <View style={[styles.bookingTextCol, { alignItems: 'flex-start' }]}>
                  <Text style={styles.bookingTitle}>
                    Review your first 5 bookings
                  </Text>
                  <Text style={styles.bookingDesc}>
                    Review your first 5 booking requests, then switch to instant booking so guests can reserve automatically.
                  </Text>
                </View>
                <Image
                  source={require('../../../../assets/svg/host-create/review-bookings.svg')}
                  style={styles.bookingIcon}
                  contentFit="contain"
                />
              </PressableScale>

              <PressableScale
                onPress={() => {
                  hapticLight();
                  updateDraft({ bookingSetting: 'instant' });
                }}
                style={[
                  styles.bookingCard,
                  styles.bookingCardShort,
                  { flexDirection: 'row' },
                  draft.bookingSetting === 'instant' && styles.cardSelected,
                ]}>
                <View style={[styles.bookingTextCol, { alignItems: 'flex-start' }]}>
                  <Text style={styles.bookingTitle}>
                    Allow instant bookings
                  </Text>
                  <Text style={styles.bookingDesc}>
                    Confirm guest bookings automatically
                  </Text>
                </View>
                <Image
                  source={require('../../../../assets/svg/host-create/instant-booking.svg')}
                  style={styles.bookingIcon}
                  contentFit="contain"
                />
              </PressableScale>
            </View>
          </View>
        ) : null}

        {stepIndex === 2 ? (
          <View style={styles.section}>
            <Text style={styles.title}>
              Set a rate that suits you
            </Text>
            <Text style={styles.subtitle}>
              These estimates reflect guest demand for comparable stays.
            </Text>

            {(() => {
              const range = getNeighborhoodRange(draft.address.street, draft.address.city);
              const midpoint = Math.round((range.min + range.max) / 2);
              const inRange = draft.nightlyRate >= range.min && draft.nightlyRate <= range.max;
              const hostPayout = Math.round(draft.nightlyRate * 0.97);
              const serviceFee = Math.max(0, draft.nightlyRate - hostPayout);
              return (
                <>
                  <PressableScale
                    onPress={() => {
                      hapticLight();
                      setNightlyInput(String(draft.nightlyRate));
                      setRateModalMode('nightly');
                    }}
                    style={styles.rateCard}>
                    <View style={styles.rateHeaderRow}>
                      <Text style={styles.rateLabel}>Nightly rate (USD)</Text>
                      <Text style={styles.editRatePill}>Edit</Text>
                    </View>
                    <Text style={styles.rateValue}>${draft.nightlyRate}</Text>
                    <Text style={styles.payoutLine}>
                      You earn <Text style={styles.payoutBold}>${hostPayout}</Text> / night (after
                      ${serviceFee} platform fee)
                    </Text>
                  </PressableScale>

                  <View style={styles.guardrailCard}>
                    <View style={styles.guardrailTop}>
                      <Text style={styles.guardrailTitle}>
                        {range.label} suggested range: ${range.min}–${range.max}
                      </Text>
                      <Text
                        style={[
                          styles.guardrailBadge,
                          inRange ? styles.guardrailOk : styles.guardrailWarn,
                        ]}>
                        {inRange ? 'Competitive' : 'Outside range'}
                      </Text>
                    </View>
                    {!inRange ? (
                      <PressableScale
                        onPress={() => {
                          hapticLight();
                          updateDraft({ nightlyRate: midpoint });
                        }}
                        style={styles.applyMidBtn}>
                        <Text style={styles.applyMidText}>Use ${midpoint} suggested rate</Text>
                      </PressableScale>
                    ) : null}
                  </View>
                </>
              );
            })()}

            <View style={styles.rateCardColumn}>
              <View style={[styles.rateCardTop, { flexDirection: 'row' }]}>
                <View>
                  <Text style={styles.rateLabel}>
                    Weekend rate change
                  </Text>
                  <Text style={styles.rateValue}>
                    {draft.weekendRateEnabled && draft.weekendPercent > 0
                      ? `+${draft.weekendPercent}%`
                      : 'Off'}
                  </Text>
                </View>
                <Text style={styles.weekendNote}>
                  {`$${weekendPreviewPrice} on Fri and Sat`}
                </Text>
              </View>

              <WeekendRateSlider
                percent={draft.weekendRateEnabled ? draft.weekendPercent : 0}
                onChange={(nextPct) => {
                  updateDraft({
                    weekendRateEnabled: nextPct > 0,
                    weekendPercent: nextPct,
                  });
                }}
              />
            </View>

            {/* Long-stay discounts */}
            <View style={styles.pricingGroupCard}>
              <Text style={styles.groupCardTitle}>
                Stay-length discounts
              </Text>

              <PressableScale
                onPress={() => {
                  hapticLight();
                  updateDraft({ weeklyDiscountEnabled: !draft.weeklyDiscountEnabled });
                }}
                style={[styles.toggleRow, { flexDirection: 'row' }]}>
                <View style={styles.toggleTextCol}>
                  <Text style={styles.toggleTitle}>
                    Weekly discount (7+ nights)
                  </Text>
                  <Text style={styles.toggleSub}>
                    {draft.weeklyDiscountEnabled
                      ? `${draft.weeklyDiscountPercent}% off · ~$${Math.round(
                            draft.nightlyRate * 7 * (1 - draft.weeklyDiscountPercent / 100)
                          )} / week`
                      : 'Off'}
                  </Text>
                </View>
                <HostCheckbox checked={draft.weeklyDiscountEnabled} />
              </PressableScale>

              {draft.weeklyDiscountEnabled ? (
                <View style={[styles.pctChipsRow, { flexDirection: 'row' }]}>
                  {WEEKLY_DISCOUNT_CHIPS.map((pct) => {
                    const active = draft.weeklyDiscountPercent === pct;
                    return (
                      <PressableScale
                        key={pct}
                        onPress={() => {
                          hapticLight();
                          updateDraft({ weeklyDiscountPercent: pct });
                        }}
                        style={[styles.pctChip, active && styles.pctChipActive]}>
                        <Text style={[styles.pctChipText, active && styles.pctChipTextActive]}>
                          {pct}%
                        </Text>
                      </PressableScale>
                    );
                  })}
                </View>
              ) : null}

              <View style={styles.innerDivider} />

              <PressableScale
                onPress={() => {
                  hapticLight();
                  updateDraft({ monthlyDiscountEnabled: !draft.monthlyDiscountEnabled });
                }}
                style={[styles.toggleRow, { flexDirection: 'row' }]}>
                <View style={styles.toggleTextCol}>
                  <Text style={styles.toggleTitle}>
                    Monthly discount (28+ nights)
                  </Text>
                  <Text style={styles.toggleSub}>
                    {draft.monthlyDiscountEnabled
                      ? `${draft.monthlyDiscountPercent}% off · ~$${Math.round(
                            draft.nightlyRate * 28 * (1 - draft.monthlyDiscountPercent / 100)
                          )} / month`
                      : 'Off'}
                  </Text>
                </View>
                <HostCheckbox checked={draft.monthlyDiscountEnabled} />
              </PressableScale>

              {draft.monthlyDiscountEnabled ? (
                <View style={[styles.pctChipsRow, { flexDirection: 'row' }]}>
                  {MONTHLY_DISCOUNT_CHIPS.map((pct) => {
                    const active = draft.monthlyDiscountPercent === pct;
                    return (
                      <PressableScale
                        key={pct}
                        onPress={() => {
                          hapticLight();
                          updateDraft({ monthlyDiscountPercent: pct });
                        }}
                        style={[styles.pctChip, active && styles.pctChipActive]}>
                        <Text style={[styles.pctChipText, active && styles.pctChipTextActive]}>
                          {pct}%
                        </Text>
                      </PressableScale>
                    );
                  })}
                </View>
              ) : null}
            </View>
          </View>
        ) : null}

        {stepIndex === 3 ? (
          <View style={styles.section}>
            <Text style={styles.title}>
              Your safety checklist
            </Text>
            <Text style={styles.sectionQuestion}>
              Which of these are on your property?
            </Text>

            <View style={styles.safetyList}>
              <PressableScale
                onPress={() => {
                  hapticLight();
                  const next = !draft.safety.outdoorCameras;
                  updateDraft({ safety: { ...draft.safety, outdoorCameras: next } });
                  if (next) setCameraModalVisible(true);
                }}
                style={[styles.safetyRow, { flexDirection: 'row' }]}>
                <Text style={styles.safetyLabel}>
                  Outdoor security cameras
                </Text>
                <HostCheckbox checked={draft.safety.outdoorCameras} />
              </PressableScale>

              <PressableScale
                onPress={() => {
                  hapticLight();
                  updateDraft({
                    safety: { ...draft.safety, noiseMonitor: !draft.safety.noiseMonitor },
                  });
                }}
                style={[styles.safetyRow, { flexDirection: 'row' }]}>
                <Text style={styles.safetyLabel}>
                  Noise-level monitor
                </Text>
                <HostCheckbox checked={draft.safety.noiseMonitor} />
              </PressableScale>

              <PressableScale
                onPress={() => {
                  hapticLight();
                  updateDraft({ safety: { ...draft.safety, weapons: !draft.safety.weapons } });
                }}
                style={[styles.safetyRow, { flexDirection: 'row' }]}>
                <Text style={styles.safetyLabel}>
                  Weapons on the property
                </Text>
                <HostCheckbox checked={draft.safety.weapons} />
              </PressableScale>
            </View>

            <View style={styles.divider} />

            <Text style={styles.sectionQuestion}>
              House rules
            </Text>
            <View style={styles.safetyList}>
              {STANDARD_RULE_OPTIONS.map((rule) => {
                const checked = draft.standardRules.includes(rule);
                return (
                  <PressableScale
                    key={rule}
                    onPress={() => {
                      hapticLight();
                      updateDraft({
                        standardRules: checked
                          ? draft.standardRules.filter((r) => r !== rule)
                          : [...draft.standardRules, rule],
                      });
                    }}
                    style={[styles.safetyRow, { flexDirection: 'row' }]}>
                    <Text style={styles.safetyLabel}>
                      {rule}
                    </Text>
                    <HostCheckbox checked={checked} />
                  </PressableScale>
                );
              })}
            </View>

            <View style={styles.divider} />

            <View style={styles.safetyEssentials}>
              <Text style={styles.safetyEssentialsTitle}>
                Safety essentials
              </Text>
              <Text style={styles.safetyEssentialsText}>
                Indoor security cameras are prohibited, even when switched off. You must disclose every outdoor security camera.
              </Text>
              <Text style={styles.safetyEssentialsText}>
                Follow local laws and review Addis Beit anti-discrimination policy and guest and host fees.
              </Text>
            </View>
          </View>
        ) : null}

        {stepIndex === 4 ? (
          <View style={styles.section}>
            <View style={styles.checklistHead}>
              <Text style={[styles.checklistTitle, { textAlign, writingDirection }]}>
                {listingCopy.publishReview.checklistTitle}
              </Text>
              <Text style={[styles.checklistCount, { textAlign, writingDirection }]}>
                {listingCopy.publishReview.checksComplete(completedChecksCount, 2)}
              </Text>
            </View>

            <View style={styles.checkCard}>
              <View style={[styles.checkTopRow, { flexDirection: rowDirection }]}>
                <View style={styles.checkTextCol}>
                  <Text style={[styles.checkCardTitle, { textAlign, writingDirection }]}>
                    {listingCopy.publishReview.listingReview}
                  </Text>
                  <Text style={[styles.checkCardSub, { textAlign, writingDirection }]}>
                    {listingCopy.publishReview.reviewedBy}
                  </Text>
                </View>
              </View>
              <Text style={[styles.reviewBody, { textAlign, writingDirection }]}>
                {listingCopy.publishReview.reviewBody}
              </Text>
            </View>

            <View style={styles.checkCardRow}>
              <View style={styles.checkTextCol}>
                <Text style={[styles.checkCardTitle, { textAlign, writingDirection }]}>
                  {listingCopy.publishReview.phoneTitle}
                </Text>
                <Text style={[styles.checkCardSub, { textAlign, writingDirection }]}>
                  {phoneIsSaved
                    ? listingCopy.publishReview.completed
                    : listingCopy.publishReview.notStarted}
                </Text>
              </View>
              <PhoneNumberField
                value={phoneInputValue}
                onChange={(nextPhone) => {
                  setPhoneValueEdited(true);
                  setPhoneValue(nextPhone);
                  setPhoneError(null);
                }}
                label={listingCopy.publishReview.phoneInputLabel}
                placeholder={listingCopy.publishReview.phoneInputPlaceholder}
                helperText={listingCopy.publishReview.phoneHelper}
                errorText={
                  phoneError === 'invalid'
                    ? listingCopy.publishReview.phoneInvalid
                    : listingCopy.publishReview.phoneSaveError
                }
                hasError={phoneError !== null}
              />
              <View>
                <PressableScale
                  accessibilityRole="button"
                  accessibilityState={{ disabled: phoneSaving || phoneIsSaved }}
                  disabled={phoneSaving || phoneIsSaved}
                  onPress={() => void handleSavePhone()}
                  style={[
                    styles.savePhoneButton,
                    phoneIsSaved && styles.savePhoneButtonSaved,
                    { flexDirection: rowDirection },
                  ]}>
                  {phoneSaving ? (
                    <ActivityIndicator color={Palette.textInverse} size="small" />
                  ) : (
                    <>
                      {phoneIsSaved ? (
                        <CheckCircleIcon size={16} color={Palette.primary} />
                      ) : null}
                      <Text
                        style={[
                          styles.savePhoneButtonText,
                          phoneIsSaved && styles.savePhoneButtonTextSaved,
                          { writingDirection },
                        ]}>
                        {phoneIsSaved
                          ? listingCopy.publishReview.completed
                          : listingCopy.publishReview.savePhone}
                      </Text>
                    </>
                  )}
                </PressableScale>
              </View>
            </View>

            <View
              style={[
                styles.checkCardRow,
                { flexDirection: rowDirection, alignItems: 'center' },
              ]}>
              <View style={styles.checkTextCol}>
                <Text style={[styles.checkCardTitle, { textAlign, writingDirection }]}>
                  {listingCopy.publishReview.dateOfBirthTitle}
                </Text>
                <Text style={[styles.checkCardSub, { textAlign, writingDirection }]}>
                  {draft.verification.dob
                    ? listingCopy.publishReview.completed
                    : listingCopy.publishReview.notStarted}
                </Text>
              </View>
              {draft.verification.dob ? (
                <CheckCircleIcon size={22} color={Palette.primary} />
              ) : null}
            </View>
          </View>
        ) : null}

      </ScrollView>

      {stepIndex === 1 || stepIndex === 2 || stepIndex === 3 ? (
        <HostStepFooter
          stepLabel={
            stepIndex === 1
              ? '13 / 15 · Bookings'
              : stepIndex === 2
                ? '14 / 15 · Pricing'
                : '15 / 15 · Safety'
          }
          onContinue={handleContinue}
        />
      ) : (
        <View
          style={[
            styles.fullActionFooter,
            { paddingBottom: Math.max(insets.bottom, 24) },
          ]}>
          {stepIndex === 4 && locationError ? (
            <View style={styles.locationPrompt}>
              <Text
                accessibilityRole="alert"
                style={[styles.publishErrorText, { textAlign, writingDirection }]}>
                {LOCATION_CONFIRMATION_ERROR}
              </Text>
              <PressableScale
                accessibilityRole="button"
                onPress={() => {
                  setLocationError(false);
                  router.push(
                    '/host/create/basics?step=3&returnTo=pricing-publish' as Href,
                  );
                }}
                style={styles.locationPromptAction}>
                <Text
                  style={[
                    styles.locationPromptLink,
                    { textAlign, writingDirection },
                  ]}>
                  Go to location step
                </Text>
              </PressableScale>
            </View>
          ) : null}
          {stepIndex === 4 && publishError ? (
            <Text style={styles.publishErrorText}>
              {listingCopy.publishError}
            </Text>
          ) : null}
          <PressableScale
            disabled={stepIndex === 4 && isPublishing}
            onPress={() => {
              if (stepIndex === 4) {
                hapticLight();
              }
              void handlePublish();
            }}
            style={[
              styles.fullActionBtn,
              stepIndex === 4 && isPublishing && styles.publishButtonDisabled,
            ]}>
            <Text style={styles.fullActionText}>
              {stepIndex === 4
                ? isPublishing
                  ? listingCopy.publishReview.publishing
                  : listingCopy.publishReview.publish
                : isPublishing
                    ? listingCopy.publishReview.publishing
                    : listingCopy.publishReview.publish}
            </Text>
          </PressableScale>
        </View>
      )}

      {/* Nightly / Weekend Pricing Modal (`808:4868`, `811:5121`) */}
      <SpringBottomSheet
        visible={rateModalMode !== null}
        onClose={() => setRateModalMode(null)}
        avoidKeyboard>
        {rateModalMode === 'nightly' ? (
          <View style={styles.rateSheet}>
            <View style={styles.rateSheetHeader}>
              <View style={styles.rateHeading}>
                <Text style={styles.rateTitle}>Edit nightly rate</Text>
                <Text style={styles.rateUnit}>USD per night</Text>
              </View>
              <PressableScale
                accessibilityRole="button"
                accessibilityLabel="Close rate editor"
                onPress={() => setRateModalMode(null)}
                style={styles.rateCloseButton}>
                <CloseCircleIcon size={32} />
              </PressableScale>
            </View>
            <TextInput
              value={nightlyInput}
              onChangeText={setNightlyInput}
              keyboardType="number-pad"
              placeholder="100"
              placeholderTextColor={Palette.textSecondary}
              accessibilityLabel="Nightly rate in U.S. dollars"
              accessibilityHint="Enter the amount guests pay per night."
              style={[styles.priceInput, styles.ratePriceInput]}
            />
            <PressableScale
              onPress={handleSaveNightlyRate}
              style={[styles.fullActionBtn, styles.rateSaveButton]}>
              <Text style={styles.fullActionText}>Save nightly rate</Text>
            </PressableScale>
          </View>
        ) : rateModalMode === 'weekend' ? (
          <View style={styles.sheetWrap}>
            <View style={styles.sheetTopClose}>
              <PressableScale onPress={() => setRateModalMode(null)}>
                <CloseCircleIcon size={40} />
              </PressableScale>
            </View>
            <Text style={styles.title}>
              Weekend rate change
            </Text>
            <Text style={styles.subtitle}>
              Adjust pricing for Friday and Saturday nights automatically.
            </Text>
            <WeekendRateSlider
              percent={draft.weekendRateEnabled ? draft.weekendPercent : 0}
              onChange={(nextPct) => {
                updateDraft({
                  weekendRateEnabled: nextPct > 0,
                  weekendPercent: nextPct,
                });
              }}
            />
          </View>
        ) : null}
      </SpringBottomSheet>

      {/* Outdoor Camera Disclosure Sheet (`811:5292`) */}
      <SpringBottomSheet
        visible={cameraModalVisible}
        onClose={() => setCameraModalVisible(false)}
        avoidKeyboard>
        <View style={styles.sheetWrap}>
          <View style={styles.sheetTopClose}>
            <PressableScale onPress={() => setCameraModalVisible(false)}>
              <CloseCircleIcon size={40} />
            </PressableScale>
          </View>
          <Text style={styles.title}>Outdoor camera locations</Text>
          <Text style={styles.subtitle}>
            Describe every exterior spot monitored so guests know ahead of booking.
          </Text>
          <TextInput
            value={draft.safety.outdoorCameraDetails}
            onChangeText={(txt) =>
              updateDraft({ safety: { ...draft.safety, outdoorCameraDetails: txt } })
            }
            placeholder="e.g. Front entrance courtyard and driveway gate"
            placeholderTextColor={Palette.textSecondary}
            multiline
            style={styles.modalInput}
          />
          <PressableScale
            onPress={() => setCameraModalVisible(false)}
            style={styles.fullActionBtn}>
            <Text style={styles.fullActionText}>Save disclosure</Text>
          </PressableScale>
        </View>
      </SpringBottomSheet>

    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Palette.surfaceAlt,
  },
  heroWrap: {
    height: '52%',
    minHeight: 320,
    maxHeight: 440,
    width: '100%',
    position: 'relative',
  },
  heroImg: {
    width: '100%',
    height: '100%',
  },
  introBody: {
    paddingHorizontal: 24,
    paddingTop: 28,
    paddingBottom: 24,
    gap: 8,
  },
  eyebrow: {
    fontFamily: FontFamilies.regular,
    fontSize: 12,
    color: Palette.textPrimary,
  },
  heroTitle: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 30,
    lineHeight: 37,
    color: Palette.primary,
  },
  scroll: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 22,
    paddingTop: 12,
    paddingBottom: 32,
  },
  section: {
    gap: 16,
  },
  title: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 24,
    lineHeight: 30,
    color: Palette.primary,
  },
  subtitle: {
    fontFamily: FontFamilies.regular,
    fontSize: 14,
    lineHeight: 21,
    color: Palette.textSecondary,
    marginTop: -6,
  },
  stackList: {
    gap: 14,
  },
  bookingCard: {
    borderRadius: 18,
    backgroundColor: Palette.surface,
    borderWidth: 1,
    borderColor: Palette.border,
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 28,
    ...Shadows.card,
  },
  bookingCardTall: {
    minHeight: 127,
  },
  bookingCardShort: {
    minHeight: 85,
  },
  bookingIcon: {
    width: 27,
    height: 27,
    flexShrink: 0,
  },
  cardSelected: {
    backgroundColor: Palette.surface,
    borderColor: Palette.primary,
  },
  bookingTextCol: {
    flex: 1,
    gap: 4,
  },
  bookingTitle: {
    fontFamily: FontFamilies.medium,
    fontSize: 15,
    color: Palette.textPrimary,
  },
  bookingDesc: {
    fontFamily: FontFamilies.regular,
    fontSize: 12,
    lineHeight: 18,
    color: Palette.textSecondary,
  },
  rateCard: {
    borderRadius: 18,
    backgroundColor: Palette.surface,
    borderWidth: 1,
    borderColor: Palette.border,
    paddingHorizontal: 18,
    paddingVertical: 18,
    ...Shadows.soft,
  },
  rateCardRow: {
    borderRadius: 18,
    backgroundColor: Palette.surface,
    borderWidth: 1,
    borderColor: Palette.border,
    paddingHorizontal: 18,
    paddingVertical: 18,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    ...Shadows.soft,
  },
  rateCardColumn: {
    borderRadius: 18,
    backgroundColor: Palette.surface,
    borderWidth: 1,
    borderColor: Palette.border,
    paddingHorizontal: 18,
    paddingVertical: 18,
    gap: 14,
    ...Shadows.soft,
  },
  rateCardTop: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: 12,
  },
  sliderWrap: {
    gap: 6,
  },
  sliderTouchArea: {
    height: 36,
    justifyContent: 'center',
    position: 'relative',
  },
  sliderTrack: {
    height: 8,
    borderRadius: 4,
    backgroundColor: Palette.border,
    overflow: 'hidden',
    position: 'relative',
  },
  sliderFill: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    borderRadius: 4,
    backgroundColor: Palette.primary,
  },
  sliderThumb: {
    position: 'absolute',
    width: 24,
    height: 24,
    borderRadius: 12,
    marginLeft: -12,
    marginRight: -12,
    backgroundColor: Palette.surface,
    borderWidth: 2.5,
    borderColor: Palette.primary,
    ...Shadows.card,
  },
  sliderScaleRow: {
    justifyContent: 'space-between',
  },
  sliderScaleText: {
    fontFamily: FontFamilies.regular,
    fontSize: 11,
    color: Palette.textSecondary,
  },
  rateLabel: {
    fontFamily: FontFamilies.regular,
    fontSize: 13,
    color: Palette.textSecondary,
  },
  rateValue: {
    fontFamily: FontFamilies.medium,
    fontSize: 32,
    color: Palette.primary,
    marginTop: 2,
  },
  weekendNote: {
    fontFamily: FontFamilies.regular,
    fontSize: 12,
    color: Palette.textSecondary,
    marginBottom: 6,
  },
  rateHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  editRatePill: {
    fontFamily: FontFamilies.medium,
    fontSize: 12,
    color: Palette.primary,
    backgroundColor: Palette.primarySoft,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radii.pill,
  },
  payoutLine: {
    fontFamily: FontFamilies.regular,
    fontSize: 13,
    color: Palette.textSecondary,
    marginTop: 6,
  },
  payoutBold: {
    fontFamily: FontFamilies.semiBold,
    color: Palette.primary,
  },
  guardrailCard: {
    borderRadius: 16,
    backgroundColor: Palette.surface,
    borderWidth: 1,
    borderColor: Palette.border,
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 10,
    ...Shadows.soft,
  },
  guardrailTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  guardrailTitle: {
    fontFamily: FontFamilies.medium,
    fontSize: 13,
    color: Palette.textPrimary,
    flex: 1,
  },
  guardrailBadge: {
    fontFamily: FontFamilies.medium,
    fontSize: 11,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radii.pill,
    overflow: 'hidden',
  },
  guardrailOk: {
    backgroundColor: Palette.primarySoft,
    color: Palette.primary,
  },
  guardrailWarn: {
    backgroundColor: '#FFF4E5',
    color: '#B25E09',
  },
  applyMidBtn: {
    alignSelf: 'flex-start',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: Radii.pill,
    backgroundColor: Palette.primarySoft,
  },
  applyMidText: {
    fontFamily: FontFamilies.medium,
    fontSize: 12,
    color: Palette.primary,
  },
  pricingGroupCard: {
    borderRadius: 18,
    backgroundColor: Palette.surface,
    borderWidth: 1,
    borderColor: Palette.border,
    padding: 18,
    gap: 12,
    ...Shadows.soft,
  },
  groupCardTitle: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 16,
    color: Palette.textPrimary,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  toggleTextCol: {
    flex: 1,
    gap: 2,
  },
  toggleTitle: {
    fontFamily: FontFamilies.medium,
    fontSize: 14,
    color: Palette.textPrimary,
  },
  toggleSub: {
    fontFamily: FontFamilies.regular,
    fontSize: 12,
    color: Palette.textSecondary,
  },
  pctChipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  pctChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Palette.border,
    backgroundColor: Palette.surface,
    ...Shadows.card,
  },
  pctChipActive: {
    backgroundColor: Palette.surface,
    borderColor: Palette.primary,
  },
  pctChipText: {
    fontFamily: FontFamilies.medium,
    fontSize: 12,
    color: Palette.textSecondary,
  },
  pctChipTextActive: {
    color: Palette.primary,
  },
  innerDivider: {
    height: 1,
    backgroundColor: Palette.border,
  },
  addonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  addonLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  addonPriceWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Palette.border,
    borderRadius: Radii.xs,
    backgroundColor: Palette.surface,
    paddingHorizontal: 10,
    height: 40,
    minWidth: 74,
    ...Shadows.card,
  },
  addonCurrency: {
    fontFamily: FontFamilies.medium,
    fontSize: 14,
    color: Palette.textSecondary,
    marginRight: 2,
  },
  addonPriceInput: {
    flex: 1,
    fontFamily: FontFamilies.medium,
    fontSize: 14,
    color: Palette.textPrimary,
    paddingVertical: 0,
  },
  sectionQuestion: {
    fontFamily: FontFamilies.medium,
    fontSize: 16,
    color: Palette.textPrimary,
  },
  safetyList: {
    gap: 20,
    paddingVertical: 6,
  },
  safetyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 16,
  },
  safetyLabel: {
    fontFamily: FontFamilies.regular,
    fontSize: 15,
    color: Palette.textPrimary,
    flex: 1,
  },
  divider: {
    height: 1,
    backgroundColor: Palette.border,
    marginVertical: 4,
  },
  safetyEssentials: {
    gap: 10,
  },
  safetyEssentialsTitle: {
    fontFamily: FontFamilies.medium,
    fontSize: 15,
    color: Palette.textPrimary,
  },
  safetyEssentialsText: {
    fontFamily: FontFamilies.regular,
    fontSize: 13,
    lineHeight: 20,
    color: Palette.textSecondary,
  },
  checklistHead: {
    gap: 4,
  },
  checklistTitle: {
    fontFamily: FontFamilies.medium,
    fontSize: 18,
    color: Palette.textPrimary,
  },
  checklistCount: {
    fontFamily: FontFamilies.medium,
    fontSize: 14,
    color: Palette.primary,
  },
  checkCard: {
    backgroundColor: Palette.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Palette.border,
    padding: 20,
    gap: 16,
    ...Shadows.soft,
  },
  checkCardRow: {
    backgroundColor: Palette.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Palette.border,
    paddingHorizontal: 20,
    paddingVertical: 16,
    flexDirection: 'column',
    alignItems: 'stretch',
    gap: 10,
    ...Shadows.soft,
  },
  checkTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  checkTextCol: {
    flex: 1,
    gap: 3,
  },
  checkCardTitle: {
    fontFamily: FontFamilies.medium,
    fontSize: 16,
    color: Palette.textPrimary,
  },
  checkCardSub: {
    fontFamily: FontFamilies.regular,
    fontSize: 14,
    color: Palette.textSecondary,
  },
  phoneInputLabel: {
    fontFamily: FontFamilies.medium,
    fontSize: 13,
    color: Palette.textPrimary,
  },
  phoneInputRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  phonePrefix: {
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Palette.border,
    backgroundColor: Palette.surfaceMuted,
  },
  phonePrefixText: {
    fontFamily: FontFamilies.medium,
    fontSize: 14,
    color: Palette.textPrimary,
  },
  phoneNumberInput: {
    minWidth: 0,
    height: 48,
    flex: 1,
    borderWidth: 1,
    borderColor: Palette.border,
    borderRadius: 12,
    paddingHorizontal: 12,
    backgroundColor: Palette.surface,
    fontFamily: FontFamilies.regular,
    fontSize: 15,
    color: Palette.textPrimary,
  },
  savePhoneButton: {
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: Palette.primary,
    alignSelf: 'flex-start',
    gap: 6,
  },
  savePhoneButtonSaved: {
    backgroundColor: Palette.primarySoft,
  },
  savePhoneButtonText: {
    fontFamily: FontFamilies.medium,
    fontSize: 12,
    color: Palette.textInverse,
    textAlign: 'center',
  },
  savePhoneButtonTextSaved: {
    color: Palette.primary,
  },
  phoneError: {
    fontFamily: FontFamilies.regular,
    fontSize: 12,
    lineHeight: 18,
    color: Palette.textPrimary,
  },
  reviewBody: {
    fontFamily: FontFamilies.regular,
    fontSize: 13,
    lineHeight: 20,
    color: Palette.textSecondary,
  },
  verifyLink: {
    fontFamily: FontFamilies.medium,
    fontSize: 14,
    color: Palette.primary,
  },
  fullActionFooter: {
    backgroundColor: Palette.surface,
    minHeight: 118,
    paddingHorizontal: 24,
    paddingTop: 34,
    paddingBottom: 30,
  },
  locationPrompt: {
    marginBottom: 8,
  },
  locationPromptAction: {
    alignSelf: 'flex-start',
    paddingVertical: 4,
  },
  locationPromptLink: {
    fontFamily: FontFamilies.medium,
    fontSize: 13,
    lineHeight: 18,
    color: Palette.primary,
  },
  fullActionBtn: {
    height: 54,
    borderRadius: Radii.xs,
    backgroundColor: Palette.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  publishButtonDisabled: {
    opacity: 0.6,
  },
  publishErrorText: {
    marginBottom: 8,
    fontFamily: FontFamilies.regular,
    fontSize: 12,
    lineHeight: 18,
    color: '#B42318',
  },
  fullActionText: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 16,
    color: Palette.textInverse,
  },
  sheetWrap: {
    gap: 14,
  },
  sheetTopClose: {
    alignItems: 'flex-end',
  },
  rateSheet: {
    gap: 12,
  },
  rateSheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  rateHeading: {
    flex: 1,
    gap: 2,
  },
  rateTitle: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 18,
    lineHeight: 24,
    color: Palette.primary,
  },
  rateUnit: {
    fontFamily: FontFamilies.regular,
    fontSize: 12,
    lineHeight: 16,
    color: Palette.textSecondary,
  },
  rateCloseButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ratePriceInput: {
    height: 52,
    fontSize: 20,
  },
  rateSaveButton: {
    height: 48,
  },
  priceInput: {
    height: 58,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Palette.border,
    paddingHorizontal: 16,
    fontFamily: FontFamilies.semiBold,
    fontSize: 22,
    color: Palette.primary,
    textAlign: 'center',
    backgroundColor: Palette.surface,
    ...Shadows.card,
  },
  weekendChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  weekendChip: {
    paddingHorizontal: 18,
    height: 46,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Palette.border,
    backgroundColor: Palette.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  weekendChipText: {
    fontFamily: FontFamilies.medium,
    fontSize: 15,
    color: Palette.textPrimary,
  },
  modalInput: {
    minHeight: 96,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Palette.border,
    padding: 14,
    fontFamily: FontFamilies.regular,
    fontSize: 14,
    color: Palette.textPrimary,
    textAlignVertical: 'top',
    backgroundColor: Palette.surface,
    ...Shadows.card,
  },
});
