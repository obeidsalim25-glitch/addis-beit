import React from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { CloseCircleIcon } from '@/components/DetailIcons';
import { SafeText as Text } from '@/components/SafeText';
import { SpringBottomSheet } from '@/components/SpringBottomSheet';
import { Palette, Spacing, Typography } from '@/constants/theme';
import { useLanguage } from '@/context/LanguageContext';

interface AboutSpaceModalProps {
  visible: boolean;
  onClose: () => void;
  title: string;
  body: string;
}

export function AboutSpaceModal({
  visible,
  onClose,
  title,
  body,
}: AboutSpaceModalProps) {
  const { rowDirection, textAlign, writingDirection } = useLanguage();

  return (
    <SpringBottomSheet visible={visible} onClose={onClose} sheetStyle={styles.sheet}>
      <View style={[styles.topRow, { flexDirection: rowDirection }]}>
        <View />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close about this space"
          onPress={onClose}>
          <CloseCircleIcon size={40} />
        </Pressable>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <Text style={[styles.title, { textAlign, writingDirection }]}>{title}</Text>
        <Text style={[styles.body, { textAlign, writingDirection }]}>{body}</Text>
      </ScrollView>
    </SpringBottomSheet>
  );
}

const styles = StyleSheet.create({
  sheet: {
    borderTopLeftRadius: 36,
    borderTopRightRadius: 36,
    paddingTop: 20,
    maxHeight: '78%',
    gap: Spacing.two,
  },
  topRow: {
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  content: {
    gap: Spacing.four,
    paddingBottom: Spacing.three,
  },
  title: {
    ...Typography.pageTitle,
    color: Palette.textPrimary,
  },
  body: {
    ...Typography.body,
    color: Palette.textSecondary,
  },
});
