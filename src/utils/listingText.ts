import type { Language } from '@/context/LanguageContext';
import type { Apartment } from '@/data/apartments';

export type ListingTextField = 'title' | 'description';

export interface LocalizedListingText {
  text: string;
  originalLanguage: Language | null;
}

export function getLocalizedListingText(
  apartment: Apartment,
  field: ListingTextField,
  language: Language,
  fallbackText?: string,
): LocalizedListingText {
  const defaultText =
    fallbackText ??
    (field === 'title' ? apartment.title[language] : apartment.aboutFull[language]);
  const listingText = apartment.listingText;
  if (!listingText) {
    return { text: defaultText, originalLanguage: null };
  }

  const requestedText = listingText[field][language]?.trim();
  if (requestedText) {
    return { text: requestedText, originalLanguage: null };
  }

  const otherLanguage: Language = language === 'en' ? 'ar' : 'en';
  const otherText = listingText[field][otherLanguage]?.trim();
  if (otherText) {
    return { text: otherText, originalLanguage: otherLanguage };
  }

  const originalText =
    field === 'title'
      ? listingText.originalTitle
      : listingText.originalDescription;
  return {
    text: originalText,
    originalLanguage:
      listingText.sourceLanguage === language ? null : listingText.sourceLanguage,
  };
}
