import React from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ChevronForwardIcon } from '@/components/DetailIcons';
import { PayWhatsAppIcon } from '@/components/Icons';
import { SettingsHeader } from '@/components/SettingsHeader';
import { FontFamilies, Palette, Shadows, Spacing } from '@/constants/theme';
import { useLanguage } from '@/context/LanguageContext';
import { SETTINGS_COPY } from '@/data/settingsCopy';
import { hapticLight } from '@/utils/haptics';

const SUPPORT_WA_URL =
  'https://wa.me/251911234567?text=Hello%20Addis%20Beit%2C%20I%20need%20help%20with%20my%20booking.';

export default function ContactUsScreen() {
  const insets = useSafeAreaInsets();
  const { language, isRTL, rowDirection, alignStart, textAlign, writingDirection } =
    useLanguage();
  const copy = SETTINGS_COPY[language].contact;

  return (
    <View style={styles.screen}>
      <SettingsHeader />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom, Spacing.four) },
        ]}>
        {/* Heading */}
        <View style={[styles.headingBlock, { alignItems: alignStart }]}>
          <Text style={[styles.title, { textAlign, writingDirection }]}>{copy.title}</Text>
          <Text style={[styles.subtitle, { textAlign, writingDirection }]}>
            {copy.subtitle}
          </Text>
        </View>

        {/* Chat on WhatsApp Card */}
        <View style={[styles.waCard, { alignItems: alignStart }]}>
          <View style={[styles.waHeaderRow, { flexDirection: rowDirection }]}>
            <View style={styles.waBadgeCircle}>
              <PayWhatsAppIcon size={22} color={Palette.primary} />
            </View>
            <Text style={[styles.waTitle, { textAlign, writingDirection }]}>
              {copy.chatWhatsApp}
            </Text>
          </View>

          <Text style={[styles.waDesc, { textAlign, writingDirection }]}>
            {copy.fastestResponse}
          </Text>
          <Text style={[styles.waPhone, { textAlign }]}>{copy.phoneNumber}</Text>

          <Pressable
            accessibilityRole="link"
            onPress={() => {
              hapticLight();
              Linking.openURL(SUPPORT_WA_URL).catch(() => {});
            }}
            style={({ pressed }) => [styles.waButton, pressed && styles.pressed]}>
            <Text style={[styles.waButtonText, { writingDirection }]}>
              {copy.messageWhatsApp}
            </Text>
          </Pressable>
        </View>

        {/* Call / Email Card */}
        <View style={styles.contactCard}>
          <Pressable
            onPress={() => {
              hapticLight();
              Linking.openURL('tel:+251911234567').catch(() => {});
            }}
            style={({ pressed }) => [
              styles.contactRow,
              { flexDirection: rowDirection },
              pressed && styles.pressed,
            ]}>
            <View style={[styles.contactCopy, { alignItems: alignStart }]}>
              <Text style={[styles.contactTitle, { textAlign, writingDirection }]}>
                {copy.callUs}
              </Text>
              <Text style={[styles.contactValue, { textAlign }]}>{copy.phoneNumber}</Text>
            </View>
            <View style={styles.chevronCircle}>
              <ChevronForwardIcon size={18} color={Palette.textSecondary} mirrored={isRTL} />
            </View>
          </Pressable>

          <View style={styles.divider} />

          <Pressable
            onPress={() => {
              hapticLight();
              Linking.openURL('mailto:support@addisbeit.com').catch(() => {});
            }}
            style={({ pressed }) => [
              styles.contactRow,
              { flexDirection: rowDirection },
              pressed && styles.pressed,
            ]}>
            <View style={[styles.contactCopy, { alignItems: alignStart }]}>
              <Text style={[styles.contactTitle, { textAlign, writingDirection }]}>
                {copy.emailUs}
              </Text>
              <Text style={[styles.contactValue, { textAlign }]}>{copy.emailAddress}</Text>
            </View>
            <View style={styles.chevronCircle}>
              <ChevronForwardIcon size={18} color={Palette.textSecondary} mirrored={isRTL} />
            </View>
          </Pressable>
        </View>

        {/* Booking Reference Tip */}
        <View style={[styles.tipCard, { alignItems: alignStart }]}>
          <Text style={[styles.tipText, { textAlign, writingDirection }]}>
            {copy.referenceTip}
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Palette.surfaceAlt,
  },
  scrollContent: {
    paddingHorizontal: Spacing.base,
    paddingTop: 22,
    gap: 24,
  },
  headingBlock: {
    gap: 6,
  },
  title: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 28,
    lineHeight: 38,
    color: Palette.textPrimary,
  },
  subtitle: {
    fontFamily: FontFamilies.regular,
    fontSize: 13,
    lineHeight: 20,
    color: Palette.textSecondary,
  },
  waCard: {
    backgroundColor: Palette.surface,
    borderWidth: 1,
    borderColor: Palette.border,
    borderRadius: 20,
    padding: 16,
    gap: 12,
    ...Shadows.card,
  },
  waHeaderRow: {
    width: '100%',
    alignItems: 'center',
    gap: 10,
  },
  waBadgeCircle: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: Palette.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  waTitle: {
    flex: 1,
    fontFamily: FontFamilies.medium,
    fontSize: 16,
    lineHeight: 22,
    color: Palette.textPrimary,
  },
  waDesc: {
    fontFamily: FontFamilies.regular,
    fontSize: 13,
    lineHeight: 20,
    color: Palette.textSecondary,
  },
  waPhone: {
    fontFamily: FontFamilies.medium,
    fontSize: 15,
    lineHeight: 22,
    color: Palette.primary,
    writingDirection: 'ltr',
  },
  waButton: {
    width: '100%',
    height: 48,
    borderRadius: 12,
    backgroundColor: Palette.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  waButtonText: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 14,
    lineHeight: 20,
    color: Palette.textInverse,
  },
  contactCard: {
    backgroundColor: Palette.surface,
    borderWidth: 1,
    borderColor: Palette.border,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 4,
    ...Shadows.card,
  },
  contactRow: {
    minHeight: 62,
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingVertical: 8,
  },
  contactCopy: {
    flex: 1,
    gap: 2,
  },
  contactTitle: {
    fontFamily: FontFamilies.medium,
    fontSize: 15,
    lineHeight: 21,
    color: Palette.textPrimary,
  },
  contactValue: {
    fontFamily: FontFamilies.regular,
    fontSize: 12,
    lineHeight: 18,
    color: Palette.textSecondary,
    writingDirection: 'ltr',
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
  tipCard: {
    backgroundColor: Palette.surface,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 16,
    padding: 16,
    ...Shadows.card,
  },
  tipText: {
    fontFamily: FontFamilies.regular,
    fontSize: 13,
    lineHeight: 20,
    color: Palette.textSecondary,
  },
  pressed: {
    opacity: 0.85,
  },
});
