import { type NeighborhoodKey } from '@/context/LanguageContext';
import {
  APARTMENT_IMAGES,
  findApartmentById,
  inferNeighborhoodFromAddress,
  NEIGHBORHOOD_LOCATIONS,
  TOUR_IMAGES,
  type Apartment,
} from '@/data/apartments';
import { type ListingRow } from '@/lib/database.types';
import { supabase } from '@/lib/supabase';
import { normalizeStandardRules } from '@/utils/houseRules';

const NEIGHBORHOOD_LABELS: Record<NeighborhoodKey, { en: string; ar: string }> = {
  bole: { en: 'BOLE', ar: 'بولي' },
  fiyalBet: { en: 'FIYAL BET', ar: 'فيال بيت' },
  kazanchis: { en: 'KAZANCHIS', ar: 'كازانشيس' },
  cmc: { en: 'CMC', ar: 'سي إم سي' },
  oldAirport: { en: 'OLD AIRPORT', ar: 'المطار القديم' },
};

export const DEMO_LISTING_IDS: Record<string, string> = {
  'bole-modern-suite': '7c2d2000-0000-4000-8000-000000000001',
  'kazanchis-city-retreat': '7c2d2000-0000-4000-8000-000000000002',
  'cmc-residence': '7c2d2000-0000-4000-8000-000000000003',
  'old-airport-garden': '7c2d2000-0000-4000-8000-000000000004',
  'bole-atlas-loft': '7c2d2000-0000-4000-8000-000000000005',
  'kazanchis-diplomatic': '7c2d2000-0000-4000-8000-000000000006',
};

const ABOUT_SUMMARY_LENGTH = 140;

export function getListingLocationLabel(
  neighborhood: string | null,
  address: string | null,
): string {
  if (resolveNeighborhood(neighborhood, address) === 'fiyalBet') return 'Fiyal Bet';
  const streetAddress = address?.split(',')[0]?.trim();
  return streetAddress || neighborhood?.trim() || 'Addis Ababa';
}

function summarizeDescription(description: string): string {
  const characters = Array.from(description.trim());
  if (characters.length <= ABOUT_SUMMARY_LENGTH) return characters.join('');

  const wordBoundary = characters.lastIndexOf(' ', ABOUT_SUMMARY_LENGTH);
  const end = wordBoundary >= ABOUT_SUMMARY_LENGTH - 40
    ? wordBoundary
    : ABOUT_SUMMARY_LENGTH;
  return `${characters.slice(0, end).join('').trimEnd()}…`;
}

function resolveNeighborhood(value: string | null, address: string | null): NeighborhoodKey {
  const normalizedLocation = `${value ?? ''} ${address ?? ''}`
    .toLowerCase()
    .replace(/[\s_-]+/g, '');
  if (
    normalizedLocation.includes('fiyalbet') ||
    normalizedLocation.includes('feyelbet') ||
    normalizedLocation.includes('فيالبيت')
  ) {
    return 'fiyalBet';
  }

  const normalized = value?.toLowerCase().replace(/[\s_-]+/g, '');
  if (normalized === 'bole') return 'bole';
  if (normalized === 'kazanchis') return 'kazanchis';
  if (normalized === 'cmc') return 'cmc';
  if (normalized === 'oldairport') return 'oldAirport';
  return inferNeighborhoodFromAddress(`${value ?? ''} ${address ?? ''}`);
}

