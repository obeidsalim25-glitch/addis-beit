import AsyncStorage from '@react-native-async-storage/async-storage';

export type ListingReviewRating = 1 | 2 | 3 | 4 | 5;

export interface ListingReview {
  id: string;
  rating: ListingReviewRating;
  comment: string;
  createdAt: string;
}

function isListingReview(value: unknown): value is ListingReview {
  if (typeof value !== 'object' || value === null) return false;

  const review = value as Partial<ListingReview>;
  return (
    typeof review.id === 'string' &&
    typeof review.rating === 'number' &&
    Number.isInteger(review.rating) &&
    review.rating >= 1 &&
    review.rating <= 5 &&
    typeof review.comment === 'string' &&
    typeof review.createdAt === 'string'
  );
}

function storageKey(listingId: string) {
  return `@addis_beit/listing_reviews/${listingId}`;
}

export async function loadListingReviews(listingId: string): Promise<ListingReview[]> {
  const raw = await AsyncStorage.getItem(storageKey(listingId));
  if (raw === null) return [];

  const parsed: unknown = JSON.parse(raw);
  if (!Array.isArray(parsed) || !parsed.every(isListingReview)) {
    throw new Error('Stored listing reviews have an invalid format.');
  }

  return parsed;
}

export async function saveListingReviews(
  listingId: string,
  reviews: ListingReview[],
): Promise<void> {
  await AsyncStorage.setItem(storageKey(listingId), JSON.stringify(reviews));
}
