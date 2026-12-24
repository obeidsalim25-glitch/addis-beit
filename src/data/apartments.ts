import { type ImageProps } from 'expo-image';

import { type Language, type NeighborhoodKey } from '@/context/LanguageContext';
import type { ListingSafetyChecklist } from '@/lib/database.types';

export interface TourCategory {
  key: 'bedroom' | 'livingRoom' | 'kitchenette' | 'fullBathroom' | 'balcony';
  thumb: ImageProps['source'];
}

export interface TourSection {
  key:
    | 'bedroom'
    | 'livingRoom'
    | 'fullBathroom'
    | 'kitchen'
    | 'diningArea'
    | 'balcony'
    | 'exterior'
    | 'additionalPhotos';
  subtitle?: { en: string; ar: string };
  photos: ImageProps['source'][];
}

export interface ListingTextContent {
  sourceLanguage: Language;
  originalTitle: string;
  originalDescription: string;
  title: Record<Language, string | null>;
  description: Record<Language, string | null>;
}

export interface Apartment {
  id: string;
  ownerId?: string;
  listingText?: ListingTextContent;
  title: {
    en: string;
    ar: string;
  };
  fullTitle: {
    en: string;
    ar: string;
  };
  neighborhood: NeighborhoodKey;
  neighborhoodName?: string;
  latitude?: number;
  longitude?: number;
  hasSavedCoordinates?: boolean;
  address?: string;
  checkoutLocation: {
    en: string;
    ar: string;
  };
  pricePerNight: number;
  cleaningFee: number;
  bedrooms: number;
  beds: number;
  baths: number;
  guests: number;
  amenities?: string[];
  safety?: ListingSafetyChecklist;
  standardRules?: string[];
  selfCheckIn: boolean;
  utilitiesReady?: boolean;
  workReady?: boolean;
  image: ImageProps['source'];
  heroGallery: ImageProps['source'][];
  aboutSummary: {
    en: string;
    ar: string;
  };
  aboutFull: {
    en: string;
    ar: string;
  };
  sleepRooms: {
    bedroomImage: ImageProps['source'];
    bedroomDesc: { en: string; ar: string };
    livingImage: ImageProps['source'];
    livingDesc: { en: string; ar: string };
  };
  mapImage: ImageProps['source'];
  categories: ('relevant' | 'bole' | 'kazanchis')[];
}

export interface NeighborhoodLocationInfo {
  latitude: number;
  longitude: number;
  airportDistance: { en: string; ar: string };
  landmark: { en: string; ar: string };
}

export const NEIGHBORHOOD_LOCATIONS: Record<NeighborhoodKey, NeighborhoodLocationInfo> = {
  bole: {
    latitude: 8.9949,
    longitude: 38.7868,
    airportDistance: {
      en: '6 min drive (2.1 km) to Bole International Airport · Cafés nearby',
      ar: '6 دقائق بالسيارة (2.1 كم) من مطار بولي الدولي · بالقرب من المقاهي',
    },
    landmark: {
      en: 'Bole Medhanialem & Atlas',
      ar: 'بولي مدهانياليم وأطلس',
    },
  },
  fiyalBet: {
    latitude: 9.0097693,
    longitude: 38.8523111,
    airportDistance: {
      en: 'Fiyal Bet · Addis Ababa',
      ar: 'فيال بيت · أديس أبابا',
    },
    landmark: {
      en: 'Fiyal Bet',
      ar: 'فيال بيت',
    },
  },
  kazanchis: {
    latitude: 9.0185,
    longitude: 38.7618,
    airportDistance: {
      en: '14 min drive (5.4 km) to Bole International Airport · Near UN ECA',
      ar: '14 دقيقة بالسيارة (5.4 كم) من مطار بولي الدولي · قرب مقر اللجنة الاقتصادية',
    },
    landmark: {
      en: 'Kazanchis Diplomatic District',
      ar: 'الحي الدبلوماسي كازانشيس',
    },
  },
  cmc: {
    latitude: 9.0268,
    longitude: 38.8421,
    airportDistance: {
      en: '18 min drive (8.2 km) to Bole International Airport · Quiet compound',
      ar: '18 دقيقة بالسيارة (8.2 كم) من مطار بولي الدولي · مجمع هادئ',
    },
    landmark: {
      en: 'CMC Residential Area',
      ar: 'منطقة سي إم سي السكنية',
    },
  },
  oldAirport: {
    latitude: 8.9834,
    longitude: 38.7254,
    airportDistance: {
      en: '15 min drive (6.5 km) to Bole International Airport · Near Embassies',
      ar: '15 دقيقة بالسيارة (6.5 كم) من مطار بولي الدولي · قرب السفارات',
    },
    landmark: {
      en: 'Old Airport & ICS',
      ar: 'المطار القديم والحي الدبلوماسي',
    },
  },
};

