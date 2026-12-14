import React, { useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, View } from 'react-native';

import { BackArrowIcon } from '@/components/DetailIcons';
import { SafeText as Text } from '@/components/SafeText';
import { FontFamilies, Palette, Radii, Shadows, Spacing } from '@/constants/theme';
import { useLanguage } from '@/context/LanguageContext';
import { hapticSelection } from '@/utils/haptics';

export interface BookingDate {
  year: number;
  month: number; // 1..12
  day: number; // 1..31
}

export interface CalendarMonthDescriptor {
  id: string;
  year: number;
  month: number; // 1..12
  daysInMonth: number;
  startWeekdayOffset: number; // 0 = Monday .. 6 = Sunday
}

export interface PriceBreakdown {
  nights: number;
  subtotal: number;
  cleaningFee: number;
  total: number;
  deposit30: number;
}

export function getTodayBookingDate(): BookingDate {
  const now = new Date();
  return {
    year: now.getFullYear(),
    month: now.getMonth() + 1,
    day: now.getDate(),
  };
}

export function addDaysToBookingDate(base: BookingDate, offsetDays: number): BookingDate {
  const dt = new Date(Date.UTC(base.year, base.month - 1, base.day + offsetDays));
  return {
    year: dt.getUTCFullYear(),
    month: dt.getUTCMonth() + 1,
    day: dt.getUTCDate(),
  };
}

export function toEpochDay(d: BookingDate): number {
  return Math.floor(Date.UTC(d.year, d.month - 1, d.day) / 86_400_000);
}

export function computeNights(
  checkIn: BookingDate | null,
  checkOut: BookingDate | null,
): number {
  if (!checkIn || !checkOut) return 0;
  const diff = toEpochDay(checkOut) - toEpochDay(checkIn);
  return diff > 0 ? diff : 0;
}

export function calculatePriceBreakdown(
  nightlyRate: number,
  cleaningFee: number,
  nights: number,
): PriceBreakdown {
  if (nights <= 0) {
    return {
      nights: 0,
      subtotal: 0,
      cleaningFee,
      total: 0,
      deposit30: 0,
    };
  }
  const subtotal = nightlyRate * nights;
  const total = subtotal + cleaningFee;
  const deposit30 = Math.round(total * 0.3);
  return {
    nights,
    subtotal,
    cleaningFee,
    total,
    deposit30,
  };
}

export function formatShortDate(d: BookingDate, shortMonths: string[]): string {
  const monthLabel = shortMonths[d.month - 1] ?? String(d.month);
  return `${monthLabel} ${d.day}`;
}

export function formatDateWithYear(d: BookingDate, shortMonths: string[]): string {
  const monthLabel = shortMonths[d.month - 1] ?? String(d.month);
  return `${monthLabel} ${d.day}, ${d.year}`;
}

export function serializeBookingDate(d: BookingDate | null): string {
  if (!d) return '';
  const mm = String(d.month).padStart(2, '0');
  const dd = String(d.day).padStart(2, '0');
  return `${d.year}-${mm}-${dd}`;
}

export function parseBookingDate(raw: string | undefined): BookingDate | null {
  if (!raw) return null;
  const match = raw.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  return { year, month, day };
}

function buildTwelveMonthWindow(today: BookingDate): CalendarMonthDescriptor[] {
  const months: CalendarMonthDescriptor[] = [];
  for (let offset = 0; offset < 12; offset += 1) {
    const dt = new Date(Date.UTC(today.year, today.month - 1 + offset, 1));
    const year = dt.getUTCFullYear();
    const month = dt.getUTCMonth() + 1;
    const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
    const jsWeekday = dt.getUTCDay(); // 0=Sun..6=Sat
    const startWeekdayOffset = jsWeekday; // 0=Sun..6=Sat
    months.push({
      id: `${year}-${String(month).padStart(2, '0')}`,
      year,
      month,
      daysInMonth,
      startWeekdayOffset,
    });
  }
  return months;
}

