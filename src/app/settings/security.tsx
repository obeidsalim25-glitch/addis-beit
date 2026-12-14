import { type Href, useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CloseCircleIcon } from '@/components/DetailIcons';
import { SettingsHeader } from '@/components/SettingsHeader';
import { SafeText as Text } from '@/components/SafeText';
import { FullScreenDialog } from '@/components/SpringBottomSheet';
import { FontFamilies, Palette, Shadows, Spacing } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { useUser } from '@/context/UserContext';
import { SETTINGS_COPY } from '@/data/settingsCopy';
import { hapticSelection } from '@/utils/haptics';

export default function SecurityScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { language, rowDirection, alignStart, textAlign, writingDirection } =
    useLanguage();
  const { profile, clearProfile } = useUser();
  const { deleteAccount } = useAuth();
  const copy = SETTINGS_COPY[language].security;
  const [confirmDeleteVisible, setConfirmDeleteVisible] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState(false);

  const handleDeleteAccount = async () => {
    setDeleting(true);
    setDeleteError(false);
    try {
      await deleteAccount();
      clearProfile();
      setConfirmDeleteVisible(false);
      router.replace('/auth' as Href);
    } catch (error) {
      console.error('Could not delete the account.', error);
      setDeleteError(true);
    } finally {
      setDeleting(false);
    }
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
        <Text style={[styles.title, { textAlign, writingDirection }]}>{copy.title}</Text>

        {/* Login Section */}
        <View style={styles.sectionBlock}>
          <Text style={[styles.sectionLabel, { textAlign, writingDirection }]}>
            {copy.loginSection}
          </Text>

          <View style={styles.card}>
            <View style={[styles.rowItem, { flexDirection: rowDirection }]}>
              <View style={[styles.rowCopy, { alignItems: alignStart }]}>
                <Text style={[styles.rowTitle, { textAlign, writingDirection }]}>
                  {copy.loginMethodTitle}
                </Text>
                <Text style={[styles.rowDesc, { textAlign, writingDirection }]}>
                  {copy.loginMethodDescription}
                </Text>
                <Text style={[styles.rowDesc, styles.emailValue]}>
                  {profile.email}
                </Text>
              </View>
            </View>
          </View>
        </View>

        <View style={styles.divider} />

        {/* Account Section */}
        <View style={styles.sectionBlock}>
          <Text style={[styles.sectionLabel, { textAlign, writingDirection }]}>
            {copy.accountSection}
          </Text>

          <View style={styles.card}>
            <Pressable
              onPress={() => {
                hapticSelection();
                setDeleteError(false);
                setConfirmDeleteVisible(true);
              }}
              style={({ pressed }) => [
                styles.rowItem,
                { flexDirection: rowDirection },
                pressed && styles.pressed,
              ]}>
              <View style={[styles.rowCopy, { alignItems: alignStart }]}>
                <Text style={[styles.rowTitle, { textAlign, writingDirection }]}>
                  {copy.accountDeletionTitle}
                </Text>
                <Text style={[styles.rowDesc, { textAlign, writingDirection }]}>
                  {copy.accountDeletionDesc}
                </Text>
              </View>
              <Text style={[styles.deleteAction, { writingDirection }]}>
                {copy.accountDeletionAction}
              </Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>

      <FullScreenDialog
        visible={confirmDeleteVisible}
        onClose={() => {
          if (!deleting) setConfirmDeleteVisible(false);
        }}>
        <View style={styles.deleteDialog}>
          <View style={[styles.deleteDialogHeader, { flexDirection: rowDirection }]}>
            <Text style={[styles.deleteDialogTitle, { writingDirection }]}>
              {copy.accountDeletionConfirmTitle}
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={language === 'ar' ? 'إغلاق' : 'Close'}
              disabled={deleting}
              onPress={() => setConfirmDeleteVisible(false)}>
              <CloseCircleIcon size={36} />
            </Pressable>
          </View>
          <Text style={[styles.deleteDialogBody, { textAlign, writingDirection }]}>
            {copy.accountDeletionConfirmBody}
          </Text>
          {deleteError ? (
            <Text style={[styles.deleteError, { textAlign, writingDirection }]}>
              {copy.accountDeletionError}
            </Text>
          ) : null}
          <View style={[styles.deleteActions, { flexDirection: rowDirection }]}>
            <Pressable
              accessibilityRole="button"
              disabled={deleting}
              onPress={() => setConfirmDeleteVisible(false)}
              style={({ pressed }) => [
                styles.cancelButton,
                pressed && styles.pressed,
              ]}>
              <Text style={[styles.cancelButtonText, { writingDirection }]}>
                {copy.accountDeletionCancel}
              </Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              disabled={deleting}
              onPress={() => void handleDeleteAccount()}
              style={({ pressed }) => [
                styles.deleteButton,
                pressed && styles.pressed,
                deleting && styles.disabled,
              ]}>
              <Text style={[styles.deleteButtonText, { writingDirection }]}>
                {deleting
                  ? copy.accountDeletionLoading
                  : copy.accountDeletionConfirmAction}
              </Text>
            </Pressable>
          </View>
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
    gap: 8,
    overflow: 'visible',
  },
  sectionLabel: {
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
    minHeight: 60,
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 16,
    paddingVertical: 8,
  },
  rowCopy: {
    flex: 1,
    gap: 2,
  },
  rowTitle: {
    fontFamily: FontFamilies.medium,
    fontSize: 14,
    lineHeight: 21,
    color: Palette.textPrimary,
  },
  rowDesc: {
    fontFamily: FontFamilies.regular,
    fontSize: 12,
    lineHeight: 19,
    color: Palette.textSecondary,
  },
  emailValue: {
    textAlign: 'left',
    writingDirection: 'ltr',
  },
  deleteAction: {
    fontFamily: FontFamilies.regular,
    fontSize: 12,
    lineHeight: 21,
    color: '#B42318',
    textDecorationLine: 'underline',
  },
  divider: {
    height: 1,
    backgroundColor: Palette.border,
  },
  pressed: {
    opacity: 0.85,
  },
  deleteDialog: {
    width: '100%',
    gap: 18,
  },
  deleteDialogHeader: {
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  deleteDialogTitle: {
    flex: 1,
    fontFamily: FontFamilies.semiBold,
    fontSize: 18,
    lineHeight: 26,
    color: Palette.textPrimary,
  },
  deleteDialogBody: {
    fontFamily: FontFamilies.regular,
    fontSize: 14,
    lineHeight: 22,
    color: Palette.textSecondary,
  },
  deleteError: {
    fontFamily: FontFamilies.regular,
    fontSize: 13,
    lineHeight: 20,
    color: '#B42318',
  },
  deleteActions: {
    gap: 12,
  },
  cancelButton: {
    flex: 1,
    minHeight: 48,
    borderRadius: 12,
    backgroundColor: Palette.surfaceSubtle,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 10,
  },
  cancelButtonText: {
    fontFamily: FontFamilies.medium,
    fontSize: 14,
    color: Palette.textPrimary,
  },
  deleteButton: {
    flex: 1,
    minHeight: 48,
    borderRadius: 12,
    backgroundColor: '#B42318',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 10,
  },
  deleteButtonText: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 14,
    color: Palette.textInverse,
    textAlign: 'center',
  },
  disabled: {
    opacity: 0.6,
  },
});
