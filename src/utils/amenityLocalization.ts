export type AmenityTranslationKey =
  | 'cityView'
  | 'hotWater'
  | 'washer'
  | 'essentials'
  | 'tv'
  | 'iron'
  | 'bedLinen'
  | 'hangers'
  | 'doorLock'
  | 'cctv'
  | 'wifi'
  | 'workspace'
  | 'fridge'
  | 'miniFridge'
  | 'coffeeMaker'
  | 'balcony'
  | 'backGarden'
  | 'airConditioning'
  | 'fullyEquippedKitchen'
  | 'secureAccess'
  | 'reliableUtilities'
  | 'support'
  | 'addisBeitSupport'
  | 'towels'
  | 'hairDryer'
  | 'microwave'
  | 'cookingBasics'
  | 'dishesCutlery'
  | 'backupGenerator'
  | 'reserveWaterTanks'
  | 'securityGuard'
  | 'reservedParking'
  | 'privateBalcony'
  | 'modernKitchen'
  | 'keypadCheckIn'
  | 'backupUtilities'
  | 'smartKeypadEntry'
  | 'backupPower'
  | 'backupWater'
  | 'garden';

export type AmenityTranslations = Record<AmenityTranslationKey, string>;

const AMENITY_TRANSLATION_KEYS: Record<string, AmenityTranslationKey> = {
  'panoramic city views': 'cityView',
  'wi-fi': 'wifi',
  wifi: 'wifi',
  'high-speed wi-fi': 'wifi',
  'high-speed fiber wi-fi': 'wifi',
  'fully equipped kitchen': 'fullyEquippedKitchen',
  'secure access': 'secureAccess',
  'reliable utilities': 'reliableUtilities',
  '24/7 support': 'support',
  '24/7 addis beit support': 'addisBeitSupport',
  'hot water': 'hotWater',
  'bed linen': 'bedLinen',
  'coffee maker': 'coffeeMaker',
  fridge: 'fridge',
  'mini fridge': 'miniFridge',
  tv: 'tv',
  towels: 'towels',
  'hair dryer': 'hairDryer',
  'air conditioning': 'airConditioning',
  microwave: 'microwave',
  'cooking basics': 'cookingBasics',
  'dishes & cutlery': 'dishesCutlery',
  essentials: 'essentials',
  hangers: 'hangers',
  'washing machine': 'washer',
  'backup generator': 'backupGenerator',
  'reserve water tanks': 'reserveWaterTanks',
  'private balcony': 'privateBalcony',
  'modern kitchen': 'modernKitchen',
  'dedicated workspace': 'workspace',
  'dedicated work desk': 'workspace',
  '24/7 security': 'securityGuard',
  '24/7 security guard': 'securityGuard',
  'reserved parking': 'reservedParking',
  'keypad self check-in': 'keypadCheckIn',
  'backup utilities': 'backupUtilities',
  garden: 'garden',
  'smart keypad entry': 'smartKeypadEntry',
  'backup power': 'backupPower',
  'backup water': 'backupWater',
};

export function localizeAmenityLabel(
  label: string,
  translations: AmenityTranslations,
): string {
  const key = AMENITY_TRANSLATION_KEYS[label.trim().toLowerCase()];
  return key ? translations[key] : label;
}
