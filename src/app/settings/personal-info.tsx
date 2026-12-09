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
import { SpringBottomSheet } from '@/components/SpringBottomSheet';
import { FontFamilies, Palette, Radii, Spacing } from '@/constants/theme';
import { useLanguage } from '@/context/LanguageContext';
import { type UserProfileState, useUser } from '@/context/UserContext';
import { SETTINGS_COPY } from '@/data/settingsCopy';
import { hapticLight, hapticSelection } from '@/utils/haptics';

type EditableFieldKey =
  | 'legalName'
  | 'preferredName'
  | 'phone'
  | 'email'
  | 'address';

export default function PersonalInfoScreen() {
  const insets = useSafeAreaInsets();
  const { language, rowDirection, alignStart, textAlign, writingDirection } =
    useLanguage();
  const { profile, updateProfile } = useUser();
  const copy = SETTINGS_COPY[language].personalInfo;

  const [editingField, setEditingField] = useState<EditableFieldKey | null>(null);
  const [draftValue, setDraftValue] = useState('');

  const rows: {
    key: EditableFieldKey;
    label: string;
    value: string;
    keyboardType?: 'default' | 'email-address' | 'phone-pad';
  }[] = [
    { key: 'legalName', label: copy.legalName, value: profile.legalName },
    { key: 'preferredName', label: copy.preferredName, value: profile.preferredName },
    {
      key: 'phone',
      label: copy.phoneNumber,
      value: profile.phone,
      keyboardType: 'phone-pad',
    },
    {
      key: 'email',
      label: copy.email,
      value: profile.email,
      keyboardType: 'email-address',
    },
    { key: 'address', label: copy.residentialAddress, value: profile.address },
  ];

  const activeRow = rows.find((r) => r.key === editingField) ?? null;

  const startEditing = (key: EditableFieldKey, currentValue: string) => {
    hapticSelection();
    setEditingField(key);
    setDraftValue(currentValue);
  };

  const handleSave = () => {
    if (!editingField) return;
    hapticLight();
    const patch: Partial<UserProfileState> = {
      [editingField]: draftValue.trim(),
    };
    updateProfile(patch);
    setEditingField(null);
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

                  <Pressable
                    accessibilityRole="button"
                    onPress={() => startEditing(row.key, row.value)}
                    hitSlop={8}>
                    <Text style={[styles.actionLink, { writingDirection }]}>
                      {hasValue ? copy.edit : copy.add}
                    </Text>
                  </Pressable>
                </View>

                {idx < rows.length - 1 && <View style={styles.rowDivider} />}
              </React.Fragment>
            );
          })}
        </View>
      </ScrollView>

      {/* Edit Field Modal */}
      <SpringBottomSheet
        visible={editingField !== null}
        onClose={() => setEditingField(null)}
        avoidKeyboard
        sheetStyle={styles.sheet}>
        <View style={[styles.sheetHeader, { flexDirection: rowDirection }]}>
          <Text style={[styles.sheetTitle, { textAlign, writingDirection }]}>
            {activeRow?.label}
          </Text>
          <Pressable onPress={() => setEditingField(null)}>
            <CloseCircleIcon size={40} />
          </Pressable>
        </View>

        <TextInput
          autoFocus
          value={draftValue}
          onChangeText={setDraftValue}
          keyboardType={activeRow?.keyboardType ?? 'default'}
          autoCapitalize={activeRow?.key === 'email' ? 'none' : 'words'}
          style={[styles.input, { textAlign, writingDirection }]}
        />

        <Pressable
          accessibilityRole="button"
          onPress={handleSave}
          style={({ pressed }) => [styles.saveBtn, pressed && styles.pressed]}>
          <Text style={[styles.saveBtnText, { writingDirection }]}>{copy.save}</Text>
        </Pressable>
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
  rowDivider: {
    height: 1,
    backgroundColor: Palette.border,
  },
  sheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: Spacing.three,
    gap: 16,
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
