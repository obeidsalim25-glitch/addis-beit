import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ChevronForwardIcon } from '@/components/DetailIcons';
import { SettingsHeader } from '@/components/SettingsHeader';
import { SafeText as Text } from '@/components/SafeText';
import { SafeTextInput as TextInput } from '@/components/SafeTextInput';
import { FontFamilies, Palette, Shadows, Spacing } from '@/constants/theme';
import { useLanguage } from '@/context/LanguageContext';
import { SETTINGS_COPY } from '@/data/settingsCopy';
import { supabase } from '@/lib/supabase';
import { hapticLight, hapticSelection, hapticSuccess } from '@/utils/haptics';

type FeedbackTypeId = 'renting' | 'service' | 'hosting' | 'other';

export default function ShareFeedbackScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { language, rowDirection, alignStart, textAlign, writingDirection } =
    useLanguage();
  const copy = SETTINGS_COPY[language].feedback;

  const [selectedType, setSelectedType] = useState<FeedbackTypeId | null>(null);
  const [selectedTopic, setSelectedTopic] = useState<string | null>(null);
  const [details, setDetails] = useState('');
  const [typeDropdownOpen, setTypeDropdownOpen] = useState(false);
  const [topicDropdownOpen, setTopicDropdownOpen] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(false);

  const selectedTypeLabel =
    copy.types.find((item) => item.id === selectedType)?.label ?? copy.pleaseSelect;
  const availableTopics = selectedType ? copy.topicsByType[selectedType] : [];

  const handleSelectType = (typeId: FeedbackTypeId) => {
    hapticSelection();
    setSelectedType(typeId);
    setSelectedTopic(null);
    setTypeDropdownOpen(false);
  };

  const handleSelectTopic = (topic: string) => {
    hapticSelection();
    setSelectedTopic(topic);
    setTopicDropdownOpen(false);
  };

  const handleSubmit = async () => {
    if (!selectedType || !selectedTopic || submitting) return;

    setSubmitting(true);
    setSubmitError(false);
    try {
      const { error } = await supabase.functions.invoke('submit-feedback', {
        body: {
          type: selectedType,
          topic: selectedTopic,
          details: details.trim(),
        },
      });

      if (error) throw error;

      hapticSuccess();
      setSubmitted(true);
    } catch (error) {
      console.error('Could not submit feedback.', error);
      setSubmitError(true);
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <View style={styles.screen}>
        <SettingsHeader />

        <View style={[styles.submittedWrap, { alignItems: alignStart }]}>
          <Text style={[styles.title, { textAlign, writingDirection }]}>
            {copy.submittedTitle}
          </Text>

          <View style={styles.submittedCopyBlock}>
            <Text style={[styles.submittedHeading, { textAlign, writingDirection }]}>
              {copy.submittedHeading}
            </Text>
            <Text style={[styles.submittedBody, { textAlign, writingDirection }]}>
              {copy.submittedBody}
            </Text>
          </View>
        </View>

        <View
          style={[
            styles.bottomFooter,
            { paddingBottom: Math.max(insets.bottom, Spacing.four) },
          ]}>
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              hapticLight();
              router.back();
            }}
            style={({ pressed }) => [styles.primaryBtn, pressed && styles.pressed]}>
            <Text style={[styles.primaryBtnText, { writingDirection }]}>
              {copy.backToHelp}
            </Text>
          </Pressable>
        </View>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <SettingsHeader />

      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom, Spacing.four) },
        ]}>
        <Text style={[styles.title, { textAlign, writingDirection }]}>{copy.title}</Text>

        {/* Feedback Type Selector */}
        <View style={styles.fieldBlock}>
          <Text style={[styles.questionLabel, { textAlign, writingDirection }]}>
            {copy.typeQuestion}
          </Text>

          <View style={styles.dropdownGroup}>
            <Pressable
              onPress={() => {
                hapticSelection();
                setTypeDropdownOpen((prev) => !prev);
                setTopicDropdownOpen(false);
              }}
              style={[
                styles.dropdownTrigger,
                typeDropdownOpen && styles.dropdownTriggerOpen,
                { flexDirection: rowDirection },
              ]}>
              <Text style={[styles.dropdownValue, { textAlign, writingDirection }]}>
                {selectedTypeLabel}
              </Text>
              <View
                style={[
                  styles.chevronDownCircle,
                  typeDropdownOpen && styles.chevronRotatedUp,
                ]}>
                <ChevronForwardIcon size={18} color={Palette.textSecondary} />
              </View>
            </Pressable>

            {typeDropdownOpen && (
              <View style={styles.dropdownMenu}>
                {copy.types.map((item) => (
                  <Pressable
                    key={item.id}
                    onPress={() => handleSelectType(item.id)}
                    style={styles.dropdownOption}>
                    <Text
                      style={[
                        styles.dropdownOptionText,
                        selectedType === item.id && styles.dropdownOptionActive,
                        { textAlign, writingDirection },
                      ]}>
                      {item.label}
                    </Text>
                  </Pressable>
                ))}
              </View>
            )}
          </View>
        </View>

        {/* Topic Selector (appears once feedback type is selected) */}
        {selectedType && (
          <View style={styles.fieldBlock}>
            <Text style={[styles.questionLabel, { textAlign, writingDirection }]}>
              {copy.topicQuestion}
            </Text>

            <View style={styles.dropdownGroup}>
              <Pressable
                onPress={() => {
                  hapticSelection();
                  setTopicDropdownOpen((prev) => !prev);
                }}
                style={[
                  styles.dropdownTrigger,
                  topicDropdownOpen && styles.dropdownTriggerOpen,
                  { flexDirection: rowDirection },
                ]}>
                <Text style={[styles.dropdownValue, { textAlign, writingDirection }]}>
                  {selectedTopic ?? copy.pleaseSelect}
                </Text>
                <View
                  style={[
                    styles.chevronDownCircle,
                    topicDropdownOpen && styles.chevronRotatedUp,
                  ]}>
                  <ChevronForwardIcon size={18} color={Palette.textSecondary} />
                </View>
              </Pressable>

              {topicDropdownOpen && (
                <View style={styles.dropdownMenu}>
                  {availableTopics.map((topic) => (
                    <Pressable
                      key={topic}
                      onPress={() => handleSelectTopic(topic)}
                      style={styles.dropdownOption}>
                      <Text
                        style={[
                          styles.dropdownOptionText,
                          selectedTopic === topic && styles.dropdownOptionActive,
                          { textAlign, writingDirection },
                        ]}>
                        {topic}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              )}
            </View>
          </View>
        )}

        {/* Add Details (appears once topic is selected) */}
        {selectedType && selectedTopic && (
          <View style={styles.fieldBlock}>
            <Text style={[styles.questionLabel, { textAlign, writingDirection }]}>
              {copy.addDetailsLabel}
            </Text>
            <TextInput
              multiline
              textAlignVertical="top"
              value={details}
              onChangeText={setDetails}
              maxLength={4000}
              placeholder={copy.detailsPlaceholder}
              placeholderTextColor={Palette.textSecondary}
              style={[styles.detailsInput, { textAlign, writingDirection }]}
            />
          </View>
        )}
      </ScrollView>

      {selectedType && selectedTopic && (
        <View
          style={[
            styles.bottomFooter,
            { paddingBottom: Math.max(insets.bottom, Spacing.four) },
          ]}>
          {submitError ? (
            <Text
              accessibilityRole="alert"
              style={[styles.submitError, { textAlign, writingDirection }]}>
              {copy.submitError}
            </Text>
          ) : null}
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ disabled: submitting }}
            disabled={submitting}
            onPress={handleSubmit}
            style={({ pressed }) => [styles.primaryBtn, pressed && styles.pressed]}>
            <Text style={[styles.primaryBtnText, { writingDirection }]}>
              {submitting ? copy.submitting : copy.submit}
            </Text>
          </Pressable>
        </View>
      )}
    </KeyboardAvoidingView>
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
    gap: 18,
  },
  title: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 28,
    lineHeight: 38,
    color: Palette.textPrimary,
  },
  fieldBlock: {
    gap: 8,
    overflow: 'visible',
  },
  dropdownGroup: {
    gap: 0,
    overflow: 'visible',
  },
  questionLabel: {
    fontFamily: FontFamilies.regular,
    fontSize: 16,
    lineHeight: 28,
    color: Palette.textPrimary,
  },
  dropdownTrigger: {
    minHeight: 58,
    backgroundColor: Palette.surface,
    borderWidth: 1,
    borderColor: Palette.border,
    borderRadius: 20,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'space-between',
    ...Shadows.card,
  },
  dropdownTriggerOpen: {
    borderBottomLeftRadius: 6,
    borderBottomRightRadius: 6,
  },
  dropdownValue: {
    flex: 1,
    fontFamily: FontFamilies.regular,
    fontSize: 14,
    lineHeight: 21,
    color: Palette.textPrimary,
  },
  chevronDownCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: Palette.surfaceSubtle,
    alignItems: 'center',
    justifyContent: 'center',
    transform: [{ rotate: '90deg' }],
  },
  chevronRotatedUp: {
    transform: [{ rotate: '-90deg' }],
  },
  dropdownMenu: {
    backgroundColor: Palette.surface,
    borderWidth: 1,
    borderTopWidth: 0,
    borderColor: Palette.border,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 12,
    ...Shadows.card,
  },
  dropdownOption: {
    paddingVertical: 4,
  },
  dropdownOptionText: {
    fontFamily: FontFamilies.regular,
    fontSize: 15,
    lineHeight: 22,
    color: Palette.textPrimary,
  },
  dropdownOptionActive: {
    fontFamily: FontFamilies.semiBold,
    color: Palette.primary,
  },
  detailsInput: {
    minHeight: 168,
    backgroundColor: Palette.surface,
    borderWidth: 1,
    borderColor: Palette.border,
    borderRadius: 18,
    padding: 16,
    fontFamily: FontFamilies.regular,
    fontSize: 14,
    lineHeight: 21,
    color: Palette.textPrimary,
    ...Shadows.card,
  },
  submitError: {
    marginBottom: Spacing.sm,
    fontFamily: FontFamilies.regular,
    fontSize: 13,
    lineHeight: 20,
    color: '#B42318',
  },
  bottomFooter: {
    paddingHorizontal: Spacing.base,
    paddingTop: Spacing.sm,
  },
  primaryBtn: {
    minHeight: 48,
    paddingHorizontal: 22,
    paddingVertical: 13,
    borderRadius: 8,
    backgroundColor: Palette.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtnText: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 16,
    color: Palette.textInverse,
  },
  submittedWrap: {
    flex: 1,
    paddingHorizontal: Spacing.base,
    paddingTop: 22,
    gap: 14,
  },
  submittedCopyBlock: {
    gap: 8,
    width: '100%',
  },
  submittedHeading: {
    fontFamily: FontFamilies.regular,
    fontSize: 16,
    lineHeight: 26,
    color: Palette.textPrimary,
  },
  submittedBody: {
    fontFamily: FontFamilies.regular,
    fontSize: 16,
    lineHeight: 28,
    color: Palette.textPrimary,
  },
  pressed: {
    opacity: 0.85,
  },
});