interface DateRangeCalendarProps {
  checkIn: BookingDate | null;
  checkOut: BookingDate | null;
  onChangeRange: (checkIn: BookingDate | null, checkOut: BookingDate | null) => void;
  nightlyRate?: number;
  cleaningFee?: number;
  showInlinePricing?: boolean;
}

export function DateRangeCalendar({
  checkIn,
  checkOut,
  onChangeRange,
  nightlyRate,
  cleaningFee = 0,
  showInlinePricing = true,
}: DateRangeCalendarProps) {
  const { isRTL, t, rowDirection, alignStart, textAlign, writingDirection } = useLanguage();
  const today = useMemo(() => getTodayBookingDate(), []);
  const todayEpoch = useMemo(() => toEpochDay(today), [today]);
  const months = useMemo(() => buildTwelveMonthWindow(today), [today]);

  const initialMonthIndex = useMemo(() => {
    if (!checkIn) return 0;
    const idx = months.findIndex((m) => m.year === checkIn.year && m.month === checkIn.month);
    return idx >= 0 ? idx : 0;
  }, [checkIn, months]);

  const [activeMonthIndex, setActiveMonthIndex] = useState<number>(initialMonthIndex);
  const currentMonth = months[activeMonthIndex] ?? months[0];

  const handleSelectDay = (day: number) => {
    const tapped: BookingDate = {
      year: currentMonth.year,
      month: currentMonth.month,
      day,
    };
    if (toEpochDay(tapped) < todayEpoch) return;

    hapticSelection();

    if (!checkIn || (checkIn && checkOut)) {
      onChangeRange(tapped, null);
      return;
    }

    const startEpoch = toEpochDay(checkIn);
    const tappedEpoch = toEpochDay(tapped);

    if (tappedEpoch <= startEpoch) {
      onChangeRange(tapped, null);
    } else {
      onChangeRange(checkIn, tapped);
    }
  };

  const handleSelectMonthIndex = (idx: number) => {
    if (idx < 0 || idx >= months.length) return;
    hapticSelection();
    setActiveMonthIndex(idx);
  };

  const handleQuickPreset = (daysCount: number) => {
    hapticSelection();
    const base = checkIn && toEpochDay(checkIn) >= todayEpoch ? checkIn : today;
    const end = addDaysToBookingDate(base, daysCount);
    const targetMonthIdx = months.findIndex(
      (m) => m.year === base.year && m.month === base.month,
    );
    if (targetMonthIdx >= 0) {
      setActiveMonthIndex(targetMonthIdx);
    }
    onChangeRange(base, end);
  };

  const handleClear = () => {
    hapticSelection();
    onChangeRange(null, null);
  };

  const checkInEpoch = checkIn ? toEpochDay(checkIn) : null;
  const checkOutEpoch = checkOut ? toEpochDay(checkOut) : null;
  const nights = computeNights(checkIn, checkOut);
  const pricing =
    typeof nightlyRate === 'number'
      ? calculatePriceBreakdown(nightlyRate, cleaningFee, nights)
      : null;

  const checkInText = checkIn
    ? formatShortDate(checkIn, t.details.months.shortNames)
    : t.details.addDate;
  const checkOutText = checkOut
    ? formatShortDate(checkOut, t.details.months.shortNames)
    : t.details.addDate;

  const canGoPrev = activeMonthIndex > 0;
  const canGoNext = activeMonthIndex < months.length - 1;
  const monthHeading = `${t.details.months.fullNames[currentMonth.month - 1]} ${currentMonth.year}`;

  const gridCells: (number | null)[] = [];
  for (let i = 0; i < currentMonth.startWeekdayOffset; i += 1) {
    gridCells.push(null);
  }
  for (let d = 1; d <= currentMonth.daysInMonth; d += 1) {
    gridCells.push(d);
  }
  while (gridCells.length % 7 !== 0) {
    gridCells.push(null);
  }

  const weeks: (number | null)[][] = [];
  for (let i = 0; i < gridCells.length; i += 7) {
    weeks.push(gridCells.slice(i, i + 7));
  }

  return (
    <View style={styles.container}>
      {/* Check-in / Check-out pills */}
      <View style={[styles.inputsRow, { flexDirection: rowDirection }]}>
        <View style={[styles.dateInputBox, { alignItems: alignStart }]}>
          <Text style={[styles.inputLabel, { textAlign, writingDirection }]}>
            {t.details.checkInLabel}
          </Text>
          <Text
            style={[
              styles.inputValue,
              !checkIn && styles.inputPlaceholder,
              { textAlign, writingDirection },
            ]}>
            {checkInText}
          </Text>
        </View>

        <View style={[styles.dateInputBox, { alignItems: alignStart }]}>
          <Text style={[styles.inputLabel, { textAlign, writingDirection }]}>
            {t.details.checkOutLabel}
          </Text>
          <Text
            style={[
              styles.inputValue,
              !checkOut && styles.inputPlaceholder,
              { textAlign, writingDirection },
            ]}>
            {checkOutText}
          </Text>
        </View>
      </View>

      {/* Quick-Select Stay Presets */}
      <FlatList
        key={isRTL ? 'cal-presets-rtl' : 'cal-presets-ltr'}
        data={[
          { key: 'weekend', label: t.details.quickSelect.weekend, days: 2 },
          { key: 'week1', label: t.details.quickSelect.week1, days: 7 },
          { key: 'week2', label: t.details.quickSelect.week2, days: 14 },
          { key: 'month1', label: t.details.quickSelect.month1, days: 30 },
        ]}
        keyExtractor={(item) => item.key}
        horizontal
        inverted={isRTL}
        showsHorizontalScrollIndicator={false}
        style={styles.monthStripList}
        contentContainerStyle={styles.monthStripContent}
        renderItem={({ item }) => {
          const isActive = nights === item.days;
          return (
            <Pressable
              accessibilityRole="button"
              onPress={() => handleQuickPreset(item.days)}
              style={[styles.presetChip, isActive && styles.presetChipActive]}>
              <Text style={[styles.presetChipText, isActive && styles.presetChipTextActive]}>
                {item.label}
              </Text>
            </Pressable>
          );
        }}
      />

      {nights >= 7 && (
        <View style={[styles.longStayHintRow, { flexDirection: rowDirection }]}>
          <Text style={[styles.longStayHintText, { textAlign, writingDirection }]}>
            {t.details.quickSelect.longStayHint}
          </Text>
        </View>
      )}

      {/* Scrollable 12-month quick switcher */}
      <FlatList
        key={isRTL ? 'cal-months-rtl' : 'cal-months-ltr'}
        data={months}
        keyExtractor={(item) => item.id}
        horizontal
        inverted={isRTL}
        showsHorizontalScrollIndicator={false}
        style={styles.monthStripList}
        contentContainerStyle={styles.monthStripContent}
        renderItem={({ item, index }) => {
          const isActive = index === activeMonthIndex;
          const shortName = t.details.months.shortNames[item.month - 1];
          const label = `${shortName} ${item.year}`;
          return (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={label}
              onPress={() => handleSelectMonthIndex(index)}
              style={[styles.monthChip, isActive && styles.monthChipActive]}>
              <Text style={[styles.monthChipText, isActive && styles.monthChipTextActive]}>
                {label}
              </Text>
            </Pressable>
          );
        }}
      />

      {/* Calendar white card */}
      <View style={styles.calendarCard}>
        <View style={[styles.monthBar, { flexDirection: rowDirection }]}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Previous month"
            disabled={!canGoPrev}
            onPress={() => handleSelectMonthIndex(activeMonthIndex - 1)}
            style={[styles.navArrowBtn, !canGoPrev && styles.navArrowDisabled]}>
            <BackArrowIcon
              size={18}
              color={canGoPrev ? Palette.primary : Palette.textMuted}
              mirrored={isRTL}
            />
          </Pressable>

          <Text style={[styles.monthTitle, { writingDirection }]}>{monthHeading}</Text>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Next month"
            disabled={!canGoNext}
            onPress={() => handleSelectMonthIndex(activeMonthIndex + 1)}
            style={[styles.navArrowBtn, !canGoNext && styles.navArrowDisabled]}>
            <BackArrowIcon
              size={18}
              color={canGoNext ? Palette.primary : Palette.textMuted}
              mirrored={!isRTL}
            />
          </Pressable>
        </View>

        <View style={[styles.weekdaysRow, { flexDirection: rowDirection }]}>
          {t.details.weekdays.map((wd, idx) => (
            <View key={`${wd}-${idx}`} style={styles.weekdayCell}>
              <Text style={styles.weekdayText}>{wd}</Text>
            </View>
          ))}
        </View>

        <View style={styles.weeksGrid}>
          {weeks.map((week, weekIdx) => (
            <View key={`wk-${weekIdx}`} style={[styles.weekRow, { flexDirection: rowDirection }]}>
              {week.map((day, dayIdx) => {
                if (!day) {
                  return <View key={`empty-${weekIdx}-${dayIdx}`} style={styles.dayCellWrapper} />;
                }

                const dayDate: BookingDate = {
                  year: currentMonth.year,
                  month: currentMonth.month,
                  day,
                };
                const epoch = toEpochDay(dayDate);
                const isPast = epoch < todayEpoch;
                const isToday = epoch === todayEpoch;
                const isStart = checkInEpoch !== null && epoch === checkInEpoch;
                const isEnd = checkOutEpoch !== null && epoch === checkOutEpoch;
                const isSelected = isStart || isEnd;
                const isInRange =
                  checkInEpoch !== null &&
                  checkOutEpoch !== null &&
                  epoch > checkInEpoch &&
                  epoch < checkOutEpoch;

                const rangeCapStyle =
                  checkInEpoch !== null && checkOutEpoch !== null
                    ? isStart
                      ? isRTL
                        ? styles.rangeCapRight
                        : styles.rangeCapLeft
                      : isEnd
                        ? isRTL
                          ? styles.rangeCapLeft
                          : styles.rangeCapRight
                        : undefined
                    : undefined;

                return (
                  <Pressable
                    key={`d-${day}`}
                    accessibilityRole="button"
                    accessibilityLabel={`${monthHeading} ${day}`}
                    disabled={isPast}
                    onPress={() => handleSelectDay(day)}
                    style={styles.dayCellWrapper}>
                    {(isInRange || rangeCapStyle) && (
                      <View
                        style={[
                          styles.rangeHighlightBg,
                          rangeCapStyle === styles.rangeCapLeft && styles.rangeHighlightHalfRight,
                          rangeCapStyle === styles.rangeCapRight && styles.rangeHighlightHalfLeft,
                        ]}
                      />
                    )}
                    <View
                      style={[
                        styles.dayPill,
                        isToday && !isSelected && styles.todayOutline,
                        isSelected && styles.dayPillSelected,
                      ]}>
                      <Text
                        style={[
                          styles.dayText,
                          isPast && styles.dayTextDisabled,
                          isInRange && styles.dayTextInRange,
                          isSelected && styles.dayTextSelected,
                        ]}>
                        {day}
                      </Text>
                    </View>
                  </Pressable>
                );
              })}
            </View>
          ))}
        </View>
      </View>

      {/* Hint + Clear row */}
      <View style={[styles.hintRow, { flexDirection: rowDirection }]}>
        <Text style={[styles.hintText, { textAlign, writingDirection }]}>
          {t.details.calendarHint}
        </Text>
        {(checkIn || checkOut) && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t.clearSearch}
            onPress={handleClear}
            style={styles.clearBtn}>
            <Text style={styles.clearBtnText}>{t.clearSearch}</Text>
          </Pressable>
        )}
      </View>

      {/* Live dynamic price + 30% deposit summary when dates selected */}
      {showInlinePricing && pricing && pricing.nights > 0 && (
        <View style={styles.pricingBanner}>
          <View style={[styles.pricingLine, { flexDirection: rowDirection }]}>
            <Text style={[styles.pricingLabel, { textAlign, writingDirection }]}>
              {t.priceModal.nightsCalculation(nightlyRate ?? 0, pricing.nights)}
            </Text>
            <Text style={styles.pricingValue}>${pricing.subtotal}</Text>
          </View>
          <View style={[styles.pricingLine, { flexDirection: rowDirection }]}>
            <Text style={[styles.pricingLabel, { textAlign, writingDirection }]}>
              {t.priceModal.cleaningFee}
            </Text>
            <Text style={styles.pricingValue}>${pricing.cleaningFee}</Text>
          </View>
          <View style={styles.pricingDivider} />
          <View style={[styles.pricingLine, { flexDirection: rowDirection }]}>
            <Text style={[styles.pricingTotalLabel, { textAlign, writingDirection }]}>
              {t.priceModal.totalUsd}
            </Text>
            <Text style={styles.pricingTotalValue}>${pricing.total}</Text>
          </View>
          <View style={[styles.depositBadgeRow, { flexDirection: rowDirection }]}>
            <Text style={[styles.depositLabel, { textAlign, writingDirection }]}>
              {t.priceModal.deposit30}
            </Text>
            <Text style={styles.depositValue}>${pricing.deposit30}</Text>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 12,
  },
  inputsRow: {
    gap: 12,
  },
  dateInputBox: {
    flex: 1,
    minWidth: 0,
    flexShrink: 1,
    backgroundColor: Palette.surface,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    gap: 2,
    ...Shadows.card,
  },
  inputLabel: {
    fontFamily: FontFamilies.regular,
    fontSize: 10,
    lineHeight: 15,
    color: Palette.textMuted,
  },
  inputValue: {
    fontFamily: FontFamilies.medium,
    fontSize: 14,
    lineHeight: 20,
    color: Palette.textPrimary,
  },
  inputPlaceholder: {
    color: Palette.textMuted,
    fontFamily: FontFamilies.regular,
  },
  monthStripList: {
    overflow: 'visible',
    marginVertical: -6,
  },
  monthStripContent: {
    gap: 8,
    paddingVertical: 8,
  },
  monthChip: {
    backgroundColor: Palette.surface,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: Radii.pill,
    paddingHorizontal: 16,
    paddingVertical: 8,
    minHeight: 36,
    justifyContent: 'center',
    flexShrink: 0,
    ...Shadows.card,
  },
  monthChipActive: {
    backgroundColor: Palette.surface,
    borderColor: Palette.primary,
  },
  monthChipText: {
    fontFamily: FontFamilies.medium,
    fontSize: 12,
    lineHeight: 16,
    color: Palette.textSecondary,
    flexShrink: 0,
  },
  monthChipTextActive: {
    color: Palette.primary,
  },
  presetChip: {
    backgroundColor: Palette.surface,
    borderWidth: 1,
    borderColor: Palette.border,
    borderRadius: Radii.pill,
    paddingHorizontal: 16,
    paddingVertical: 8,
    minHeight: 36,
    justifyContent: 'center',
    flexShrink: 0,
    ...Shadows.card,
  },
  presetChipActive: {
    backgroundColor: Palette.surface,
    borderColor: Palette.primary,
  },
  presetChipText: {
    fontFamily: FontFamilies.medium,
    fontSize: 12,
    lineHeight: 16,
    color: Palette.primary,
    flexShrink: 0,
  },
  presetChipTextActive: {
    color: Palette.primary,
  },
  longStayHintRow: {
    backgroundColor: Palette.primarySoft,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  longStayHintText: {
    fontFamily: FontFamilies.medium,
    fontSize: 12,
    color: Palette.primary,
  },
  calendarCard: {
    backgroundColor: Palette.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Palette.border,
    padding: 16,
    gap: 12,
    ...Shadows.card,
  },
  monthBar: {
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  navArrowBtn: {
    width: 34,
    height: 34,
    borderRadius: Radii.pill,
    backgroundColor: Palette.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navArrowDisabled: {
    backgroundColor: Palette.surfaceSubtle,
    opacity: 0.55,
  },
  monthTitle: {
    flex: 1,
    minWidth: 0,
    fontFamily: FontFamilies.medium,
    fontSize: 15,
    lineHeight: 21,
    color: Palette.textPrimary,
    textAlign: 'center',
  },
  weekdaysRow: {
    justifyContent: 'space-between',
  },
  weekdayCell: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 4,
  },
  weekdayText: {
    fontFamily: FontFamilies.medium,
    fontSize: 12,
    lineHeight: 16,
    color: Palette.textMuted,
  },
  weeksGrid: {
    gap: 6,
  },
  weekRow: {
    alignItems: 'center',
  },
  dayCellWrapper: {
    flex: 1,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  rangeHighlightBg: {
    position: 'absolute',
    top: 3,
    bottom: 3,
    left: 0,
    right: 0,
    backgroundColor: Palette.primarySoft,
  },
  rangeHighlightHalfRight: {
    left: '50%',
  },
  rangeHighlightHalfLeft: {
    right: '50%',
  },
  rangeCapLeft: {},
  rangeCapRight: {},
  dayPill: {
    width: 36,
    height: 36,
    borderRadius: Radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  todayOutline: {
    borderWidth: 1,
    borderColor: Palette.primary,
  },
  dayPillSelected: {
    backgroundColor: Palette.primary,
  },
  dayText: {
    fontFamily: FontFamilies.regular,
    fontSize: 13,
    lineHeight: 18,
    color: Palette.textPrimary,
  },
  dayTextDisabled: {
    color: '#C4C7C5',
  },
  dayTextInRange: {
    fontFamily: FontFamilies.medium,
    color: Palette.primary,
  },
  dayTextSelected: {
    fontFamily: FontFamilies.medium,
    color: Palette.textInverse,
  },
  hintRow: {
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  hintText: {
    flex: 1,
    minWidth: 0,
    flexShrink: 1,
    fontFamily: FontFamilies.regular,
    fontSize: 12,
    lineHeight: 17,
    color: Palette.textMuted,
  },
  clearBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    minHeight: 36,
    borderRadius: Radii.pill,
    backgroundColor: Palette.primarySoft,
    justifyContent: 'center',
  },
  clearBtnText: {
    fontFamily: FontFamilies.medium,
    fontSize: 12,
    lineHeight: 16,
    color: Palette.primary,
  },
  pricingBanner: {
    backgroundColor: Palette.surface,
    borderWidth: 1,
    borderColor: Palette.border,
    borderRadius: 14,
    padding: 14,
    gap: 8,
    ...Shadows.card,
  },
  pricingLine: {
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  pricingLabel: {
    fontFamily: FontFamilies.regular,
    fontSize: 13,
    lineHeight: 18,
    color: Palette.textSecondary,
  },
  pricingValue: {
    fontFamily: FontFamilies.medium,
    fontSize: 13,
    lineHeight: 18,
    color: Palette.textPrimary,
  },
  pricingDivider: {
    height: 1,
    backgroundColor: Palette.border,
    marginVertical: 2,
  },
  pricingTotalLabel: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 14,
    lineHeight: 20,
    color: Palette.textPrimary,
  },
  pricingTotalValue: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 15,
    lineHeight: 20,
    color: Palette.textPrimary,
  },
  depositBadgeRow: {
    backgroundColor: Palette.primarySoft,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 2,
  },
  depositLabel: {
    fontFamily: FontFamilies.medium,
    fontSize: 12,
    lineHeight: 17,
    color: Palette.primary,
    flex: 1,
    minWidth: 0,
    flexShrink: 1,
  },
  depositValue: {
    flexShrink: 0,
    fontFamily: FontFamilies.bold,
    fontSize: 14,
    lineHeight: 18,
    color: Palette.primary,
  },
});
