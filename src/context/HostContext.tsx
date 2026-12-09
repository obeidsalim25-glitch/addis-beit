import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { type ImageProps } from 'expo-image';

import { APARTMENT_IMAGES, TOUR_IMAGES } from '@/data/apartments';

const HOST_STORAGE_KEY = '@addis_beit/host_state_v1';

export type HostPhotoKey =
  | 'hero1'
  | 'living2'
  | 'living3'
  | 'living4'
  | 'bedroom1'
  | 'bedroom2'
  | 'kitchen1'
  | 'kitchen2'
  | 'bath1'
  | 'balcony1'
  | 'dining1'
  | 'bole'
  | 'cmc'
  | 'kazanchis'
  | 'oldAirport';

export const HOST_PHOTO_CATALOG: { key: HostPhotoKey; label: string; source: ImageProps['source'] }[] = [
  { key: 'bole', label: 'Living room', source: APARTMENT_IMAGES.bole },
  { key: 'bedroom1', label: 'Primary bedroom', source: TOUR_IMAGES.bedroom1 },
  { key: 'kitchen1', label: 'Kitchen & counter', source: TOUR_IMAGES.kitchen1 },
  { key: 'bath1', label: 'Full bathroom', source: TOUR_IMAGES.bath1 },
  { key: 'balcony1', label: 'Balcony view', source: TOUR_IMAGES.balcony1 },
  { key: 'dining1', label: 'Dining area', source: TOUR_IMAGES.dining1 },
  { key: 'living2', label: 'Lounge seating', source: TOUR_IMAGES.living2 },
  { key: 'bedroom2', label: 'Second bedroom', source: TOUR_IMAGES.bedroom2 },
  { key: 'hero1', label: 'Main suite view', source: TOUR_IMAGES.hero1 },
  { key: 'kazanchis', label: 'Bright living space', source: APARTMENT_IMAGES.kazanchis },
  { key: 'cmc', label: 'Quiet terrace room', source: APARTMENT_IMAGES.cmc },
  { key: 'oldAirport', label: 'Modern dining & den', source: APARTMENT_IMAGES.oldAirport },
];

export function resolveHostPhotoSource(key: HostPhotoKey): ImageProps['source'] {
  const found = HOST_PHOTO_CATALOG.find((item) => item.key === key);
  return found ? found.source : APARTMENT_IMAGES.bole;
}

export type HostPhotoRoomTag =
  | 'Living room'
  | 'Bedroom'
  | 'Kitchen'
  | 'Bathroom'
  | 'Balcony'
  | 'Building';

export const HOST_PHOTO_ROOM_TAGS: HostPhotoRoomTag[] = [
  'Living room',
  'Bedroom',
  'Kitchen',
  'Bathroom',
  'Balcony',
  'Building',
];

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
  photoKeys: HostPhotoKey[];
  photoUris?: string[];
  coverPhotoUri?: string;
  photoTags: Partial<Record<HostPhotoKey, HostPhotoRoomTag>>;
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

export type HostListingPhoto =
  | { id: string; kind: 'catalog'; key: HostPhotoKey; source: ImageProps['source'] }
  | { id: string; kind: 'upload'; uri: string; source: ImageProps['source'] };

export function resolveHostListingPhotos(
  listing: Pick<HostListing, 'photoKeys' | 'photoUris' | 'coverPhotoUri'>
): HostListingPhoto[] {
  const catalogPhotos: HostListingPhoto[] = listing.photoKeys.map((key) => ({
    id: `catalog:${key}`,
    kind: 'catalog',
    key,
    source: resolveHostPhotoSource(key),
  }));
  const uploadedPhotos: HostListingPhoto[] = (listing.photoUris ?? []).map((uri) => ({
    id: `upload:${uri}`,
    kind: 'upload',
    uri,
    source: { uri },
  }));
  const photos = [...catalogPhotos, ...uploadedPhotos];

  if (!listing.coverPhotoUri) return photos;

  const coverIndex = photos.findIndex(
    (photo) => photo.kind === 'upload' && photo.uri === listing.coverPhotoUri
  );
  if (coverIndex <= 0) return photos;

  return [photos[coverIndex], ...photos.slice(0, coverIndex), ...photos.slice(coverIndex + 1)];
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
  photoKeys: [],
  photoUris: [],
  photoTags: {},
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
    coverPhotoUri: typeof raw.coverPhotoUri === 'string' ? raw.coverPhotoUri : undefined,
    availabilityStatus,
    availableFrom,
    address: { ...DEFAULT_DRAFT_LISTING.address, ...(raw.address ?? {}) },
    addisSpecs: { ...DEFAULT_DRAFT_LISTING.addisSpecs, ...(raw.addisSpecs ?? {}) },
    photoTags: { ...DEFAULT_DRAFT_LISTING.photoTags, ...(raw.photoTags ?? {}) },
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
  const photoCount = (listing.photoKeys?.length ?? 0) + (listing.photoUris?.length ?? 0);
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
  publishDraft: () => HostListing;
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

  const publishDraft = useCallback(() => {
    const newListing: HostListing = {
      ...draft,
      id: `host-${Date.now()}`,
      status: 'published',
      createdAtLabel: 'Today',
      title: draft.title.trim() || `Furnished ${draft.spaceType.toLowerCase()} in ${draft.address.city || 'Addis Ababa'}`,
      description:
        draft.description.trim() ||
        'A calm, well-equipped stay in Addis Ababa ready to welcome guests.',
      photoKeys: draft.photoKeys.length >= 5 ? draft.photoKeys : ['bole', 'bedroom1', 'kitchen1', 'bath1', 'balcony1'],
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
