import React, { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { PressableScale } from '@/components/AnimatedPrimitives';
import { SpringBottomSheet } from '@/components/SpringBottomSheet';
import { SafeText as Text } from '@/components/SafeText';
import { FontFamilies, Palette } from '@/constants/theme';
import { hapticLight } from '@/utils/haptics';

interface AvailabilityDatePickerProps {
  visible: boolean;
  value?: string;
  onClose: () => void;
  onSelect: (date: string) => void;
}

const WEEKDAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

function parseIsoDate(value?: string) {
  const match = value?.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  const date = new Date(year, month, day, 12);

  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month ||
    date.getDate() !== day
  ) {
    return null;
  }

  return date;
}

function toIsoDate(year: number, month: number, day: number) {
  return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

function getLocalIsoDate(date: Date) {
  return toIsoDate(date.getFullYear(), date.getMonth(), date.getDate());
}

export function AvailabilityDatePicker({
  visible,
  value,
  onClose,
  onSelect,
}: AvailabilityDatePickerProps) {
  const initialDate = parseIsoDate(value) ?? new Date();
  const [activeMonth, setActiveMonth] = useState(
    () => new Date(initialDate.getFullYear(), initialDate.getMonth(), 1),
  );
  const todayIso = useMemo(() => getLocalIsoDate(new Date()), []);

  const year = activeMonth.getFullYear();
  const month = activeMonth.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const startWeekday = new Date(year, month, 1).getDay();
  const cells: (number | null)[] = [
    ...Array.from({ length: startWeekday }, () => null),
    ...Array.from({ length: daysInMonth }, (_, index) => index + 1),
  ];
  while (cells.length % 7 !== 0) cells.push(null);

  const monthLabel = activeMonth.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });
  const canGoToPreviousMonth =
    year > Number(todayIso.slice(0, 4)) ||
    (year === Number(todayIso.slice(0, 4)) &&
      month > Number(todayIso.slice(5, 7)) - 1);

  const changeMonth = (offset: number) => {
    hapticLight();
    setActiveMonth((current) => new Date(current.getFullYear(), current.getMonth() + offset, 1));
  };

  return (
    <SpringBottomSheet
      visible={visible}
      onClose={onClose}
      sheetStyle={styles.sheet}>
      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>Free again on</Text>
          <PressableScale
            accessibilityRole="button"
            accessibilityLabel="Close date picker"
            onPress={onClose}
            style={styles.closeButton}>
            <Text style={styles.closeText}>×</Text>
          </PressableScale>
        </View>

        <View style={styles.monthHeader}>
          <PressableScale
            accessibilityRole="button"
            accessibilityLabel="Previous month"
            disabled={!canGoToPreviousMonth}
            onPress={() => changeMonth(-1)}
            style={[styles.monthButton, !canGoToPreviousMonth && styles.disabledButton]}>
            <Text style={styles.monthButtonText}>‹</Text>
          </PressableScale>
          <Text style={styles.monthLabel}>{monthLabel}</Text>
          <PressableScale
            accessibilityRole="button"
            accessibilityLabel="Next month"
            onPress={() => changeMonth(1)}
            style={styles.monthButton}>
            <Text style={styles.monthButtonText}>›</Text>
          </PressableScale>
        </View>

        <View style={styles.calendarGrid}>
          {WEEKDAYS.map((day, index) => (
            <View key={`${day}-${index}`} style={styles.weekdayCell}>
              <Text style={styles.weekdayText}>{day}</Text>
            </View>
          ))}
          {cells.map((day, index) => {
            if (day === null) {
              return <View key={`empty-${index}`} style={styles.dayCell} />;
            }

            const date = toIsoDate(year, month, day);
            const isPast = date < todayIso;
            const isSelected = date === value;

            return (
              <PressableScale
                key={date}
                accessibilityRole="button"
                accessibilityLabel={date}
                accessibilityState={{ selected: isSelected, disabled: isPast }}
                disabled={isPast}
                onPress={() => {
                  hapticLight();
                  onSelect(date);
                }}
                style={[
                  styles.dayCell,
                  isSelected && styles.selectedDayCell,
                  isPast && styles.pastDayCell,
                ]}>
                <Text style={[styles.dayText, isPast && styles.pastDayText]}>{day}</Text>
              </PressableScale>
            );
          })}
        </View>
      </View>
    </SpringBottomSheet>
  );
}

const styles = StyleSheet.create({
  sheet: {
    paddingHorizontal: 12,
    paddingTop: 24,
    paddingBottom: 20,
  },
  content: {
    gap: 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 20,
    color: Palette.textPrimary,
  },
  closeButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Palette.surfaceSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeText: {
    fontFamily: FontFamilies.regular,
    fontSize: 28,
    lineHeight: 32,
    color: Palette.textPrimary,
  },
  monthHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  monthButton: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: Palette.surfaceSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabledButton: {
    opacity: 0.4,
  },
  monthButtonText: {
    fontFamily: FontFamilies.regular,
    fontSize: 26,
    lineHeight: 30,
    color: Palette.textPrimary,
  },
  monthLabel: {
    flex: 1,
    fontFamily: FontFamilies.medium,
    fontSize: 16,
    color: Palette.textPrimary,
    textAlign: 'center',
  },
  calendarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  weekdayCell: {
    flex: 1,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  weekdayText: {
    fontFamily: FontFamilies.medium,
    fontSize: 11,
    color: Palette.textSecondary,
  },
  dayCell: {
    flexBasis: '14.2857%',
    minWidth: 40,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 22,
  },
  selectedDayCell: {
    backgroundColor: Palette.toggleTrack,
    borderColor: '#A1A1AA',
    borderWidth: 1,
  },
  pastDayCell: {
    opacity: 0.38,
  },
  dayText: {
    fontFamily: FontFamilies.medium,
    fontSize: 14,
    color: Palette.textPrimary,
  },
  pastDayText: {
    color: Palette.textMuted,
  },
});
