import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { CloseCircleIcon, StarIcon } from '@/components/DetailIcons';
import { SafeText as Text } from '@/components/SafeText';
import { SafeTextInput as TextInput } from '@/components/SafeTextInput';
import { SpringBottomSheet } from '@/components/SpringBottomSheet';
import { FontFamilies, Palette, Radii, Shadows, Spacing } from '@/constants/theme';
import { useLanguage } from '@/context/LanguageContext';
import type { ListingReviewRating } from '@/data/reviews';

const BRAND_GREEN = '#0B4F32';
const STAR_RATINGS: ListingReviewRating[] = [1, 2, 3, 4, 5];

interface LeaveReviewModalProps {
  visible: boolean;
  onClose: () => void;
  onSubmit: (rating: ListingReviewRating, comment: string) => Promise<void>;
}

export function LeaveReviewModal({ visible, onClose, onSubmit }: LeaveReviewModalProps) {
  const { t, rowDirection, alignStart, textAlign, writingDirection } = useLanguage();
  const [rating, setRating] = useState<ListingReviewRating | null>(null);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);

  const handleClose = () => {
    if (submitting) return;
    setRating(null);
    setComment('');
    setSaveFailed(false);
    onClose();
  };

  const handleSubmit = async () => {
    if (rating === null || submitting) return;

    setSubmitting(true);
    setSaveFailed(false);

    try {
      await onSubmit(rating, comment.trim());
      setRating(null);
      setComment('');
      onClose();
    } catch (error: unknown) {
      console.error('Unable to save listing review.', error);
      setSaveFailed(true);
    } finally {
      setSubmitting(false);
    }
  };

  const submitDisabled = rating === null || submitting;

  return (
    <SpringBottomSheet
      visible={visible}
      onClose={handleClose}
      avoidKeyboard
      sheetStyle={styles.sheet}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}>
        <View style={[styles.header, { flexDirection: rowDirection }]}>
          <Text style={[styles.title, { textAlign, writingDirection }]}>
            {t.details.reviewModalTitle}
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t.details.reviewClose}
            disabled={submitting}
            hitSlop={8}
            onPress={handleClose}>
            <CloseCircleIcon size={36} />
          </Pressable>
        </View>

        <View style={styles.ratingSection}>
          <Text style={[styles.fieldLabel, { textAlign, writingDirection }]}>
            {t.details.reviewRatingPrompt}
          </Text>
          <View style={[styles.starRow, { flexDirection: rowDirection }]}>
            {STAR_RATINGS.map((value) => (
              <Pressable
                key={value}
                accessibilityRole="radio"
                accessibilityLabel={t.details.reviewStarLabel(value)}
                accessibilityState={{ selected: rating === value }}
                disabled={submitting}
                hitSlop={4}
                onPress={() => setRating(value)}
                style={styles.starButton}>
                <StarIcon
                  size={30}
                  color={rating !== null && value <= rating ? BRAND_GREEN : Palette.textMuted}
                  filled={rating !== null && value <= rating}
                />
              </Pressable>
            ))}
          </View>
          <Text style={[styles.ratingHint, { textAlign, writingDirection }]}>
            {rating === null
              ? t.details.reviewRatingRequired
              : t.details.reviewSelectedRating(rating)}
          </Text>
        </View>

        <View style={styles.commentSection}>
          <Text style={[styles.fieldLabel, { textAlign, writingDirection }]}>
            {t.details.reviewCommentLabel}
          </Text>
          <TextInput
            accessibilityLabel={t.details.reviewCommentLabel}
            multiline
            maxLength={1000}
            onChangeText={setComment}
            placeholder={t.details.reviewCommentPlaceholder}
            placeholderTextColor={Palette.textSecondary}
            selectionColor={BRAND_GREEN}
            style={[
              styles.commentInput,
              { textAlign, writingDirection, alignSelf: alignStart },
            ]}
            textAlignVertical="top"
            underlineColorAndroid="transparent"
            value={comment}
          />
        </View>

        {saveFailed ? (
          <Text accessibilityRole="alert" style={styles.errorText}>
            {t.details.reviewSaveError}
          </Text>
        ) : null}

        <Pressable
          accessibilityRole="button"
          accessibilityState={{ disabled: submitDisabled }}
          disabled={submitDisabled}
          onPress={handleSubmit}
          style={[
            styles.submitButton,
            submitDisabled && styles.submitButtonDisabled,
          ]}>
          <Text
            style={[
              styles.submitButtonText,
              submitDisabled && styles.submitButtonTextDisabled,
            ]}>
            {submitting ? t.details.reviewSubmitting : t.details.reviewSubmit}
          </Text>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          disabled={submitting}
          onPress={handleClose}
          style={styles.cancelButton}>
          <Text style={styles.cancelButtonText}>{t.details.reviewCancel}</Text>
        </Pressable>
      </ScrollView>
    </SpringBottomSheet>
  );
}

const styles = StyleSheet.create({
  sheet: {
    paddingTop: Spacing.two,
    maxHeight: '88%',
    gap: Spacing.two,
  },
  content: {
    gap: Spacing.three,
    paddingBottom: Spacing.two,
  },
  header: {
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  title: {
    flex: 1,
    fontFamily: FontFamilies.semiBold,
    fontSize: 20,
    lineHeight: 28,
    color: Palette.textPrimary,
  },
  ratingSection: {
    gap: 8,
  },
  fieldLabel: {
    fontFamily: FontFamilies.medium,
    fontSize: 14,
    lineHeight: 22,
    color: Palette.textPrimary,
  },
  starRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  starButton: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ratingHint: {
    fontFamily: FontFamilies.regular,
    fontSize: 12,
    lineHeight: 19,
    color: Palette.textSecondary,
  },
  commentSection: {
    gap: 8,
  },
  commentInput: {
    width: '100%',
    minHeight: 116,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: Palette.border,
    borderRadius: Radii.md,
    backgroundColor: Palette.surface,
    fontFamily: FontFamilies.regular,
    fontSize: 14,
    lineHeight: 22,
    color: Palette.textPrimary,
  },
  errorText: {
    fontFamily: FontFamilies.regular,
    fontSize: 13,
    lineHeight: 20,
    color: '#A12424',
  },
  submitButton: {
    minHeight: 50,
    borderRadius: Radii.pill,
    backgroundColor: BRAND_GREEN,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadows.soft,
  },
  submitButtonDisabled: {
    backgroundColor: Palette.primarySoft,
  },
  submitButtonText: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 15,
    lineHeight: 22,
    color: Palette.textInverse,
  },
  submitButtonTextDisabled: {
    color: BRAND_GREEN,
  },
  cancelButton: {
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelButtonText: {
    fontFamily: FontFamilies.medium,
    fontSize: 14,
    lineHeight: 21,
    color: Palette.textSecondary,
  },
});
