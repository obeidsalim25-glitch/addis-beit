import { type Href, useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CloseCircleIcon } from '@/components/DetailIcons';
import { SettingsHeader } from '@/components/SettingsHeader';
import { FullScreenDialog, SpringBottomSheet } from '@/components/SpringBottomSheet';
import { FontFamilies, Palette, Shadows, Spacing } from '@/constants/theme';
import { useLanguage } from '@/context/LanguageContext';
import { useUser } from '@/context/UserContext';
import { SETTINGS_COPY } from '@/data/settingsCopy';
import { hapticLight, hapticSelection } from '@/utils/haptics';

export default function SecurityScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { language, rowDirection, alignStart, textAlign, writingDirection } =
    useLanguage();
  const { profile, updateProfile } = useUser();
  const copy = SETTINGS_COPY[language].security;
  const personalCopy = SETTINGS_COPY[language].personalInfo;

  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [showDeactivateModal, setShowDeactivateModal] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordError, setPasswordError] = useState<string | null>(null);

  const handleChangePassword = () => {
    setPasswordError(null);
    if (newPassword.length < 6) {
      setPasswordError(copy.passwordTooShort);
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError(copy.passwordMismatch);
      return;
    }
    hapticLight();
    updateProfile({ passwordLastChangedDays: 0 });
    setNewPassword('');
    setConfirmPassword('');
    setShowPasswordModal(false);
  };

  const handleConfirmDeactivate = () => {
    hapticLight();
    updateProfile({ isSignedIn: false });
    setShowDeactivateModal(false);
    router.replace('/auth' as Href);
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
            <Pressable
              onPress={() => {
                hapticSelection();
                setPasswordError(null);
                setShowPasswordModal(true);
              }}
              style={({ pressed }) => [
                styles.rowItem,
                { flexDirection: rowDirection },
                pressed && styles.pressed,
              ]}>
              <View style={[styles.rowCopy, { alignItems: alignStart }]}>
                <Text style={[styles.rowTitle, { textAlign, writingDirection }]}>
                  {copy.passwordTitle}
                </Text>
                <Text style={[styles.rowDesc, { textAlign, writingDirection }]}>
                  {copy.passwordLastChanged(profile.passwordLastChangedDays)}
                </Text>
              </View>
              <Text style={[styles.underlineAction, { writingDirection }]}>
                {copy.change}
              </Text>
            </Pressable>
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
                setShowDeactivateModal(true);
              }}
              style={({ pressed }) => [
                styles.rowItem,
                { flexDirection: rowDirection },
                pressed && styles.pressed,
              ]}>
              <View style={[styles.rowCopy, { alignItems: alignStart }]}>
                <Text style={[styles.rowTitle, { textAlign, writingDirection }]}>
                  {copy.deactivateTitle}
                </Text>
                <Text style={[styles.rowDesc, { textAlign, writingDirection }]}>
                  {copy.deactivateDesc}
                </Text>
              </View>
              <Text style={[styles.underlineAction, { writingDirection }]}>
                {copy.deactivateAction}
              </Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>

      {/* Change Password Modal (`1164:12640`) */}
      <SpringBottomSheet
        visible={showPasswordModal}
        onClose={() => setShowPasswordModal(false)}
        avoidKeyboard
        sheetStyle={styles.sheet}>
        <View style={[styles.sheetTop, { flexDirection: rowDirection }]}>
          <View style={{ width: 40 }} />
          <Pressable onPress={() => setShowPasswordModal(false)}>
            <CloseCircleIcon size={40} />
          </Pressable>
        </View>

        <View style={styles.fieldsStack}>
          <View style={[styles.fieldGroup, { alignItems: alignStart }]}>
            <Text style={[styles.fieldLabel, { textAlign, writingDirection }]}>
              {copy.newPasswordLabel}
            </Text>
            <TextInput
              secureTextEntry
              value={newPassword}
              onChangeText={setNewPassword}
              placeholder={copy.passwordPlaceholder}
              placeholderTextColor={Palette.textSecondary}
              style={[styles.passwordInput, { textAlign }]}
            />
          </View>

          <View style={[styles.fieldGroup, { alignItems: alignStart }]}>
            <Text style={[styles.fieldLabel, { textAlign, writingDirection }]}>
              {copy.confirmPasswordLabel}
            </Text>
            <TextInput
              secureTextEntry
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              placeholder={copy.passwordPlaceholder}
              placeholderTextColor={Palette.textSecondary}
              style={[styles.passwordInput, { textAlign }]}
            />
          </View>

          {passwordError && (
            <Text style={[styles.errorText, { textAlign, writingDirection }]}>
              {passwordError}
            </Text>
          )}
        </View>

        <Pressable
          accessibilityRole="button"
          onPress={handleChangePassword}
          style={({ pressed }) => [styles.primaryBtn, pressed && styles.pressed]}>
          <Text style={[styles.primaryBtnText, { writingDirection }]}>
            {copy.changePasswordBtn}
          </Text>
        </Pressable>
      </SpringBottomSheet>

      {/* Deactivate Confirmation Modal */}
      <FullScreenDialog
        visible={showDeactivateModal}
        onClose={() => setShowDeactivateModal(false)}>
        <View style={[styles.confirmInner, { alignItems: alignStart }]}>
          <Text style={[styles.confirmTitle, { textAlign, writingDirection }]}>
            {copy.deactivateConfirmTitle}
          </Text>
          <Text style={[styles.confirmBody, { textAlign, writingDirection }]}>
            {copy.deactivateConfirmBody}
          </Text>
          <View style={[styles.confirmBtnsRow, { flexDirection: rowDirection }]}>
            <Pressable
              onPress={() => setShowDeactivateModal(false)}
              style={styles.cancelBtn}>
              <Text style={styles.cancelBtnText}>{personalCopy.cancel}</Text>
            </Pressable>
            <Pressable onPress={handleConfirmDeactivate} style={styles.dangerBtn}>
              <Text style={styles.dangerBtnText}>{copy.deactivateAction}</Text>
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
  underlineAction: {
    fontFamily: FontFamilies.regular,
    fontSize: 12,
    lineHeight: 21,
    color: Palette.textSecondary,
    textDecorationLine: 'underline',
  },
  divider: {
    height: 1,
    backgroundColor: Palette.border,
  },
  sheet: {
    borderTopLeftRadius: 34,
    borderTopRightRadius: 34,
    paddingTop: Spacing.base,
    gap: 24,
  },
  sheetTop: {
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  fieldsStack: {
    gap: 14,
  },
  fieldGroup: {
    gap: 7,
  },
  fieldLabel: {
    fontFamily: FontFamilies.regular,
    fontSize: 16,
    lineHeight: 22,
    color: Palette.textPrimary,
  },
  passwordInput: {
    width: '100%',
    height: 58,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Palette.border,
    backgroundColor: Palette.surface,
    paddingHorizontal: 15,
    fontFamily: FontFamilies.regular,
    fontSize: 14,
    color: Palette.textPrimary,
    ...Shadows.card,
  },
  errorText: {
    fontFamily: FontFamilies.regular,
    fontSize: 12,
    color: '#DC2626',
  },
  primaryBtn: {
    height: 48,
    borderRadius: 12,
    backgroundColor: Palette.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtnText: {
    fontFamily: FontFamilies.medium,
    fontSize: 13,
    lineHeight: 19,
    color: Palette.textInverse,
  },
  confirmInner: {
    width: '100%',
    gap: 14,
  },
  confirmTitle: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 18,
    color: Palette.textPrimary,
  },
  confirmBody: {
    fontFamily: FontFamilies.regular,
    fontSize: 13,
    lineHeight: 20,
    color: Palette.textSecondary,
  },
  confirmBtnsRow: {
    width: '100%',
    gap: 10,
    marginTop: 4,
  },
  cancelBtn: {
    flex: 1,
    height: 44,
    borderRadius: 12,
    backgroundColor: Palette.surfaceSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelBtnText: {
    fontFamily: FontFamilies.medium,
    fontSize: 13,
    color: Palette.textPrimary,
  },
  dangerBtn: {
    flex: 1,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#DC2626',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dangerBtnText: {
    fontFamily: FontFamilies.medium,
    fontSize: 13,
    color: Palette.textInverse,
  },
  pressed: {
    opacity: 0.85,
  },
});
