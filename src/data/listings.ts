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
  const gallery = photos.length > 0 ? photos : [APARTMENT_IMAGES[neighborhood]];
  const bedrooms = listing.bedrooms ?? 0;
  const beds = listing.beds ?? 0;
  const baths = listing.bathrooms ?? 0;
  const guests = listing.max_guests ?? 1;
  const description = listing.description.trim();
  const address = listing.address?.trim() || location.landmark.en;

  return {
    id: listing.id,
    ownerId: listing.owner_id,
    title: { en: listing.title, ar: listing.title },
    fullTitle: { en: listing.title, ar: listing.title },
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
    amenities: listing.amenities,
    selfCheckIn: false,
    image: gallery[0],
    heroGallery: gallery,
    aboutSummary: { en: description, ar: description },
    aboutFull: { en: description, ar: description },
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
    .eq('status', 'active')
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data;
}

export async function fetchActiveListingById(id: string): Promise<ListingRow | null> {
  const { data, error } = await supabase
    .from('listings')
    .select('*')
    .eq('id', id)
    .eq('status', 'active')
    .maybeSingle();

  if (error) throw error;
  return data;
}

export async function fetchApartmentById(id: string): Promise<Apartment | undefined> {
  const seededApartment = findApartmentById(id);
  if (seededApartment) return seededApartment;

  const listing = await fetchActiveListingById(id);
  return listing ? mapListingToApartment(listing) : undefined;
}
