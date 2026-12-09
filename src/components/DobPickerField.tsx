import React, { useMemo, useState } from 'react';
import {
  Keyboard,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { CalendarOutlineIcon, CloseCircleIcon } from '@/components/DetailIcons';
import { SpringBottomSheet } from '@/components/SpringBottomSheet';
import { FontFamilies, Palette, Radii, Shadows } from '@/constants/theme';
import { useLanguage } from '@/context/LanguageContext';
import { hapticLight, hapticSelection } from '@/utils/haptics';

interface DobPickerFieldProps {
  value: string; // YYYY-MM-DD
  onChange: (nextIso: string) => void;
  placeholder: string;
  hasError?: boolean;
}

const MONTHS = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12'];

function parseIsoParts(raw: string): { year: number; month: number; day: number } {
  const match = raw.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (match) {
    return {
      year: Number(match[1]),
      month: Number(match[2]),
      day: Number(match[3]),
    };
  }
  return { year: 1995, month: 1, day: 15 };
}

function daysInMonthCount(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

function formatIso(year: number, month: number, day: number): string {
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export function DobPickerField({
  value,
  onChange,
  placeholder,
  hasError = false,
}: DobPickerFieldProps) {
  const { rowDirection, textAlign, t, isRTL } = useLanguage();
  const [sheetVisible, setSheetVisible] = useState(false);

  const initial = useMemo(() => parseIsoParts(value), [value]);
  const [selYear, setSelYear] = useState(initial.year);
  const [selMonth, setSelMonth] = useState(initial.month);
  const [selDay, setSelDay] = useState(initial.day);

  const currentYear = new Date().getFullYear();
  const maxIso = useMemo(() => {
    const now = new Date();
    return formatIso(now.getFullYear() - 18, now.getMonth() + 1, now.getDate());
  }, []);

  const years = useMemo(() => {
    const list: number[] = [];
    for (let y = currentYear - 18; y >= 1930; y -= 1) {
      list.push(y);
    }
    return list;
  }, [currentYear]);

  const maxDays = daysInMonthCount(selYear, selMonth);
  const days = useMemo(() => {
    const list: number[] = [];
    for (let d = 1; d <= maxDays; d += 1) {
      list.push(d);
    }
    return list;
  }, [maxDays]);

  if (Platform.OS === 'web') {
    return (
      <View
        style={[
          styles.card,
          hasError && styles.errorBox,
          { flexDirection: rowDirection },
        ]}>
        <input
          type="date"
          value={value}
          min="1930-01-01"
          max={maxIso}
          aria-label={placeholder}
          onChange={(e) => {
            onChange(e.target.value);
          }}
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

  const openPicker = () => {
    Keyboard.dismiss();
    hapticSelection();
    const parsed = parseIsoParts(value);
    setSelYear(parsed.year);
    setSelMonth(parsed.month);
    setSelDay(Math.min(parsed.day, daysInMonthCount(parsed.year, parsed.month)));
    setSheetVisible(true);
  };

  const handleConfirm = () => {
    hapticLight();
    const safeDay = Math.min(selDay, daysInMonthCount(selYear, selMonth));
    onChange(formatIso(selYear, selMonth, safeDay));
    setSheetVisible(false);
  };

  return (
    <>
      <Pressable
        accessibilityRole="button"
        onPress={openPicker}
        style={[
          styles.card,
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

      <SpringBottomSheet
        visible={sheetVisible}
        onClose={() => setSheetVisible(false)}>
        <View style={styles.sheetWrap}>
          <View style={[styles.sheetHeader, { flexDirection: rowDirection }]}>
            <Text style={styles.sheetTitle}>{placeholder}</Text>
            <Pressable onPress={() => setSheetVisible(false)} accessibilityLabel="Close">
              <CloseCircleIcon size={40} />
            </Pressable>
          </View>

          <View style={styles.columnsRow}>
            {/* Year Column */}
            <View style={styles.colBox}>
              <Text style={styles.colLabel}>YYYY</Text>
              <ScrollView style={styles.colScroll} showsVerticalScrollIndicator={false}>
                {years.map((y) => {
                  const active = y === selYear;
                  return (
                    <Pressable
                      key={y}
                      onPress={() => {
                        hapticSelection();
                        setSelYear(y);
                      }}
                      style={[styles.pickCell, active && styles.pickCellActive]}>
                      <Text style={[styles.pickText, active && styles.pickTextActive]}>
                        {y}
                      </Text>
                    </Pressable>
                  );
                })}
              </ScrollView>
            </View>

            {/* Month Column */}
            <View style={styles.colBox}>
              <Text style={styles.colLabel}>MM</Text>
              <ScrollView style={styles.colScroll} showsVerticalScrollIndicator={false}>
                {MONTHS.map((mm, idx) => {
                  const mNum = idx + 1;
                  const active = mNum === selMonth;
                  return (
                    <Pressable
                      key={mm}
                      onPress={() => {
                        hapticSelection();
                        setSelMonth(mNum);
                      }}
                      style={[styles.pickCell, active && styles.pickCellActive]}>
                      <Text style={[styles.pickText, active && styles.pickTextActive]}>
                        {t.details.months.shortNames[idx] ?? mm}
                      </Text>
                    </Pressable>
                  );
                })}
              </ScrollView>
            </View>

            {/* Day Column */}
            <View style={styles.colBox}>
              <Text style={styles.colLabel}>DD</Text>
              <ScrollView style={styles.colScroll} showsVerticalScrollIndicator={false}>
                {days.map((d) => {
                  const active = d === selDay;
                  return (
                    <Pressable
                      key={d}
                      onPress={() => {
                        hapticSelection();
                        setSelDay(d);
                      }}
                      style={[styles.pickCell, active && styles.pickCellActive]}>
                      <Text style={[styles.pickText, active && styles.pickTextActive]}>
                        {String(d).padStart(2, '0')}
                      </Text>
                    </Pressable>
                  );
                })}
              </ScrollView>
            </View>
          </View>

          <Pressable onPress={handleConfirm} style={styles.confirmBtn}>
            <Text style={styles.confirmBtnText}>
              {formatIso(selYear, selMonth, Math.min(selDay, maxDays))}
            </Text>
          </Pressable>
        </View>
      </SpringBottomSheet>
    </>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
    height: 58,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Palette.border,
    backgroundColor: Palette.surface,
    paddingHorizontal: 15,
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    ...Shadows.card,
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
    gap: 16,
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
  columnsRow: {
    flexDirection: 'row',
    gap: 10,
    height: 210,
  },
  colBox: {
    flex: 1,
    gap: 6,
  },
  colLabel: {
    fontFamily: FontFamilies.medium,
    fontSize: 11,
    color: Palette.textSecondary,
    textAlign: 'center',
  },
  colScroll: {
    flex: 1,
    backgroundColor: Palette.surfaceAlt,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Palette.border,
  },
  pickCell: {
    paddingVertical: 10,
    paddingHorizontal: 8,
    alignItems: 'center',
    borderRadius: 10,
    marginHorizontal: 4,
    marginVertical: 2,
  },
  pickCellActive: {
    backgroundColor: Palette.primary,
  },
  pickText: {
    fontFamily: FontFamilies.regular,
    fontSize: 14,
    color: Palette.textPrimary,
  },
  pickTextActive: {
    fontFamily: FontFamilies.semiBold,
    color: Palette.textInverse,
  },
  confirmBtn: {
    height: 48,
    borderRadius: Radii.sm,
    backgroundColor: Palette.primary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  confirmBtnText: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 15,
    color: Palette.textInverse,
  },
});
