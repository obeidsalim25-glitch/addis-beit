export type HostPhotoCategory =
  | 'livingRoom'
  | 'bedroom'
  | 'kitchen'
  | 'fullBathroom'
  | 'additionalPhotos';

export type StoredPhotoCategory =
  | 'living_room'
  | 'bedroom'
  | 'full_bathroom'
  | 'kitchen'
  | 'additional';

const STORED_CATEGORY_BY_HOST_CATEGORY: Record<HostPhotoCategory, StoredPhotoCategory> = {
  livingRoom: 'living_room',
  bedroom: 'bedroom',
  kitchen: 'kitchen',
  fullBathroom: 'full_bathroom',
  additionalPhotos: 'additional',
};

const HOST_CATEGORY_BY_VALUE: Record<string, HostPhotoCategory> = {
  living_room: 'livingRoom',
  livingRoom: 'livingRoom',
  bedroom: 'bedroom',
  full_bathroom: 'fullBathroom',
  fullBathroom: 'fullBathroom',
  kitchen: 'kitchen',
  kitchenAndDining: 'kitchen',
  kitchenette: 'kitchen',
  diningArea: 'kitchen',
  additional: 'additionalPhotos',
  additional_photos: 'additionalPhotos',
  additionalPhotos: 'additionalPhotos',
};

export function toStoredPhotoCategory(category: HostPhotoCategory): StoredPhotoCategory {
  return STORED_CATEGORY_BY_HOST_CATEGORY[category];
}

function normalizePhotoReferences(reference: string): string[] {
  const withoutQuery = reference.split(/[?#]/, 1)[0] ?? reference;
  const bucketMarker = '/storage/v1/object/public/listing-photos/';
  const markerIndex = withoutQuery.indexOf(bucketMarker);
  const storagePath =
    markerIndex >= 0
      ? withoutQuery.slice(markerIndex + bucketMarker.length)
      : withoutQuery;

  return storagePath === withoutQuery ? [withoutQuery] : [withoutQuery, storagePath];
}

function photoReferencesMatch(left: string, right: string): boolean {
  const rightReferences = new Set(normalizePhotoReferences(right));
  return normalizePhotoReferences(left).some((reference) => rightReferences.has(reference));
}

function normalizePhotoCategory(value: unknown): HostPhotoCategory | null {
  return typeof value === 'string' ? HOST_CATEGORY_BY_VALUE[value] ?? null : null;
}

export function getPhotoCategoryForImage(
  photoCategories: unknown,
  photoUri: string,
): HostPhotoCategory | null {
  if (
    typeof photoCategories !== 'object' ||
    photoCategories === null ||
    Array.isArray(photoCategories)
  ) {
    return null;
  }

  for (const [key, value] of Object.entries(photoCategories)) {
    if (photoReferencesMatch(key, photoUri)) {
      const category = normalizePhotoCategory(value);
      if (category) return category;
    }

    const category = normalizePhotoCategory(key);
    if (
      category &&
      Array.isArray(value) &&
      value.some(
        (reference): reference is string =>
          typeof reference === 'string' && photoReferencesMatch(reference, photoUri),
      )
    ) {
      return category;
    }
  }

  return null;
}

export function mapStoredPhotoCategories(
  photos: string[],
  photoCategories: unknown,
): Record<string, HostPhotoCategory> {
  const mappedCategories: Record<string, HostPhotoCategory> = {};

  for (const photoUri of photos) {
    const category = getPhotoCategoryForImage(photoCategories, photoUri);
    if (category) mappedCategories[photoUri] = category;
  }

  return mappedCategories;
}
