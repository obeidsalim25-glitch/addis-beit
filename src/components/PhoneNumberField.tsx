import React, { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text as NativeText,
  TextInput as NativeTextInput,
  View,
} from 'react-native';

import { SafeText as Text } from '@/components/SafeText';
import { SafeTextInput as TextInput } from '@/components/SafeTextInput';
import { SpringBottomSheet } from '@/components/SpringBottomSheet';
import { FontFamilies, Palette, Radii } from '@/constants/theme';
import { useLanguage } from '@/context/LanguageContext';
import {
  ALPHABETICAL_COUNTRIES,
  COUNTRY_DIAL_CODES,
  normalizePhoneE164,
  ORDERED_COUNTRIES,
  PINNED_COUNTRIES,
  parsePhoneE164,
} from '@/utils/phone';
import { countryFlagEmoji } from '@/constants/countries';

interface PhoneNumberFieldProps {
  value: string;
  onChange: (value: string) => void;
  label: string;
  placeholder: string;
  helperText: string;
  errorText?: string;
  hasError?: boolean;
}

export function PhoneNumberField({
  value,
  onChange,
  label,
  placeholder,
  helperText,
  errorText,
  hasError = false,
}: PhoneNumberFieldProps) {
  const { isRTL, rowDirection, textAlign, writingDirection } = useLanguage();
  const parsed = parsePhoneE164(value);
  const [dialCode, setDialCode] = useState(parsed.dialCode);
  const [nationalNumber, setNationalNumber] = useState(parsed.nationalNumber);
  const initialIsoCode =
    parsed.dialCode === '+251'
      ? 'ET'
      : parsed.dialCode === '+1'
        ? 'US'
        : COUNTRY_DIAL_CODES.find((country) => country.dialCode === parsed.dialCode)?.isoCode ?? '';
  const [selectorVisible, setSelectorVisible] = useState(false);
  const [search, setSearch] = useState('');
  const [customDialCode, setCustomDialCode] = useState('');
  const [selectedIsoCode, setSelectedIsoCode] = useState(initialIsoCode);

  const filteredCountries = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return ORDERED_COUNTRIES;
    const normalizedQuery = query.replace(/^\+/, '');
    return [...PINNED_COUNTRIES, ...ALPHABETICAL_COUNTRIES].filter((country) => {
      const aliases: Record<string, string[]> = {
        GB: ['uk', 'britain', 'great britain'],
        US: ['usa', 'united states of america'],
        AE: ['uae', 'emirates'],
      };
      const haystack = [
        country.name.toLowerCase(),
        country.isoCode.toLowerCase(),
        country.dialCode.replace('+', ''),
        ...(aliases[country.isoCode] ?? []),
      ];
      return haystack.some((value) => value.includes(normalizedQuery));
    });
  }, [search]);

  const updateNationalNumber = (nextValue: string) => {
    if (nextValue.trim().startsWith('+')) {
      const parsedFull = parsePhoneE164(nextValue);
      setDialCode(parsedFull.dialCode);
      setNationalNumber(parsedFull.nationalNumber);
      const matchingCountry =
        parsedFull.dialCode === '+1'
          ? COUNTRY_DIAL_CODES.find((country) => country.isoCode === 'US')
          : COUNTRY_DIAL_CODES.find((country) => country.dialCode === parsedFull.dialCode);
      setSelectedIsoCode(matchingCountry?.isoCode ?? '');
      onChange(normalizePhoneE164(parsedFull.dialCode, parsedFull.nationalNumber) ?? '');
      return;
    }
    const digits = nextValue.replace(/\D/g, '').replace(/^0+/, '').slice(0, 15);
    setNationalNumber(digits);
    const normalized = normalizePhoneE164(dialCode, digits);
    onChange(normalized ?? '');
  };

  const selectCountry = (nextDialCode: string, isoCode?: string) => {
    setDialCode(nextDialCode);
    setSelectedIsoCode(isoCode ?? '');
    setSelectorVisible(false);
    setSearch('');
    const normalized = normalizePhoneE164(nextDialCode, nationalNumber);
    onChange(normalized ?? '');
  };

  const applyCustomDialCode = () => {
    const digits = customDialCode.replace(/\D/g, '').slice(0, 4);
    if (digits) selectCountry(`+${digits}`);
  };

  return (
    <View style={styles.container}>
      <Text style={[styles.label, { textAlign, writingDirection }]}>{label}</Text>
      <View
        style={[
          styles.inputFrame,
          { flexDirection: rowDirection },
          hasError && styles.errorFrame,
        ]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Choose country code"
          onPress={() => setSelectorVisible(true)}
          style={({ pressed }) => [
            styles.dialPill,
            pressed && styles.pressed,
          ]}>
          <View style={styles.flagSlot}>
            <NativeText allowFontScaling={false} style={styles.flagText}>
              {countryFlagEmoji(selectedIsoCode || 'ET')}
            </NativeText>
          </View>
          <Text style={[styles.dialText, { writingDirection }]}>{dialCode}</Text>
          <Text style={styles.chevron}>▾</Text>
        </Pressable>
        <TextInput
          value={nationalNumber}
          onChangeText={updateNationalNumber}
          keyboardType="phone-pad"
          inputMode="tel"
          accessibilityLabel={label}
          placeholder={placeholder}
          placeholderTextColor={Palette.textSecondary}
          style={[
            styles.phoneInput,
            { textAlign: isRTL ? 'right' : 'left', writingDirection: 'ltr' },
          ]}
        />
      </View>
      {hasError && errorText ? (
        <Text style={[styles.errorText, { textAlign, writingDirection }]}>{errorText}</Text>
      ) : null}
      <Text style={[styles.helperText, { textAlign, writingDirection }]}>
        {helperText}
      </Text>

      <SpringBottomSheet
        visible={selectorVisible}
        onClose={() => setSelectorVisible(false)}
        avoidKeyboard>
        <View style={styles.selector}>
          <Text style={[styles.selectorTitle, { textAlign, writingDirection }]}>
            Country code
          </Text>
          <NativeTextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search country or code"
            placeholderTextColor={Palette.textSecondary}
            keyboardType="default"
            style={[
              styles.searchInput,
              { textAlign: isRTL ? 'right' : 'left', writingDirection: 'ltr' },
            ]}
          />
          <ScrollView
            style={styles.countryList}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled">
            {filteredCountries.map((country) => (
              <Pressable
                key={country.dialCode}
                accessibilityRole="button"
                accessibilityState={{ selected: dialCode === country.dialCode }}
                onPress={() => selectCountry(country.dialCode, country.isoCode)}
                style={({ pressed }) => [
                  styles.countryRow,
                  { flexDirection: rowDirection },
                  selectedIsoCode === country.isoCode && styles.countryRowSelected,
                  pressed && styles.pressed,
                ]}>
                <View
                  style={[
                    styles.countryIdentity,
                    { flexDirection: rowDirection },
                  ]}>
                  <View style={styles.flagSlot}>
                    <NativeText allowFontScaling={false} style={styles.flagText}>
                      {countryFlagEmoji(country.isoCode)}
                    </NativeText>
                  </View>
                  <Text style={[styles.countryName, { textAlign, writingDirection }]}>
                    {country.name}
                  </Text>
                </View>
                <View
                  style={[
                    styles.countryCodeEnd,
                    { flexDirection: rowDirection },
                  ]}>
                  {selectedIsoCode === country.isoCode ? (
                    <Text style={styles.checkmark}>✓</Text>
                  ) : null}
                  <Text style={[styles.countryCode, { writingDirection }]}>
                    {country.dialCode}
                  </Text>
                </View>
              </Pressable>
            ))}
            {filteredCountries.length === 0 ? (
              <Text style={[styles.noCountry, { textAlign, writingDirection }]}>
                Enter a dial code below.
              </Text>
            ) : null}
            <View style={styles.customRow}>
              <Text style={[styles.customLabel, { textAlign, writingDirection }]}>
                Other E.164 dial code
              </Text>
              <View style={[styles.customInputRow, { flexDirection: rowDirection }]}>
                <View style={styles.plusPrefix}>
                  <Text style={styles.plusText}>+</Text>
                </View>
                <NativeTextInput
                  value={customDialCode}
                  onChangeText={(value) => setCustomDialCode(value.replace(/\D/g, '').slice(0, 4))}
                  keyboardType="number-pad"
                  placeholder="380"
                  placeholderTextColor={Palette.textSecondary}
                  style={styles.customInput}
                />
                <Pressable
                  accessibilityRole="button"
                  onPress={applyCustomDialCode}
                  style={styles.applyButton}>
                  <Text style={styles.applyButtonText}>Use</Text>
                </Pressable>
              </View>
            </View>
          </ScrollView>
        </View>
      </SpringBottomSheet>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 6, width: '100%' },
  label: {
    fontFamily: FontFamilies.regular,
    fontSize: 16,
    lineHeight: 24,
    color: Palette.textPrimary,
  },
  inputFrame: {
    width: '100%',
    minHeight: 58,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Palette.border,
    backgroundColor: Palette.surface,
    alignItems: 'center',
    paddingHorizontal: 8,
  },
  errorFrame: { borderColor: '#E64646' },
  dialPill: {
    minHeight: 40,
    maxHeight: 40,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 3,
    borderRadius: Radii.pill,
    backgroundColor: Palette.surfaceMuted,
    paddingLeft: 8,
    paddingRight: 7,
  },
  flagSlot: {
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  flagText: {
    textAlign: 'center',
    textAlignVertical: 'center',
    fontSize: 17,
    lineHeight: 20,
  },
  dialText: {
    fontFamily: FontFamilies.medium,
    fontSize: 13,
    height: 24,
    lineHeight: 24,
    textAlign: 'center',
    textAlignVertical: 'center',
    color: Palette.textPrimary,
  },
  chevron: {
    fontFamily: FontFamilies.regular,
    fontSize: 13,
    height: 24,
    lineHeight: 24,
    textAlign: 'center',
    textAlignVertical: 'center',
    color: Palette.textSecondary,
  },
  phoneInput: {
    flex: 1,
    minWidth: 0,
    height: 56,
    paddingHorizontal: 10,
    fontFamily: FontFamilies.regular,
    fontSize: 14,
    color: Palette.textPrimary,
  },
  helperText: {
    fontFamily: FontFamilies.regular,
    fontSize: 12,
    lineHeight: 18,
    color: Palette.textSecondary,
  },
  errorText: {
    fontFamily: FontFamilies.regular,
    fontSize: 12,
    lineHeight: 18,
    color: '#E64646',
  },
  pressed: { opacity: 0.72 },
  selector: { maxHeight: 520, gap: 12 },
  selectorTitle: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 18,
    lineHeight: 26,
    color: Palette.textPrimary,
  },
  searchInput: {
    height: 48,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Palette.border,
    backgroundColor: Palette.surface,
    paddingHorizontal: 12,
    fontFamily: FontFamilies.regular,
    fontSize: 14,
    color: Palette.textPrimary,
  },
  countryList: { maxHeight: 390 },
  countryRow: {
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: Palette.dividerLight,
  },
  countryRowSelected: { backgroundColor: Palette.primarySoft },
  countryIdentity: {
    flex: 1,
    alignItems: 'center',
    gap: 8,
  },
  countryName: {
    flex: 1,
    fontFamily: FontFamilies.regular,
    fontSize: 14,
    color: Palette.textPrimary,
  },
  countryCodeEnd: {
    alignItems: 'center',
    gap: 6,
  },
  checkmark: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 13,
    color: Palette.primary,
  },
  countryCode: {
    fontFamily: FontFamilies.medium,
    fontSize: 14,
    color: Palette.primary,
  },
  noCountry: {
    paddingVertical: 12,
    fontFamily: FontFamilies.regular,
    fontSize: 13,
    color: Palette.textSecondary,
  },
  customRow: { gap: 8, paddingTop: 14, paddingBottom: 4 },
  customLabel: {
    fontFamily: FontFamilies.medium,
    fontSize: 13,
    color: Palette.textPrimary,
  },
  customInputRow: { alignItems: 'center', gap: 8 },
  plusPrefix: {
    height: 44,
    minWidth: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
    backgroundColor: Palette.surfaceMuted,
  },
  plusText: {
    fontFamily: FontFamilies.medium,
    fontSize: 14,
    color: Palette.textPrimary,
  },
  customInput: {
    flex: 1,
    height: 44,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Palette.border,
    paddingHorizontal: 10,
    fontFamily: FontFamilies.regular,
    fontSize: 14,
    color: Palette.textPrimary,
  },
  applyButton: {
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
    backgroundColor: Palette.primary,
    paddingHorizontal: 14,
  },
  applyButtonText: {
    fontFamily: FontFamilies.medium,
    fontSize: 13,
    color: Palette.textInverse,
  },
});
