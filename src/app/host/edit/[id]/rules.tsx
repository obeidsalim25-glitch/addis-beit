import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import { PressableScale } from '@/components/AnimatedPrimitives';
import { CloseCircleIcon } from '@/components/DetailIcons';
import { HostCheckbox, HostHeader } from '@/components/host/HostChrome';
import { SafeText as Text } from '@/components/SafeText';
import { SafeTextInput as TextInput } from '@/components/SafeTextInput';
import { SpringBottomSheet } from '@/components/SpringBottomSheet';
import { FontFamilies, Palette, Radii, Shadows } from '@/constants/theme';
import { useHost } from '@/context/HostContext';
import { hapticLight, hapticSuccess } from '@/utils/haptics';

const STANDARD_RULES: { title: string; subtitle: string }[] = [
  { title: 'No smoking', subtitle: 'Keep the home smoke-free.' },
  { title: 'No parties or events', subtitle: 'Help keep the neighborhood peaceful.' },
  { title: 'Pets allowed', subtitle: 'Let guests know pets are welcome.' },
  { title: 'Quiet hours: 10 PM–7 AM', subtitle: 'Keep noise low during these hours.' },
];

export default function EditListingRulesScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { getListingById, updateListing } = useHost();

  const listing = getListingById(id ?? '');
  const [standardRules, setStandardRules] = useState<string[]>(listing?.standardRules ?? []);
  const [additionalRules, setAdditionalRules] = useState(listing?.additionalRules ?? '');
  const [standardDraft, setStandardDraft] = useState<string[]>(standardRules);
  const [additionalDraft, setAdditionalDraft] = useState(additionalRules);
  const [standardSheetVisible, setStandardSheetVisible] = useState(false);
  const [additionalSheetVisible, setAdditionalSheetVisible] = useState(false);

  if (!listing) {
    return (
      <View style={styles.root}>
        <HostHeader onBack={() => router.back()} />
      </View>
    );
  }

  const toggleStandardDraft = (rule: string) => {
    hapticLight();
    setStandardDraft((prev) =>
      prev.includes(rule) ? prev.filter((item) => item !== rule) : [...prev, rule]
    );
  };

  const handleDone = () => {
    hapticSuccess();
    updateListing(listing.id, { standardRules, additionalRules });
    router.back();
  };

  return (
    <View style={styles.root}>
      <HostHeader onBack={() => router.back()} />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Home rules</Text>

        <View style={styles.group}>
          <Text style={styles.groupTitle}>Standard home rules</Text>
          <Text style={styles.groupSub}>Set the house rules guests need to follow.</Text>

          {standardRules.length > 0 ? (
            <View style={styles.activePills}>
              {standardRules.map((rule) => (
                <View key={rule} style={styles.ruleBadge}>
                  <Text style={styles.ruleBadgeText}>{rule}</Text>
                </View>
              ))}
            </View>
          ) : null}

          <PressableScale
            onPress={() => {
              hapticLight();
              setStandardDraft(standardRules);
              setStandardSheetVisible(true);
            }}
            style={styles.outlineAddBtn}>
            <Svg width={14} height={14} viewBox="0 0 14 14" fill="none">
              <Path
                d="M7 1.5V12.5M1.5 7H12.5"
                stroke={Palette.textPrimary}
                strokeWidth={1.6}
                strokeLinecap="round"
              />
            </Svg>
            <Text style={styles.outlineAddText}>
              {standardRules.length > 0 ? 'Edit rules' : 'Add rules'}
            </Text>
          </PressableScale>
        </View>

        <View style={styles.group}>
          <Text style={styles.groupTitle}>Additional rules</Text>
          <Text style={styles.groupSub}>Add any other guidelines for your guests.</Text>

          {additionalRules.trim().length > 0 ? (
            <View style={styles.noteCard}>
              <Text style={styles.noteCardText}>{additionalRules}</Text>
            </View>
          ) : null}

          <PressableScale
            onPress={() => {
              hapticLight();
              setAdditionalDraft(additionalRules);
              setAdditionalSheetVisible(true);
            }}
            style={styles.outlineAddBtn}>
            <Svg width={14} height={14} viewBox="0 0 14 14" fill="none">
              <Path
                d="M7 1.5V12.5M1.5 7H12.5"
                stroke={Palette.textPrimary}
                strokeWidth={1.6}
                strokeLinecap="round"
              />
            </Svg>
            <Text style={styles.outlineAddText}>
              {additionalRules.trim().length > 0 ? 'Edit rules' : 'Add rules'}
            </Text>
          </PressableScale>
        </View>
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 16) }]}>
        <PressableScale onPress={handleDone} style={styles.primaryBtn}>
          <Text style={styles.primaryBtnText}>Done</Text>
        </PressableScale>
      </View>

      {/* Standard Home Rules Sheet (`1100:7896`) */}
      <SpringBottomSheet
        visible={standardSheetVisible}
        onClose={() => setStandardSheetVisible(false)}>
        <View style={styles.sheetWrap}>
          <View style={styles.sheetTopClose}>
            <PressableScale onPress={() => setStandardSheetVisible(false)}>
              <CloseCircleIcon size={40} />
            </PressableScale>
          </View>
          <Text style={styles.sheetTitle}>Standard home rules</Text>
          <Text style={styles.groupSub}>Choose the rules guests need to follow.</Text>

          <View style={styles.ruleOptionList}>
            {STANDARD_RULES.map((rule) => {
              const checked = standardDraft.includes(rule.title);
              return (
                <PressableScale
                  key={rule.title}
                  onPress={() => toggleStandardDraft(rule.title)}
                  style={styles.ruleOptionCard}>
                  <HostCheckbox checked={checked} />
                  <View style={styles.ruleOptionCopy}>
                    <Text style={styles.ruleOptionTitle}>{rule.title}</Text>
                    <Text style={styles.ruleOptionSub}>{rule.subtitle}</Text>
                  </View>
                </PressableScale>
              );
            })}
          </View>

          <PressableScale
            onPress={() => {
              hapticSuccess();
              setStandardRules(standardDraft);
              setStandardSheetVisible(false);
            }}
            style={styles.primaryBtn}>
            <Text style={styles.primaryBtnText}>Save rules</Text>
          </PressableScale>

          <PressableScale
            onPress={() => setStandardSheetVisible(false)}
            style={styles.cancelBtn}>
            <Text style={styles.cancelText}>Cancel</Text>
          </PressableScale>
        </View>
      </SpringBottomSheet>

      {/* Additional Rules Sheet (`1100:7876`) */}
      <SpringBottomSheet
        visible={additionalSheetVisible}
        onClose={() => setAdditionalSheetVisible(false)}
        avoidKeyboard>
        <View style={styles.sheetWrap}>
          <View style={styles.sheetTopClose}>
            <PressableScale onPress={() => setAdditionalSheetVisible(false)}>
              <CloseCircleIcon size={40} />
            </PressableScale>
          </View>
          <Text style={styles.sheetTitle}>Additional rules</Text>
          <Text style={styles.groupSub}>
            Share quiet-time expectations, shoe policy, or key return notes.
          </Text>
          <TextInput
            value={additionalDraft}
            onChangeText={setAdditionalDraft}
            placeholder="Write additional house rules..."
            placeholderTextColor={Palette.textSecondary}
            multiline
            style={styles.additionalInput}
          />
          <PressableScale
            onPress={() => {
              hapticSuccess();
              setAdditionalRules(additionalDraft);
              setAdditionalSheetVisible(false);
            }}
            style={styles.primaryBtn}>
            <Text style={styles.primaryBtnText}>Save rules</Text>
          </PressableScale>
          <PressableScale
            onPress={() => setAdditionalSheetVisible(false)}
            style={styles.cancelBtn}>
            <Text style={styles.cancelText}>Cancel</Text>
          </PressableScale>
        </View>
      </SpringBottomSheet>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Palette.surfaceAlt,
  },
  scroll: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 28,
    gap: 26,
  },
  title: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 24,
    color: Palette.primary,
  },
  group: {
    gap: 10,
  },
  groupTitle: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 16,
    color: Palette.textPrimary,
  },
  groupSub: {
    fontFamily: FontFamilies.regular,
    fontSize: 14,
    lineHeight: 20,
    color: Palette.textSecondary,
  },
  activePills: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 4,
  },
  ruleBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: Radii.pill,
    backgroundColor: Palette.primarySoft,
  },
  ruleBadgeText: {
    fontFamily: FontFamilies.medium,
    fontSize: 12,
    color: Palette.primary,
  },
  noteCard: {
    backgroundColor: Palette.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Palette.border,
    padding: 14,
    ...Shadows.soft,
  },
  noteCardText: {
    fontFamily: FontFamilies.regular,
    fontSize: 14,
    lineHeight: 20,
    color: Palette.textPrimary,
  },
  outlineAddBtn: {
    height: 52,
    borderRadius: Radii.xs,
    borderWidth: 1,
    borderColor: Palette.primary,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 4,
    backgroundColor: Palette.surface,
  },
  outlineAddText: {
    fontFamily: FontFamilies.medium,
    fontSize: 16,
    color: Palette.textPrimary,
  },
  footer: {
    backgroundColor: Palette.surface,
    borderTopWidth: 1,
    borderTopColor: Palette.border,
    paddingHorizontal: 20,
    paddingTop: 14,
  },
  primaryBtn: {
    height: 52,
    borderRadius: Radii.xs,
    backgroundColor: Palette.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtnText: {
    fontFamily: FontFamilies.medium,
    fontSize: 16,
    color: Palette.textInverse,
  },
  sheetWrap: {
    gap: 14,
  },
  sheetTopClose: {
    alignItems: 'flex-end',
  },
  sheetTitle: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 22,
    color: Palette.primary,
  },
  ruleOptionList: {
    gap: 10,
  },
  ruleOptionCard: {
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Palette.border,
    paddingHorizontal: 14,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: Palette.surface,
    ...Shadows.card,
  },
  ruleOptionCopy: {
    flex: 1,
    gap: 2,
  },
  ruleOptionTitle: {
    fontFamily: FontFamilies.medium,
    fontSize: 15,
    color: Palette.textPrimary,
  },
  ruleOptionSub: {
    fontFamily: FontFamilies.regular,
    fontSize: 13,
    color: Palette.textSecondary,
  },
  cancelBtn: {
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelText: {
    fontFamily: FontFamilies.medium,
    fontSize: 16,
    color: Palette.textPrimary,
  },
  additionalInput: {
    minHeight: 120,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Palette.border,
    padding: 14,
    fontFamily: FontFamilies.regular,
    fontSize: 14,
    color: Palette.textPrimary,
    textAlignVertical: 'top',
    backgroundColor: Palette.surface,
    ...Shadows.card,
  },
});
