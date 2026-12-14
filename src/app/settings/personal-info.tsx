import React, { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CloseCircleIcon } from '@/components/DetailIcons';
import { SettingsHeader } from '@/components/SettingsHeader';
import { SafeText as Text } from '@/components/SafeText';
import { SafeTextInput as TextInput } from '@/components/SafeTextInput';
import { SpringBottomSheet } from '@/components/SpringBottomSheet';
import { FontFamilies, Palette, Radii, Shadows, Spacing } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { type UserProfileState, useUser } from '@/context/UserContext';
import { SETTINGS_COPY } from '@/data/settingsCopy';
import { hapticLight, hapticSelection } from '@/utils/haptics';

type EditableFieldKey =
  | 'legalName'
  | 'preferredName'
  | 'phone'
  | 'whatsapp'
  | 'email'
  | 'address';

export default function PersonalInfoScreen() {
  const insets = useSafeAreaInsets();
  const { language, rowDirection, alignStart, textAlign, writingDirection } =
    useLanguage();
  const { profile, updateProfile } = useUser();
  const { updateProfile: syncProfile } = useAuth();
  const copy = SETTINGS_COPY[language].personalInfo;

  const [editingField, setEditingField] = useState<EditableFieldKey | null>(null);
  const [draftValue, setDraftValue] = useState('');
  const [saveError, setSaveError] = useState(false);

  const rows: {
    key: EditableFieldKey;
    label: string;
    value: string;
    keyboardType?: 'default' | 'email-address' | 'phone-pad';
    editable: boolean;
  }[] = [
    { key: 'legalName', label: copy.legalName, value: profile.legalName, editable: true },
    {
      key: 'preferredName',
      label: copy.preferredName,
      value: profile.preferredName,
      editable: true,
    },
    {
      key: 'phone',
      label: copy.phoneNumber,
      value: profile.phone,
      keyboardType: 'phone-pad',
      editable: true,
    },
    {
      key: 'whatsapp',
      label: copy.whatsapp,
      value: profile.whatsapp,
      keyboardType: 'phone-pad',
      editable: true,
    },
    {
      key: 'email',
      label: copy.email,
      value: profile.email,
      keyboardType: 'email-address',
      editable: false,
    },
    {
      key: 'address',
      label: copy.residentialAddress,
      value: profile.address,
      editable: true,
    },
  ];

  const activeRow = rows.find((r) => r.key === editingField) ?? null;

  const startEditing = (key: EditableFieldKey, currentValue: string) => {
    hapticSelection();
    setSaveError(false);
    setEditingField(key);
    setDraftValue(currentValue);
  };

  const handleSave = async () => {
    if (!editingField) return;
    hapticLight();
    setSaveError(false);
    const value = draftValue.trim();
    const patch: Partial<UserProfileState> = {
      [editingField]: value,
    };
    try {
      if (editingField === 'legalName') {
        await syncProfile({ full_name: value || null });
      } else if (editingField === 'phone') {
        await syncProfile({ phone: value || null });
      } else if (editingField === 'whatsapp') {
        await syncProfile({ whatsapp: value || null });
      }
      updateProfile(patch);
      setEditingField(null);
    } catch (error) {
      console.error('Could not save the profile field to Supabase.', error);
      setSaveError(true);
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

        <View style={styles.rowsStack}>
          {rows.map((row, idx) => {
            const hasValue = row.value.trim().length > 0;
            return (
              <React.Fragment key={row.key}>
                <View style={[styles.rowItem, { flexDirection: rowDirection }]}>
                  <View style={[styles.rowLeft, { alignItems: alignStart }]}>
                    <Text style={[styles.rowLabel, { textAlign, writingDirection }]}>
                      {row.label}
                    </Text>
                    <Text
                      style={[
                        styles.rowValue,
                        row.key === 'phone' && styles.ltrValue,
                        { textAlign, writingDirection },
                      ]}>
                      {hasValue ? row.value : copy.notProvided}
                    </Text>
                  </View>

                  {row.editable ? (
                    <Pressable
                      accessibilityRole="button"
                      onPress={() => startEditing(row.key, row.value)}
                      hitSlop={8}>
                      <Text style={[styles.actionLink, { writingDirection }]}>
                        {hasValue ? copy.edit : copy.add}
                      </Text>
                    </Pressable>
                  ) : null}
                </View>

                {idx < rows.length - 1 && <View style={styles.rowDivider} />}
              </React.Fragment>
            );
          })}
        </View>
        <Text style={[styles.note, { textAlign, writingDirection }]}>
          {copy.phoneHint}
        </Text>
        <Text style={[styles.note, { textAlign, writingDirection }]}>
          {copy.emailManagedByOtp}
        </Text>
      </ScrollView>

      {/* Edit Field Modal */}
      <SpringBottomSheet
        visible={editingField !== null}
        onClose={() => setEditingField(null)}
        avoidKeyboard
        sheetStyle={styles.sheet}>
        <View style={styles.sheetContent}>
          <View style={[styles.sheetHeader, { flexDirection: rowDirection }]}>
            <Text style={[styles.sheetTitle, { textAlign, writingDirection }]}>
              {activeRow?.label}
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={language === 'ar' ? 'إغلاق' : 'Close'}
              onPress={() => setEditingField(null)}>
              <CloseCircleIcon size={40} />
            </Pressable>
          </View>

          <TextInput
            autoFocus
            value={draftValue}
            onChangeText={setDraftValue}
            keyboardType={activeRow?.keyboardType ?? 'default'}
            autoCapitalize={
              activeRow?.key === 'email' ||
              activeRow?.key === 'phone' ||
              activeRow?.key === 'whatsapp'
                ? 'none'
                : 'words'
            }
            placeholder={
              activeRow?.key === 'phone' || activeRow?.key === 'whatsapp'
                ? '+251 9...'
                : undefined
            }
            style={[styles.input, { textAlign, writingDirection }]}
          />

          {saveError ? (
            <Text style={[styles.errorText, { textAlign, writingDirection }]}>
              {SETTINGS_COPY[language].auth.profileSaveError}
            </Text>
          ) : null}

          <Pressable
            accessibilityRole="button"
            onPress={() => void handleSave()}
            style={({ pressed }) => [styles.saveBtn, pressed && styles.pressed]}>
            <Text style={[styles.saveBtnText, { writingDirection}]}>{copy.save}</Text>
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
    gap: 22,
  },
  title: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 28,
    lineHeight: 38,
    color: Palette.textPrimary,
  },
  rowsStack: {
    gap: 20,
  },
  rowItem: {
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 16,
  },
  rowLeft: {
    flex: 1,
    gap: 2,
  },
  rowLabel: {
    fontFamily: FontFamilies.regular,
    fontSize: 14,
    lineHeight: 21,
    color: Palette.textPrimary,
  },
  rowValue: {
    fontFamily: FontFamilies.regular,
    fontSize: 14,
    lineHeight: 21,
    color: Palette.textSecondary,
  },
  ltrValue: {
    writingDirection: 'ltr',
  },
  actionLink: {
    fontFamily: FontFamilies.regular,
    fontSize: 14,
    lineHeight: 21,
    color: Palette.textPrimary,
    textDecorationLine: 'underline',
  },
  note: {
    fontFamily: FontFamilies.regular,
    fontSize: 12,
    lineHeight: 18,
    color: Palette.textSecondary,
  },
  errorText: {
    fontFamily: FontFamilies.regular,
    fontSize: 13,
    lineHeight: 20,
    color: '#B42318',
  },
  rowDivider: {
    height: 1,
    backgroundColor: Palette.border,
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
    lineHeight: 24,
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
    fontSize: 15,
    color: Palette.textPrimary,
    ...Shadows.card,
  },
  saveBtn: {
    height: 48,
    borderRadius: 12,
    backgroundColor: Palette.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveBtnText: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 14,
    color: Palette.textInverse,
  },
  pressed: {
    opacity: 0.85,
  },
});
