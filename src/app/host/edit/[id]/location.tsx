import { type Href, useLocalSearchParams, useRouter } from 'expo-router';
import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PressableScale } from '@/components/AnimatedPrimitives';
import { AppMap } from '@/components/AppMap';
import { ShieldIcon } from '@/components/DetailIcons';
import { HostHeader } from '@/components/host/HostChrome';
import { SafeText as Text } from '@/components/SafeText';
import { FontFamilies, Palette, Radii, Shadows } from '@/constants/theme';
import { useHost } from '@/context/HostContext';
import { inferNeighborhoodFromAddress, NEIGHBORHOOD_LOCATIONS } from '@/data/apartments';
import { hapticSuccess } from '@/utils/haptics';
import { useMapScrollLock } from '@/hooks/useMapScrollLock';

export default function EditListingLocationScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { getListingById, updateListing } = useHost();
  const mapScrollLock = useMapScrollLock();
  const listing = getListingById(id ?? '');

  const returnToListing = () => {
    if (router.canGoBack()) {
      router.back();
      return;
    }

    router.replace(listing ? (`/host/edit/${listing.id}` as Href) : '/host');
  };

  if (!listing) {
    return (
      <View style={styles.root}>
        <HostHeader onBack={returnToListing} />
        <View style={styles.emptyWrap}>
          <Text style={styles.emptyText}>Listing not found.</Text>
        </View>
      </View>
    );
  }

  const neighborhood = inferNeighborhoodFromAddress(
    `${listing.address.street} ${listing.address.city}`
  );
  const mapLocation = NEIGHBORHOOD_LOCATIONS[neighborhood];

  const confirmLocation = () => {
    hapticSuccess();
    updateListing(listing.id, {
      address: { ...listing.address, pinConfirmed: true },
    });
    returnToListing();
  };

  return (
    <View style={styles.root}>
      <View style={styles.header}>
        <HostHeader onBack={returnToListing} />
      </View>

      <ScrollView
        scrollEnabled={mapScrollLock.scrollEnabled}
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}>
        <View style={styles.intro}>
          <Text accessibilityRole="header" style={styles.title}>
            Confirm location
          </Text>
          <Text style={styles.subtitle}>
            Check that the pin marks the right neighborhood for your home.
          </Text>
        </View>

        <View style={styles.mapFrame}>
          <AppMap
            latitude={mapLocation.latitude}
            longitude={mapLocation.longitude}
            title={`${listing.address.street || neighborhood}, ${listing.address.city}`}
            description={mapLocation.landmark.en}
            zoom={14}
            onGestureStart={mapScrollLock.onMapGestureStart}
            onGestureEnd={mapScrollLock.onMapGestureEnd}
            style={StyleSheet.absoluteFill}
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Location details</Text>
          <View style={styles.addressPanel}>
            <View style={styles.addressField}>
              <Text style={styles.fieldLabel}>City</Text>
              <Text style={styles.fieldValue}>{listing.address.city}</Text>
            </View>
            <View style={styles.addressDivider} />
            <View style={styles.addressField}>
              <Text style={styles.fieldLabel}>Country</Text>
              <Text style={styles.fieldValue}>{listing.address.country}</Text>
            </View>
          </View>
        </View>

        <View style={styles.privacyPanel}>
          <View
            accessible={false}
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
            style={styles.privacyIcon}>
            <ShieldIcon size={22} />
          </View>
          <View style={styles.privacyCopy}>
            <Text style={styles.privacyTitle}>Your exact address stays private</Text>
            <Text style={styles.privacyNote}>
              Guests see it only after their booking is confirmed.
            </Text>
          </View>
        </View>
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 24) }]}>
        <PressableScale
          accessibilityRole="button"
          onPress={confirmLocation}
          style={styles.confirmButton}>
          <Text style={styles.confirmButtonText}>Confirm location</Text>
        </PressableScale>
        <PressableScale
          accessibilityRole="button"
          onPress={returnToListing}
          style={styles.cancelButton}>
          <Text style={styles.cancelButtonText}>Cancel</Text>
        </PressableScale>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Palette.surface,
  },
  header: {
    width: '100%',
    maxWidth: 520,
    alignSelf: 'center',
    backgroundColor: Palette.surface,
  },
  scroll: {
    flex: 1,
  },
  content: {
    width: '100%',
    maxWidth: 520,
    alignSelf: 'center',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 20,
    gap: 24,
  },
  intro: {
    gap: 8,
  },
  title: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 24,
    lineHeight: 32,
    color: Palette.primary,
  },
  subtitle: {
    fontFamily: FontFamilies.regular,
    fontSize: 14,
    lineHeight: 21,
    color: Palette.textSecondary,
  },
  mapFrame: {
    width: '100%',
    aspectRatio: 1.5,
    minHeight: 208,
    borderRadius: Radii.card,
    overflow: 'hidden',
    backgroundColor: Palette.surface,
    position: 'relative',
    borderWidth: 1,
    borderColor: Palette.border,
    ...Shadows.card,
  },
  section: {
    gap: 10,
  },
  sectionTitle: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 16,
    lineHeight: 22,
    color: Palette.textPrimary,
  },
  addressPanel: {
    minHeight: 88,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Palette.surface,
    borderWidth: 1,
    borderColor: Palette.border,
    borderRadius: Radii.card,
    paddingHorizontal: 16,
    paddingVertical: 14,
    ...Shadows.card,
  },
  addressField: {
    flex: 1,
    minWidth: 0,
    gap: 6,
  },
  addressDivider: {
    width: 1,
    height: 40,
    backgroundColor: Palette.dividerLight,
    marginHorizontal: 16,
  },
  fieldLabel: {
    fontFamily: FontFamilies.regular,
    fontSize: 12,
    lineHeight: 18,
    color: Palette.textSecondary,
  },
  fieldValue: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 15,
    lineHeight: 22,
    color: Palette.textPrimary,
    flexShrink: 1,
  },
  privacyPanel: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    backgroundColor: Palette.primarySoft,
    borderRadius: Radii.card,
    padding: 16,
  },
  privacyIcon: {
    paddingTop: 1,
  },
  privacyCopy: {
    flex: 1,
    gap: 4,
  },
  privacyTitle: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 14,
    lineHeight: 20,
    color: Palette.primary,
  },
  privacyNote: {
    fontFamily: FontFamilies.regular,
    fontSize: 14,
    lineHeight: 21,
    color: Palette.textSecondary,
  },
  footer: {
    width: '100%',
    maxWidth: 520,
    alignSelf: 'center',
    paddingHorizontal: 20,
    paddingTop: 14,
    backgroundColor: Palette.surface,
    gap: 8,
    borderTopWidth: 1,
    borderTopColor: Palette.dividerLight,
  },
  confirmButton: {
    minHeight: 56,
    borderRadius: Radii.xs,
    backgroundColor: Palette.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmButtonText: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 16,
    color: Palette.textInverse,
  },
  cancelButton: {
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelButtonText: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 15,
    color: Palette.textPrimary,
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
});
