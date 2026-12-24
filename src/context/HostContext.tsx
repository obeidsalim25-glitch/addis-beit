import AsyncStorage from '@react-native-async-storage/async-storage';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';

import { inferNeighborhoodFromAddress } from '@/data/apartments';
import { DEMO_LISTING_IDS } from '@/data/listings';
import { useAuth } from '@/context/AuthContext';
import type { ListingRow, ListingSafetyChecklist } from '@/lib/database.types';
import { createRealtimeChannel, supabase } from '@/lib/supabase';
import {
  mapStoredPhotoCategories,
  toStoredPhotoCategory,
  type HostPhotoCategory as PhotoCategory,
} from '@/utils/photoCategories';
import { normalizeStandardRules } from '@/utils/houseRules';

const HOST_STORAGE_KEY = '@addis_beit/host_state_v1';
const DEMO_LISTING_ID_SET = new Set(Object.values(DEMO_LISTING_IDS));

function normalizeListingsError(error: unknown): Error {
  if (error instanceof Error) return error;

  if (typeof error === 'object' && error !== null) {
    const errorFields = error as Record<string, unknown>;
    const details = [
      errorFields.message,
      typeof errorFields.code === 'string' ? `code: ${errorFields.code}` : null,
      typeof errorFields.details === 'string' ? errorFields.details : null,
      typeof errorFields.hint === 'string' ? `hint: ${errorFields.hint}` : null,
    ].filter((field): field is string => typeof field === 'string' && field.length > 0);

    if (details.length > 0) return new Error(details.join(' | '));
  }

  return new Error(String(error));
}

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
  latitude?: number;
  longitude?: number;
  pinConfirmed: boolean;
}

export const LOCATION_CONFIRMATION_ERROR =
  'Confirm your listing location on the map before publishing.';

export function isConfirmedListingLocation(
  address: HostListingAddress,
): address is HostListingAddress & { latitude: number; longitude: number } {
  const { latitude, longitude } = address;
  return (
    address.pinConfirmed &&
    typeof latitude === 'number' &&
    Number.isFinite(latitude) &&
    latitude >= -90 &&
    latitude <= 90 &&
    typeof longitude === 'number' &&
    Number.isFinite(longitude) &&
    longitude >= -180 &&
    longitude <= 180
  );
}

export type HostSafetyChecklist = ListingSafetyChecklist;

export interface HostVerificationStatus {
  identity: boolean;
  idCountry: string;
  idType: 'Passport' | 'Identity card' | 'Other' | '';
  phone: boolean;
  phoneCode: string;
  dob: boolean;
}

export type HostPhotoCategory = PhotoCategory;

