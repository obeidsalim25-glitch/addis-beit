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

const NEIGHBORHOOD_LABELS: Record<NeighborhoodKey, { en: string; ar: string }> = {
  bole: { en: 'BOLE', ar: 'بولي' },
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
const MIN_DEMO_AMENITY_COUNT = 15;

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
  // Seeded demo rows can predate the amenity migration.
  const demoAmenities =
    listing.amenities.length < MIN_DEMO_AMENITY_COUNT ? demoApartment?.amenities : undefined;
  const gallery =
    photos.length > 0
      ? photos
      : demoGallery?.length
        ? demoGallery
        : [APARTMENT_IMAGES[neighborhood]];
  const bedrooms = listing.bedrooms ?? 0;
  const beds = listing.beds ?? 0;
  const baths = listing.bathrooms ?? 0;
  const guests = listing.max_guests ?? 1;
  const description = listing.description.trim();
  const matchingDemoDescription =
    demoApartment?.aboutFull.en === description ? demoApartment : undefined;
  const descriptionSummary = summarizeDescription(description);
  const address = listing.address?.trim() || location.landmark.en;

  return {
    id: listing.id,
    ownerId: listing.owner_id,
    title: { en: listing.title, ar: matchingDemoApartment?.title.ar ?? listing.title },
    fullTitle: {
      en: listing.title,
      ar: matchingDemoApartment?.fullTitle.ar ?? listing.title,
    },
    neighborhood,
    address,
    checkoutLocation: {
      en: `${NEIGHBORHOOD_LABELS[neighborhood].en} · ADDIS ABABA`,
      ar: `${NEIGHBORHOOD_LABELS[neighborhood].ar} · أديس أبابا`,
    },
    pricePerNight: Number(listing.nightly_rate),
    cleaningFee: 0,
    bedrooms,
    beds,
    baths,
    guests,
    amenities: demoAmenities ?? listing.amenities,
    selfCheckIn: false,
    image: gallery[0],
    heroGallery: gallery,
    aboutSummary: {
      en: descriptionSummary,
      ar: matchingDemoDescription?.aboutSummary.ar ?? descriptionSummary,
    },
    aboutFull: {
      en: description,
      ar: matchingDemoDescription?.aboutFull.ar ?? description,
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
