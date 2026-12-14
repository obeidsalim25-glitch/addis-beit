import { Image } from 'expo-image';
import Slider from '@react-native-community/slider';
import { type Href, useLocalSearchParams, useRouter } from 'expo-router';
import React, { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PressableScale } from '@/components/AnimatedPrimitives';
import { CloseCircleIcon } from '@/components/DetailIcons';
import { AppMap } from '@/components/AppMap';
import { SafeText as Text } from '@/components/SafeText';
import { SafeTextInput as TextInput } from '@/components/SafeTextInput';
import {
  HostAmenityIcon,
  HostCheckbox,
  HostHeader,
} from '@/components/host/HostChrome';
import { AvailabilityDatePicker } from '@/components/host/AvailabilityDatePicker';
import { SpringBottomSheet } from '@/components/SpringBottomSheet';
import { FontFamilies, Palette, Radii, Shadows } from '@/constants/theme';
import {
  HostListing,
  resolveHostListingPhotos,
  useHost,
} from '@/context/HostContext';
import { inferNeighborhoodFromAddress, NEIGHBORHOOD_LOCATIONS } from '@/data/apartments';
import { hapticLight, hapticSuccess } from '@/utils/haptics';
import { useMapScrollLock } from '@/hooks/useMapScrollLock';

type EditorSheetKind =
  | null
  | 'name'
  | 'stay'
  | 'pricing'
  | 'description'
  | 'details'
  | 'safety';

const STAY_OPTIONS = ['The whole house', 'The whole place', 'A shared room', 'A private room'];
const PROPERTY_TYPES = ['House', 'Apartment', 'Studio', 'Villa', 'Townhouse', 'Guest house'];

