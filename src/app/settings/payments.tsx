import { type Href, useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  ChevronForwardIcon,
  ClockIcon,
  CloseCircleIcon,
  IdCardIcon,
} from '@/components/DetailIcons';
import { PayBankIcon, PayTelebirrIcon } from '@/components/Icons';
import { SettingsHeader } from '@/components/SettingsHeader';
import { SafeText as Text } from '@/components/SafeText';
import { FullScreenDialog } from '@/components/SpringBottomSheet';
import { FontFamilies, Palette, Radii, Shadows, Spacing } from '@/constants/theme';
import { useLanguage } from '@/context/LanguageContext';
import { useUser } from '@/context/UserContext';
import { SETTINGS_COPY } from '@/data/settingsCopy';
import { hapticSelection } from '@/utils/haptics';

export default function PaymentsPayoutsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { language, isRTL, rowDirection, alignStart, textAlign, writingDirection } =
    useLanguage();
  const { profile, updateProfile } = useUser();
  const copy = SETTINGS_COPY[language].payments;

  const [showHostingInfoModal, setShowHostingInfoModal] = useState(false);

  const toggleCurrency = () => {
    hapticSelection();
    updateProfile({ currency: profile.currency === 'USD' ? 'ETB' : 'USD' });
  };

  return (
    <View style={styles.screen}>
      <SettingsHeader
        rightSlot={
          <Pressable
            accessibilityRole="button"
            onPress={toggleCurrency}
            style={styles.currencyBadge}>
            <Text style={styles.currencyBadgeText}>
              {profile.currency === 'USD' ? '$-USD' : 'Br-ETB'}
            </Text>
          </Pressable>
        }
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom, Spacing.four) },
        ]}>
        <Text style={[styles.title, { textAlign, writingDirection }]}>{copy.title}</Text>

        {/* Traveling Section */}
        <View style={styles.sectionBlock}>
          <Text style={[styles.sectionHeading, { textAlign, writingDirection }]}>
            {copy.travelingHeading}
          </Text>

          <View style={styles.card}>
            <Pressable
              onPress={() => {
                hapticSelection();
                router.push('/settings/payment-methods' as Href);
              }}
              style={({ pressed }) => [
                styles.rowItem,
                { flexDirection: rowDirection },
                pressed && styles.pressed,
              ]}>
              <View style={[styles.rowLeft, { flexDirection: rowDirection }]}>
                <IdCardIcon size={20} color={Palette.primary} />
                <Text style={[styles.rowTitle, { writingDirection }]}>
                  {copy.paymentMethods}
                </Text>
              </View>
              <View style={styles.chevronCircle}>
                <ChevronForwardIcon size={18} color={Palette.textSecondary} mirrored={isRTL} />
              </View>
            </Pressable>

            <View style={styles.divider} />

            <Pressable
              onPress={() => {
                hapticSelection();
                router.push('/settings/your-payments' as Href);
              }}
              style={({ pressed }) => [
                styles.rowItem,
                { flexDirection: rowDirection },
                pressed && styles.pressed,
              ]}>
              <View style={[styles.rowLeft, { flexDirection: rowDirection }]}>
                <PayTelebirrIcon size={20} color={Palette.primary} />
                <Text style={[styles.rowTitle, { writingDirection }]}>
                  {copy.yourPayments}
                </Text>
              </View>
              <View style={styles.chevronCircle}>
                <ChevronForwardIcon size={18} color={Palette.textSecondary} mirrored={isRTL} />
              </View>
            </Pressable>
          </View>
        </View>

        <View style={styles.sectionDivider} />

        {/* Hosting Section */}
        <View style={styles.sectionBlock}>
          <Text style={[styles.sectionHeading, { textAlign, writingDirection }]}>
            {copy.hostingHeading}
          </Text>

          <View style={styles.card}>
            <Pressable
              onPress={() => {
                hapticSelection();
                setShowHostingInfoModal(true);
              }}
              style={({ pressed }) => [
                styles.rowItem,
                { flexDirection: rowDirection },
                pressed && styles.pressed,
              ]}>
              <View style={[styles.rowLeft, { flexDirection: rowDirection }]}>
                <PayBankIcon size={20} color={Palette.primary} />
                <Text style={[styles.rowTitle, { writingDirection }]}>
                  {copy.payoutMethods}
                </Text>
              </View>
              <View style={styles.chevronCircle}>
                <ChevronForwardIcon size={18} color={Palette.textSecondary} mirrored={isRTL} />
              </View>
            </Pressable>

            <View style={styles.divider} />

            <Pressable
              onPress={() => {
                hapticSelection();
                router.push('/settings/your-payments' as Href);
              }}
              style={({ pressed }) => [
                styles.rowItem,
                { flexDirection: rowDirection },
                pressed && styles.pressed,
              ]}>
              <View style={[styles.rowLeft, { flexDirection: rowDirection }]}>
                <ClockIcon size={20} color={Palette.primary} />
                <Text style={[styles.rowTitle, { writingDirection }]}>
                  {copy.transactionHistory}
                </Text>
              </View>
              <View style={styles.chevronCircle}>
                <ChevronForwardIcon size={18} color={Palette.textSecondary} mirrored={isRTL} />
              </View>
            </Pressable>
          </View>
        </View>
      </ScrollView>

      {/* Hosting Payout Note Modal */}
      <FullScreenDialog
        visible={showHostingInfoModal}
        onClose={() => setShowHostingInfoModal(false)}>
        <View style={[styles.infoInner, { alignItems: alignStart }]}>
          <View style={[styles.infoHeader, { flexDirection: rowDirection }]}>
            <Text style={[styles.infoTitle, { writingDirection }]}>
              {copy.payoutMethods}
            </Text>
            <Pressable onPress={() => setShowHostingInfoModal(false)}>
              <CloseCircleIcon size={36} />
            </Pressable>
          </View>
          <Text style={[styles.infoBody, { textAlign, writingDirection }]}>
            {copy.payoutNote}
          </Text>
        </View>
      </FullScreenDialog>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Palette.surfaceAlt,
  },
  currencyBadge: {
    height: 30,
    minWidth: 58,
    paddingHorizontal: 10,
    borderRadius: 8,
    backgroundColor: Palette.surfaceSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  currencyBadgeText: {
    fontFamily: FontFamilies.medium,
    fontSize: 11,
    color: Palette.primary,
  },
  scrollContent: {
    paddingHorizontal: Spacing.base,
    paddingTop: 22,
    gap: 22,
  },
  title: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 28,
    lineHeight: 38,
    color: Palette.textPrimary,
  },
  sectionBlock: {
    gap: 14,
    overflow: 'visible',
  },
  sectionHeading: {
    fontFamily: FontFamilies.medium,
    fontSize: 14,
    lineHeight: 21,
    color: Palette.textPrimary,
  },
  card: {
    backgroundColor: Palette.surface,
    borderWidth: 1,
    borderColor: Palette.border,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 4,
    ...Shadows.card,
  },
  rowItem: {
    minHeight: 56,
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  rowLeft: {
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  rowTitle: {
    fontFamily: FontFamilies.medium,
    fontSize: 14,
    lineHeight: 21,
    color: Palette.textPrimary,
  },
  chevronCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: Palette.surfaceSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  divider: {
    height: 1,
    backgroundColor: Palette.border,
  },
  sectionDivider: {
    height: 1,
    backgroundColor: Palette.border,
  },
  infoInner: {
    width: '100%',
    gap: 12,
  },
  infoHeader: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  infoTitle: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 17,
    color: Palette.textPrimary,
  },
  infoBody: {
    fontFamily: FontFamilies.regular,
    fontSize: 14,
    lineHeight: 21,
    color: Palette.textSecondary,
  },
  pressed: {
    opacity: 0.82,
  },
});
