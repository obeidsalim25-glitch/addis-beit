import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { SafeText as Text } from '@/components/SafeText';
import { FontFamilies, Palette, Radii, Spacing } from '@/constants/theme';
import { useLanguage } from '@/context/LanguageContext';
import { hapticSelection } from '@/utils/haptics';

export interface GuestCounts {
  adults: number;
  children: number;
  infants: number;
}

interface GuestCountersCardProps {
  guests: GuestCounts;
  maxGuests: number;
  onChange: (next: GuestCounts) => void;
}

export function GuestCountersCard({
  guests,
  maxGuests,
  onChange,
}: GuestCountersCardProps) {
  const { t, rowDirection, alignStart, textAlign, writingDirection } = useLanguage();

  const totalSeated = guests.adults + guests.children;

  const updateCount = (key: keyof GuestCounts, delta: number) => {
    const next = { ...guests };
    if (key === 'adults') {
      const target = next.adults + delta;
      if (target < 1 || target + next.children > maxGuests) return;
      next.adults = target;
    } else if (key === 'children') {
      const target = next.children + delta;
      if (target < 0 || next.adults + target > maxGuests) return;
      next.children = target;
    } else {
      const target = next.infants + delta;
      if (target < 0 || target > 4) return;
      next.infants = target;
    }
    hapticSelection();
    onChange(next);
  };

  const rows: {
    key: keyof GuestCounts;
    title: string;
    subtitle: string;
    value: number;
    minusDisabled: boolean;
    plusDisabled: boolean;
  }[] = [
    {
      key: 'adults',
      title: t.guestModal.adults,
      subtitle: t.guestModal.adultsDesc,
      value: guests.adults,
      minusDisabled: guests.adults <= 1,
      plusDisabled: totalSeated >= maxGuests,
    },
    {
      key: 'children',
      title: t.guestModal.children,
      subtitle: t.guestModal.childrenDesc,
      value: guests.children,
      minusDisabled: guests.children <= 0,
      plusDisabled: totalSeated >= maxGuests,
    },
    {
      key: 'infants',
      title: t.guestModal.infants,
      subtitle: t.guestModal.infantsDesc,
      value: guests.infants,
      minusDisabled: guests.infants <= 0,
      plusDisabled: guests.infants >= 4,
    },
  ];

  return (
    <View style={styles.card}>
      {rows.map((row, idx) => (
        <React.Fragment key={row.key}>
          <View style={[styles.row, { flexDirection: rowDirection }]}>
            <View style={[styles.copyCol, { alignItems: alignStart }]}>
              <Text style={[styles.rowTitle, { textAlign, writingDirection }]}>
                {row.title}
              </Text>
              <Text style={[styles.rowSubtitle, { textAlign, writingDirection }]}>
                {row.subtitle}
              </Text>
            </View>

            <View style={[styles.controlsRow, { flexDirection: rowDirection }]}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Decrease ${row.title}`}
                disabled={row.minusDisabled}
                onPress={() => updateCount(row.key, -1)}
                style={[styles.circleButton, row.minusDisabled && styles.disabledButton]}>
                <Text style={styles.symbolText}>−</Text>
              </Pressable>

              <Text style={styles.countText}>{row.value}</Text>

              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Increase ${row.title}`}
                disabled={row.plusDisabled}
                onPress={() => updateCount(row.key, 1)}
                style={[styles.circleButton, row.plusDisabled && styles.disabledButton]}>
                <Text style={styles.symbolText}>+</Text>
              </Pressable>
            </View>
          </View>
          {idx < rows.length - 1 ? <View style={styles.divider} /> : null}
        </React.Fragment>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Palette.surface,
    borderRadius: Radii.card,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.sm,
    gap: Spacing.two,
  },
  row: {
    paddingVertical: 11,
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 11,
  },
  copyCol: {
    flex: 1,
    minWidth: 0,
    flexShrink: 1,
    gap: 4,
  },
  rowTitle: {
    fontFamily: FontFamilies.medium,
    fontSize: 15,
    lineHeight: 20,
    color: Palette.textPrimary,
  },
  rowSubtitle: {
    fontFamily: FontFamilies.regular,
    fontSize: 11,
    lineHeight: 15,
    color: Palette.textSecondary,
  },
  controlsRow: {
    alignItems: 'center',
    gap: 8,
  },
  circleButton: {
    width: 40,
    height: 40,
    flexShrink: 0,
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Palette.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabledButton: {
    opacity: 0.4,
  },
  symbolText: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 20,
    lineHeight: 24,
    color: Palette.primary,
    textAlign: 'center',
  },
  countText: {
    fontFamily: FontFamilies.medium,
    fontSize: 15,
    lineHeight: 21,
    color: Palette.textPrimary,
    minWidth: 20,
    textAlign: 'center',
  },
  divider: {
    height: 1,
    backgroundColor: Palette.border,
    width: '100%',
  },
});
