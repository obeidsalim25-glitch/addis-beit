import { type Language, type NeighborhoodKey } from '@/context/LanguageContext';

const ENGLISH_NEIGHBORHOOD_LABELS: Record<NeighborhoodKey, string> = {
  bole: 'Bole',
  fiyalBet: 'Fiyal Bet',
  kazanchis: 'Kazanchis',
  cmc: 'CMC',
  oldAirport: 'Old Airport',
};

export function getNeighborhoodLabel(
  key: NeighborhoodKey,
  language: Language,
  translatedLabel: string,
) {
  return language === 'en' ? ENGLISH_NEIGHBORHOOD_LABELS[key] : translatedLabel;
}
