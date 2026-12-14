import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import { PressableScale } from '@/components/AnimatedPrimitives';
import { HostAmenityIcon, HostHeader } from '@/components/host/HostChrome';
import { SafeText as Text } from '@/components/SafeText';
import { FontFamilies, Palette, Radii, Shadows } from '@/constants/theme';
import { AMENITY_SECTIONS, useHost } from '@/context/HostContext';
import { hapticLight, hapticSuccess } from '@/utils/haptics';

const ALL_AVAILABLE_AMENITIES = Array.from(
  new Set(AMENITY_SECTIONS.flatMap((section) => section.items))
);

export default function EditListingAmenitiesScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { getListingById, updateListing } = useHost();

  const listing = getListingById(id ?? '');
  const [mode, setMode] = useState<'overview' | 'add'>('overview');
  const [selected, setSelected] = useState<string[]>(listing?.amenities ?? []);

  const missingAmenities = useMemo(
    () => ALL_AVAILABLE_AMENITIES.filter((item) => !selected.includes(item)),
    [selected]
  );

  if (!listing) {
    return (
      <View style={styles.root}>
        <HostHeader onBack={() => router.back()} />
        <View style={styles.emptyWrap}>
          <Text style={styles.emptyText}>Listing not found.</Text>
        </View>
      </View>
    );
  }

  const toggleAmenity = (item: string) => {
    hapticLight();
    setSelected((prev) =>
      prev.includes(item) ? prev.filter((a) => a !== item) : [...prev, item]
    );
  };

  const handleSave = () => {
    hapticSuccess();
    updateListing(listing.id, { amenities: selected });
    router.back();
  };

  return (
    <View style={styles.root}>
      <HostHeader
        onBack={() => {
          if (mode === 'add') {
            hapticLight();
            setMode('overview');
            return;
          }
          router.back();
        }}
        rightSlot={
          mode === 'overview' ? (
            <PressableScale
              onPress={() => {
                hapticLight();
                setMode('add');
              }}
              style={styles.addHeaderBtn}>
              <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
                <Path
                  d="M12 5V19M5 12H19"
                  stroke={Palette.primary}
                  strokeWidth={2}
                  strokeLinecap="round"
                />
              </Svg>
              <Text style={styles.addHeaderText}>Add</Text>
            </PressableScale>
          ) : null
        }
      />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}>
        {mode === 'overview' ? (
          <View style={styles.section}>
            <Text style={styles.title}>What’s waiting for guests?</Text>
            <Text style={styles.subtitle}>
              Add the comforts you offer, or remove anything no longer available.
            </Text>

            <View style={styles.headingRow}>
              <Text style={styles.groupHeading}>Your amenities</Text>
              <Text style={styles.countText}>{selected.length} amenities</Text>
            </View>

            <View style={styles.listCard}>
              {selected.length === 0 ? (
                <Text style={styles.emptyInline}>
                  No amenities selected yet. Tap Add to choose comforts.
                </Text>
              ) : (
                selected.map((item, idx) => (
                  <React.Fragment key={item}>
                    {idx > 0 ? <View style={styles.divider} /> : null}
                    <View style={styles.amenityRow}>
                      <HostAmenityIcon name={item} size={20} />
                      <Text style={styles.rowLabel}>{item}</Text>
                      <PressableScale
                        onPress={() => toggleAmenity(item)}
                        style={styles.removeChip}>
                        <Text style={styles.removeChipText}>Remove</Text>
                      </PressableScale>
                    </View>
                  </React.Fragment>
                ))
              )}
            </View>
          </View>
        ) : (
          <View style={styles.section}>
            <Text style={styles.title}>Add amenities</Text>
            <Text style={styles.subtitle}>
              Tap any available comfort below to include it in your listing.
            </Text>

            {missingAmenities.length === 0 ? (
              <View style={styles.listCard}>
                <Text style={styles.emptyInline}>All available comforts are already added.</Text>
              </View>
            ) : (
              <View style={styles.listCard}>
                {missingAmenities.map((item, idx) => (
                  <React.Fragment key={item}>
                    {idx > 0 ? <View style={styles.divider} /> : null}
                    <PressableScale
                      onPress={() => toggleAmenity(item)}
                      style={styles.amenityRow}>
                      <HostAmenityIcon name={item} size={20} />
                      <Text style={styles.rowLabel}>{item}</Text>
                      <Text style={styles.addChipText}>+ Add</Text>
                    </PressableScale>
                  </React.Fragment>
                ))}
              </View>
            )}
          </View>
        )}
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 16) }]}>
        <PressableScale
          onPress={() => {
            if (mode === 'add') {
              hapticLight();
              setMode('overview');
              return;
            }
            handleSave();
          }}
          style={styles.saveBtn}>
          <Text style={styles.saveBtnText}>
            {mode === 'add' ? 'Back to selected' : 'Save amenities'}
          </Text>
        </PressableScale>
      </View>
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
    paddingHorizontal: 22,
    paddingTop: 12,
    paddingBottom: 28,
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
  headingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  groupHeading: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 16,
    color: Palette.textPrimary,
  },
  countText: {
    fontFamily: FontFamilies.medium,
    fontSize: 12,
    color: Palette.primary,
  },
  addHeaderBtn: {
    height: 38,
    paddingHorizontal: 14,
    borderRadius: Radii.pill,
    backgroundColor: Palette.primarySoft,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  addHeaderText: {
    fontFamily: FontFamilies.medium,
    fontSize: 13,
    color: Palette.primary,
  },
  listCard: {
    backgroundColor: Palette.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: Palette.border,
    paddingHorizontal: 16,
    paddingVertical: 6,
    ...Shadows.soft,
  },
  amenityRow: {
    minHeight: 54,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 8,
  },
  rowLabel: {
    flex: 1,
    fontFamily: FontFamilies.regular,
    fontSize: 14,
    color: Palette.textPrimary,
  },
  divider: {
    height: 1,
    backgroundColor: Palette.border,
  },
  removeChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: Radii.pill,
    backgroundColor: Palette.surfaceSubtle,
  },
  removeChipText: {
    fontFamily: FontFamilies.medium,
    fontSize: 12,
    color: Palette.textSecondary,
  },
  addChipText: {
    fontFamily: FontFamilies.medium,
    fontSize: 13,
    color: Palette.primary,
  },
  emptyInline: {
    fontFamily: FontFamilies.regular,
    fontSize: 14,
    color: Palette.textSecondary,
    paddingVertical: 16,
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
  footer: {
    backgroundColor: Palette.surface,
    borderTopWidth: 1,
    borderTopColor: Palette.border,
    paddingHorizontal: 24,
    paddingTop: 14,
  },
  saveBtn: {
    height: 54,
    borderRadius: Radii.xs,
    backgroundColor: Palette.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveBtnText: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 16,
    color: Palette.textInverse,
  },
});