export default function EditListingHubScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { getListingById, updateListing } = useHost();

  const listing = getListingById(id ?? '');
  const [previewMode, setPreviewMode] = useState(false);
  const [activeSheet, setActiveSheet] = useState<EditorSheetKind>(null);
  const [availabilityPickerVisible, setAvailabilityPickerVisible] = useState(false);
  const mapScrollLock = useMapScrollLock();

  const [nameInput, setNameInput] = useState(listing?.title ?? '');
  const [descInput, setDescInput] = useState(listing?.description ?? '');
  const [nightlyInput, setNightlyInput] = useState(String(listing?.nightlyRate ?? 100));
  const [weekendPercentInput, setWeekendPercentInput] = useState(
    listing?.weekendRateEnabled ? Math.min(30, listing.weekendPercent) : 0
  );

  const returnToHost = () => {
    if (router.canGoBack()) {
      router.back();
      return;
    }

    router.replace('/host' as Href);
  };

  if (!listing) {
    return (
      <View style={styles.root}>
        <HostHeader onBack={returnToHost} />
        <View style={styles.emptyWrap}>
          <Text style={styles.emptyText}>Listing not found.</Text>
        </View>
      </View>
    );
  }

  const mapNeighborhood = inferNeighborhoodFromAddress(
    `${listing.address.street} ${listing.address.city}`
  );
  const mapLocation = NEIGHBORHOOD_LOCATIONS[mapNeighborhood];

  const patch = (next: Partial<HostListing>) => updateListing(listing.id, next);

  const openLocationEditor = () => {
    hapticLight();
    router.push(`/host/edit/${listing.id}/location` as Href);
  };

  const openPhotoEditor = () => {
    hapticLight();
    router.push(`/host/edit/${listing.id}/photos` as Href);
  };

  const openEditor = (kind: EditorSheetKind) => {
    hapticLight();
    setNameInput(listing.title);
    setDescInput(listing.description);
    setNightlyInput(String(listing.nightlyRate));
    setWeekendPercentInput(
      listing.weekendRateEnabled ? Math.min(30, listing.weekendPercent) : 0
    );
    setActiveSheet(kind);
  };

  const adjustCounter = (
    field: 'guests' | 'bedrooms' | 'beds' | 'bathrooms',
    delta: number,
    min: number
  ) => {
    hapticLight();
    const val = Math.max(min, Math.min(20, listing[field] + delta));
    patch({ [field]: val });
  };

  const featuredAmenities = listing.amenities.slice(0, 4);
  const listingPhotos = resolveHostListingPhotos(listing);
  const topThreePhotos = listingPhotos.slice(0, 3);
  const remainingPhotosCount = Math.max(0, listingPhotos.length - 3);

  return (
    <View style={styles.root}>
      {/* Pure White Top Navigation (`1054:3952` / `1128:3564`) */}
      <View style={styles.headerWrap}>
        <HostHeader
          onBack={() => {
            if (previewMode) {
              hapticLight();
              setPreviewMode(false);
              return;
            }
            returnToHost();
          }}
          rightSlot={
            !previewMode ? (
              <PressableScale
                accessibilityRole="button"
                onPress={() => {
                  hapticLight();
                  setPreviewMode(true);
                }}
                style={styles.previewPill}>
                <Text style={styles.previewPillText}>Preview listing</Text>
              </PressableScale>
            ) : null
          }
        />
      </View>

      <ScrollView
        scrollEnabled={mapScrollLock.scrollEnabled}
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}>
        <View style={styles.introBlock}>
          <Text accessibilityRole="header" style={styles.heroTitle}>
            {previewMode ? 'Listing preview' : 'Edit your listing'}
          </Text>
          <Text style={styles.heroSubtitle}>
            {previewMode
              ? 'Review your current listing details.'
              : 'Keep the details of your place up to date.'}
          </Text>
        </View>

        <View style={styles.editorGroup}>
          <Text style={styles.groupTitle}>The place</Text>
          <View style={styles.groupPanel}>
            <View style={[styles.sectionBlock, styles.groupPanelDivider]}>
              <View style={styles.sectionHead}>
                <Text style={styles.sectionTitle}>A name with character</Text>
                {!previewMode ? (
                  <PressableScale
                    accessibilityRole="button"
                    onPress={() => openEditor('name')}
                    style={styles.editAction}>
                    <Text style={styles.editLink}>Edit</Text>
                  </PressableScale>
                ) : null}
              </View>
              <PressableScale
                accessibilityRole="button"
                disabled={previewMode}
                onPress={() => openEditor('name')}
                style={styles.summaryPressable}>
                <Text style={styles.valueText}>{listing.title}</Text>
              </PressableScale>
            </View>

            <View style={[styles.sectionBlock, styles.groupPanelDivider]}>
              <View style={styles.sectionHead}>
                <Text style={styles.sectionTitle}>How will guests stay?</Text>
                {!previewMode ? (
                  <PressableScale
                    accessibilityRole="button"
                    onPress={() => openEditor('stay')}
                    style={styles.editAction}>
                    <Text style={styles.editLink}>Edit</Text>
                  </PressableScale>
                ) : null}
              </View>
              <PressableScale
                accessibilityRole="button"
                disabled={previewMode}
                onPress={() => openEditor('stay')}
                style={styles.summaryPressable}>
                <Text style={styles.valueText}>{listing.stayType}</Text>
              </PressableScale>
            </View>

            <View style={styles.sectionBlock}>
              <View style={styles.sectionHead}>
                <Text style={styles.sectionTitle}>Property details</Text>
                {!previewMode ? (
                  <PressableScale
                    accessibilityRole="button"
                    onPress={() => openEditor('details')}
                    style={styles.editAction}>
                    <Text style={styles.editLink}>Edit</Text>
                  </PressableScale>
                ) : null}
              </View>
              <PressableScale
                accessibilityRole="button"
                disabled={previewMode}
                onPress={() => openEditor('details')}
                style={styles.detailsCard}>
                <View style={styles.detailRow}>
                  <Text style={styles.detailKey}>Property type</Text>
                  <Text style={styles.detailVal}>{listing.spaceType}</Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailKey}>Guests</Text>
                  <Text style={styles.detailVal}>Up to {listing.guests} guests</Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailKey}>Bedrooms</Text>
                  <Text style={styles.detailVal}>{listing.bedrooms}</Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailKey}>Beds</Text>
                  <Text style={listing.beds > 0 ? styles.detailVal : styles.detailAddLink}>
                    {listing.beds > 0 ? listing.beds : 'Add count'}
                  </Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailKey}>Bathrooms</Text>
                  <Text style={listing.bathrooms > 0 ? styles.detailVal : styles.detailAddLink}>
                    {listing.bathrooms > 0 ? listing.bathrooms : 'Add count'}
                  </Text>
                </View>
              </PressableScale>
            </View>
          </View>
        </View>

        <View style={styles.editorGroup}>
          <Text style={styles.groupTitle}>Guest experience</Text>
          <View style={styles.groupPanel}>
            <View style={[styles.sectionBlock, styles.groupPanelDivider]}>
              <View style={styles.sectionHead}>
                <Text style={styles.sectionTitle}>Tell the story of your stay</Text>
                {!previewMode ? (
                  <PressableScale
                    accessibilityRole="button"
                    onPress={() => openEditor('description')}
                    style={styles.editAction}>
                    <Text style={styles.editLink}>Edit</Text>
                  </PressableScale>
                ) : null}
              </View>
              <PressableScale
                accessibilityRole="button"
                disabled={previewMode}
                onPress={() => openEditor('description')}
                style={styles.summaryPressable}>
                <Text style={styles.valueText}>{listing.description}</Text>
              </PressableScale>
            </View>

            <View style={[styles.sectionBlock, styles.groupPanelDivider]}>
              <View style={styles.sectionHead}>
                <Text style={styles.sectionTitle}>What’s waiting for guests?</Text>
                {!previewMode ? (
                  <PressableScale
                    accessibilityRole="button"
                    onPress={() => {
                      hapticLight();
                      router.push(`/host/edit/${listing.id}/amenities` as Href);
                    }}
                    style={styles.editAction}>
                    <Text style={styles.editLink}>Edit</Text>
                  </PressableScale>
                ) : null}
              </View>
              <PressableScale
                accessibilityRole="button"
                accessibilityLabel={`View all ${listing.amenities.length} amenities`}
                disabled={previewMode}
                onPress={() => {
                  hapticLight();
                  router.push(`/host/edit/${listing.id}/amenities` as Href);
                }}
                style={styles.amenitiesCard}>
                <View style={styles.amenityGrid}>
                  {featuredAmenities.map((item) => (
                    <View key={item} style={styles.amenityHighlight}>
                      <HostAmenityIcon name={item} size={16} />
                      <Text style={styles.amenityHighlightText}>{item}</Text>
                    </View>
                  ))}
                </View>
                <View style={styles.amenityFooter}>
                  <Text style={styles.amenityCountText}>{listing.amenities.length} amenities</Text>
                  <Text style={styles.amenityActionText}>See all</Text>
                </View>
              </PressableScale>
            </View>

            <View style={styles.sectionBlock}>
              <View style={styles.sectionHead}>
                <Text style={styles.sectionTitle}>Photo Story</Text>
                {!previewMode ? (
                  <PressableScale
                    accessibilityRole="button"
                    onPress={openPhotoEditor}
                    style={styles.editAction}>
                    <Text style={styles.editLink}>Edit</Text>
                  </PressableScale>
                ) : null}
              </View>
              <PressableScale
                accessibilityRole="button"
                disabled={previewMode}
                onPress={openPhotoEditor}
                style={styles.photoCard}>
                <View style={styles.photoStrip}>
                  {topThreePhotos.map((photo, idx) => (
                    <View key={photo.id} style={styles.photoThumbWrap}>
                      <Image
                        source={photo.source}
                        style={styles.photoThumb}
                        contentFit="cover"
                      />
                      {idx === 0 ? (
                        <View style={styles.coverPill}>
                          <Text style={styles.coverPillText}>Cover</Text>
                        </View>
                      ) : null}
                    </View>
                  ))}
                </View>
                <Text style={styles.valueSubText}>
                  {listingPhotos.length} photos · {remainingPhotosCount} more
                </Text>
              </PressableScale>
            </View>
          </View>
        </View>

        <View style={styles.editorGroup}>
          <Text style={styles.groupTitle}>Rates & availability</Text>
          <View style={styles.groupPanel}>
            <View style={[styles.sectionBlock, styles.groupPanelDivider]}>
              <View style={styles.sectionHead}>
                <Text style={styles.sectionTitle}>Pricing</Text>
                {!previewMode ? (
                  <PressableScale
                    accessibilityRole="button"
                    onPress={() => openEditor('pricing')}
                    style={styles.editAction}>
                    <Text style={styles.editLink}>Edit</Text>
                  </PressableScale>
                ) : null}
              </View>
              <PressableScale
                accessibilityRole="button"
                disabled={previewMode}
                onPress={() => openEditor('pricing')}
                style={styles.summaryPressable}>
                <Text style={styles.valueText}>${listing.nightlyRate} USD / night</Text>
                <Text style={styles.valueSubText}>
                  {listing.weekendRateEnabled
                    ? `+${listing.weekendPercent}% on weekends`
                    : 'Same rate on weekends'}
                </Text>
              </PressableScale>
            </View>

            <View style={styles.sectionBlock}>
              <Text style={styles.sectionTitle}>Availability</Text>
              <View style={styles.availabilityOptions}>
                <PressableScale
                  accessibilityRole="button"
                  accessibilityState={{ selected: listing.availabilityStatus === 'open' }}
                  disabled={previewMode}
                  onPress={() => {
                    hapticLight();
                    patch({ availabilityStatus: 'open', availableFrom: undefined });
                  }}
                  style={[
                    styles.availabilityOption,
                    listing.availabilityStatus === 'open' && styles.availabilityOptionSelected,
                  ]}>
                  <Text
                    style={[
                      styles.availabilityOptionText,
                      listing.availabilityStatus === 'open' &&
                        styles.availabilityOptionTextSelected,
                    ]}>
                    Open
                  </Text>
                </PressableScale>
                <PressableScale
                  accessibilityRole="button"
                  accessibilityState={{ selected: listing.availabilityStatus === 'full' }}
                  disabled={previewMode}
                  onPress={() => {
                    hapticLight();
                    patch({ availabilityStatus: 'full' });
                  }}
                  style={[
                    styles.availabilityOption,
                    listing.availabilityStatus === 'full' && styles.availabilityOptionSelected,
                  ]}>
                  <Text
                    style={[
                      styles.availabilityOptionText,
                      listing.availabilityStatus === 'full' &&
                        styles.availabilityOptionTextSelected,
                    ]}>
                    Full
                  </Text>
                </PressableScale>
              </View>
              {listing.availabilityStatus === 'full' ? (
                <PressableScale
                  accessibilityRole="button"
                  accessibilityLabel={`Free again on ${listing.availableFrom ?? 'Choose date'}`}
                  disabled={previewMode}
                  onPress={() => setAvailabilityPickerVisible(true)}
                  style={styles.availableFromButton}>
                  <Text style={styles.availableFromLabel}>Free again on</Text>
                  <Text style={styles.availableFromValue}>
                    {listing.availableFrom ?? 'Choose date'}
                  </Text>
                </PressableScale>
              ) : null}
            </View>
          </View>
        </View>

        <View style={styles.editorGroup}>
          <Text style={styles.groupTitle}>Location & policies</Text>
          <View style={styles.groupPanel}>
            <View style={[styles.sectionBlock, styles.groupPanelDivider]}>
              <View style={styles.sectionHead}>
                <Text style={styles.sectionTitle}>Location</Text>
                {!previewMode ? (
                  <PressableScale
                    accessibilityRole="button"
                    onPress={openLocationEditor}
                    style={styles.editAction}>
                    <Text style={styles.editLink}>Edit</Text>
                  </PressableScale>
                ) : null}
              </View>
              <Text style={styles.valueText}>
                {listing.address.city}, {listing.address.country}
              </Text>
              <PressableScale
                accessibilityRole="button"
                disabled={previewMode}
                onPress={openLocationEditor}
                style={styles.mapPreviewCard}>
                <AppMap
                  latitude={mapLocation.latitude}
                  longitude={mapLocation.longitude}
                  title={`${listing.address.street || mapNeighborhood}, ${listing.address.city}`}
                  description={mapLocation.landmark.en}
                  zoom={14}
                  onGestureStart={mapScrollLock.onMapGestureStart}
                  onGestureEnd={mapScrollLock.onMapGestureEnd}
                  style={StyleSheet.absoluteFill}
                />
                <View style={styles.mapOverlay}>
                  <View style={styles.checkPinPill}>
                    <Text style={styles.checkPinText}>
                      {listing.address.pinConfirmed ? 'Neighborhood confirmed' : 'Check the pin'}
                    </Text>
                  </View>
                </View>
              </PressableScale>
            </View>

            <View style={[styles.sectionBlock, styles.groupPanelDivider]}>
              <View style={styles.sectionHead}>
                <Text style={styles.sectionTitle}>Home rules</Text>
                {!previewMode ? (
                  <PressableScale
                    accessibilityRole="button"
                    onPress={() => {
                      hapticLight();
                      router.push(`/host/edit/${listing.id}/rules` as Href);
                    }}
                    style={styles.editAction}>
                    <Text style={styles.editLink}>Edit</Text>
                  </PressableScale>
                ) : null}
              </View>
              <PressableScale
                accessibilityRole="button"
                disabled={previewMode}
                onPress={() => {
                  hapticLight();
                  router.push(`/host/edit/${listing.id}/rules` as Href);
                }}
                style={styles.summaryPressable}>
                <Text style={styles.valueText}>
                  {listing.standardRules.length > 0
                    ? listing.standardRules.join(' · ')
                    : 'Set standard and additional rules for guests.'}
                </Text>
              </PressableScale>
            </View>

            <View style={styles.sectionBlock}>
              <View style={styles.sectionHead}>
                <Text style={styles.sectionTitle}>Your safety checklist</Text>
                {!previewMode ? (
                  <PressableScale
                    accessibilityRole="button"
                    onPress={() => openEditor('safety')}
                    style={styles.editAction}>
                    <Text style={styles.editLink}>Edit</Text>
                  </PressableScale>
                ) : null}
              </View>
              <PressableScale
                accessibilityRole="button"
                disabled={previewMode}
                onPress={() => openEditor('safety')}
                style={styles.safetyCard}>
                <View style={styles.safetySummaryRow}>
                  <Text style={styles.safetyItemText}>Outdoor security cameras</Text>
                  <HostCheckbox checked={listing.safety.outdoorCameras} />
                </View>
                <View style={styles.safetySummaryRow}>
                  <Text style={styles.safetyItemText}>Noise-level monitor</Text>
                  <HostCheckbox checked={listing.safety.noiseMonitor} />
                </View>
                <View style={styles.safetySummaryRow}>
                  <Text style={styles.safetyItemText}>Weapons on the property</Text>
                  <HostCheckbox checked={listing.safety.weapons} />
                </View>
              </PressableScale>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Bottom Bar (`1067:3413`) */}
      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 24) }]}>
        {!previewMode ? (
          <Text style={styles.footerHint}>Review your changes</Text>
        ) : null}
        <PressableScale
          accessibilityRole="button"
          onPress={() => {
            if (previewMode) {
              hapticLight();
              setPreviewMode(false);
              return;
            }
            hapticSuccess();
            returnToHost();
          }}
          style={styles.saveBtn}>
          <Text style={styles.saveBtnText}>
            {previewMode ? 'Back to editor' : 'Save changes'}
          </Text>
        </PressableScale>
      </View>

      {/* Inline Editor Bottom Sheets */}
      <SpringBottomSheet
        visible={activeSheet !== null}
        onClose={() => setActiveSheet(null)}
        avoidKeyboard>
        <View style={styles.sheetWrap}>
          <View style={styles.sheetTopClose}>
            <PressableScale onPress={() => setActiveSheet(null)}>
              <CloseCircleIcon size={40} />
            </PressableScale>
          </View>

          {activeSheet === 'name' ? (
            <>
              <Text style={styles.sheetTitle}>A name with character</Text>
              <TextInput
                value={nameInput}
                onChangeText={(txt) => setNameInput(txt.slice(0, 50))}
                maxLength={50}
                multiline
                style={styles.sheetTextArea}
              />
              <Text style={styles.valueSubText}>{nameInput.length}/50</Text>
              <PressableScale
                onPress={() => {
                  hapticSuccess();
                  patch({ title: nameInput.trim() || listing.title });
                  setActiveSheet(null);
                }}
                style={styles.saveBtn}>
                <Text style={styles.saveBtnText}>Save title</Text>
              </PressableScale>
            </>
          ) : null}

          {activeSheet === 'stay' ? (
            <>
              <Text style={styles.sheetTitle}>How will guests stay?</Text>
              {STAY_OPTIONS.map((opt) => (
                <PressableScale
                  key={opt}
                  onPress={() => {
                    hapticLight();
                    patch({ stayType: opt });
                    setActiveSheet(null);
                  }}
                  style={[
                    styles.optionCard,
                    listing.stayType === opt && styles.optionCardActive,
                  ]}>
                  <Text style={styles.valueText}>{opt}</Text>
                </PressableScale>
              ))}
            </>
          ) : null}

          {activeSheet === 'pricing' ? (
            <>
              <Text style={styles.sheetTitle}>Set your pricing</Text>
              <Text style={styles.inputLabel}>Nightly rate (USD)</Text>
              <TextInput
                value={nightlyInput}
                onChangeText={setNightlyInput}
                keyboardType="number-pad"
                style={styles.sheetInput}
              />
              <View style={styles.sliderHeading}>
                <Text style={styles.inputLabel}>Weekend increase</Text>
                <Text style={styles.sliderValue}>
                  {weekendPercentInput === 0 ? 'Off' : `+${weekendPercentInput}%`}
                </Text>
              </View>
              <Slider
                accessibilityLabel="Weekend increase"
                minimumValue={0}
                maximumValue={30}
                step={1}
                value={weekendPercentInput}
                minimumTrackTintColor={Palette.primary}
                maximumTrackTintColor={Palette.primarySoft}
                thumbTintColor={Palette.primary}
                onValueChange={setWeekendPercentInput}
                onSlidingComplete={hapticLight}
                style={styles.pricingSlider}
              />
              <View style={styles.sliderScale}>
                <Text style={styles.sliderScaleText}>0% · Off</Text>
                <Text style={styles.sliderScaleText}>15%</Text>
                <Text style={styles.sliderScaleText}>30%</Text>
              </View>
              <PressableScale
                onPress={() => {
                  hapticSuccess();
                  const nightly = Math.max(10, parseInt(nightlyInput || '100', 10) || 100);
                  const weekendPct = Math.min(30, Math.max(0, Math.round(weekendPercentInput)));
                  patch({
                    nightlyRate: nightly,
                    weekendRateEnabled: weekendPct > 0,
                    weekendPercent: weekendPct,
                  });
                  setActiveSheet(null);
                }}
                style={styles.saveBtn}>
                <Text style={styles.saveBtnText}>Save pricing</Text>
              </PressableScale>
            </>
          ) : null}

          {activeSheet === 'description' ? (
            <>
              <Text style={styles.sheetTitle}>Tell the story of your stay</Text>
              <TextInput
                value={descInput}
                onChangeText={(txt) => setDescInput(txt.slice(0, 500))}
                maxLength={500}
                multiline
                style={[styles.sheetTextArea, { minHeight: 140 }]}
              />
              <Text style={styles.valueSubText}>{descInput.length}/500</Text>
              <PressableScale
                onPress={() => {
                  hapticSuccess();
                  patch({ description: descInput.trim() || listing.description });
                  setActiveSheet(null);
                }}
                style={styles.saveBtn}>
                <Text style={styles.saveBtnText}>Save description</Text>
              </PressableScale>
            </>
          ) : null}

          {activeSheet === 'details' ? (
            <>
              <Text style={styles.sheetTitle}>Property details</Text>
              <View style={styles.typeChips}>
                {PROPERTY_TYPES.map((type) => (
                  <PressableScale
                    key={type}
                    onPress={() => {
                      hapticLight();
                      patch({ spaceType: type });
                    }}
                    style={[
                      styles.typeChip,
                      listing.spaceType === type && styles.optionCardActive,
                    ]}>
                    <Text style={styles.typeChipText}>{type}</Text>
                  </PressableScale>
                ))}
              </View>
              {[
                { key: 'guests' as const, label: 'Guests', min: 1 },
                { key: 'bedrooms' as const, label: 'Bedrooms', min: 0 },
                { key: 'beds' as const, label: 'Beds', min: 0 },
                { key: 'bathrooms' as const, label: 'Bathrooms', min: 0 },
              ].map((row) => (
                <View key={row.key} style={styles.counterRow}>
                  <Text style={styles.valueText}>{row.label}</Text>
                  <View style={styles.counterControls}>
                    <PressableScale
                      onPress={() => adjustCounter(row.key, -1, row.min)}
                      style={styles.counterBtn}>
                      <Text style={styles.counterBtnText}>-</Text>
                    </PressableScale>
                    <Text style={styles.counterVal}>{listing[row.key]}</Text>
                    <PressableScale
                      onPress={() => adjustCounter(row.key, 1, row.min)}
                      style={styles.counterBtn}>
                      <Text style={styles.counterBtnText}>+</Text>
                    </PressableScale>
                  </View>
                </View>
              ))}
              <PressableScale onPress={() => setActiveSheet(null)} style={styles.saveBtn}>
                <Text style={styles.saveBtnText}>Done</Text>
              </PressableScale>
            </>
          ) : null}

          {activeSheet === 'safety' ? (
            <>
              <Text style={styles.sheetTitle}>Your safety checklist</Text>
              <PressableScale
                onPress={() => {
                  hapticLight();
                  patch({
                    safety: {
                      ...listing.safety,
                      outdoorCameras: !listing.safety.outdoorCameras,
                    },
                  });
                }}
                style={styles.safetySheetRow}>
                <Text style={styles.valueText}>Outdoor security cameras</Text>
                <HostCheckbox checked={listing.safety.outdoorCameras} />
              </PressableScale>
              <PressableScale
                onPress={() => {
                  hapticLight();
                  patch({
                    safety: { ...listing.safety, noiseMonitor: !listing.safety.noiseMonitor },
                  });
                }}
                style={styles.safetySheetRow}>
                <Text style={styles.valueText}>Noise-level monitor</Text>
                <HostCheckbox checked={listing.safety.noiseMonitor} />
              </PressableScale>
              <PressableScale
                onPress={() => {
                  hapticLight();
                  patch({
                    safety: { ...listing.safety, weapons: !listing.safety.weapons },
                  });
                }}
                style={styles.safetySheetRow}>
                <Text style={styles.valueText}>Weapons on the property</Text>
                <HostCheckbox checked={listing.safety.weapons} />
              </PressableScale>
              <PressableScale onPress={() => setActiveSheet(null)} style={styles.saveBtn}>
                <Text style={styles.saveBtnText}>Save checklist</Text>
              </PressableScale>
            </>
          ) : null}
        </View>
      </SpringBottomSheet>

      <AvailabilityDatePicker
        visible={availabilityPickerVisible}
        value={listing.availableFrom}
        onClose={() => setAvailabilityPickerVisible(false)}
        onSelect={(date) => {
          patch({ availableFrom: date });
          setAvailabilityPickerVisible(false);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Palette.surfaceAlt,
  },
  previewPill: {
    height: 44,
    paddingHorizontal: 16,
    borderRadius: Radii.xs,
    backgroundColor: 'rgba(11, 79, 50, 0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewPillText: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 14,
    color: Palette.primary,
  },
  headerWrap: {
    width: '100%',
    maxWidth: 960,
    alignSelf: 'center',
  },
  scroll: {
    flex: 1,
    width: '100%',
    maxWidth: 960,
    alignSelf: 'center',
  },
  content: {
    paddingHorizontal: 22,
    paddingTop: 8,
    paddingBottom: 20,
    gap: 24,
  },
  introBlock: {
    gap: 4,
  },
  heroTitle: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 23,
    lineHeight: 29,
    color: Palette.primary,
  },
  heroSubtitle: {
    fontFamily: FontFamilies.regular,
    fontSize: 14,
    lineHeight: 19,
    color: Palette.textSecondary,
  },
  editorGroup: {
    gap: 8,
  },
  groupTitle: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 17,
    lineHeight: 24,
    color: Palette.textPrimary,
  },
  groupPanel: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Palette.border,
    backgroundColor: Palette.surface,
    padding: 16,
    ...Shadows.card,
  },
  groupPanelDivider: {
    paddingBottom: 12,
    marginBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: Palette.border,
  },
  sectionBlock: {
    gap: 8,
  },
  sectionHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  sectionTitle: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 15,
    lineHeight: 21,
    color: Palette.textPrimary,
    flex: 1,
  },
  editLink: {
    fontFamily: FontFamilies.medium,
    fontSize: 14,
    color: Palette.primary,
  },
  editAction: {
    minWidth: 44,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  valueText: {
    fontFamily: FontFamilies.regular,
    fontSize: 14,
    lineHeight: 20,
    color: Palette.textPrimary,
  },
  summaryPressable: {
    minHeight: 44,
    justifyContent: 'center',
    paddingVertical: 4,
    gap: 4,
  },
  valueSubText: {
    fontFamily: FontFamilies.regular,
    fontSize: 12,
    color: Palette.textSecondary,
  },
  availabilityOptions: {
    flexDirection: 'row',
    gap: 10,
  },
  availabilityOption: {
    flex: 1,
    minHeight: 48,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Palette.primary,
    backgroundColor: Palette.surface,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
    ...Shadows.card,
  },
  availabilityOptionSelected: {
    backgroundColor: Palette.surface,
    borderColor: Palette.primary,
  },
  availabilityOptionText: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 14,
    color: Palette.primary,
  },
  availabilityOptionTextSelected: {
    color: Palette.primary,
  },
  availableFromButton: {
    minHeight: 54,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#D4D4D8',
    backgroundColor: Palette.surface,
    paddingHorizontal: 14,
    paddingVertical: 10,
    ...Shadows.card,
  },
  availableFromLabel: {
    fontFamily: FontFamilies.regular,
    fontSize: 14,
    color: Palette.textPrimary,
  },
  availableFromValue: {
    fontFamily: FontFamilies.regular,
    fontSize: 13,
    color: Palette.textSecondary,
  },
  amenitiesCard: {
    gap: 10,
  },
  amenityGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 8,
  },
  amenityHighlight: {
    width: '48%',
    minHeight: 36,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 8,
    borderRadius: 10,
    backgroundColor: Palette.primarySoft,
  },
  amenityHighlightText: {
    flex: 1,
    minWidth: 0,
    fontFamily: FontFamilies.medium,
    fontSize: 12,
    lineHeight: 17,
    color: Palette.textPrimary,
  },
  amenityFooter: {
    minHeight: 22,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: Palette.dividerLight,
    paddingTop: 8,
  },
  amenityCountText: {
    fontFamily: FontFamilies.medium,
    fontSize: 12,
    color: Palette.textSecondary,
  },
  amenityActionText: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 13,
    color: Palette.primary,
  },
  detailsCard: {
    paddingVertical: 2,
    gap: 8,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  detailKey: {
    fontFamily: FontFamilies.regular,
    fontSize: 14,
    color: Palette.textPrimary,
  },
  detailVal: {
    fontFamily: FontFamilies.regular,
    fontSize: 14,
    color: Palette.textPrimary,
  },
  detailAddLink: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 14,
    color: Palette.primary,
  },
  photoCard: {
    gap: 8,
  },
  photoStrip: {
    flexDirection: 'row',
    gap: 8,
  },
  photoThumbWrap: {
    flex: 1,
    height: 108,
    borderRadius: 12,
    overflow: 'hidden',
    position: 'relative',
  },
  photoThumb: {
    width: '100%',
    height: '100%',
  },
  coverPill: {
    position: 'absolute',
    top: 8,
    left: 8,
    backgroundColor: Palette.surface,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 20,
  },
  coverPillText: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 12,
    color: Palette.primary,
  },
  mapPreviewCard: {
    height: 148,
    borderRadius: 14,
    overflow: 'hidden',
    position: 'relative',
  },
  mapPreviewImg: {
    width: '100%',
    height: '100%',
  },
  mapOverlay: {
    position: 'absolute',
    bottom: 10,
    left: 10,
  },
  checkPinPill: {
    backgroundColor: Palette.surface,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: Palette.border,
    ...Shadows.card,
  },
  checkPinText: {
    fontFamily: FontFamilies.regular,
    fontSize: 12,
    color: Palette.textPrimary,
  },
  safetyCard: {
    gap: 8,
  },
  safetySummaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  safetyItemText: {
    fontFamily: FontFamilies.regular,
    fontSize: 14,
    color: Palette.textPrimary,
  },
  footer: {
    width: '100%',
    maxWidth: 960,
    alignSelf: 'center',
    backgroundColor: Palette.surface,
    borderTopWidth: 1,
    borderTopColor: Palette.border,
    paddingHorizontal: 22,
    paddingTop: 10,
    gap: 8,
    ...Shadows.navbar,
  },
  footerHint: {
    fontFamily: FontFamilies.regular,
    fontSize: 12,
    color: Palette.primary,
  },
  saveBtn: {
    height: 50,
    borderRadius: Radii.xs,
    backgroundColor: Palette.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveBtnText: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 14,
    color: Palette.textInverse,
  },
  emptyWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    fontFamily: FontFamilies.regular,
    fontSize: 15,
    color: Palette.textSecondary,
  },
  sheetWrap: {
    gap: 12,
  },
  sheetTopClose: {
    alignItems: 'flex-end',
  },
  sheetTitle: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 18,
    color: Palette.primary,
  },
  sheetTextArea: {
    minHeight: 100,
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
  sheetInput: {
    height: 50,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Palette.border,
    paddingHorizontal: 14,
    fontFamily: FontFamilies.regular,
    fontSize: 15,
    color: Palette.textPrimary,
    backgroundColor: Palette.surface,
    ...Shadows.card,
  },
  inputLabel: {
    fontFamily: FontFamilies.regular,
    fontSize: 12,
    color: Palette.textSecondary,
  },
  sliderHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    marginTop: 4,
  },
  sliderValue: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 16,
    color: Palette.primary,
  },
  pricingSlider: {
    width: '100%',
    height: 44,
  },
  sliderScale: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: -8,
  },
  sliderScaleText: {
    fontFamily: FontFamilies.regular,
    fontSize: 11,
    color: Palette.textSecondary,
  },
  optionCard: {
    height: 52,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Palette.border,
    paddingHorizontal: 16,
    justifyContent: 'center',
    backgroundColor: Palette.surface,
    ...Shadows.card,
  },
  optionCardActive: {
    backgroundColor: Palette.surface,
    borderColor: Palette.primary,
  },
  typeChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  typeChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Palette.border,
    backgroundColor: Palette.surface,
    ...Shadows.card,
  },
  typeChipText: {
    fontFamily: FontFamilies.regular,
    fontSize: 12,
    color: Palette.textPrimary,
  },
  counterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 6,
  },
  counterControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  counterBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: Palette.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  counterBtnText: {
    fontFamily: FontFamilies.regular,
    fontSize: 18,
    color: Palette.textPrimary,
    lineHeight: 20,
  },
  counterVal: {
    fontFamily: FontFamilies.regular,
    fontSize: 15,
    color: Palette.textPrimary,
    minWidth: 22,
    textAlign: 'center',
  },
  safetySheetRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
  },
});