export function inferNeighborhoodFromAddress(address: string): NeighborhoodKey {
  const normalizedAddress = address.toLowerCase().replace(/[\s_-]+/g, '');

  if (
    normalizedAddress.includes('fiyalbet') ||
    normalizedAddress.includes('feyelbet') ||
    normalizedAddress.includes('فيالبيت')
  ) {
    return 'fiyalBet';
  }
  if (normalizedAddress.includes('kazanchis')) return 'kazanchis';
  if (normalizedAddress.includes('cmc')) return 'cmc';
  if (normalizedAddress.includes('oldairport')) return 'oldAirport';
  return 'bole';
}

export const APARTMENT_IMAGES: Record<NeighborhoodKey, ImageProps['source']> = {
  bole: require('@/assets/images/apartments/bole.png'),
  fiyalBet: require('@/assets/images/tour/hero-1.png'),
  kazanchis: require('@/assets/images/apartments/kazanchis.png'),
  cmc: require('@/assets/images/apartments/cmc.png'),
  oldAirport: require('@/assets/images/apartments/old-airport.png'),
};

export const TOUR_IMAGES = {
  hero1: require('@/assets/images/tour/hero-1.png') as ImageProps['source'],
  bedroom1: require('@/assets/images/tour/bedroom-1.png') as ImageProps['source'],
  bedroom2: require('@/assets/images/tour/bedroom-2.png') as ImageProps['source'],
  bedroom3: require('@/assets/images/tour/bedroom-3.png') as ImageProps['source'],
  bedroom4: require('@/assets/images/tour/bedroom-4.png') as ImageProps['source'],
  living2: require('@/assets/images/tour/living-2.png') as ImageProps['source'],
  living3: require('@/assets/images/tour/living-3.png') as ImageProps['source'],
  living4: require('@/assets/images/tour/living-4.png') as ImageProps['source'],
  bath1: require('@/assets/images/tour/bath-1.png') as ImageProps['source'],
  bath2: require('@/assets/images/tour/bath-2.png') as ImageProps['source'],
  bath3: require('@/assets/images/tour/bath-3.png') as ImageProps['source'],
  bath4: require('@/assets/images/tour/bath-4.png') as ImageProps['source'],
  kitchen1: require('@/assets/images/tour/kitchen-1.png') as ImageProps['source'],
  kitchen2: require('@/assets/images/tour/kitchen-2.png') as ImageProps['source'],
  kitchen3: require('@/assets/images/tour/kitchen-3.png') as ImageProps['source'],
  kitchen4: require('@/assets/images/tour/kitchen-4.png') as ImageProps['source'],
  kitchen5: require('@/assets/images/tour/kitchen-5.png') as ImageProps['source'],
  kitchen6: require('@/assets/images/tour/kitchen-6.png') as ImageProps['source'],
  balcony1: require('@/assets/images/tour/balcony-1.png') as ImageProps['source'],
  dining1: require('@/assets/images/tour/dining-1.png') as ImageProps['source'],
  exterior1: require('@/assets/images/tour/exterior-1.png') as ImageProps['source'],
  extra1: require('@/assets/images/tour/extra-1.png') as ImageProps['source'],
  extra2: require('@/assets/images/tour/extra-2.png') as ImageProps['source'],
  extra3: require('@/assets/images/tour/extra-3.png') as ImageProps['source'],
  mapBole: require('@/assets/images/map-bole.png') as ImageProps['source'],
};

