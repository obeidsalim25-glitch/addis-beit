import { DateTimePicker } from '@expo/ui/community/datetime-picker';
import React, { useMemo, useState } from 'react';
import {
  Keyboard,
  Platform,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';

import { CalendarOutlineIcon, CloseCircleIcon } from '@/components/DetailIcons';
import { SafeText as Text } from '@/components/SafeText';
import { SpringBottomSheet } from '@/components/SpringBottomSheet';
import { FontFamilies, Palette, Radii, Spacing } from '@/constants/theme';
import { useLanguage } from '@/context/LanguageContext';
import { hapticLight, hapticSelection } from '@/utils/haptics';

interface DobPickerFieldProps {
  value: string;
  onChange: (nextIso: string) => void;
  placeholder: string;
  hasError?: boolean;
}

function parseIsoDate(raw: string): Date | null {
  const match = raw.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(year, month - 1, day, 12);

  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }
  return date;
}

function formatIsoDate(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export function DobPickerField({
  value,
  onChange,
  placeholder,
  hasError = false,
}: DobPickerFieldProps) {
  const { rowDirection, t, isRTL } = useLanguage();
  const [pickerVisible, setPickerVisible] = useState(false);
  const [webFocused, setWebFocused] = useState(false);

  const minimumDate = useMemo(() => new Date(1930, 0, 1, 12), []);
  const maximumDate = useMemo(() => {
    const now = new Date();
    return new Date(now.getFullYear() - 18, now.getMonth(), now.getDate(), 12);
  }, []);
  const selectedDate = parseIsoDate(value) ?? maximumDate;

  const openPicker = () => {
    Keyboard.dismiss();
    hapticSelection();
    setPickerVisible(true);
  };

  const handleAndroidDateChange = (_event: unknown, date: Date) => {
    onChange(formatIsoDate(date));
    setPickerVisible(false);
    hapticLight();
  };

  if (Platform.OS === 'web') {
    return (
      <View
        style={[
          styles.card,
          webFocused && styles.focusedCard,
          hasError && styles.errorBox,
          { flexDirection: rowDirection },
        ]}>
        <input
          type="date"
          value={value}
          min="1930-01-01"
          max={formatIsoDate(maximumDate)}
          aria-label={placeholder}
          onFocus={() => setWebFocused(true)}
          onBlur={() => setWebFocused(false)}
          onChange={(event) => onChange(event.target.value)}
          style={{
            flex: 1,
            display: 'block',
            border: 'none',
            backgroundColor: 'transparent',
            fontFamily: FontFamilies.regular,
            fontSize: 14,
            color: value ? Palette.textPrimary : Palette.textSecondary,
            outline: 'none',
            textAlign: isRTL ? 'right' : 'left',
            direction: 'ltr',
            padding: 0,
            margin: 0,
            height: 44,
            width: '100%',
            WebkitAppearance: 'none',
          }}
        />
      </View>
    );
  }

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={placeholder}
        onPress={openPicker}
        style={[
          styles.card,
          pickerVisible && styles.focusedCard,
          hasError && styles.errorBox,
          { flexDirection: rowDirection },
        ]}>
        <Text
          style={[
            styles.valueText,
            !value && (hasError ? styles.placeholderError : styles.placeholder),
            { textAlign: isRTL ? 'right' : 'left' },
          ]}>
          {value || placeholder}
        </Text>
        <CalendarOutlineIcon
          size={24}
          color={hasError ? '#E64646' : Palette.primary}
        />
      </Pressable>

      {Platform.OS === 'android' && pickerVisible ? (
        <DateTimePicker
          value={selectedDate}
          mode="date"
          minimumDate={minimumDate}
          maximumDate={maximumDate}
          presentation="dialog"
          accentColor={Palette.primary}
          positiveButton={{ label: t.guestModal.done }}
          onValueChange={handleAndroidDateChange}
          onDismiss={() => setPickerVisible(false)}
        />
      ) : null}

      {Platform.OS === 'ios' ? (
        <SpringBottomSheet
          visible={pickerVisible}
          onClose={() => setPickerVisible(false)}>
          <View style={styles.sheetWrap}>
            <View style={[styles.sheetHeader, { flexDirection: rowDirection }]}>
              <Text style={styles.sheetTitle}>{placeholder}</Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={isRTL ? 'إغلاق' : 'Close'}
                onPress={() => setPickerVisible(false)}>
                <CloseCircleIcon size={40} />
              </Pressable>
            </View>
            <DateTimePicker
              value={selectedDate}
              mode="date"
              display="inline"
              minimumDate={minimumDate}
              maximumDate={maximumDate}
              accentColor={Palette.primary}
              themeVariant="light"
              onValueChange={(_event, date) => onChange(formatIsoDate(date))}
            />
            <Pressable
              accessibilityRole="button"
              onPress={() => setPickerVisible(false)}
              style={styles.confirmBtn}>
              <Text style={styles.confirmBtnText}>{t.guestModal.done}</Text>
            </Pressable>
          </View>
        </SpringBottomSheet>
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
    height: 58,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Palette.border,
    backgroundColor: Palette.surface,
    paddingHorizontal: 15,
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  focusedCard: {
    borderColor: '#A8BFAF',
  },
  errorBox: {
    borderColor: '#E64646',
    backgroundColor: 'rgba(230, 70, 70, 0.02)',
  },
  valueText: {
    flex: 1,
    fontFamily: FontFamilies.regular,
    fontSize: 14,
    color: Palette.textPrimary,
    writingDirection: 'ltr',
  },
  placeholder: {
    color: Palette.textSecondary,
  },
  placeholderError: {
    color: '#E64646',
  },
  sheetWrap: {
    gap: Spacing.md,
  },
  sheetHeader: {
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sheetTitle: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 18,
    color: Palette.textPrimary,
  },
  confirmBtn: {
    height: 48,
    borderRadius: Radii.sm,
    backgroundColor: Palette.primary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  confirmBtnText: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 15,
    color: Palette.textInverse,
  },
});
