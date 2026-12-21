import { COUNTRY_LIST, PINNED_COUNTRY_CODES, type CountryInfo } from '@/constants/countries';

export type CountryDialCode = CountryInfo;

export const COUNTRY_DIAL_CODES = COUNTRY_LIST;

const PINNED_SET = new Set<string>(PINNED_COUNTRY_CODES);

export const PINNED_COUNTRIES = PINNED_COUNTRY_CODES
  .map((isoCode) => COUNTRY_LIST.find((country) => country.isoCode === isoCode))
  .filter((country): country is CountryInfo => Boolean(country));

export const ALPHABETICAL_COUNTRIES = [...COUNTRY_LIST]
  .filter((country) => !PINNED_SET.has(country.isoCode))
  .sort((a, b) => a.name.localeCompare(b.name));

export const ORDERED_COUNTRIES = [...PINNED_COUNTRIES, ...ALPHABETICAL_COUNTRIES];

export function parsePhoneE164(value: string): { dialCode: string; nationalNumber: string } {
  const digits = value.replace(/\D/g, '');
  if (!digits) return { dialCode: '+251', nationalNumber: '' };

  const sortedCodes = [...COUNTRY_DIAL_CODES]
    .map((country) => country.dialCode.replace('+', ''))
    .sort((a, b) => b.length - a.length);
  const match = sortedCodes.find((code) => digits.startsWith(code));
  if (!match) return { dialCode: '+251', nationalNumber: digits };

  return {
    dialCode: `+${match}`,
    nationalNumber: digits.slice(match.length).replace(/^0+/, ''),
  };
}

export function normalizePhoneE164(dialCode: string, nationalNumber: string): string | null {
  const code = dialCode.trim().replace(/[^\d+]/g, '');
  if (!code.startsWith('+')) return null;
  const codeDigits = code.slice(1).replace(/\D/g, '');
  if (!codeDigits) return null;

  const nationalDigits = nationalNumber.replace(/\D/g, '').replace(/^0+/, '');
  const totalDigits = codeDigits.length + nationalDigits.length;
  if (!nationalDigits || totalDigits < 7 || totalDigits > 15) return null;

  return `+${codeDigits}${nationalDigits}`;
}
