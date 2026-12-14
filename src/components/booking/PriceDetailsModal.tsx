import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { CloseCircleIcon } from '@/components/DetailIcons';
import { SafeText as Text } from '@/components/SafeText';
import { SpringBottomSheet } from '@/components/SpringBottomSheet';
import { calculatePriceBreakdown } from '@/components/booking/DateRangeCalendar';
import { FontFamilies, Palette, Spacing } from '@/constants/theme';
import { useLanguage } from '@/context/LanguageContext';

interface PriceDetailsModalProps {
  visible: boolean;
  onClose: () => void;
  nightlyRate: number;
  cleaningFee: number;
  nights: number;
}

export function PriceDetailsModal({
  visible,
  onClose,
  nightlyRate,
  cleaningFee,
  nights,
}: PriceDetailsModalProps) {
  const { t, rowDirection, textAlign, writingDirection } = useLanguage();

  const hasDates = nights > 0;
  const breakdown = calculatePriceBreakdown(nightlyRate, cleaningFee, nights);

  return (
    <SpringBottomSheet visible={visible} onClose={onClose} sheetStyle={styles.sheet}>
      <View style={[styles.headerRow, { flexDirection: rowDirection }]}>
        <View style={styles.headerSpacer} />
        <Text style={[styles.headerTitle, { writingDirection }]}>{t.priceModal.title}</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close price details"
          onPress={onClose}
          style={styles.closeBtn}>
          <CloseCircleIcon size={40} />
        </Pressable>
      </View>

      <View style={styles.breakdownCard}>
        <View style={[styles.lineRow, { flexDirection: rowDirection }]}>
          <Text style={[styles.lineLabel, { textAlign, writingDirection }]}>
            {hasDates
              ? t.priceModal.nightsCalculation(nightlyRate, nights)
              : t.priceModal.nightlyRate}
          </Text>
          <Text style={styles.lineValue}>
            ${hasDates ? breakdown.subtotal : nightlyRate}
          </Text>
        </View>

        <View style={[styles.lineRow, { flexDirection: rowDirection }]}>
          <Text style={[styles.lineLabel, { textAlign, writingDirection }]}>
            {t.priceModal.cleaningFee}
          </Text>
          <Text style={styles.lineValue}>${cleaningFee}</Text>
        </View>

        <View style={styles.divider} />

        <View style={[styles.totalRow, { flexDirection: rowDirection }]}>
          <Text style={[styles.totalLabel, { textAlign, writingDirection }]}>
            {t.priceModal.totalUsd}
          </Text>
          <Text style={styles.totalValue}>
            {hasDates ? `$${breakdown.total}` : '—'}
          </Text>
        </View>

        {hasDates && (
          <View style={styles.depositCard}>
            <View style={[styles.lineRow, { flexDirection: rowDirection }]}>
              <Text style={[styles.depositTitle, { textAlign, writingDirection }]}>
                {t.priceModal.deposit30}
              </Text>
              <Text style={styles.depositAmount}>${breakdown.deposit30}</Text>
            </View>
            <Text style={[styles.depositNote, { textAlign, writingDirection }]}>
              {t.priceModal.depositNotice}
            </Text>
          </View>
        )}
      </View>
    </SpringBottomSheet>
  );
}

const styles = StyleSheet.create({
  sheet: {
    borderWidth: 1,
    borderColor: Palette.borderSubtle,
    paddingTop: Spacing.sm,
    gap: Spacing.three,
  },
  headerRow: {
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerSpacer: {
    width: 40,
  },
  headerTitle: {
    flex: 1,
    minWidth: 0,
    fontFamily: FontFamilies.regular,
    fontSize: 16,
    lineHeight: 20,
    color: Palette.textPrimary,
    textAlign: 'center',
  },
  closeBtn: {
    width: 40,
    height: 40,
  },
  breakdownCard: {
    paddingHorizontal: Spacing.three,
    paddingVertical: 14,
    gap: Spacing.sm,
  },
  lineRow: {
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  lineLabel: {
    fontFamily: FontFamilies.regular,
    fontSize: 13,
    lineHeight: 19,
    color: Palette.textSecondary,
    flex: 1,
    minWidth: 0,
    flexShrink: 1,
  },
  lineValue: {
    flexShrink: 0,
    fontFamily: FontFamilies.medium,
    fontSize: 13,
    lineHeight: 19,
    color: Palette.textPrimary,
  },
  divider: {
    height: 1,
    backgroundColor: Palette.border,
  },
  totalRow: {
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 2,
  },
  totalLabel: {
    minWidth: 0,
    flexShrink: 1,
    fontFamily: FontFamilies.semiBold,
    fontSize: 15,
    lineHeight: 21,
    color: Palette.textPrimary,
  },
  totalValue: {
    flexShrink: 0,
    fontFamily: FontFamilies.medium,
    fontSize: 15,
    lineHeight: 21,
    color: Palette.textPrimary,
  },
  depositCard: {
    marginTop: 4,
    backgroundColor: Palette.primarySoft,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 4,
  },
  depositTitle: {
    fontFamily: FontFamilies.medium,
    fontSize: 13,
    lineHeight: 18,
    color: Palette.primary,
    flex: 1,
    minWidth: 0,
    flexShrink: 1,
  },
  depositAmount: {
    flexShrink: 0,
    fontFamily: FontFamilies.bold,
    fontSize: 14,
    lineHeight: 19,
    color: Palette.primary,
  },
  depositNote: {
    fontFamily: FontFamilies.regular,
    fontSize: 11,
    lineHeight: 16,
    color: Palette.textSecondary,
  },
});