export function mapListingToApartment(listing: ListingRow): Apartment {
  const neighborhood = resolveNeighborhood(listing.neighborhood, listing.address);
  const location = NEIGHBORHOOD_LOCATIONS[neighborhood];
  const savedNeighborhood = listing.neighborhood?.trim();
  const savedAddress = listing.address?.trim();
  const savedStreetAddress = savedAddress?.split(',')[0]?.trim();
  const normalizedNeighborhood = savedNeighborhood?.toLowerCase().replace(/[\s_-]+/g, '');
  const hasKnownNeighborhood = ['bole', 'fiyalbet', 'kazanchis', 'cmc', 'oldairport'].includes(
    normalizedNeighborhood ?? '',
  );
  const displayLocation = savedStreetAddress || savedNeighborhood;
  const neighborhoodName =
    neighborhood === 'fiyalBet'
      ? undefined
      : savedStreetAddress || (hasKnownNeighborhood ? undefined : savedNeighborhood || undefined);
  const photos = listing.images
    .filter((url) => typeof url === 'string' && url.length > 0)
    .map((uri) => ({ uri }));
  const demoApartmentId = Object.entries(DEMO_LISTING_IDS).find(
    ([, listingId]) => listingId === listing.id,
  )?.[0];
  const demoApartment = demoApartmentId ? findApartmentById(demoApartmentId) : undefined;
  const matchingDemoApartment =
    demoApartment?.title.en === listing.title ? demoApartment : undefined;
  const demoGallery = demoApartment?.heroGallery;
  // Keep the existing gallery for legacy demo rows without uploaded images.
  const gallery = photos.length > 0
    ? photos
    : demoGallery?.length
      ? demoGallery
      : [APARTMENT_IMAGES[neighborhood]];
  const amenityNames = listing.amenities.map((amenity) => amenity.toLowerCase());
  const hasAmenity = (...terms: string[]) =>
    amenityNames.some((amenity) => terms.some((term) => amenity.includes(term)));
  const bedrooms = listing.bedrooms ?? 0;
  const beds = listing.beds ?? 0;
  const baths = listing.bathrooms ?? 0;
  const guests = listing.max_guests ?? 1;
  const description = listing.description.trim();
  const matchingDemoDescription =
    demoApartment?.aboutFull.en === description ? demoApartment : undefined;
  const sourceLanguage =
    listing.source_lang ??
    (/[\u0600-\u06FF]/u.test(`${listing.title} ${description}`) ? 'ar' : 'en');
  const titleTranslations = {
    en:
      listing.title_en?.trim() ||
      (sourceLanguage === 'en' ? listing.title.trim() : matchingDemoApartment?.title.en) ||
      null,
    ar:
      listing.title_ar?.trim() ||
      (sourceLanguage === 'ar' ? listing.title.trim() : matchingDemoApartment?.title.ar) ||
      null,
  };
  const descriptionTranslations = {
    en:
      listing.description_en?.trim() ||
      (sourceLanguage === 'en'
        ? description
        : matchingDemoDescription?.aboutFull.en) ||
      null,
    ar:
      listing.description_ar?.trim() ||
      (sourceLanguage === 'ar'
        ? description
        : matchingDemoDescription?.aboutFull.ar) ||
      null,
  };
  const listingText = {
    sourceLanguage,
    originalTitle: listing.title.trim(),
    originalDescription: description,
    title: titleTranslations,
    description: descriptionTranslations,
  };
  const titleEnglish = titleTranslations.en ?? titleTranslations.ar ?? listing.title;
  const titleArabic = titleTranslations.ar ?? titleTranslations.en ?? listing.title;
  const descriptionEnglish =
    descriptionTranslations.en ?? descriptionTranslations.ar ?? description;
  const descriptionArabic =
    descriptionTranslations.ar ?? descriptionTranslations.en ?? description;
  const address = savedAddress || savedNeighborhood || '';
  const checkoutLocation = neighborhood === 'fiyalBet'
    ? {
        en: `${NEIGHBORHOOD_LABELS.fiyalBet.en} · ADDIS ABABA`,
        ar: `${NEIGHBORHOOD_LABELS.fiyalBet.ar} · أديس أبابا`,
      }
    : hasKnownNeighborhood && !savedStreetAddress
    ? {
        en: `${NEIGHBORHOOD_LABELS[neighborhood].en} · ADDIS ABABA`,
        ar: `${NEIGHBORHOOD_LABELS[neighborhood].ar} · أديس أبابا`,
      }
    : {
        en: displayLocation ? `${displayLocation} · ADDIS ABABA` : 'ADDIS ABABA',
        ar: displayLocation ? `${displayLocation} · أديس أبابا` : 'أديس أبابا',
      };

  return {
    id: listing.id,
    ownerId: listing.owner_id,
    listingText,
    title: { en: titleEnglish, ar: titleArabic },
    fullTitle: {
      en: titleEnglish,
      ar: titleArabic,
    },
    neighborhood,
    neighborhoodName,
    latitude:
      listing.latitude !== null && listing.longitude !== null
        ? listing.latitude
        : location.latitude,
    longitude:
      listing.latitude !== null && listing.longitude !== null
        ? listing.longitude
        : location.longitude,
    hasSavedCoordinates:
      typeof listing.latitude === 'number' &&
      Number.isFinite(listing.latitude) &&
      typeof listing.longitude === 'number' &&
      Number.isFinite(listing.longitude),
    address,
    checkoutLocation,
    pricePerNight: Number(listing.nightly_rate),
    cleaningFee: 0,
    bedrooms,
    beds,
    baths,
    guests,
    amenities: listing.amenities,
    safety: listing.safety ?? {
      outdoorCameras: false,
      outdoorCameraDetails: '',
      noiseMonitor: false,
      weapons: false,
    },
    standardRules: normalizeStandardRules(listing.standard_rules),
    selfCheckIn: hasAmenity('keypad', 'self check-in'),
    utilitiesReady: hasAmenity('backup power', 'backup generator') && hasAmenity('water tank'),
    workReady: hasAmenity('workspace', 'work desk'),
    image: gallery[0],
    heroGallery: gallery,
    aboutSummary: {
      en:
        matchingDemoDescription?.aboutSummary.en ??
        summarizeDescription(descriptionEnglish),
      ar:
        matchingDemoDescription?.aboutSummary.ar ??
        summarizeDescription(descriptionArabic),
    },
    aboutFull: {
      en: descriptionEnglish,
      ar: descriptionArabic,
    },
    sleepRooms: {
      bedroomImage: gallery[0],
      bedroomDesc: {
        en: `${bedrooms} bedroom${bedrooms === 1 ? '' : 's'}`,
        ar: `${bedrooms} غرف نوم`,
      },
      livingImage: gallery[0],
      livingDesc: { en: `${beds} beds`, ar: `${beds} أسرّة` },
    },
    mapImage: TOUR_IMAGES.mapBole,
    categories: ['relevant'],
  };
}

export async function fetchActiveListings(): Promise<ListingRow[]> {
  const { data, error } = await supabase
    .from('listings')
    .select('*')
    .in('status', ['active', 'listed'])
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data;
}

export async function fetchActiveListingById(id: string): Promise<ListingRow | null> {
  const { data, error } = await supabase
    .from('listings')
    .select('*')
    .eq('id', id)
    .in('status', ['active', 'listed'])
    .maybeSingle();

  if (error) throw error;
  return data;
}

export async function fetchApartmentById(id: string): Promise<Apartment | undefined> {
  const listingId = DEMO_LISTING_IDS[id] ?? id;
  const listing = await fetchActiveListingById(listingId);
  return listing ? mapListingToApartment(listing) : findApartmentById(id);
}