export const PHOTO_TOUR_THUMBNAILS: TourCategory[] = [
  { key: 'bedroom', thumb: TOUR_IMAGES.bedroom1 },
  { key: 'livingRoom', thumb: APARTMENT_IMAGES.bole },
  { key: 'kitchenette', thumb: TOUR_IMAGES.kitchen1 },
  { key: 'fullBathroom', thumb: TOUR_IMAGES.bath1 },
  { key: 'balcony', thumb: TOUR_IMAGES.balcony1 },
];

export const PHOTO_TOUR_SECTIONS: TourSection[] = [
  {
    key: 'bedroom',
    subtitle: { en: '1 queen bed', ar: 'سرير كوين 1' },
    photos: [
      TOUR_IMAGES.bedroom1,
      TOUR_IMAGES.bedroom2,
      TOUR_IMAGES.bedroom3,
      TOUR_IMAGES.bedroom4,
    ],
  },
  {
    key: 'livingRoom',
    subtitle: { en: 'Sofa', ar: 'أريكة' },
    photos: [
      APARTMENT_IMAGES.bole,
      TOUR_IMAGES.living2,
      TOUR_IMAGES.living3,
      TOUR_IMAGES.living4,
    ],
  },
  {
    key: 'fullBathroom',
    photos: [
      TOUR_IMAGES.bath1,
      TOUR_IMAGES.bath2,
      TOUR_IMAGES.bath3,
      TOUR_IMAGES.bath4,
    ],
  },
  {
    key: 'kitchen',
    subtitle: { en: 'Fully equipped kitchen', ar: 'مطبخ مجهز بالكامل' },
    photos: [
      TOUR_IMAGES.kitchen1,
      TOUR_IMAGES.kitchen2,
      TOUR_IMAGES.kitchen3,
      TOUR_IMAGES.kitchen4,
      TOUR_IMAGES.kitchen5,
      TOUR_IMAGES.kitchen6,
    ],
  },
  {
    key: 'diningArea',
    photos: [TOUR_IMAGES.dining1],
  },
  {
    key: 'balcony',
    photos: [TOUR_IMAGES.balcony1],
  },
  {
    key: 'exterior',
    photos: [TOUR_IMAGES.exterior1],
  },
  {
    key: 'additionalPhotos',
    photos: [TOUR_IMAGES.extra1, TOUR_IMAGES.extra2, TOUR_IMAGES.extra3],
  },
];

