import { Image } from 'expo-image';
import { type Href, useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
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
import Svg, { Path } from 'react-native-svg';

import { PressableScale } from '@/components/AnimatedPrimitives';
import {
  CheckCircleIcon,
  CloseCircleIcon,
  IdCardIcon,
} from '@/components/DetailIcons';
import { HostCheckbox, HostHeader, HostStepFooter } from '@/components/host/HostChrome';
import { SpringBottomSheet } from '@/components/SpringBottomSheet';
import { FontFamilies, Palette, Radii, Shadows } from '@/constants/theme';
import { useHost } from '@/context/HostContext';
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
  isRTL,
  onChange,
}: {
  percent: number;
  maxPercent?: number;
  isRTL: boolean;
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
      const direction = isRTL ? -1 : 1;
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
    transform: [{ translateX: (isRTL ? 1 - ratio.get() : ratio.get()) * trackWidth.get() }],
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
              style={[styles.sliderFill, isRTL ? { right: 0 } : { left: 0 }, fillStyle]}
            />
          </View>
          <Animated.View style={[styles.sliderThumb, thumbStyle]} />
        </View>
      </GestureDetector>
      <View style={[styles.sliderScaleRow, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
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
  const { language, isRTL, rowDirection, textAlign, writingDirection } = useLanguage();
  const isAr = language === 'ar';
  const listingCopy = SETTINGS_COPY[language].listings;
  const { draft, updateDraft, publishDraft } = useHost();

  const parsedStep = step ? parseInt(step, 10) : 0;
  const initialStep = !isNaN(parsedStep) && parsedStep >= 0 && parsedStep <= 5 ? parsedStep : 0;
  const [stepIndex, setStepIndex] = useState(initialStep); // 0: Step3 Intro, 1: Booking settings, 2: Pricing, 3: Safety, 4: Publishing checklist, 5: Ready to publish

  const [rateModalMode, setRateModalMode] = useState<'nightly' | 'weekend' | null>(null);
  const [nightlyInput, setNightlyInput] = useState(String(draft.nightlyRate));
  const [cameraModalVisible, setCameraModalVisible] = useState(false);
  const [idModalVisible, setIdModalVisible] = useState(false);
  const [phoneModalVisible, setPhoneModalVisible] = useState(false);
  const [phoneCodeInput, setPhoneCodeInput] = useState(draft.verification.phoneCode || '482910');
  const [isPublishing, setIsPublishing] = useState(false);
  const [publishError, setPublishError] = useState(false);

  const handleBack = () => {
    hapticLight();
    if (stepIndex === 0) {
      router.back();
      return;
    }
    setStepIndex((prev) => prev - 1);
  };

  const handleExit = () => {
    hapticLight();
    router.replace('/host' as Href);
  };

  const completedChecksCount =
    (draft.verification.identity ? 1 : 0) +
    (draft.verification.phone ? 1 : 0) +
    (draft.verification.dob ? 1 : 0);

  const handleContinue = () => {
    if (stepIndex < 5) {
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

  const handleCompleteIdentity = () => {
    hapticSuccess();
    updateDraft({
      verification: {
        ...draft.verification,
        identity: true,
        idType: draft.verification.idType || 'Passport',
      },
    });
    setIdModalVisible(false);
  };

  const handleCompletePhone = () => {
    hapticSuccess();
    updateDraft({
      verification: {
        ...draft.verification,
        phone: true,
        phoneCode: phoneCodeInput.trim() || '482910',
      },
    });
    setPhoneModalVisible(false);
  };

  const handlePublish = async () => {
    if (isPublishing) return;
    setPublishError(false);
    setIsPublishing(true);
    try {
      await publishDraft();
      hapticSuccess();
      router.replace('/host' as Href);
    } catch (error) {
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
            {isAr ? '13 · التفاصيل النهائية' : '13 · Final details'}
          </Text>
          <Text style={styles.heroTitle}>
            {isAr ? 'اللمسات الأخيرة' : 'The final touches'}
          </Text>
          <Text style={styles.subtitle}>
            {isAr
              ? 'اختر طريقة الحجز، وحدد الأسعار، وشارك تفاصيل السلامة المهمة.'
              : 'Choose how guests book, set your rates and share the safety details that matter.'}
          </Text>
        </ScrollView>

        <HostStepFooter
          stepLabel={isAr ? 'التفاصيل النهائية' : 'Final details'}
          onContinue={handleContinue}
        />
      </View>
    );
  }

  return (
    <View style={styles.root}>
      {stepIndex === 4 ? null : (
        <HostHeader
          onBack={handleBack}
          showBack
          onExit={stepIndex >= 4 ? undefined : handleExit}
        />
      )}

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.content,
          stepIndex === 4 && { paddingHorizontal: 24, paddingTop: insets.top + 24 },
        ]}
        showsVerticalScrollIndicator={false}>
        {stepIndex === 1 ? (
          <View style={styles.section}>
            <Text style={[styles.title, { textAlign, writingDirection }]}>
              {isAr ? 'اختر طريقة حجز الضيوف' : 'Choose how guests book'}
            </Text>
            <Text style={[styles.subtitle, { textAlign, writingDirection }]}>
              {isAr ? 'يمكنك تحديث هذا لاحقًا.' : 'You’re free to update this later.'}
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
                  { flexDirection: rowDirection },
                  draft.bookingSetting === 'review_first_5' && styles.cardSelected,
                ]}>
                <View style={[styles.bookingTextCol, { alignItems: isAr ? 'flex-end' : 'flex-start' }]}>
                  <Text style={[styles.bookingTitle, { textAlign, writingDirection }]}>
                    {isAr ? 'راجع أول 5 حجوزات' : 'Review your first 5 bookings'}
                  </Text>
                  <Text style={[styles.bookingDesc, { textAlign, writingDirection }]}>
                    {isAr
                      ? 'راجع أول 5 طلبات حجز، ثم انتقل إلى الحجز الفوري ليتمكن الضيوف من الحجز تلقائيًا.'
                      : 'Review your first 5 booking requests, then switch to instant booking so guests can reserve automatically.'}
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
                  { flexDirection: rowDirection },
                  draft.bookingSetting === 'instant' && styles.cardSelected,
                ]}>
                <View style={[styles.bookingTextCol, { alignItems: isAr ? 'flex-end' : 'flex-start' }]}>
                  <Text style={[styles.bookingTitle, { textAlign, writingDirection }]}>
                    {isAr ? 'السماح بالحجوزات الفورية' : 'Allow instant bookings'}
                  </Text>
                  <Text style={[styles.bookingDesc, { textAlign, writingDirection }]}>
                    {isAr ? 'تأكيد حجوزات الضيوف تلقائيًا' : 'Confirm guest bookings automatically'}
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
            <Text style={[styles.title, { textAlign, writingDirection }]}>
              {isAr ? 'حدّد سعرًا يناسبك' : 'Set a rate that suits you'}
            </Text>
            <Text style={[styles.subtitle, { textAlign, writingDirection }]}>
              {isAr
                ? 'تعكس هذه التقديرات طلب الضيوف على أماكن إقامة مشابهة.'
                : 'These estimates reflect guest demand for comparable stays.'}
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
              <View style={[styles.rateCardTop, { flexDirection: rowDirection }]}>
                <View>
                  <Text style={[styles.rateLabel, { textAlign, writingDirection }]}>
                    {isAr ? 'تعديل سعر عطلة نهاية الأسبوع' : 'Weekend rate change'}
                  </Text>
                  <Text style={[styles.rateValue, { textAlign, writingDirection }]}>
                    {draft.weekendRateEnabled && draft.weekendPercent > 0
                      ? `+${draft.weekendPercent}%`
                      : isAr
                        ? 'متوقف'
                        : 'Off'}
                  </Text>
                </View>
                <Text style={[styles.weekendNote, { writingDirection }]}>
                  {isAr
                    ? `$${weekendPreviewPrice} ليلتي الجمعة والسبت`
                    : `$${weekendPreviewPrice} on Fri and Sat`}
                </Text>
              </View>

              <WeekendRateSlider
                percent={draft.weekendRateEnabled ? draft.weekendPercent : 0}
                isRTL={isRTL}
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
              <Text style={[styles.groupCardTitle, { textAlign, writingDirection }]}>
                {isAr ? 'خصومات الإقامة الطويلة' : 'Stay-length discounts'}
              </Text>

              <PressableScale
                onPress={() => {
                  hapticLight();
                  updateDraft({ weeklyDiscountEnabled: !draft.weeklyDiscountEnabled });
                }}
                style={[styles.toggleRow, { flexDirection: rowDirection }]}>
                <View style={styles.toggleTextCol}>
                  <Text style={[styles.toggleTitle, { textAlign, writingDirection }]}>
                    {isAr ? 'خصم أسبوعي (+7 ليالٍ)' : 'Weekly discount (7+ nights)'}
                  </Text>
                  <Text style={[styles.toggleSub, { textAlign, writingDirection }]}>
                    {draft.weeklyDiscountEnabled
                      ? isAr
                        ? `خصم ${draft.weeklyDiscountPercent}% · ~$${Math.round(
                            draft.nightlyRate * 7 * (1 - draft.weeklyDiscountPercent / 100)
                          )} / أسبوع`
                        : `${draft.weeklyDiscountPercent}% off · ~$${Math.round(
                            draft.nightlyRate * 7 * (1 - draft.weeklyDiscountPercent / 100)
                          )} / week`
                      : isAr
                        ? 'متوقف'
                        : 'Off'}
                  </Text>
                </View>
                <HostCheckbox checked={draft.weeklyDiscountEnabled} />
              </PressableScale>

              {draft.weeklyDiscountEnabled ? (
                <View style={[styles.pctChipsRow, { flexDirection: rowDirection }]}>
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
                style={[styles.toggleRow, { flexDirection: rowDirection }]}>
                <View style={styles.toggleTextCol}>
                  <Text style={[styles.toggleTitle, { textAlign, writingDirection }]}>
                    {isAr ? 'خصم شهري (+28 ليلة)' : 'Monthly discount (28+ nights)'}
                  </Text>
                  <Text style={[styles.toggleSub, { textAlign, writingDirection }]}>
                    {draft.monthlyDiscountEnabled
                      ? isAr
                        ? `خصم ${draft.monthlyDiscountPercent}% · ~$${Math.round(
                            draft.nightlyRate * 28 * (1 - draft.monthlyDiscountPercent / 100)
                          )} / شهر`
                        : `${draft.monthlyDiscountPercent}% off · ~$${Math.round(
                            draft.nightlyRate * 28 * (1 - draft.monthlyDiscountPercent / 100)
                          )} / month`
                      : isAr
                        ? 'متوقف'
                        : 'Off'}
                  </Text>
                </View>
                <HostCheckbox checked={draft.monthlyDiscountEnabled} />
              </PressableScale>

              {draft.monthlyDiscountEnabled ? (
                <View style={[styles.pctChipsRow, { flexDirection: rowDirection }]}>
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
            <Text style={[styles.title, { textAlign, writingDirection }]}>
              {isAr ? 'قائمة السلامة' : 'Your safety checklist'}
            </Text>
            <Text style={[styles.sectionQuestion, { textAlign, writingDirection }]}>
              {isAr ? 'أيّ من هذه العناصر موجود في عقارك؟' : 'Which of these are on your property?'}
            </Text>

            <View style={styles.safetyList}>
              <PressableScale
                onPress={() => {
                  hapticLight();
                  const next = !draft.safety.outdoorCameras;
                  updateDraft({ safety: { ...draft.safety, outdoorCameras: next } });
                  if (next) setCameraModalVisible(true);
                }}
                style={[styles.safetyRow, { flexDirection: rowDirection }]}>
                <Text style={[styles.safetyLabel, { textAlign, writingDirection }]}>
                  {isAr ? 'كاميرات مراقبة خارجية' : 'Outdoor security cameras'}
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
                style={[styles.safetyRow, { flexDirection: rowDirection }]}>
                <Text style={[styles.safetyLabel, { textAlign, writingDirection }]}>
                  {isAr ? 'جهاز مراقبة مستوى الضوضاء' : 'Noise-level monitor'}
                </Text>
                <HostCheckbox checked={draft.safety.noiseMonitor} />
              </PressableScale>

              <PressableScale
                onPress={() => {
                  hapticLight();
                  updateDraft({ safety: { ...draft.safety, weapons: !draft.safety.weapons } });
                }}
                style={[styles.safetyRow, { flexDirection: rowDirection }]}>
                <Text style={[styles.safetyLabel, { textAlign, writingDirection }]}>
                  {isAr ? 'أسلحة في العقار' : 'Weapons on the property'}
                </Text>
                <HostCheckbox checked={draft.safety.weapons} />
              </PressableScale>
            </View>

            <View style={styles.divider} />

            <Text style={[styles.sectionQuestion, { textAlign, writingDirection }]}>
              {isAr ? 'قواعد المنزل' : 'House rules'}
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
                    style={[styles.safetyRow, { flexDirection: rowDirection }]}>
                    <Text style={[styles.safetyLabel, { textAlign, writingDirection }]}>
                      {isAr
                        ? rule === 'No smoking'
                          ? 'ممنوع التدخين'
                          : rule === 'No parties or events'
                            ? 'ممنوع إقامة الحفلات أو الفعاليات'
                            : 'ساعات هدوء بعد 10 مساءً'
                        : rule}
                    </Text>
                    <HostCheckbox checked={checked} />
                  </PressableScale>
                );
              })}
            </View>

            <View style={styles.divider} />

            <View style={styles.safetyEssentials}>
              <Text style={[styles.safetyEssentialsTitle, { textAlign, writingDirection }]}>
                {isAr ? 'أساسيات السلامة' : 'Safety essentials'}
              </Text>
              <Text style={[styles.safetyEssentialsText, { textAlign, writingDirection }]}>
                {isAr
                  ? 'يُمنع استخدام كاميرات المراقبة داخل المنزل حتى عند إيقاف تشغيلها. يجب الإفصاح عن كل كاميرا مراقبة خارجية.'
                  : 'Indoor security cameras are prohibited, even when switched off. You must disclose every outdoor security camera.'}
              </Text>
              <Text style={[styles.safetyEssentialsText, { textAlign, writingDirection }]}>
                {isAr
                  ? 'اتبع القوانين المحلية وراجع سياسة أديس بيت لمكافحة التمييز ورسوم الضيوف والمضيفين.'
                  : 'Follow local laws and review Addis Beit anti-discrimination policy and guest and host fees.'}
              </Text>
            </View>
          </View>
        ) : null}

        {stepIndex === 4 ? (
          <View style={styles.section}>
            <View style={styles.checklistHead}>
              <Text style={[styles.checklistTitle, { textAlign, writingDirection }]}>
                {isAr ? 'قائمة متطلبات النشر' : 'Publishing checklist'}
              </Text>
              <Text style={[styles.checklistCount, { textAlign, writingDirection }]}>
                {isAr
                  ? `${completedChecksCount} من 3 متطلبات مكتملة`
                  : `${completedChecksCount} of 3 checks complete`}
              </Text>
            </View>

            <View style={styles.checkCard}>
              <View style={styles.checkTopRow}>
                <View>
                  <Text style={[styles.checkCardTitle, { textAlign, writingDirection }]}>
                    {isAr ? 'التحقق من الهوية' : 'Identity verification'}
                  </Text>
                  <Text style={[styles.checkCardSub, { textAlign, writingDirection }]}>
                    {draft.verification.identity
                      ? isAr
                        ? 'مكتمل'
                        : 'Completed'
                      : isAr
                        ? 'لم يبدأ'
                        : 'Not started'}
                  </Text>
                </View>
                {draft.verification.identity ? (
                  <CheckCircleIcon size={22} color={Palette.primary} />
                ) : null}
              </View>

              {!draft.verification.identity ? (
                <View style={styles.verifyBanner}>
                  <Text style={[styles.verifyBannerTitle, { textAlign, writingDirection }]}>
                    {isAr ? 'لنتحقق من هويتك' : 'Let’s verify it’s you'}
                  </Text>
                  <Text style={[styles.verifyBannerSub, { textAlign, writingDirection }]}>
                    {isAr ? 'يساعد هذا الفحص السريع في الحفاظ على أمان كل إقامة.' : 'A quick check helps keep every stay secure.'}
                  </Text>
                  <PressableScale
                    onPress={() => {
                      hapticLight();
                      setIdModalVisible(true);
                    }}
                    style={styles.smallGreenBtn}>
                    <Text style={[styles.smallGreenBtnText, { writingDirection }]}>
                      {isAr ? 'ابدأ' : 'Get started'}
                    </Text>
                  </PressableScale>
                </View>
              ) : null}
            </View>

            <PressableScale
              onPress={() => {
                hapticLight();
                setPhoneModalVisible(true);
              }}
              style={styles.checkCardRow}>
              <View style={styles.checkTextCol}>
                <Text style={[styles.checkCardTitle, { textAlign, writingDirection }]}>
                  {isAr ? 'تأكيد رقم الهاتف' : 'Phone number confirmation'}
                </Text>
                <Text style={[styles.checkCardSub, { textAlign, writingDirection }]}>
                  {draft.verification.phone
                    ? isAr
                      ? 'مكتمل'
                      : 'Completed'
                    : isAr
                      ? 'لم يبدأ'
                      : 'Not started'}
                </Text>
              </View>
              {draft.verification.phone ? (
                <CheckCircleIcon size={22} color={Palette.primary} />
              ) : (
                <Text style={[styles.verifyLink, { writingDirection }]}>
                  {isAr ? 'تحقق' : 'Verify'}
                </Text>
              )}
            </PressableScale>

            <View style={styles.checkCardRow}>
              <View style={styles.checkTextCol}>
                <Text style={[styles.checkCardTitle, { textAlign, writingDirection }]}>
                  {isAr ? 'تأكيد تاريخ الميلاد' : 'Date of birth confirmation'}
                </Text>
                <Text style={[styles.checkCardSub, { textAlign, writingDirection }]}>
                  {isAr ? 'مكتمل' : 'Completed'}
                </Text>
              </View>
              <CheckCircleIcon size={22} color={Palette.primary} />
            </View>
          </View>
        ) : null}

        {stepIndex === 5 ? (
          <View style={styles.section}>
            <Text style={[styles.checksCompleteEyebrow, { textAlign, writingDirection }]}>
              {isAr ? 'اكتملت عمليات التحقق' : 'YOUR CHECKS ARE COMPLETE'}
            </Text>

            <View style={styles.verifiedBadgeCircle}>
              <Svg width={44} height={44} viewBox="0 0 24 24" fill="none">
                <Path
                  d="M20 7L9.5 17.5L4 12"
                  stroke={Palette.primary}
                  strokeWidth={2.4}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </Svg>
            </View>

            <Text style={[styles.readyTitle, { textAlign, writingDirection }]}>
              {isAr ? 'أنت جاهز للنشر' : 'You’re ready to publish'}
            </Text>
            <Text style={[styles.readySubtitle, { textAlign, writingDirection }]}>
              {isAr
                ? 'تم تأكيد هويتك ورقم هاتفك. راجع إعلانك قبل نشره.'
                : 'Your identity and phone number are confirmed. Review your listing before you publish.'}
            </Text>

            <View style={styles.completedSummaryCard}>
              {[
                isAr ? 'تم التحقق من الهوية' : 'Identity verified',
                isAr ? 'تم تأكيد رقم الهاتف' : 'Phone number confirmed',
                isAr ? 'تم تأكيد تاريخ الميلاد' : 'Date of birth confirmed',
              ].map((line) => (
                <View key={line} style={styles.completedLine}>
                  <CheckCircleIcon size={20} color={Palette.primary} />
                  <Text style={[styles.completedLineText, { textAlign, writingDirection }]}>
                    {line}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        ) : null}
      </ScrollView>

      {stepIndex === 1 || stepIndex === 2 || stepIndex === 3 ? (
        <HostStepFooter
          stepLabel={
            stepIndex === 1
              ? isAr
                ? '13 / 15 · الحجوزات'
                : '13 / 15 · Bookings'
              : stepIndex === 2
                ? isAr
                  ? '14 / 15 · التسعير'
                  : '14 / 15 · Pricing'
                : isAr
                  ? '15 / 15 · السلامة'
                  : '15 / 15 · Safety'
          }
          onContinue={handleContinue}
        />
      ) : (
        <View
          style={[
            styles.fullActionFooter,
            stepIndex === 5 && styles.readyActionFooter,
            { paddingBottom: Math.max(insets.bottom, 24) },
          ]}>
          {stepIndex === 5 && publishError ? (
            <Text style={[styles.publishErrorText, { textAlign, writingDirection }]}>
              {listingCopy.publishError}
            </Text>
          ) : null}
          <PressableScale
            disabled={stepIndex === 5 && isPublishing}
            onPress={() => {
              if (stepIndex === 4) {
                hapticLight();
                if (!draft.verification.identity) {
                  setIdModalVisible(true);
                  return;
                }
                if (!draft.verification.phone) {
                  setPhoneModalVisible(true);
                  return;
                }
                setStepIndex(5);
                return;
              }
              void handlePublish();
            }}
            style={[
              styles.fullActionBtn,
              stepIndex === 5 && isPublishing && styles.publishButtonDisabled,
            ]}>
            <Text style={[styles.fullActionText, { writingDirection }]}>
              {stepIndex === 4
                ? isAr
                  ? 'مراجعة الجاهزية'
                  : 'Review readiness'
                : isAr
                  ? isPublishing
                    ? 'جارٍ نشر الإعلان…'
                    : 'نشر الإعلان'
                  : isPublishing
                    ? 'Publishing listing…'
                    : 'Publish listing'}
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
          <View style={styles.sheetWrap}>
            <View style={styles.sheetTopClose}>
              <PressableScale onPress={() => setRateModalMode(null)}>
                <CloseCircleIcon size={40} />
              </PressableScale>
            </View>
            <Text style={styles.title}>Edit nightly rate (USD)</Text>
            <TextInput
              value={nightlyInput}
              onChangeText={setNightlyInput}
              keyboardType="number-pad"
              placeholder="100"
              placeholderTextColor={Palette.textSecondary}
              style={styles.priceInput}
            />
            <PressableScale onPress={handleSaveNightlyRate} style={styles.fullActionBtn}>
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
            <Text style={[styles.title, { textAlign, writingDirection }]}>
              {isAr ? 'تعديل سعر عطلة نهاية الأسبوع' : 'Weekend rate change'}
            </Text>
            <Text style={[styles.subtitle, { textAlign, writingDirection }]}>
              {isAr
                ? 'اضبط السعر التلقائي لليلتي الجمعة والسبت.'
                : 'Adjust pricing for Friday and Saturday nights automatically.'}
            </Text>
            <WeekendRateSlider
              percent={draft.weekendRateEnabled ? draft.weekendPercent : 0}
              isRTL={isRTL}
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

      {/* Identity Document Sheet (`857:5782` + `861:3502`) */}
      <SpringBottomSheet visible={idModalVisible} onClose={() => setIdModalVisible(false)}>
        <View style={styles.sheetWrap}>
          <View style={styles.sheetTopClose}>
            <PressableScale onPress={() => setIdModalVisible(false)}>
              <CloseCircleIcon size={40} />
            </PressableScale>
          </View>
          <Text style={styles.title}>Choose your identity document</Text>
          <Text style={styles.subtitle}>
            Your ID details won’t be shared with hosts or guests.
          </Text>

          <View style={styles.idRowCard}>
            <Text style={styles.rateLabel}>Issuing country/region</Text>
            <Text style={styles.idCountry}>{draft.verification.idCountry || 'Ethiopia'}</Text>
          </View>

          {(['Passport', 'Identity card', 'Other'] as const).map((docType) => {
            const active = draft.verification.idType === docType;
            return (
              <PressableScale
                key={docType}
                onPress={() => {
                  hapticLight();
                  updateDraft({ verification: { ...draft.verification, idType: docType } });
                }}
                style={[styles.idOptionRow, active && styles.cardSelected]}>
                <IdCardIcon size={20} color={Palette.primary} />
                <Text style={styles.idOptionLabel}>
                  {docType === 'Other' ? 'My ID type isn’t listed' : docType}
                </Text>
              </PressableScale>
            );
          })}

          <PressableScale onPress={handleCompleteIdentity} style={styles.fullActionBtn}>
            <Text style={styles.fullActionText}>Confirm ID</Text>
          </PressableScale>
        </View>
      </SpringBottomSheet>

      {/* Phone OTP Verification Sheet (`859:5913`) */}
      <SpringBottomSheet
        visible={phoneModalVisible}
        onClose={() => setPhoneModalVisible(false)}
        avoidKeyboard>
        <View style={styles.sheetWrap}>
          <View style={styles.sheetTopClose}>
            <PressableScale onPress={() => setPhoneModalVisible(false)}>
              <CloseCircleIcon size={40} />
            </PressableScale>
          </View>
          <Text style={styles.title}>Confirm your phone number</Text>
          <Text style={styles.subtitle}>
            Enter the 6-digit verification code sent to your Ethiopian mobile number.
          </Text>
          <TextInput
            value={phoneCodeInput}
            onChangeText={setPhoneCodeInput}
            keyboardType="number-pad"
            maxLength={6}
            placeholder="482910"
            placeholderTextColor={Palette.textSecondary}
            style={styles.priceInput}
          />
          <PressableScale onPress={handleCompletePhone} style={styles.fullActionBtn}>
            <Text style={styles.fullActionText}>Verify phone number</Text>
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
    letterSpacing: 1.2,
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
    textAlign: 'right',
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
    paddingVertical: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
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
  verifyBanner: {
    backgroundColor: 'rgba(11, 79, 50, 0.08)',
    borderRadius: 12,
    padding: 18,
    alignItems: 'center',
    gap: 8,
  },
  verifyBannerTitle: {
    fontFamily: FontFamilies.medium,
    fontSize: 19,
    color: Palette.textPrimary,
    textAlign: 'center',
  },
  verifyBannerSub: {
    fontFamily: FontFamilies.regular,
    fontSize: 13,
    color: Palette.textSecondary,
    textAlign: 'center',
  },
  smallGreenBtn: {
    marginTop: 6,
    paddingHorizontal: 20,
    height: 38,
    borderRadius: 6,
    backgroundColor: Palette.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  smallGreenBtnText: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 13,
    color: Palette.textInverse,
  },
  verifyLink: {
    fontFamily: FontFamilies.medium,
    fontSize: 14,
    color: Palette.primary,
  },
  checksCompleteEyebrow: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 12,
    letterSpacing: 0.6,
    color: Palette.primary,
  },
  verifiedBadgeCircle: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: Palette.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  readyTitle: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 28,
    lineHeight: 34,
    color: Palette.primary,
  },
  readySubtitle: {
    fontFamily: FontFamilies.regular,
    fontSize: 14,
    lineHeight: 21,
    color: Palette.textPrimary,
  },
  completedSummaryCard: {
    backgroundColor: 'rgba(11, 79, 50, 0.08)',
    borderRadius: 12,
    paddingVertical: 6,
  },
  completedLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    height: 48,
    paddingHorizontal: 16,
  },
  completedLineText: {
    fontFamily: FontFamilies.regular,
    fontSize: 14,
    color: Palette.textPrimary,
  },
  fullActionFooter: {
    backgroundColor: Palette.surface,
    minHeight: 118,
    paddingHorizontal: 24,
    paddingTop: 34,
    paddingBottom: 30,
  },
  readyActionFooter: {
    paddingTop: 14,
    paddingBottom: 50,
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
  idRowCard: {
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Palette.border,
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 2,
    backgroundColor: Palette.surface,
    ...Shadows.card,
  },
  idCountry: {
    fontFamily: FontFamilies.regular,
    fontSize: 15,
    color: Palette.textPrimary,
  },
  idOptionRow: {
    height: 58,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Palette.border,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: Palette.surface,
    ...Shadows.card,
  },
  idOptionLabel: {
    fontFamily: FontFamilies.medium,
    fontSize: 15,
    color: Palette.textPrimary,
  },
});
