import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';

import {
  inferNeighborhoodFromAddress,
  NEIGHBORHOOD_LOCATIONS,
} from '@/data/apartments';
import { supabase } from '@/lib/supabase';

const HOST_STORAGE_KEY = '@addis_beit/host_state_v1';

export interface HostAddisSpecs {
  backupPower: boolean;
  waterTank: boolean;
  wifiMbps: number;
  workDesk: boolean;
  blackoutCurtains: boolean;
  elevatorFloor: string;
}

export interface HostStayAddOn {
  enabled: boolean;
  priceUsd: number;
}

export interface HostStayAddOns {
  airportPickup: HostStayAddOn;
  earlyCheckIn: HostStayAddOn;
  lateCheckOut: HostStayAddOn;
  midStayClean: HostStayAddOn;
}

export interface HostListingAddress {
  country: string;
  street: string;
  apt: string;
  city: string;
  postalCode: string;
  pinConfirmed: boolean;
}

export interface HostSafetyChecklist {
  outdoorCameras: boolean;
  outdoorCameraDetails: string;
  noiseMonitor: boolean;
  weapons: boolean;
}

export interface HostVerificationStatus {
  identity: boolean;
  idCountry: string;
  idType: 'Passport' | 'Identity card' | 'Other' | '';
  phone: boolean;
  phoneCode: string;
  dob: boolean;
}

export interface HostListing {
  id: string;
  status: 'in_progress' | 'published';
  createdAtLabel: string;
  title: string;
  description: string;
  spaceType: string;
  stayType: string;
  highlights: string[];
  address: HostListingAddress;
  guests: number;
  bedrooms: number;
  beds: number;
  bathrooms: number;
  amenities: string[];
  addisSpecs: HostAddisSpecs;
  photoUris?: string[];
  photoOrder?: string[];
  coverPhotoUri?: string;
  bookingSetting: 'review_first_5' | 'instant';
  availabilityStatus: 'open' | 'full';
  availableFrom?: string;
  nightlyRate: number;
  weekendRateEnabled: boolean;
  weekendPercent: number;
  weeklyDiscountEnabled: boolean;
  weeklyDiscountPercent: number;
  monthlyDiscountEnabled: boolean;
  monthlyDiscountPercent: number;
  stayAddOns: HostStayAddOns;
  safety: HostSafetyChecklist;
  standardRules: string[];
  additionalRules: string;
  verification: HostVerificationStatus;
}

export type HostListingPhoto = {
  id: string;
  kind: 'upload';
  uri: string;
  source: { uri: string };
};

export function resolveHostListingPhotos(
  listing: Pick<HostListing, 'photoUris' | 'photoOrder' | 'coverPhotoUri'>
): HostListingPhoto[] {
  const uploadedPhotos: HostListingPhoto[] = (listing.photoUris ?? []).map((uri) => ({
    id: `upload:${uri}`,
    kind: 'upload',
    uri,
    source: { uri },
  }));
  const photos = listing.photoOrder?.length
    ? [
        ...listing.photoOrder.flatMap((id) => {
          const photo = uploadedPhotos.find((item) => item.id === id);
          return photo ? [photo] : [];
        }),
        ...uploadedPhotos.filter((photo) => !listing.photoOrder?.includes(photo.id)),
      ]
    : uploadedPhotos;

  if (!listing.coverPhotoUri) return photos;

  const coverIndex = photos.findIndex((photo) => photo.uri === listing.coverPhotoUri);
  if (coverIndex <= 0) return photos;

  return [photos[coverIndex], ...photos.slice(0, coverIndex), ...photos.slice(coverIndex + 1)];
}