export const APARTMENTS: Apartment[] = [
  {
    id: 'bole-modern-suite',
    title: {
      en: 'Modern 2-Bedroom Suite',
      ar: 'جناح عصري من غرفتي نوم',
    },
    fullTitle: {
      en: 'Modern 2-Bedroom Suite near Bole Medhanialem',
      ar: 'جناح عصري من غرفتي نوم بالقرب من بولي مدهانياليم',
    },
    neighborhood: 'bole',
    checkoutLocation: {
      en: 'BOLE · ADDIS ABABA',
      ar: 'بولي · أديس أبابا',
    },
    pricePerNight: 55,
    cleaningFee: 10,
    bedrooms: 2,
    beds: 2,
    baths: 2,
    guests: 4,
    selfCheckIn: true,
    image: APARTMENT_IMAGES.bole,
    heroGallery: [
      APARTMENT_IMAGES.bole,
      TOUR_IMAGES.bedroom1,
      TOUR_IMAGES.kitchen1,
      TOUR_IMAGES.bath1,
      TOUR_IMAGES.balcony1,
    ],
    aboutSummary: {
      en: 'Settle into a bright, comfortable suite in the heart of Bole. Enjoy secure access, reliable utilities and room to unwind, just minutes from cafés, restaurants and Bole Medhanialem.',
      ar: 'استمتع بالإقامة في جناح مشرق ومريح في قلب بولي، مع دخول آمن وخدمات موثوقة ومساحة للاسترخاء على بُعد دقائق من المقاهي والمطاعم وبولي مدهانياليم.',
    },
    aboutFull: {
      en: "Settle into a bright, comfortable suite in the heart of Bole. Enjoy secure access, reliable utilities and room to unwind, just minutes from cafés, restaurants and Bole Medhanialem. Whether you're visiting Addis for work or a relaxing getaway, you'll have high-speed Wi-Fi, a fully equipped kitchen, and 24/7 support right at your fingertips.",
      ar: 'استمتع بالإقامة في جناح مشرق ومريح في قلب بولي، مع دخول آمن وخدمات موثوقة ومساحة للاسترخاء على بُعد دقائق من المقاهي والمطاعم وبولي مدهانياليم. سواء كانت زيارتك إلى أديس للعمل أو للاستجمام، ستحظى بواي فاي سريع ومطبخ مجهز بالكامل ودعم متواصل 24/7.',
    },
    sleepRooms: {
      bedroomImage: TOUR_IMAGES.bedroom1,
      bedroomDesc: { en: '1 queen bed', ar: 'سرير كوين 1' },
      livingImage: APARTMENT_IMAGES.bole,
      livingDesc: { en: '1 sofa', ar: 'أريكة 1' },
    },
    mapImage: TOUR_IMAGES.mapBole,
    amenities: [
      'Wi-Fi',
      'Fully equipped kitchen',
      'Secure access',
      'Reliable utilities',
      '24/7 support',
      'Hot water',
      'Bed linen',
      'Coffee maker',
      'Fridge',
      'TV',
      'Towels',
      'Hair dryer',
      'Air conditioning',
      'Microwave',
      'Cooking basics',
      'Dishes & cutlery',
      'Washing machine',
      'Hangers',
    ],
    categories: ['relevant', 'bole'],
  },
  {
    id: 'kazanchis-city-retreat',
    title: {
      en: 'Kazanchis City Retreat',
      ar: 'ملاذ كازانشيس العصري',
    },
    fullTitle: {
      en: 'Kazanchis City Retreat near ECA & Diplomatic District',
      ar: 'ملاذ كازانشيس العصري بالقرب من الحي الدبلوماسي',
    },
    neighborhood: 'kazanchis',
    checkoutLocation: {
      en: 'KAZANCHIS · ADDIS ABABA',
      ar: 'كازانشيس · أديس أبابا',
    },
    pricePerNight: 80,
    cleaningFee: 10,
    bedrooms: 2,
    beds: 2,
    baths: 2,
    guests: 4,
    selfCheckIn: true,
    image: APARTMENT_IMAGES.kazanchis,
    heroGallery: [
      APARTMENT_IMAGES.kazanchis,
      TOUR_IMAGES.bedroom1,
      TOUR_IMAGES.living2,
      TOUR_IMAGES.kitchen2,
      TOUR_IMAGES.bath2,
    ],
    aboutSummary: {
      en: 'Sun-drenched residence steps from the UN ECA headquarters and Kazanchis hotels. Designed for business travelers and families seeking calm, reliable comfort.',
      ar: 'شقة مشمسة على خطوات من مقر اللجنة الاقتصادية لأفريقيا وفنادق كازانشيس، مصممة لرحلات العمل والعائلات الباحثة عن الهدوء والراحة.',
    },
    aboutFull: {
      en: 'Sun-drenched residence steps from the UN ECA headquarters and Kazanchis hotels. Designed for business travelers and families seeking calm, reliable comfort. Includes backup generator power, reserve water tanks, high-speed fiber Wi-Fi, and 24/7 Addis Beit support.',
      ar: 'شقة مشمسة على خطوات من مقر اللجنة الاقتصادية لأفريقيا وفنادق كازانشيس، مصممة لرحلات العمل والعائلات الباحثة عن الهدوء والراحة. تشمل مولد كهرباء احتياطي وخزانات مياه وواي فاي سريع ودعم أديس بيت 24/7.',
    },
    sleepRooms: {
      bedroomImage: TOUR_IMAGES.bedroom1,
      bedroomDesc: { en: '1 queen bed', ar: 'سرير كوين 1' },
      livingImage: APARTMENT_IMAGES.kazanchis,
      livingDesc: { en: '1 sofa', ar: 'أريكة 1' },
    },
    mapImage: TOUR_IMAGES.mapBole,
    amenities: [
      'Backup generator',
      'Reserve water tanks',
      'High-speed fiber Wi-Fi',
      '24/7 Addis Beit support',
      'Hot water',
      'Bed linen',
      'Coffee maker',
      'Mini fridge',
      'TV',
      'Towels',
      'Hair dryer',
      'Air conditioning',
      'Microwave',
      'Cooking basics',
      'Dishes & cutlery',
      'Essentials',
      'Hangers',
      'Washing machine',
    ],
    categories: ['relevant', 'kazanchis', 'bole'],
  },
  {
    id: 'cmc-residence',
    title: {
      en: 'The CMC Residence',
      ar: 'إقامة سي إم سي',
    },
    fullTitle: {
      en: 'The CMC Residence — Spacious 3-Bedroom Family Home',
      ar: 'إقامة سي إم سي — منزل عائلي واسع من 3 غرف نوم',
    },
    neighborhood: 'cmc',
    checkoutLocation: {
      en: 'CMC · ADDIS ABABA',
      ar: 'سي إم سي · أديس أبابا',
    },
    pricePerNight: 110,
    cleaningFee: 10,
    bedrooms: 3,
    beds: 3,
    baths: 2,
    guests: 6,
    selfCheckIn: true,
    image: APARTMENT_IMAGES.cmc,
    heroGallery: [
      APARTMENT_IMAGES.cmc,
      TOUR_IMAGES.bedroom1,
      TOUR_IMAGES.dining1,
      TOUR_IMAGES.kitchen3,
      TOUR_IMAGES.bath3,
    ],
    aboutSummary: {
      en: 'Generous 3-bedroom residence in peaceful CMC with private balcony, modern kitchen, and dedicated workspace for longer stays in Addis Ababa.',
      ar: 'إقامة رحبة من 3 غرف نوم في حي سي إم سي الهادئ مع شرفة خاصة ومطبخ حديث ومساحة عمل مخصصة للإقامات الطويلة في أديس أبابا.',
    },
    aboutFull: {
      en: 'Generous 3-bedroom residence in peaceful CMC with private balcony, modern kitchen, and dedicated workspace for longer stays in Addis Ababa. Equipped with uninterrupted utilities, 24/7 compound security, and reserved parking.',
      ar: 'إقامة رحبة من 3 غرف نوم في حي سي إم سي الهادئ مع شرفة خاصة ومطبخ حديث ومساحة عمل مخصصة للإقامات الطويلة في أديس أبابا. مجهزة بخدمات متواصلة وحراسة أمنية 24/7 وموقف خاص.',
    },
    sleepRooms: {
      bedroomImage: TOUR_IMAGES.bedroom1,
      bedroomDesc: { en: '3 bedrooms', ar: '3 غرف نوم' },
      livingImage: APARTMENT_IMAGES.cmc,
      livingDesc: { en: '1 sofa', ar: 'أريكة 1' },
    },
    mapImage: TOUR_IMAGES.mapBole,
    amenities: [
      'Private balcony',
      'Modern kitchen',
      'Dedicated workspace',
      '24/7 security',
      'Reserved parking',
      'Hot water',
      'Bed linen',
      'Coffee maker',
      'Fridge',
      'TV',
      'Towels',
      'Hair dryer',
      'Air conditioning',
      'Microwave',
      'Cooking basics',
      'Dishes & cutlery',
      'Essentials',
      'Washing machine',
    ],
    categories: ['relevant', 'bole', 'kazanchis'],
  },
  {
    id: 'old-airport-garden',
    title: {
      en: 'Old Airport Garden Suite',
      ar: 'جناح حديقة المطار القديم',
    },
    fullTitle: {
      en: 'Old Airport Garden Suite near ICS & Embassies',
      ar: 'جناح حديقة المطار القديم بالقرب من السفارات',
    },
    neighborhood: 'oldAirport',
    checkoutLocation: {
      en: 'OLD AIRPORT · ADDIS ABABA',
      ar: 'المطار القديم · أديس أبابا',
    },
    pricePerNight: 40,
    cleaningFee: 10,
    bedrooms: 1,
    beds: 1,
    baths: 1,
    guests: 2,
    selfCheckIn: true,
    image: APARTMENT_IMAGES.oldAirport,
    heroGallery: [
      APARTMENT_IMAGES.oldAirport,
      TOUR_IMAGES.bedroom1,
      TOUR_IMAGES.extra1,
      TOUR_IMAGES.kitchen4,
      TOUR_IMAGES.bath4,
    ],
    aboutSummary: {
      en: 'Quiet, leafy 1-bedroom garden suite in Old Airport, ideal for solo guests and couples looking for privacy and quick access to diplomatic areas.',
      ar: 'جناح هادئ محاط بالحدائق من غرفة نوم واحدة في المطار القديم، مثالي للأفراد والأزواج الباحثين عن الخصوصية والقرب من المناطق الدبلوماسية.',
    },
    aboutFull: {
      en: 'Quiet, leafy 1-bedroom garden suite in Old Airport, ideal for solo guests and couples looking for privacy and quick access to diplomatic areas. Features keypad self check-in, reliable backup utilities, and a serene back garden.',
      ar: 'جناح هادئ محاط بالحدائق من غرفة نوم واحدة في المطار القديم، مثالي للأفراد والأزواج الباحثين عن الخصوصية والقرب من المناطق الدبلوماسية. يتميز بتسجيل دخول ذاتي وخدمات احتياطية موثوقة وحديقة خلفية هادئة.',
    },
    sleepRooms: {
      bedroomImage: TOUR_IMAGES.bedroom1,
      bedroomDesc: { en: '1 queen bed', ar: 'سرير كوين 1' },
      livingImage: APARTMENT_IMAGES.oldAirport,
      livingDesc: { en: '1 sofa', ar: 'أريكة 1' },
    },
    mapImage: TOUR_IMAGES.mapBole,
    amenities: [
      'Keypad self check-in',
      'Backup utilities',
      'Garden',
      'Hot water',
      'Bed linen',
      'Coffee maker',
      'Mini fridge',
      'TV',
      'Towels',
      'Hair dryer',
      'Microwave',
      'Cooking basics',
      'Dishes & cutlery',
      'Essentials',
      'Hangers',
    ],
    categories: ['relevant', 'bole', 'kazanchis'],
  },
  {
    id: 'bole-atlas-loft',
    title: {
      en: 'Bole Atlas Terrace Loft',
      ar: 'لوفت أطلس بولي مع شرفة',
    },
    fullTitle: {
      en: 'Bole Atlas Terrace Loft near Skylight & Cafés',
      ar: 'لوفت أطلس بولي مع شرفة بالقرب من المقاهي',
    },
    neighborhood: 'bole',
    checkoutLocation: {
      en: 'BOLE · ADDIS ABABA',
      ar: 'بولي · أديس أبابا',
    },
    pricePerNight: 75,
    cleaningFee: 10,
    bedrooms: 2,
    beds: 2,
    baths: 2,
    guests: 4,
    selfCheckIn: true,
    image: APARTMENT_IMAGES.bole,
    heroGallery: [
      APARTMENT_IMAGES.bole,
      TOUR_IMAGES.living2,
      TOUR_IMAGES.kitchen1,
      TOUR_IMAGES.bedroom2,
      TOUR_IMAGES.balcony1,
    ],
    aboutSummary: {
      en: 'Contemporary loft in Bole Atlas minutes from Bole International Airport, top coffee roasters, and restaurants.',
      ar: 'لوفت معاصر في منطقة أطلس بولي على بُعد دقائق من مطار بولي الدولي وأفضل المقاهي والمطاعم.',
    },
    aboutFull: {
      en: 'Contemporary loft in Bole Atlas minutes from Bole International Airport, top coffee roasters, and restaurants. Includes smart keypad entry, dedicated work desk, and backup power & water.',
      ar: 'لوفت معاصر في منطقة أطلس بولي على بُعد دقائق من مطار بولي الدولي وأفضل المقاهي والمطاعم. يشمل دخولاً ذكياً ومكتب عمل مخصصاً وكهرباء ومياه احتياطية.',
    },
    sleepRooms: {
      bedroomImage: TOUR_IMAGES.bedroom1,
      bedroomDesc: { en: '1 queen bed', ar: 'سرير كوين 1' },
      livingImage: APARTMENT_IMAGES.bole,
      livingDesc: { en: '1 sofa', ar: 'أريكة 1' },
    },
    mapImage: TOUR_IMAGES.mapBole,
    amenities: [
      'Smart keypad entry',
      'Dedicated work desk',
      'Backup power',
      'Backup water',
      'Wi-Fi',
      'Hot water',
      'Bed linen',
      'Coffee maker',
      'Fridge',
      'TV',
      'Towels',
      'Hair dryer',
      'Air conditioning',
      'Microwave',
      'Cooking basics',
      'Dishes & cutlery',
      'Essentials',
    ],
    categories: ['bole'],
  },
  {
    id: 'kazanchis-diplomatic',
    title: {
      en: 'Kazanchis Diplomatic Flat',
      ar: 'شقة الحي الدبلوماسي كازانشيس',
    },
    fullTitle: {
      en: 'Kazanchis Diplomatic Flat with City Skyline View',
      ar: 'شقة الحي الدبلوماسي كازانشيس بإطلالة على المدينة',
    },
    neighborhood: 'kazanchis',
    checkoutLocation: {
      en: 'KAZANCHIS · ADDIS ABABA',
      ar: 'كازانشيس · أديس أبابا',
    },
    pricePerNight: 95,
    cleaningFee: 10,
    bedrooms: 2,
    beds: 2,
    baths: 2,
    guests: 4,
    selfCheckIn: true,
    image: APARTMENT_IMAGES.kazanchis,
    heroGallery: [
      APARTMENT_IMAGES.kazanchis,
      TOUR_IMAGES.bedroom1,
      TOUR_IMAGES.bath1,
      TOUR_IMAGES.living3,
      TOUR_IMAGES.kitchen5,
    ],
    aboutSummary: {
      en: 'High-floor diplomatic apartment in Kazanchis with panoramic city views, 24/7 security guard, and high-speed Wi-Fi.',
      ar: 'شقة دبلوماسية في طابق مرتفع بكازانشيس بإطلالة بانورامية على المدينة وحراسة أمنية 24/7 وواي فاي سريع.',
    },
    aboutFull: {
      en: 'High-floor diplomatic apartment in Kazanchis with panoramic city views, 24/7 security guard, and high-speed Wi-Fi. Built for effortless business and diplomatic stays in Addis Ababa.',
      ar: 'شقة دبلوماسية في طابق مرتفع بكازانشيس بإطلالة بانورامية على المدينة وحراسة أمنية 24/7 وواي فاي سريع، مصممة لإقامات الأعمال والدبلوماسيين في أديس أبابا.',
    },
    sleepRooms: {
      bedroomImage: TOUR_IMAGES.bedroom1,
      bedroomDesc: { en: '1 queen bed', ar: 'سرير كوين 1' },
      livingImage: APARTMENT_IMAGES.kazanchis,
      livingDesc: { en: '1 sofa', ar: 'أريكة 1' },
    },
    mapImage: TOUR_IMAGES.mapBole,
    amenities: [
      'Panoramic city views',
      '24/7 security',
      'High-speed Wi-Fi',
      'Hot water',
      'Bed linen',
      'Coffee maker',
      'Fridge',
      'TV',
      'Towels',
      'Hair dryer',
      'Air conditioning',
      'Microwave',
      'Cooking basics',
      'Dishes & cutlery',
      'Essentials',
    ],
    categories: ['kazanchis'],
  },
];

export function findApartmentById(id: string | undefined): Apartment | undefined {
  return APARTMENTS.find((item) => item.id === id);
}

export function getApartmentById(id: string | undefined): Apartment {
  return findApartmentById(id) ?? APARTMENTS[0];
}

export function getApartmentsByCategory(
  category: 'relevant' | NeighborhoodKey,
  apartments: Apartment[] = APARTMENTS,
): Apartment[] {
  if (category === 'relevant') {
    return apartments.filter((item) => item.categories.includes('relevant'));
  }
  return apartments.filter((item) => item.neighborhood === category);
}
