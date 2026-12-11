import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { type Href, useLocalSearchParams, useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PressableScale } from '@/components/AnimatedPrimitives';
import { HostHeader } from '@/components/host/HostChrome';
import { FontFamilies, Palette, Radii, Shadows } from '@/constants/theme';
import {
  HOST_PHOTO_CATALOG,
  type HostListingPhoto,
  resolveHostListingPhotos,
  useHost,
} from '@/context/HostContext';
import { hapticLight, hapticSuccess } from '@/utils/haptics';

interface PhotoCardItem {
  photo: HostListingPhoto;
  label: string;
  available: boolean;
}

function makeRows<T>(items: T[]): T[][] {
  return Array.from({ length: Math.ceil(items.length / 2) }, (_, index) =>
    items.slice(index * 2, index * 2 + 2)
  );
}

export default function EditListingPhotosScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { getListingById, updateListing } = useHost();
  const listing = getListingById(id ?? '');
  const returnToListing = () => {
    if (router.canGoBack()) {
      router.back();
      return;
    }

    router.replace(listing ? (`/host/edit/${listing.id}` as Href) : '/host');
  };
  const [busyAction, setBusyAction] = useState<'gallery' | 'camera' | null>(null);
  const [pickerError, setPickerError] = useState('');

  if (!listing) {
    return (
      <View style={styles.root}>
        <HostHeader onBack={returnToListing} />
        <View style={styles.emptyState}>
          <Text style={styles.emptyTitle}>Listing not found</Text>
          <Text style={styles.emptyText}>Go back and choose a listing to edit its photos.</Text>
        </View>
      </View>
    );
  }

  const photos = resolveHostListingPhotos(listing);
  const selectedKeys = new Set(listing.photoKeys);
  const selectedCards: PhotoCardItem[] = photos.map((photo) => ({
    photo,
    label:
      photo.kind === 'catalog'
        ? HOST_PHOTO_CATALOG.find((item) => item.key === photo.key)?.label ?? 'Listing photo'
        : 'Your photo',
    available: false,
  }));
  const availableCards: PhotoCardItem[] = HOST_PHOTO_CATALOG.filter(
    (item) => !selectedKeys.has(item.key)
  ).map((item) => ({
    photo: {
      id: `catalog:${item.key}`,
      kind: 'catalog',
      key: item.key,
      source: item.source,
    },
    label: item.label,
    available: true,
  }));
  const selectedRows = makeRows(selectedCards);
  const availableRows = makeRows(availableCards);

  const addPhotoUris = (uris: string[]) => {
    const currentUris = listing.photoUris ?? [];
    const nextUris = [...currentUris, ...uris.filter((uri) => !currentUris.includes(uri))];
    updateListing(listing.id, { photoUris: nextUris });
  };

  const chooseFromGallery = async () => {
    setPickerError('');
    setBusyAction('gallery');
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsMultipleSelection: true,
        orderedSelection: true,
        selectionLimit: 0,
        quality: 0.9,
      });

      if (!result.canceled) {
        addPhotoUris(result.assets.map((asset) => asset.uri));
        if (result.assets.length > 0) hapticSuccess();
      }
    } catch {
      setPickerError('Couldn’t open your gallery. Please try again.');
    } finally {
      setBusyAction(null);
    }
  };

  const useCamera = async () => {
    setPickerError('');
    setBusyAction('camera');
    try {
      if (Platform.OS !== 'web') {
        const permission = await ImagePicker.requestCameraPermissionsAsync();
        if (!permission.granted) {
          setPickerError('Allow camera access in your device settings to take a photo.');
          return;
        }
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ['images'],
        quality: 0.9,
      });

      if (!result.canceled && result.assets.length > 0) {
        addPhotoUris(result.assets.map((asset) => asset.uri));
        hapticSuccess();
      }
    } catch {
      setPickerError('Couldn’t open your camera. Please try again.');
    } finally {
      setBusyAction(null);
    }
  };

  const addCatalogPhoto = (key: Extract<HostListingPhoto, { kind: 'catalog' }>['key']) => {
    hapticLight();
    updateListing(listing.id, { photoKeys: [...listing.photoKeys, key] });
  };

  const setCoverPhoto = (photo: HostListingPhoto) => {
    hapticLight();
    if (photo.kind === 'catalog') {
      updateListing(listing.id, {
        photoKeys: [photo.key, ...listing.photoKeys.filter((key) => key !== photo.key)],
        photoOrder: [
          photo.id,
          ...(listing.photoOrder ?? []).filter((id) => id !== photo.id),
        ],
        coverPhotoUri: undefined,
      });
      return;
    }

    updateListing(listing.id, { coverPhotoUri: photo.uri });
  };

  const removePhoto = (photoId: string) => {
    if (photos.length <= 1) return;

    const remaining = photos.filter((photo) => photo.id !== photoId);
    const nextCover = remaining[0];
    updateListing(listing.id, {
      photoKeys: remaining.flatMap((photo) => (photo.kind === 'catalog' ? [photo.key] : [])),
      photoUris: remaining.flatMap((photo) => (photo.kind === 'upload' ? [photo.uri] : [])),
      coverPhotoUri: nextCover?.kind === 'upload' ? nextCover.uri : undefined,
    });
    hapticLight();
  };

  const renderPhotoGrid = (rows: PhotoCardItem[][], selected: boolean) => (
    <View style={styles.photoGrid}>
      {rows.map((row, rowIndex) => (
        <View key={`row-${rowIndex}`} style={styles.photoRow}>
          {row.map(({ photo, label, available }) => {
            const isCover = selected && photos[0]?.id === photo.id;
            const cannotRemoveLast = selected && photos.length <= 1;

            return (
              <View key={photo.id} style={styles.photoCard}>
                <View style={styles.photoImageWrap}>
                  <Image source={photo.source} style={styles.photoImage} contentFit="cover" />
                  {isCover ? (
                    <View style={styles.coverPill}>
                      <Text style={styles.coverPillText}>Cover photo</Text>
                    </View>
                  ) : null}
                </View>
                <Text style={styles.photoName} numberOfLines={2}>
                  {label}
                </Text>
                <View style={styles.photoActions}>
                  {selected ? (
                    <>
                      <View style={styles.photoActionCell}>
                        {isCover ? (
                          <View style={[styles.selectedCoverAction, styles.photoActionButton]}>
                            <Text style={styles.selectedCoverText}>Cover photo</Text>
                          </View>
                        ) : (
                          <PressableScale
                            accessibilityRole="button"
                            accessibilityLabel={`Set ${label} as the cover photo`}
                            onPress={() => setCoverPhoto(photo)}
                            style={[styles.setCoverAction, styles.photoActionButton]}>
                            <Text style={styles.setCoverText}>Set as cover</Text>
                          </PressableScale>
                        )}
                      </View>
                      <View style={styles.photoActionCell}>
                        <PressableScale
                          accessibilityRole="button"
                          accessibilityLabel={
                            cannotRemoveLast
                              ? 'At least one photo must remain'
                              : `Remove ${label} from your photo story`
                          }
                          disabled={cannotRemoveLast}
                          onPress={() => removePhoto(photo.id)}
                          style={[
                            styles.removeAction,
                            styles.photoActionButton,
                            cannotRemoveLast && styles.removeActionDisabled,
                          ]}>
                          <Text
                            style={[
                              styles.removeText,
                              cannotRemoveLast && styles.removeTextDisabled,
                            ]}>
                            {cannotRemoveLast ? 'Keep one photo' : 'Remove photo'}
                          </Text>
                        </PressableScale>
                      </View>
                    </>
                  ) : (
                    <View style={styles.photoActionCell}>
                      <PressableScale
                        accessibilityRole="button"
                        accessibilityLabel={`Add ${label} to your photo story`}
                        onPress={() =>
                          available && photo.kind === 'catalog' && addCatalogPhoto(photo.key)
                        }
                        style={[styles.addPhotoAction, styles.photoActionButton]}>
                        <Text style={styles.addPhotoText}>Add photo</Text>
                      </PressableScale>
                    </View>
                  )}
                </View>
              </View>
            );
          })}
          {row.length === 1 ? <View style={styles.emptyColumn} /> : null}
        </View>
      ))}
    </View>
  );

  return (
    <View style={styles.root}>
      <View style={styles.headerWrap}>
        <HostHeader onBack={returnToListing} />
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}>
        <View style={styles.intro}>
          <Text accessibilityRole="header" style={styles.title}>
            Photo story
          </Text>
          <Text style={styles.subtitle}>
            Show guests what makes your place feel like home.
          </Text>
          <Text style={styles.photoCount}>
            {photos.length} {photos.length === 1 ? 'photo' : 'photos'}
          </Text>
        </View>

        <View style={styles.actionSection}>
          <View style={styles.addActions}>
            <View style={styles.addActionCell}>
              <PressableScale
                accessibilityRole="button"
                disabled={busyAction !== null}
                onPress={chooseFromGallery}
                style={[styles.galleryButton, busyAction !== null && styles.actionDisabled]}>
                <Text style={styles.galleryButtonText}>
                  {busyAction === 'gallery' ? 'Opening gallery…' : 'Choose from gallery'}
                </Text>
              </PressableScale>
            </View>
            <View style={styles.addActionCell}>
              <PressableScale
                accessibilityRole="button"
                disabled={busyAction !== null}
                onPress={useCamera}
                style={[styles.cameraButton, busyAction !== null && styles.actionDisabled]}>
                <Text style={styles.cameraButtonText}>
                  {busyAction === 'camera' ? 'Opening camera…' : 'Use your camera'}
                </Text>
              </PressableScale>
            </View>
          </View>
          {pickerError ? (
            <Text accessibilityRole="alert" style={styles.errorText}>
              {pickerError}
            </Text>
          ) : null}
        </View>

        <View style={styles.photoSection}>
          <View style={styles.sectionHeading}>
            <Text style={styles.sectionTitle}>Your photos</Text>
            <Text style={styles.sectionHint}>Set a cover photo and remove any you don’t need.</Text>
          </View>
          {selectedRows.length > 0 ? (
            renderPhotoGrid(selectedRows, true)
          ) : (
            <View style={styles.emptyPhotos}>
              <Text style={styles.emptyTitle}>No photos yet</Text>
              <Text style={styles.emptyText}>
                Add a few photos so guests can picture their stay.
              </Text>
            </View>
          )}
        </View>

        {availableRows.length > 0 ? (
          <View style={styles.photoSection}>
            <View style={styles.sectionHeading}>
              <Text style={styles.sectionTitle}>More photos</Text>
              <Text style={styles.sectionHint}>Add any of these to your listing.</Text>
            </View>
            {renderPhotoGrid(availableRows, false)}
          </View>
        ) : null}
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 12) }]}>
        <PressableScale
          accessibilityRole="button"
          onPress={returnToListing}
          style={styles.doneButton}>
          <Text style={styles.doneButtonText}>Done</Text>
        </PressableScale>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Palette.background,
  },
  headerWrap: {
    zIndex: 2,
    backgroundColor: Palette.surface,
  },
  scroll: {
    flex: 1,
  },
  content: {
    width: '100%',
    maxWidth: 760,
    alignSelf: 'center',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 24,
    gap: 28,
  },
  intro: {
    gap: 8,
  },
  title: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 24,
    lineHeight: 32,
    color: Palette.textPrimary,
  },
  subtitle: {
    fontFamily: FontFamilies.regular,
    fontSize: 14,
    lineHeight: 21,
    color: Palette.textSecondary,
  },
  photoCount: {
    marginTop: 4,
    fontFamily: FontFamilies.medium,
    fontSize: 13,
    color: Palette.primary,
  },
  actionSection: {
    width: '100%',
    gap: 10,
  },
  addActions: {
    width: '100%',
    flexDirection: 'row',
    gap: 10,
  },
  addActionCell: {
    flex: 1,
    minWidth: 0,
  },
  galleryButton: {
    width: '100%',
    minHeight: 52,
    paddingHorizontal: 8,
    borderRadius: Radii.xs,
    backgroundColor: Palette.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  galleryButtonText: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 14,
    textAlign: 'center',
    color: Palette.textInverse,
  },
  cameraButton: {
    width: '100%',
    minHeight: 52,
    paddingHorizontal: 8,
    borderRadius: Radii.xs,
    borderWidth: 1,
    borderColor: Palette.primary,
    backgroundColor: Palette.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cameraButtonText: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 14,
    textAlign: 'center',
    color: Palette.primary,
  },
  actionDisabled: {
    opacity: 0.6,
  },
  errorText: {
    fontFamily: FontFamilies.medium,
    fontSize: 13,
    lineHeight: 19,
    color: '#A63B32',
  },
  photoSection: {
    gap: 14,
  },
  sectionHeading: {
    gap: 4,
  },
  sectionTitle: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 18,
    color: Palette.textPrimary,
  },
  sectionHint: {
    fontFamily: FontFamilies.regular,
    fontSize: 13,
    lineHeight: 19,
    color: Palette.textSecondary,
  },
  photoGrid: {
    gap: 12,
  },
  photoRow: {
    flexDirection: 'row',
    gap: 12,
  },
  photoCard: {
    flex: 1,
    minWidth: 0,
    padding: 8,
    gap: 10,
    borderWidth: 1,
    borderColor: Palette.border,
    borderRadius: 14,
    backgroundColor: Palette.surface,
    ...Shadows.card,
  },
  photoImageWrap: {
    height: 132,
    borderRadius: 9,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: Palette.surfaceMuted,
  },
  photoImage: {
    width: '100%',
    height: '100%',
  },
  coverPill: {
    position: 'absolute',
    top: 8,
    left: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: Radii.pill,
    backgroundColor: Palette.surface,
  },
  coverPillText: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 11,
    color: Palette.primary,
  },
  photoName: {
    minHeight: 34,
    fontFamily: FontFamilies.medium,
    fontSize: 13,
    lineHeight: 17,
    color: Palette.textPrimary,
  },
  photoActions: {
    flexDirection: 'column',
    gap: 8,
  },
  photoActionCell: {
    width: '100%',
  },
  photoActionButton: {
    width: '100%',
  },
  setCoverAction: {
    width: '100%',
    minHeight: 48,
    paddingHorizontal: 10,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: Palette.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  setCoverText: {
    fontFamily: FontFamilies.medium,
    fontSize: 13,
    textAlign: 'center',
    color: Palette.primary,
  },
  selectedCoverAction: {
    width: '100%',
    minHeight: 48,
    paddingHorizontal: 10,
    borderRadius: 9,
    backgroundColor: Palette.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectedCoverText: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 13,
    textAlign: 'center',
    color: Palette.primary,
  },
  removeAction: {
    width: '100%',
    minHeight: 48,
    paddingHorizontal: 10,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: '#E8D2D0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  removeActionDisabled: {
    borderColor: Palette.border,
    backgroundColor: Palette.surfaceMuted,
  },
  removeText: {
    fontFamily: FontFamilies.medium,
    fontSize: 13,
    textAlign: 'center',
    color: '#A63B32',
  },
  removeTextDisabled: {
    color: Palette.textSecondary,
  },
  addPhotoAction: {
    width: '100%',
    minHeight: 48,
    borderRadius: 9,
    backgroundColor: Palette.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addPhotoText: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 13,
    color: Palette.primary,
  },
  emptyColumn: {
    flex: 1,
  },
  emptyPhotos: {
    padding: 20,
    gap: 8,
    borderRadius: 14,
    backgroundColor: Palette.surfaceSubtle,
  },
  emptyTitle: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 16,
    color: Palette.textPrimary,
  },
  emptyText: {
    fontFamily: FontFamilies.regular,
    fontSize: 14,
    lineHeight: 21,
    color: Palette.textSecondary,
  },
  footer: {
    width: '100%',
    maxWidth: 760,
    alignSelf: 'center',
    paddingHorizontal: 20,
    paddingTop: 10,
    backgroundColor: Palette.surface,
    borderTopWidth: 1,
    borderTopColor: Palette.border,
  },
  doneButton: {
    minHeight: 50,
    borderRadius: Radii.xs,
    backgroundColor: Palette.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  doneButtonText: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 15,
    color: Palette.textInverse,
  },
  emptyState: {
    flex: 1,
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
});