export interface HostListing {
  id: string;
  status: 'in_progress' | 'pending_review' | 'active';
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
  photoCategories?: Record<string, HostPhotoCategory>;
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
  if (!isConfirmedListingLocation(draft.address)) {
    throw new Error(LOCATION_CONFIRMATION_ERROR);
  }

  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError) throw userError;
  if (!userData.user) throw new Error('Sign in before publishing a listing.');

  const streetAndCity = `${draft.address.street} ${draft.address.city}`;
  const inferredNeighborhood = inferNeighborhoodFromAddress(streetAndCity);
  const neighborhood = inferredNeighborhood;
  const coordinates = {
    latitude: draft.address.latitude,
    longitude: draft.address.longitude,
  };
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
    const imageUrls = new Array<string>(photos.length);
    const uploadPhoto = async (photo: HostListingPhoto, index: number) => {
      const response = await fetch(photo.uri);
      if (!response.ok && response.status !== 0) {
        throw new Error(`Could not read listing photo ${index + 1}.`);
      }
      const file = await response.arrayBuffer();
      if (file.byteLength === 0) {
        throw new Error(`Listing photo ${index + 1} is empty.`);
      }

      const extension = getImageFileExtension(photo.uri);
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

      return {
        path: data.path,
        url: supabase.storage.from('listing-photos').getPublicUrl(data.path).data.publicUrl,
      };
    };

    for (let batchStart = 0; batchStart < photos.length; batchStart += 4) {
      const batch = photos.slice(batchStart, batchStart + 4);
      const results = await Promise.allSettled(
        batch.map((photo, batchIndex) => uploadPhoto(photo, batchStart + batchIndex)),
      );
      let firstError: unknown;
      let batchFailed = false;

      results.forEach((result, batchIndex) => {
        if (result.status === 'fulfilled') {
          uploadedPaths.push(result.value.path);
          imageUrls[batchStart + batchIndex] = result.value.url;
        } else if (!batchFailed) {
          firstError = result.reason;
          batchFailed = true;
        }
      });

      if (batchFailed) {
        if (firstError instanceof Error) throw firstError;
        throw new Error(`Could not upload listing photos: ${String(firstError)}`);
      }
    }

    const { data, error } = await supabase
      .from('listings')
      .insert({
        owner_id: userData.user.id,
        status: 'pending_review',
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
        photo_categories: photos.reduce<Record<string, string>>((categories, photo, index) => {
          const category = draft.photoCategories?.[photo.uri];
          if (category) {
            categories[imageUrls[index]] = toStoredPhotoCategory(category);
          }
          return categories;
        }, {}),
        safety: { ...draft.safety },
        standard_rules: [...draft.standardRules],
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
    latitude: undefined,
    longitude: undefined,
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
  photoCategories: {},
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

export function normalizeHostListing(
  raw: Omit<Partial<HostListing>, 'status'> & { status?: string },
): HostListing {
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
    status:
      raw.status === 'active' || raw.status === 'published'
        ? 'active'
        : raw.status === 'pending_review'
          ? 'pending_review'
          : 'in_progress',
    photoUris: Array.isArray(raw.photoUris)
      ? raw.photoUris.filter((uri): uri is string => typeof uri === 'string')
      : [],
    photoOrder: Array.isArray(raw.photoOrder)
      ? raw.photoOrder.filter(
          (id): id is string => typeof id === 'string' && id.startsWith('upload:'),
        )
      : [],
    photoCategories: raw.photoCategories ?? {},
    standardRules: normalizeStandardRules(raw.standardRules),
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

function mapSupabaseListingToHostListing(
  row: ListingRow,
  cachedListing?: HostListing,
): HostListing {
  const nightlyRate = Number(row.nightly_rate);
  const weekendRate = Number(row.weekend_rate);
  const cachedAddress = cachedListing?.address;

  return normalizeHostListing({
    ...(cachedListing ?? {}),
    id: row.id,
    status:
      row.status === 'active' || row.status === 'listed'
        ? 'active'
        : row.status === 'pending_review'
          ? 'pending_review'
          : 'in_progress',
    createdAtLabel:
      cachedListing?.createdAtLabel ?? new Date(row.created_at).toLocaleDateString(),
    title: row.title,
    description: row.description,
    spaceType: row.property_type,
    address: {
      ...DEFAULT_DRAFT_LISTING.address,
      ...(cachedAddress ?? {}),
      street: cachedAddress?.street || row.address || '',
      city: 'Addis Ababa',
      latitude: row.latitude ?? cachedAddress?.latitude,
      longitude: row.longitude ?? cachedAddress?.longitude,
      pinConfirmed: row.latitude !== null && row.longitude !== null,
    },
    guests: row.max_guests,
    bedrooms: row.bedrooms,
    beds: row.beds,
    bathrooms: row.bathrooms,
    amenities: row.amenities,
    photoUris: row.images,
    photoOrder: row.images.map((uri) => `upload:${uri}`),
    photoCategories: mapStoredPhotoCategories(row.images, row.photo_categories),
    safety: { ...DEFAULT_DRAFT_LISTING.safety, ...(row.safety ?? {}) },
    standardRules: normalizeStandardRules(row.standard_rules),
    coverPhotoUri: row.images[0],
    nightlyRate,
    weekendRateEnabled: weekendRate > 0 && weekendRate !== nightlyRate,
    weekendPercent:
      nightlyRate > 0 ? Math.round(((weekendRate - nightlyRate) / nightlyRate) * 100) : 0,
  });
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
  listingsLoading: boolean;
  listingsError: Error | null;
  reloadListings: () => Promise<void>;
  draft: HostListing;
  updateDraft: (patch: Partial<HostListing>) => void;
  resetDraft: () => void;
  loadListingIntoDraft: (listing: HostListing) => void;
  publishDraft: () => Promise<HostListing>;
  updateListing: (id: string, patch: Partial<HostListing>) => void;
  deleteListing: (id: string) => Promise<void>;
  getListingById: (id: string) => HostListing | undefined;
}

const HostContext = createContext<HostContextValue | null>(null);

export function HostProvider({ children }: { children: React.ReactNode }) {
  const { session, loading: authLoading } = useAuth();
  const user = session?.user;
  const userId = user?.id;
  const [listings, setListings] = useState<HostListing[]>([]);
  const [cachedListings, setCachedListings] = useState<HostListing[]>([]);
  const cachedListingsRef = useRef<HostListing[]>([]);
  const [listingsRefreshing, setListingsRefreshing] = useState(false);
  const [listingsError, setListingsError] = useState<Error | null>(null);
  const [listingsResolvedUserId, setListingsResolvedUserId] = useState<string | null>(null);
  const [listingsFetched, setListingsFetched] = useState(false);
  const [draft, setDraft] = useState<HostListing>(DEFAULT_DRAFT_LISTING);
  const [hydrated, setHydrated] = useState(false);
  const listingsLoading =
    authLoading ||
    listingsRefreshing ||
    Boolean(userId && listingsResolvedUserId !== userId);

  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(HOST_STORAGE_KEY)
      .then((raw) => {
        if (!active) return;
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<PersistedHostState>;
          if (Array.isArray(parsed.listings)) {
            const cached = parsed.listings
              .filter((item) => item.id !== 'host-bole-retreat')
              .map((item) => normalizeHostListing(item));
            cachedListingsRef.current = cached;
            setCachedListings(cached);
          }
          if (parsed.draft && typeof parsed.draft === 'object') {
            setDraft(normalizeHostListing(parsed.draft));
          }
        }
      })
      .catch((error: unknown) => {
        console.error('Could not load host state from local storage.', error);
      })
      .finally(() => {
        if (active) setHydrated(true);
      });
    return () => {
      active = false;
    };
  }, []);

  const fetchOwnedListings = useCallback(async (ownerId: string) => {
    const { data, error } = await supabase
      .from('listings')
      .select(
        'id,owner_id,title,description,neighborhood,address,latitude,longitude,property_type,bedrooms,beds,bathrooms,max_guests,amenities,images,photo_categories,safety,standard_rules,nightly_rate,weekend_rate,currency,status,created_at,updated_at',
      )
      .eq('owner_id', ownerId)
      .order('created_at', { ascending: false });

    if (error) throw error;

    const cachedById = new Map(cachedListingsRef.current.map((item) => [item.id, item]));
    return data
      .filter((row) => !DEMO_LISTING_ID_SET.has(row.id))
      .map((row) => mapSupabaseListingToHostListing(row, cachedById.get(row.id)));
  }, []);

  const reloadListings = useCallback(async () => {
    if (authLoading) return;

    const ownerId = userId;
    if (!ownerId) {
      setListings([]);
      setListingsError(null);
      setListingsFetched(false);
      setListingsResolvedUserId(null);
      return;
    }

    setListingsRefreshing(true);
    setListingsError(null);
    try {
      const loadedListings = await fetchOwnedListings(ownerId);
      setListings(loadedListings);
      cachedListingsRef.current = loadedListings;
      setCachedListings(loadedListings);
      setListingsFetched(true);
      setListingsResolvedUserId(ownerId);
    } catch (error) {
      const normalizedError = normalizeListingsError(error);
      console.error('Could not load listings owned by the signed-in user.', error);
      setListings([]);
      setListingsError(normalizedError);
      setListingsFetched(false);
      setListingsResolvedUserId(ownerId);
    } finally {
      setListingsRefreshing(false);
    }
  }, [authLoading, fetchOwnedListings, userId]);

  useEffect(() => {
    if (!hydrated || authLoading) return;
    if (!userId) return;

    let active = true;
    fetchOwnedListings(userId)
      .then((loadedListings) => {
        if (!active) return;
        setListings(loadedListings);
        cachedListingsRef.current = loadedListings;
        setCachedListings(loadedListings);
        setListingsFetched(true);
        setListingsError(null);
        setListingsResolvedUserId(userId);
      })
      .catch((error: unknown) => {
        if (!active) return;
        const normalizedError = normalizeListingsError(error);
        console.error('Could not load listings owned by the signed-in user.', error);
        setListings([]);
        setListingsError(normalizedError);
        setListingsFetched(false);
        setListingsResolvedUserId(userId);
      });

    return () => {
      active = false;
    };
  }, [authLoading, fetchOwnedListings, hydrated, userId]);

  useEffect(() => {
    if (!hydrated || authLoading || !userId) return;

    const ownerId = userId;
    let isActive = true;
    const channel = createRealtimeChannel(`host-listings-${ownerId}`)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'listings',
          filter: `owner_id=eq.${ownerId}`,
        },
        () => {
          if (!isActive) return;
          void reloadListings();
        },
      )
      .subscribe((status, cause) => {
        if (!isActive) return;
        const causeMessage = cause == null ? '' : normalizeListingsError(cause).message;
        if (
          status === 'CHANNEL_ERROR' ||
          status === 'TIMED_OUT' ||
          status === 'CLOSED' ||
          /socket closed:\s*1006/i.test(causeMessage)
        ) {
          console.warn(
            'Unable to subscribe to host listing updates.',
            cause ?? new Error(`Realtime subscription status: ${status}`),
          );
        }
      });

    return () => {
      isActive = false;
      void supabase.removeChannel(channel).catch((cause: unknown) => {
        console.warn('Unable to unsubscribe from host listing updates.', cause);
      });
    };
  }, [authLoading, hydrated, reloadListings, userId]);

  useEffect(() => {
    if (!hydrated) return;
    const listingsToPersist = listingsFetched ? listings : cachedListings;
    AsyncStorage.setItem(
      HOST_STORAGE_KEY,
      JSON.stringify({ listings: listingsToPersist, draft }),
    ).catch((error: unknown) => {
      console.error('Could not save host state to local storage.', error);
    });
  }, [cachedListings, draft, hydrated, listings, listingsFetched]);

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
      status: 'pending_review',
      createdAtLabel: 'Today',
      title: published.title,
      description: published.description,
      photoUris: published.images,
      photoOrder: published.images.map((uri) => `upload:${uri}`),
      photoCategories: photos.reduce<Record<string, HostPhotoCategory>>(
        (categories, photo, index) => {
          const category = draft.photoCategories?.[photo.uri];
          if (category) categories[published.images[index]] = category;
          return categories;
        },
        {},
      ),
      coverPhotoUri: published.images[0],
    };
    setListings((prev) => [newListing, ...prev.filter((item) => item.id !== newListing.id)]);
    const nextCachedListings = [
      newListing,
      ...cachedListingsRef.current.filter((item) => item.id !== newListing.id),
    ];
    cachedListingsRef.current = nextCachedListings;
    setCachedListings(nextCachedListings);
    setListingsFetched(true);
    setDraft(DEFAULT_DRAFT_LISTING);
    return newListing;
  }, [draft]);

  const updateListing = useCallback((id: string, patch: Partial<HostListing>) => {
    setListings((prev) => prev.map((item) => (item.id === id ? { ...item, ...patch } : item)));
    const nextCachedListings = cachedListingsRef.current.map((item) =>
      item.id === id ? { ...item, ...patch } : item,
    );
    cachedListingsRef.current = nextCachedListings;
    setCachedListings(nextCachedListings);
  }, []);

  const deleteListing = useCallback(async (id: string) => {
    if (!DEMO_LISTING_ID_SET.has(id)) {
      const ownerId = userId;
      if (!ownerId) throw new Error('Sign in before deleting a listing.');

      const { data, error } = await supabase
        .from('listings')
        .delete()
        .eq('id', id)
        .eq('owner_id', ownerId)
        .select('id')
        .maybeSingle();

      if (error) throw normalizeListingsError(error);
      if (!data) {
        throw new Error('The listing was not found or could not be deleted.');
      }
    }

    setListings((prev) => prev.filter((item) => item.id !== id));
    const nextCachedListings = cachedListingsRef.current.filter((item) => item.id !== id);
    cachedListingsRef.current = nextCachedListings;
    setCachedListings(nextCachedListings);
  }, [userId]);

  const getListingById = useCallback(
    (id: string) => listings.find((item) => item.id === id),
    [listings]
  );

  return (
    <HostContext.Provider
      value={{
        listings,
        listingsLoading,
        listingsError,
        reloadListings,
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
