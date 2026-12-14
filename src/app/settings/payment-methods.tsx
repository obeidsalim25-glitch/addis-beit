import { type Href, useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CloseCircleIcon } from '@/components/DetailIcons';
import { PayWhatsAppIcon } from '@/components/Icons';
import { SettingsHeader } from '@/components/SettingsHeader';
import { SafeText as Text } from '@/components/SafeText';
import { SafeTextInput as TextInput } from '@/components/SafeTextInput';
import { SpringBottomSheet } from '@/components/SpringBottomSheet';
import { FontFamilies, Palette, Radii, Shadows, Spacing } from '@/constants/theme';
import { useLanguage } from '@/context/LanguageContext';
import { useUser } from '@/context/UserContext';
import { SETTINGS_COPY } from '@/data/settingsCopy';
import { hapticLight, hapticSelection } from '@/utils/haptics';

export default function PaymentMethodsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { language, rowDirection, alignStart, textAlign, writingDirection } =
    useLanguage();
  const { profile, addPaymentMethod } = useUser();
  const copy = SETTINGS_COPY[language].payments;

  const [showAddModal, setShowAddModal] = useState(false);
  const [newMethodLabel, setNewMethodLabel] = useState('');

  const handleSaveMethod = () => {
    if (!newMethodLabel.trim()) return;
    hapticLight();
    addPaymentMethod(newMethodLabel);
    setNewMethodLabel('');
    setShowAddModal(false);
  };

  return (
    <View style={styles.screen}>
      <SettingsHeader />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom, Spacing.four) },
        ]}>
        <View style={[styles.headingBlock, { alignItems: alignStart }]}>
          <Text style={[styles.title, { textAlign, writingDirection }]}>
            {copy.methodsTitle}
          </Text>
          <Text style={[styles.subtitle, { textAlign, writingDirection }]}>
            {copy.methodsSubtitle}
          </Text>

          <Pressable
            accessibilityRole="button"
            onPress={() => {
              hapticSelection();
              setShowAddModal(true);
            }}
            style={({ pressed }) => [styles.addBtn, pressed && styles.pressed]}>
            <Text style={[styles.addBtnText, { writingDirection }]}>
              {copy.addPaymentMethod}
            </Text>
          </Pressable>
        </View>

        {/* Saved local methods */}
        {profile.savedPaymentMethods.length > 0 && (
          <View style={[styles.savedListCard, { alignItems: alignStart }]}>
            <Text style={[styles.savedHeading, { textAlign, writingDirection }]}>
              {copy.savedMethodsLabel}
            </Text>
            {profile.savedPaymentMethods.map((method) => (
              <Text
                key={method}
                style={[styles.savedItemText, { textAlign, writingDirection }]}>
                • {method}
              </Text>
            ))}
          </View>
        )}

        {/* Make all payments through WhatsApp Card (`235:2621`) */}
        <View style={[styles.protectionCard, { alignItems: alignStart }]}>
          <View style={styles.waIconBadge}>
            <PayWhatsAppIcon size={26} color={Palette.primary} />
          </View>

          <Text style={[styles.protectionTitle, { textAlign, writingDirection }]}>
            {copy.whatsappTitle}
          </Text>

          <Text style={[styles.protectionBody, { textAlign, writingDirection }]}>
            {copy.whatsappBody}
          </Text>

          <Pressable
            onPress={() => {
              hapticSelection();
              router.push('/settings/privacy' as Href);
            }}
            hitSlop={6}>
            <Text style={[styles.learnMoreLink, { writingDirection }]}>
              {copy.learnMore}
            </Text>
          </Pressable>
        </View>
      </ScrollView>

      {/* Add Method Modal */}
      <SpringBottomSheet
        visible={showAddModal}
        onClose={() => setShowAddModal(false)}
        avoidKeyboard
        sheetStyle={styles.sheet}>
        <View style={styles.sheetContent}>
          <View style={[styles.sheetHeader, { flexDirection: rowDirection }]}>
            <Text style={[styles.sheetTitle, { textAlign, writingDirection }]}>
              {copy.addPaymentMethod}
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={language === 'ar' ? 'إغلاق' : 'Close'}
              onPress={() => setShowAddModal(false)}>
              <CloseCircleIcon size={40} />
            </Pressable>
          </View>

          <TextInput
            autoFocus
            value={newMethodLabel}
            onChangeText={setNewMethodLabel}
            placeholder={copy.newMethodPlaceholder}
            placeholderTextColor={Palette.textSecondary}
            style={[styles.input, { textAlign, writingDirection }]}
          />

          <Pressable
            accessibilityRole="button"
            onPress={handleSaveMethod}
            style={({ pressed }) => [styles.saveMethodBtn, pressed && styles.pressed]}>
            <Text style={[styles.addBtnText, { writingDirection }]}>
              {copy.saveMethodBtn}
            </Text>
          </Pressable>
        </View>
      </SpringBottomSheet>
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
    gap: 12,
  },
  title: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 28,
    lineHeight: 38,
    color: Palette.textPrimary,
  },
  subtitle: {
    fontFamily: FontFamilies.regular,
    fontSize: 15,
    lineHeight: 22,
    color: Palette.textSecondary,
  },
  addBtn: {
    marginTop: 4,
    backgroundColor: Palette.primary,
    borderRadius: 14,
    paddingHorizontal: 20,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addBtnText: {
    fontFamily: FontFamilies.medium,
    fontSize: 14,
    lineHeight: 20,
    color: Palette.textInverse,
  },
  savedListCard: {
    backgroundColor: Palette.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: Palette.border,
    padding: 16,
    gap: 8,
    ...Shadows.card,
  },
  savedHeading: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 14,
    color: Palette.textPrimary,
  },
  savedItemText: {
    fontFamily: FontFamilies.regular,
    fontSize: 13,
    lineHeight: 20,
    color: Palette.textSecondary,
  },
  protectionCard: {
    backgroundColor: Palette.surface,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Palette.border,
    paddingHorizontal: 16,
    paddingVertical: 22,
    gap: 14,
    ...Shadows.card,
  },
  waIconBadge: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: Palette.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  protectionTitle: {
    fontFamily: FontFamilies.medium,
    fontSize: 16,
    lineHeight: 22,
    color: Palette.textPrimary,
  },
  protectionBody: {
    fontFamily: FontFamilies.regular,
    fontSize: 14,
    lineHeight: 21,
    color: Palette.textPrimary,
  },
  learnMoreLink: {
    fontFamily: FontFamilies.medium,
    fontSize: 14,
    lineHeight: 21,
    color: Palette.textPrimary,
    textDecorationLine: 'underline',
  },
  sheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: Spacing.three,
  },
  sheetContent: {
    gap: 18,
    paddingBottom: 24,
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
  input: {
    height: 52,
    borderRadius: Radii.md,
    borderWidth: 1,
    borderColor: Palette.border,
    backgroundColor: Palette.surface,
    paddingHorizontal: 14,
    fontFamily: FontFamilies.regular,
    fontSize: 14,
    color: Palette.textPrimary,
    ...Shadows.card,
  },
  saveMethodBtn: {
    height: 48,
    borderRadius: 12,
    backgroundColor: Palette.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.85,
  },
});
