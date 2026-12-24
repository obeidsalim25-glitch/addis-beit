import { type Href, useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Platform, ScrollView, StyleSheet, View } from 'react-native';

import { PressableScale } from '@/components/AnimatedPrimitives';
import { NeighborhoodMap } from '@/components/NeighborhoodMap';
import { SafeText as Text } from '@/components/SafeText';
import { SafeTextInput as TextInput } from '@/components/SafeTextInput';
import {
  HostCheckbox,
  HostHeader,
  HostPropertyGlyph,
  HostStepFooter,
} from '@/components/host/HostChrome';
import { FontFamilies, Palette, Radii, Shadows } from '@/constants/theme';
import { isConfirmedListingLocation, useHost } from '@/context/HostContext';
import { inferNeighborhoodFromAddress, NEIGHBORHOOD_LOCATIONS } from '@/data/apartments';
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
  const { step, returnTo } = useLocalSearchParams<{ step?: string; returnTo?: string }>();
  const { draft, updateDraft } = useHost();
  const parsedStep = step ? parseInt(step, 10) : 0;
  const initialStep = !isNaN(parsedStep) && parsedStep >= 0 && parsedStep <= 4 ? parsedStep : 0;
  const [stepIndex, setStepIndex] = useState(initialStep); // 0: Space, 1: Stay type, 2: Address, 3: Map, 4: Capacity
  const [locationError, setLocationError] = useState(false);
  const mapScrollLock = useMapScrollLock();
  const neighborhood = inferNeighborhoodFromAddress(
    `${draft.address.street} ${draft.address.city}`,
  );
  const defaultPin = NEIGHBORHOOD_LOCATIONS[neighborhood];
  const pinLatitude = draft.address.latitude ?? defaultPin.latitude;
  const pinLongitude = draft.address.longitude ?? defaultPin.longitude;
  const locationTitle =
    [draft.address.street, draft.address.city]
      .map((part) => part.trim())
      .filter(Boolean)
      .join(', ') || 'Addis Ababa';

  const handleBack = () => {
    hapticLight();
    if (returnTo === 'pricing-publish') {
      router.back();
      return;
    }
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
    if (stepIndex === 3) {
      if (!isConfirmedListingLocation(draft.address)) {
        setLocationError(true);
        return;
      }
      setLocationError(false);
      if (returnTo === 'pricing-publish') {
        router.back();
        return;
      }
    }

    if (stepIndex < 4) {
      setStepIndex((prev) => prev + 1);
      return;
    }
    router.push('/host/create/showcase' as Href);
  };

  const stepLabels = [
    '02 / 15 · Space type',
    '03 / 15 · Guest access',
    '04 / 15 · Address',
    '05 / 15 · Map pin',
    '06 / 15 · Guests & rooms',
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
            <Text style={styles.title}>
              Choose your space
            </Text>
            <View style={[styles.grid, { flexDirection: 'row' }]}>
              {SPACE_TYPES.map((type) => {
                const selected = draft.spaceType === type;
                const label = type;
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
                      <Text style={styles.spaceLabel}>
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
            <Text style={styles.title}>
              How will guests stay?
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
                      { flexDirection: 'row' },
                      selected && styles.cardSelected,
                    ]}>
                    <View style={[styles.stayTextCol, { alignItems: 'flex-start' }]}>
                      <Text style={styles.stayTitle}>
                        {option.key}
                      </Text>
                      <Text style={styles.staySubtitle}>
                        {option.subtitle}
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
            <Text style={styles.title}>
              Where’s your place?
            </Text>
            <Text style={styles.subtitle}>
              Your exact address is only shared once a guest has confirmed a booking.
            </Text>

            <View style={styles.addressFields}>
              <View style={[styles.addressField, styles.readOnlyField]}>
                <Text style={styles.fieldLabel}>
                  Country / region
                </Text>
                <Text style={[styles.fieldInput, styles.readOnlyValue]}>
                  {draft.address.country || ('Ethiopia')}
                </Text>
              </View>
              <View style={styles.addressField}>
                <Text style={styles.fieldLabel}>
                  Street address
                </Text>
                <TextInput
                  value={draft.address.street}
                  onChangeText={(street) => {
                    updateDraft({
                      address: {
                        ...draft.address,
                        street,
                        latitude: undefined,
                        longitude: undefined,
                        pinConfirmed: false,
                      },
                    });
                  }}
                  placeholder="Street name and area"
                  placeholderTextColor={Palette.textSecondary}
                  style={styles.fieldInput}
                />
              </View>
              <View style={styles.addressField}>
                <Text style={styles.fieldLabel}>
                  Apt, floor, suite (optional)
                </Text>
                <TextInput
                  value={draft.address.apt}
                  onChangeText={(apt) => updateDraft({ address: { ...draft.address, apt } })}
                  placeholder="Suite 4B"
                  placeholderTextColor={Palette.textSecondary}
                  style={styles.fieldInput}
                />
              </View>
              <View style={[styles.addressFieldRow, { flexDirection: 'row' }]}>
                <View
                  style={[
                    styles.addressField,
                    styles.addressFieldHalf,
                    styles.readOnlyField,
                  ]}>
                  <Text style={styles.fieldLabel}>
                    City
                  </Text>
                  <Text style={[styles.fieldInput, styles.readOnlyValue]}>
                    {draft.address.city || ('Addis Ababa')}
                  </Text>
                </View>
                <View style={[styles.addressField, styles.addressFieldHalf]}>
                  <Text style={styles.fieldLabel}>
                    Postal code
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
            <Text style={styles.title}>
              Put your place on the map
            </Text>
            <Text style={styles.subtitle}>
              Your exact address stays private until a guest’s booking is confirmed.
            </Text>
            <Text style={styles.subtitle}>
              {Platform.OS === 'web'
                ? 'The map preview shows the selected neighborhood center. Confirm the location pin below.'
                : 'Tap the map or drag the pin to mark your exact location.'}
            </Text>

            <NeighborhoodMap
              neighborhood={neighborhood}
              latitude={pinLatitude}
              longitude={pinLongitude}
              title={locationTitle}
              height={250}
              editable
              onCoordinateChange={({ latitude, longitude }) => {
                hapticLight();
                setLocationError(false);
                updateDraft({
                  address: {
                    ...draft.address,
                    latitude,
                    longitude,
                    pinConfirmed: false,
                  },
                });
              }}
              onMapGestureStart={mapScrollLock.onMapGestureStart}
              onMapGestureEnd={mapScrollLock.onMapGestureEnd}
            />

            <PressableScale
              onPress={() => {
                hapticLight();
                setLocationError(false);
                updateDraft({
                  address: {
                    ...draft.address,
                    latitude: pinLatitude,
                    longitude: pinLongitude,
                    pinConfirmed: true,
                  },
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
                  ? '✓ Location pin confirmed'
                  : 'Confirm location pin'}
              </Text>
            </PressableScale>
            {locationError ? (
              <Text accessibilityRole="alert" style={styles.locationError}>
                Confirm the location pin before continuing.
              </Text>
            ) : null}
          </View>
        ) : null}

        {stepIndex === 4 ? (
          <View style={styles.section}>
            <Text style={styles.title}>
              Make room for your guests
            </Text>
            <Text style={styles.subtitle}>
              How many can stay comfortably? Start with the basics.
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
                    { flexDirection: 'row' },
                    index < rows.length - 1 && styles.counterRowDivider,
                  ]}>
                  <Text style={styles.counterLabel}>
                    {row.label}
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

      <HostStepFooter
        stepLabel={stepLabels[stepIndex]}
        ctaLabel={
          stepIndex === 3 && returnTo === 'pricing-publish'
            ? 'Return to publishing'
            : undefined
        }
        onContinue={handleContinue}
      />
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
  locationError: {
    fontFamily: FontFamilies.regular,
    fontSize: 12,
    lineHeight: 18,
    color: '#B42318',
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