function getImageFileExtension(uri: string): string {
  const extension = uri.split(/[?#]/, 1)[0].split('.').pop()?.toLowerCase();
  return extension && /^(jpe?g|png|webp|heic|avif)$/.test(extension) ? extension : 'jpg';
}

function getImageContentType(extension: string): string {
  if (extension === 'png') return 'image/png';
  if (extension === 'webp') return 'image/webp';
  if (extension === 'heic') return 'image/heic';
  if (extension === 'avif') return 'image/avif';
  return 'image/jpeg';
}

async function publishListingToSupabase(
  draft: HostListing,
  photos: HostListingPhoto[],
): Promise<{ id: string; images: string[]; title: string; description: string }> {
  if (photos.length === 0) throw new Error('Choose at least one listing photo.');
  if (draft.nightlyRate <= 0) throw new Error('Set a nightly rate before publishing.');
  if (draft.guests <= 0) throw new Error('Set the maximum guest count before publishing.');
  if (!draft.address.street.trim() || !draft.address.city.trim()) {
    throw new Error('Enter your listing street and city before publishing.');
  }
  if (!draft.address.pinConfirmed) {
    throw new Error('Confirm your listing location on the map before publishing.');
  }

  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError) throw userError;
  if (!userData.user) throw new Error('Sign in before publishing a listing.');

  const neighborhood = inferNeighborhoodFromAddress(
    `${draft.address.street} ${draft.address.city}`,
  );
  const coordinates = NEIGHBORHOOD_LOCATIONS[neighborhood];
  const streetAddress = [
    draft.address.street,
    draft.address.apt,
    draft.address.city,
    draft.address.postalCode,
  ]
    .map((part) => part.trim())
    .filter(Boolean)
    .join(', ');
  const address = [streetAddress, draft.address.country.trim()]
    .filter(Boolean)
    .join(', ');
  const title =
    draft.title.trim() ||
    `Furnished ${draft.spaceType.toLowerCase()} in ${draft.address.city || 'Addis Ababa'}`;
  const description =
    draft.description.trim() ||
    'A calm, well-equipped stay in Addis Ababa ready to welcome guests.';
  const weekendRate = draft.weekendRateEnabled
    ? Math.round(draft.nightlyRate * (1 + draft.weekendPercent / 100))
    : draft.nightlyRate;
  const amenities = new Set(draft.amenities);
  if (draft.addisSpecs.backupPower) amenities.add('Backup power');
  if (draft.addisSpecs.waterTank) amenities.add('Water tank');
  if (
    draft.addisSpecs.wifiMbps > 0 &&
    ![...amenities].some((amenity) => /wi-?fi/i.test(amenity))
  ) {
    amenities.add(`Wi-Fi (${draft.addisSpecs.wifiMbps} Mbps)`);
  }
  if (draft.addisSpecs.workDesk) amenities.add('Dedicated workspace');
  if (draft.addisSpecs.blackoutCurtains) amenities.add('Blackout curtains');
  if (draft.addisSpecs.elevatorFloor.trim()) {
    amenities.add(`Elevator access (floor ${draft.addisSpecs.elevatorFloor.trim()})`);
  }
  const uploadedPaths: string[] = [];

  try {
    const imageUrls: string[] = [];
    for (const [index, photo] of photos.entries()) {
      const uri = photo.uri;
      const response = await fetch(uri);
      if (!response.ok && response.status !== 0) {
        throw new Error(`Could not read listing photo ${index + 1}.`);
      }
      const file = await response.arrayBuffer();
      if (file.byteLength === 0) {
        throw new Error(`Listing photo ${index + 1} is empty.`);
      }

      const extension = getImageFileExtension(uri);
      const path = `${userData.user.id}/${Date.now()}-${index}-${Math.random()
        .toString(36)
        .slice(2, 10)}.${extension}`;
      const { data, error } = await supabase.storage
        .from('listing-photos')
        .upload(path, file, {
          cacheControl: '3600',
          contentType: getImageContentType(extension),
          upsert: false,
        });
      if (error) throw error;

      uploadedPaths.push(data.path);
      imageUrls.push(
        supabase.storage.from('listing-photos').getPublicUrl(data.path).data.publicUrl,
      );
    }

    const { data, error } = await supabase
      .from('listings')
      .insert({
        owner_id: userData.user.id,
        status: 'active',
        title,
        description,
        neighborhood,
        address: address || 'Addis Ababa, Ethiopia',
        latitude: coordinates.latitude,
        longitude: coordinates.longitude,
        property_type: draft.spaceType,
        bedrooms: draft.bedrooms,
        beds: draft.beds,
        bathrooms: draft.bathrooms,
        max_guests: draft.guests,
        amenities: [...amenities],
        nightly_rate: draft.nightlyRate,
        weekend_rate: weekendRate,
        currency: 'USD',
        images: imageUrls,
      })
      .select('id')
      .single();

    if (error) throw error;
    return { id: data.id, images: imageUrls, title, description };
  } catch (error) {
    if (uploadedPaths.length > 0) {
      const { error: cleanupError } = await supabase.storage
        .from('listing-photos')
        .remove(uploadedPaths);
      if (cleanupError) {
        console.error('Could not remove listing photos after publish failed.', cleanupError);
      }
    }
    throw error;
  }
}

export const DEFAULT_DRAFT_LISTING: HostListing = {
  id: 'draft',
  status: 'in_progress',
  createdAtLabel: '',
  title: '',
  description: '',
  spaceType: 'House',
  stayType: 'The whole place',
  highlights: [],
  address: {
    country: 'Ethiopia',
    street: '',
    apt: '',
    city: '',
    postalCode: '',
    pinConfirmed: false,
  },
  guests: 0,
  bedrooms: 0,
  beds: 0,
  bathrooms: 0,
  amenities: [],
  addisSpecs: {
    backupPower: false,
    waterTank: false,
    wifiMbps: 0,
    workDesk: false,
    blackoutCurtains: false,
    elevatorFloor: '',
  },
  photoUris: [],
  bookingSetting: 'review_first_5',
  availabilityStatus: 'open',
  nightlyRate: 0,
  weekendRateEnabled: false,
  weekendPercent: 0,
  weeklyDiscountEnabled: false,
  weeklyDiscountPercent: 0,
  monthlyDiscountEnabled: false,
  monthlyDiscountPercent: 0,
  stayAddOns: {
    airportPickup: { enabled: false, priceUsd: 20 },
    earlyCheckIn: { enabled: false, priceUsd: 15 },
    lateCheckOut: { enabled: false, priceUsd: 15 },
    midStayClean: { enabled: false, priceUsd: 18 },
  },
  safety: {
    outdoorCameras: false,
    outdoorCameraDetails: '',
    noiseMonitor: false,
    weapons: false,
  },
  standardRules: ['No smoking', 'No parties or events'],
  additionalRules: '',
  verification: {
    identity: false,
    idCountry: 'Ethiopia',
    idType: '',
    phone: false,
    phoneCode: '',
    dob: true,
  },
};

export const AMENITY_SECTIONS: { title: string; items: string[] }[] = [
  {
    title: 'Everyday comforts',
    items: [
      'Hot water',
      'Bed linen',
      'Coffee maker',
      'Mini fridge',
      'Wi-Fi',
      'Fridge',
      'TV',
      'Towels',
      'Hair dryer',
      'Air conditioning',
      'Microwave',
      'Cooking basics',
      'Dishes & cutlery',
    ],
  },
  {
    title: 'Thoughtful extras',
    items: [
      'Essentials',
      'Hangers',
      'Washing machine',
      'Iron',
      'Kitchen',
      'Private entrance',
      'Luggage storage',
    ],
  },
  {
    title: 'A little more to love',
    items: [
      'Workspace',
      'EV charger',
      'Gym',
      'Skyline views',
      'Free parking',
      'Pool',
      'Balcony',
    ],
  },
  {
    title: 'Safety & access',
    items: [
      'Lock on every door',
      'Outdoor security cameras',
      'Smoke alarm',
      'First aid kit',
      'Fire extinguisher',
      'Carbon monoxide alarm',
    ],
  },
];

export interface ReadinessCheckItem {
  key: string;
  label: string;
  done: boolean;
  href: string;
}

export interface ListingReadiness {
  readyCount: number;
  total: number;
  checks: ReadinessCheckItem[];
  firstMissingHref: string | null;
}

export function normalizeHostListing(raw: Partial<HostListing>): HostListing {
  const availabilityStatus = raw.availabilityStatus === 'full' ? 'full' : 'open';
  const availableFrom =
    availabilityStatus === 'full' &&
    typeof raw.availableFrom === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(raw.availableFrom)
      ? raw.availableFrom
      : undefined;

  return {
    ...DEFAULT_DRAFT_LISTING,
    ...raw,
    photoUris: Array.isArray(raw.photoUris)
      ? raw.photoUris.filter((uri): uri is string => typeof uri === 'string')
      : [],
    photoOrder: Array.isArray(raw.photoOrder)
      ? raw.photoOrder.filter(
          (id): id is string => typeof id === 'string' && id.startsWith('upload:'),
        )
      : [],
    coverPhotoUri: typeof raw.coverPhotoUri === 'string' ? raw.coverPhotoUri : undefined,
    availabilityStatus,
    availableFrom,
    address: { ...DEFAULT_DRAFT_LISTING.address, ...(raw.address ?? {}) },
    addisSpecs: { ...DEFAULT_DRAFT_LISTING.addisSpecs, ...(raw.addisSpecs ?? {}) },
    stayAddOns: {
      airportPickup: {
        ...DEFAULT_DRAFT_LISTING.stayAddOns.airportPickup,
        ...(raw.stayAddOns?.airportPickup ?? {}),
      },
      earlyCheckIn: {
        ...DEFAULT_DRAFT_LISTING.stayAddOns.earlyCheckIn,
        ...(raw.stayAddOns?.earlyCheckIn ?? {}),
      },
      lateCheckOut: {
        ...DEFAULT_DRAFT_LISTING.stayAddOns.lateCheckOut,
        ...(raw.stayAddOns?.lateCheckOut ?? {}),
      },
      midStayClean: {
        ...DEFAULT_DRAFT_LISTING.stayAddOns.midStayClean,
        ...(raw.stayAddOns?.midStayClean ?? {}),
      },
    },
    safety: { ...DEFAULT_DRAFT_LISTING.safety, ...(raw.safety ?? {}) },
    verification: { ...DEFAULT_DRAFT_LISTING.verification, ...(raw.verification ?? {}) },
  };
}

export function computeListingReadiness(listing: HostListing): ListingReadiness {
  const photoCount = listing.photoUris?.length ?? 0;
  const hasFivePhotos = photoCount >= 5;
  const hasCover = photoCount >= 1;
  const hasPin = Boolean(listing.address?.pinConfirmed);
  const hasPowerOrWifi =
    (Boolean(listing.addisSpecs?.backupPower) || listing.amenities?.includes('Wi-Fi')) &&
    (listing.addisSpecs?.wifiMbps ?? 0) > 0;
  const hasRate = (listing.nightlyRate ?? 0) > 0;
  const hasRules =
    (listing.standardRules?.length ?? 0) > 0 ||
    (listing.additionalRules?.trim().length ?? 0) > 0;

  const checks: ReadinessCheckItem[] = [
    { key: 'photos', label: '5+ photos', done: hasFivePhotos, href: '/host/create/showcase?step=2' },
    { key: 'cover', label: 'Cover set', done: hasCover, href: '/host/create/showcase?step=2' },
    { key: 'pin', label: 'Neighborhood pin', done: hasPin, href: '/host/create/basics?step=3' },
    {
      key: 'powerWifi',
      label: 'Backup power / Wi-Fi',
      done: hasPowerOrWifi,
      href: '/host/create/showcase?step=1',
    },
    {
      key: 'rate',
      label: 'Nightly rate',
      done: hasRate,
      href: '/host/create/pricing-publish?step=2',
    },
    {
      key: 'rules',
      label: 'House rules',
      done: hasRules,
      href: '/host/create/pricing-publish?step=3',
    },
  ];

  const readyCount = checks.filter((c) => c.done).length;
  const firstMissing = checks.find((c) => !c.done);

  return {
    readyCount,
    total: 6,
    checks,
    firstMissingHref: firstMissing ? firstMissing.href : null,
  };
}

interface PersistedHostState {
  listings: HostListing[];
  draft: HostListing;
}

interface HostContextValue {
  listings: HostListing[];
  draft: HostListing;
  updateDraft: (patch: Partial<HostListing>) => void;
  resetDraft: () => void;
  loadListingIntoDraft: (listing: HostListing) => void;
  publishDraft: () => Promise<HostListing>;
  updateListing: (id: string, patch: Partial<HostListing>) => void;
  deleteListing: (id: string) => void;
  getListingById: (id: string) => HostListing | undefined;
}

const HostContext = createContext<HostContextValue | null>(null);

export function HostProvider({ children }: { children: React.ReactNode }) {
  const [listings, setListings] = useState<HostListing[]>([]);
  const [draft, setDraft] = useState<HostListing>(DEFAULT_DRAFT_LISTING);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(HOST_STORAGE_KEY)
      .then((raw) => {
        if (!active) return;
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<PersistedHostState>;
          if (Array.isArray(parsed.listings)) {
            setListings(
              parsed.listings
                .filter((item) => item.id !== 'host-bole-retreat')
                .map((item) => normalizeHostListing(item)),
            );
          }
          if (parsed.draft && typeof parsed.draft === 'object') {
            setDraft(normalizeHostListing(parsed.draft));
          }
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setHydrated(true);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    AsyncStorage.setItem(HOST_STORAGE_KEY, JSON.stringify({ listings, draft })).catch(() => {});
  }, [listings, draft, hydrated]);

  const updateDraft = useCallback((patch: Partial<HostListing>) => {
    setDraft((prev) => ({ ...prev, ...patch }));
  }, []);

  const resetDraft = useCallback(() => {
    setDraft(DEFAULT_DRAFT_LISTING);
  }, []);

  const loadListingIntoDraft = useCallback((listing: HostListing) => {
    setDraft(normalizeHostListing(listing));
  }, []);

  const publishDraft = useCallback(async () => {
    const photos = resolveHostListingPhotos(draft);
    const published = await publishListingToSupabase(draft, photos);
    const newListing: HostListing = {
      ...draft,
      id: published.id,
      status: 'published',
      createdAtLabel: 'Today',
      title: published.title,
      description: published.description,
      photoUris: published.images,
      photoOrder: published.images.map((uri) => `upload:${uri}`),
      coverPhotoUri: published.images[0],
    };
    setListings((prev) => [newListing, ...prev]);
    setDraft(DEFAULT_DRAFT_LISTING);
    return newListing;
  }, [draft]);

  const updateListing = useCallback((id: string, patch: Partial<HostListing>) => {
    setListings((prev) => prev.map((item) => (item.id === id ? { ...item, ...patch } : item)));
  }, []);

  const deleteListing = useCallback((id: string) => {
    setListings((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const getListingById = useCallback(
    (id: string) => listings.find((item) => item.id === id),
    [listings]
  );

  return (
    <HostContext.Provider
      value={{
        listings,
        draft,
        updateDraft,
        resetDraft,
        loadListingIntoDraft,
        publishDraft,
        updateListing,
        deleteListing,
        getListingById,
      }}>
      {children}
    </HostContext.Provider>
  );
}

export function useHost() {
  const ctx = useContext(HostContext);
  if (!ctx) throw new Error('useHost must be used within a HostProvider');
  return ctx;
}
