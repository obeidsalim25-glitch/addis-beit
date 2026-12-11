import { type Href, useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { PressableScale } from '@/components/AnimatedPrimitives';
import { NeighborhoodMap } from '@/components/NeighborhoodMap';
import {
  HostCheckbox,
  HostHeader,
  HostPropertyGlyph,
  HostStepFooter,
} from '@/components/host/HostChrome';
import { FontFamilies, Palette, Radii, Shadows } from '@/constants/theme';
import { useLanguage } from '@/context/LanguageContext';
import { useHost } from '@/context/HostContext';
import { inferNeighborhoodFromAddress } from '@/data/apartments';
import { hapticLight } from '@/utils/haptics';
import { useMapScrollLock } from '@/hooks/useMapScrollLock';

const SPACE_TYPES = [
  'House',
  'Apartment',
  'Mansion',
  'Guest house',
  'Townhouse',
  'Studio',
  'Villa',
  'Duplex',
] as const;

const STAY_OPTIONS = [
  {
    key: 'The whole place',
    subtitle: 'A space that’s entirely theirs for the stay.',
  },
  {
    key: 'A shared room',
    subtitle: 'A bed in a shared room, in a staffed hostel.',
  },
  {
    key: 'A private room',
    subtitle: 'Their own room, with shared spaces to enjoy.',
  },
] as const;

export default function HostCreateBasicsScreen() {
  const router = useRouter();
  const { step } = useLocalSearchParams<{ step?: string }>();
  const { language, rowDirection, textAlign, writingDirection } = useLanguage();
  const isAr = language === 'ar';
  const { draft, updateDraft } = useHost();
  const parsedStep = step ? parseInt(step, 10) : 0;
  const initialStep = !isNaN(parsedStep) && parsedStep >= 0 && parsedStep <= 4 ? parsedStep : 0;
  const [stepIndex, setStepIndex] = useState(initialStep); // 0: Space, 1: Stay type, 2: Address, 3: Map, 4: Capacity
  const mapScrollLock = useMapScrollLock();

  useEffect(() => {
    if (step !== undefined) {
      const next = parseInt(step, 10);
      if (!isNaN(next) && next >= 0 && next <= 4) {
        setStepIndex(next);
      }
    }
  }, [step]);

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

  const handleContinue = () => {
    if (stepIndex < 4) {
      setStepIndex((prev) => prev + 1);
      return;
    }
    router.push('/host/create/showcase' as Href);
  };

  const stepLabels = [
    isAr ? '02 / 12 · نوع المساحة' : '02 / 12 · Space type',
    isAr ? '03 / 12 · إقامة الضيوف' : '03 / 12 · Guest access',
    isAr ? '04 / 12 · العنوان' : '04 / 12 · Address',
    isAr ? '04 / 12 · الموقع على الخريطة' : '04 / 12 · Map pin',
    isAr ? '05 / 12 · الضيوف والغرف' : '05 / 12 · Guests & rooms',
  ] as const;

  const adjustCounter = (
    field: 'guests' | 'bedrooms' | 'beds' | 'bathrooms',
    delta: number,
    min: number
  ) => {
    hapticLight();
    const current = draft[field];
    const next = Math.max(min, Math.min(20, current + delta));
    updateDraft({ [field]: next });
  };

  return (
    <View style={styles.root}>
      <HostHeader onBack={handleBack} onExit={handleExit} />

      <ScrollView
        scrollEnabled={mapScrollLock.scrollEnabled}
        style={styles.scroll}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        {stepIndex === 0 ? (
          <View style={styles.section}>
            <Text style={[styles.title, { textAlign, writingDirection }]}>
              {isAr ? 'اختر مساحتك' : 'Choose your space'}
            </Text>
            <View style={[styles.grid, { flexDirection: rowDirection }]}>
              {SPACE_TYPES.map((type) => {
                const selected = draft.spaceType === type;
                const label = isAr
                  ? ({
                      House: 'منزل',
                      Apartment: 'شقة',
                      Mansion: 'قصر',
                      'Guest house': 'بيت ضيافة',
                      Townhouse: 'منزل متصل',
                      Studio: 'استوديو',
                      Villa: 'فيلا',
                      Duplex: 'دوبلكس',
                    } as Record<string, string>)[type]
                  : type;
                return (
                  <View key={type} style={styles.gridCol}>
                    <PressableScale
                      accessibilityRole="radio"
                      accessibilityLabel={label}
                      accessibilityState={{ checked: selected }}
                      aria-checked={selected}
                      onPress={() => {
                        hapticLight();
                        updateDraft({ spaceType: type });
                      }}
                      style={[styles.spaceCard, selected && styles.cardSelected]}>
                      <HostPropertyGlyph name={type} />
                      <Text style={styles.spaceLabel} numberOfLines={2}>
                        {label}
                      </Text>
                    </PressableScale>
                  </View>
                );
              })}
            </View>
          </View>
        ) : null}

        {stepIndex === 1 ? (
          <View style={styles.section}>
            <Text style={[styles.title, { textAlign, writingDirection }]}>
              {isAr ? 'كيف سيقيم الضيوف؟' : 'How will guests stay?'}
            </Text>
            <View style={styles.stackList}>
              {STAY_OPTIONS.map((option) => {
                const selected = draft.stayType === option.key;
                return (
                  <PressableScale
                    key={option.key}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: selected }}
                    aria-checked={selected}
                    onPress={() => {
                      hapticLight();
                      updateDraft({ stayType: option.key });
                    }}
                    style={[
                      styles.stayCard,
                      { flexDirection: rowDirection },
                      selected && styles.cardSelected,
                    ]}>
                    <View style={[styles.stayTextCol, { alignItems: isAr ? 'flex-end' : 'flex-start' }]}>
                      <Text style={[styles.stayTitle, { textAlign, writingDirection }]}>
                        {isAr
                          ? option.key === 'The whole place'
                            ? 'المكان بأكمله'
                            : option.key === 'A shared room'
                              ? 'غرفة مشتركة'
                              : 'غرفة خاصة'
                          : option.key}
                      </Text>
                      <Text style={[styles.staySubtitle, { textAlign, writingDirection }]}>
                        {isAr
                          ? option.key === 'The whole place'
                            ? 'مساحة خاصة بالكامل طوال فترة الإقامة.'
                            : option.key === 'A shared room'
                              ? 'سرير في غرفة مشتركة داخل نُزل مُدار.'
                              : 'غرفتهم الخاصة مع مساحات مشتركة.'
                          : option.subtitle}
                      </Text>
                    </View>
                    <View style={styles.stayCheckWrap}>
                      <HostCheckbox checked={selected} />
                    </View>
                  </PressableScale>
                );
              })}
            </View>
          </View>
        ) : null}

        {stepIndex === 2 ? (
          <View style={styles.section}>
            <Text style={[styles.title, { textAlign, writingDirection }]}>
              {isAr ? 'أين يقع مكانك؟' : 'Where’s your place?'}
            </Text>
            <Text style={[styles.subtitle, { textAlign, writingDirection }]}>
              {isAr
                ? 'لن تتم مشاركة عنوانك الدقيق إلا بعد تأكيد حجز الضيف.'
                : 'Your exact address is only shared once a guest has confirmed a booking.'}
            </Text>

            <View style={styles.addressFields}>
              <View style={[styles.addressField, styles.readOnlyField]}>
                <Text style={[styles.fieldLabel, { textAlign, writingDirection }]}>
                  {isAr ? 'الدولة / المنطقة' : 'Country / region'}
                </Text>
                <Text style={[styles.fieldInput, styles.readOnlyValue]}>
                  {draft.address.country || (isAr ? 'إثيوبيا' : 'Ethiopia')}
                </Text>
              </View>
              <View style={styles.addressField}>
                <Text style={[styles.fieldLabel, { textAlign, writingDirection }]}>
                  {isAr ? 'عنوان الشارع' : 'Street address'}
                </Text>
                <TextInput
                  value={draft.address.street}
                  onChangeText={(street) =>
                    updateDraft({ address: { ...draft.address, street } })
                  }
                  placeholder={isAr ? 'شارع الكاميرون، بولي' : 'Cameroon Street, Bole'}
                  placeholderTextColor={Palette.textSecondary}
                  style={styles.fieldInput}
                />
              </View>
              <View style={styles.addressField}>
                <Text style={[styles.fieldLabel, { textAlign, writingDirection }]}>
                  {isAr ? 'الشقة أو الطابق (اختياري)' : 'Apt, floor, suite (optional)'}
                </Text>
                <TextInput
                  value={draft.address.apt}
                  onChangeText={(apt) => updateDraft({ address: { ...draft.address, apt } })}
                  placeholder={isAr ? 'جناح 4B' : 'Suite 4B'}
                  placeholderTextColor={Palette.textSecondary}
                  style={styles.fieldInput}
                />
              </View>
              <View style={[styles.addressFieldRow, { flexDirection: rowDirection }]}>
                <View
                  style={[
                    styles.addressField,
                    styles.addressFieldHalf,
                    styles.readOnlyField,
                  ]}>
                  <Text style={[styles.fieldLabel, { textAlign, writingDirection }]}>
                    {isAr ? 'المدينة' : 'City'}
                  </Text>
                  <Text style={[styles.fieldInput, styles.readOnlyValue]}>
                    {draft.address.city || (isAr ? 'أديس أبابا' : 'Addis Ababa')}
                  </Text>
                </View>
                <View style={[styles.addressField, styles.addressFieldHalf]}>
                  <Text style={[styles.fieldLabel, { textAlign, writingDirection }]}>
                    {isAr ? 'الرمز البريدي' : 'Postal code'}
                  </Text>
                  <TextInput
                    value={draft.address.postalCode}
                    onChangeText={(postalCode) =>
                      updateDraft({ address: { ...draft.address, postalCode } })
                    }
                    placeholder="1000"
                    placeholderTextColor={Palette.textSecondary}
                    keyboardType="number-pad"
                    style={styles.fieldInput}
                  />
                </View>
              </View>
            </View>
          </View>
        ) : null}

        {stepIndex === 3 ? (
          <View style={styles.section}>
            <Text style={[styles.title, { textAlign, writingDirection }]}>
              {isAr ? 'ضع مكانك على الخريطة' : 'Put your place on the map'}
            </Text>
            <Text style={[styles.subtitle, { textAlign, writingDirection }]}>
              {isAr
                ? `تحقق من أن الدبوس يحدد حيّك في ${draft.address.city || 'أديس أبابا'}.`
                : `Your exact address stays private until a guest’s booking is confirmed.`}
            </Text>

            <NeighborhoodMap
              neighborhood={inferNeighborhoodFromAddress(
                `${draft.address.street} ${draft.address.city}`
              )}
              title={`${draft.address.street || 'Bole'}, ${draft.address.city || 'Addis Ababa'}`}
              height={250}
              onMapGestureStart={mapScrollLock.onMapGestureStart}
              onMapGestureEnd={mapScrollLock.onMapGestureEnd}
            />

            <PressableScale
              onPress={() => {
                hapticLight();
                updateDraft({
                  address: { ...draft.address, pinConfirmed: !draft.address.pinConfirmed },
                });
              }}
              style={[
                styles.pinConfirmBtn,
                draft.address.pinConfirmed && styles.pinConfirmBtnActive,
              ]}>
              <Text
                style={[
                  styles.pinConfirmText,
                  draft.address.pinConfirmed && styles.pinConfirmTextActive,
                ]}>
                {draft.address.pinConfirmed
                  ? isAr
                    ? '✓ تم تأكيد موقع الحي'
                    : '✓ Neighborhood pin confirmed'
                  : isAr
                    ? 'تأكيد موقع الحي'
                    : 'Confirm neighborhood pin'}
              </Text>
            </PressableScale>
          </View>
        ) : null}

        {stepIndex === 4 ? (
          <View style={styles.section}>
            <Text style={[styles.title, { textAlign, writingDirection }]}>
              {isAr ? 'جهّز مكانًا لضيوفك' : 'Make room for your guests'}
            </Text>
            <Text style={[styles.subtitle, { textAlign, writingDirection }]}>
              {isAr
                ? 'كم شخصًا يمكنه الإقامة براحة؟ ابدأ بالأساسيات.'
                : 'How many can stay comfortably? Start with the basics.'}
            </Text>

            <View style={styles.counterCard}>
              {[
                { key: 'guests' as const, label: 'Guests', min: 1 },
                { key: 'bedrooms' as const, label: 'Bedrooms', min: 0 },
                { key: 'beds' as const, label: 'Beds', min: 0 },
                { key: 'bathrooms' as const, label: 'Bathrooms', min: 0 },
              ].map((row, index, rows) => (
                <View
                  key={row.key}
                  style={[
                    styles.counterRow,
                    { flexDirection: rowDirection },
                    index < rows.length - 1 && styles.counterRowDivider,
                  ]}>
                  <Text style={[styles.counterLabel, { textAlign, writingDirection }]}>
                    {isAr
                      ? ({
                          Guests: 'الضيوف',
                          Bedrooms: 'غرف النوم',
                          Beds: 'الأسرّة',
                          Bathrooms: 'الحمامات',
                        } as Record<string, string>)[row.label]
                      : row.label}
                  </Text>
                  <View style={styles.counterControls}>
                    <PressableScale
                      accessibilityLabel={`Decrease ${row.label}`}
                      onPress={() => adjustCounter(row.key, -1, row.min)}
                      style={styles.counterBtnTapArea}>
                      <View style={styles.counterBtnVisual}>
                        <Text style={styles.counterBtnText}>-</Text>
                      </View>
                    </PressableScale>
                    <Text style={styles.counterVal}>{draft[row.key]}</Text>
                    <PressableScale
                      accessibilityLabel={`Increase ${row.label}`}
                      onPress={() => adjustCounter(row.key, 1, row.min)}
                      style={styles.counterBtnTapArea}>
                      <View style={styles.counterBtnVisual}>
                        <Text style={styles.counterBtnText}>+</Text>
                      </View>
                    </PressableScale>
                  </View>
                </View>
              ))}
            </View>
          </View>
        ) : null}
      </ScrollView>

      <HostStepFooter stepLabel={stepLabels[stepIndex]} onContinue={handleContinue} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Palette.surfaceAlt,
  },
  scroll: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 25,
    paddingTop: 20,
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
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 26,
  },
  gridCol: {
    width: '48%',
  },
  spaceCard: {
    width: '100%',
    height: 109,
    borderRadius: 18,
    backgroundColor: Palette.surface,
    borderWidth: 1,
    borderColor: Palette.border,
    paddingHorizontal: 14,
    paddingVertical: 14,
    justifyContent: 'center',
    gap: 15,
    ...Shadows.card,
  },
  cardSelected: {
    backgroundColor: Palette.primarySoft,
    borderColor: Palette.primary,
  },
  spaceLabel: {
    fontFamily: FontFamilies.regular,
    fontSize: 16,
    color: Palette.textPrimary,
    flexShrink: 1,
  },
  stackList: {
    gap: 14,
  },
  stayCard: {
    width: '100%',
    borderRadius: 18,
    backgroundColor: Palette.surface,
    borderWidth: 1,
    borderColor: Palette.border,
    paddingHorizontal: 20,
    paddingVertical: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 16,
    ...Shadows.soft,
  },
  stayCheckWrap: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  stayTextCol: {
    flex: 1,
    gap: 4,
  },
  stayTitle: {
    fontFamily: FontFamilies.medium,
    fontSize: 15,
    color: Palette.textPrimary,
  },
  staySubtitle: {
    fontFamily: FontFamilies.regular,
    fontSize: 13,
    lineHeight: 19,
    color: Palette.textSecondary,
  },
  addressFields: {
    gap: 12,
  },
  addressFieldRow: {
    flexDirection: 'row',
    gap: 12,
  },
  addressField: {
    gap: 6,
    minHeight: 76,
    justifyContent: 'center',
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Palette.border,
    backgroundColor: Palette.surface,
    ...Shadows.card,
  },
  readOnlyField: {
    backgroundColor: Palette.surfaceMuted,
  },
  readOnlyValue: {
    color: Palette.textSecondary,
  },
  addressFieldHalf: {
    flex: 1,
    minWidth: 0,
  },
  fieldLabel: {
    fontFamily: FontFamilies.medium,
    fontSize: 12,
    color: Palette.textSecondary,
  },
  fieldInput: {
    fontFamily: FontFamilies.regular,
    fontSize: 15,
    lineHeight: 22,
    color: Palette.textPrimary,
    padding: 0,
  },
  pinConfirmBtn: {
    width: '100%',
    minHeight: 48,
    paddingHorizontal: 18,
    paddingVertical: 13,
    borderRadius: Radii.sm,
    borderWidth: 1,
    borderColor: Palette.border,
    backgroundColor: Palette.surface,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadows.soft,
  },
  pinConfirmBtnActive: {
    backgroundColor: Palette.surface,
    borderColor: Palette.primary,
  },
  pinConfirmText: {
    fontFamily: FontFamilies.medium,
    fontSize: 14,
    color: Palette.textPrimary,
  },
  pinConfirmTextActive: {
    color: Palette.primary,
  },
  counterCard: {
    borderRadius: 18,
    backgroundColor: Palette.surface,
    borderWidth: 1,
    borderColor: Palette.border,
    paddingHorizontal: 12,
    ...Shadows.soft,
  },
  counterRow: {
    minHeight: 72,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingVertical: 12,
  },
  counterRowDivider: {
    borderBottomWidth: 1,
    borderBottomColor: Palette.border,
  },
  counterLabel: {
    fontFamily: FontFamilies.medium,
    fontSize: 15,
    lineHeight: 22,
    color: Palette.textPrimary,
    flexShrink: 1,
  },
  counterControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    flexShrink: 0,
  },
  counterBtnTapArea: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  counterBtnVisual: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: Palette.border,
    backgroundColor: Palette.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  counterBtnText: {
    fontFamily: FontFamilies.medium,
    fontSize: 18,
    color: Palette.primary,
    lineHeight: 22,
  },
  counterVal: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 16,
    lineHeight: 22,
    color: Palette.textPrimary,
    minWidth: 24,
    textAlign: 'center',
  },
});
