import { Image } from 'expo-image';
import { type Href, useRouter } from 'expo-router';
import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path } from 'react-native-svg';

import { PressableScale } from '@/components/AnimatedPrimitives';
import { CloseCircleIcon } from '@/components/DetailIcons';
import { HostHeader, HostStepFooter } from '@/components/host/HostChrome';
import { SpringBottomSheet } from '@/components/SpringBottomSheet';
import { FontFamilies, Palette, Radii, Shadows } from '@/constants/theme';
import { useHost } from '@/context/HostContext';
import { useLanguage } from '@/context/LanguageContext';
import { hapticLight } from '@/utils/haptics';

const STORY_HERO = require('../../../../assets/images/host-create/story-hero.png');
const SPACE_HERO = require('../../../../assets/images/host-create/space-hero.png');

export default function HostCreateIntroScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { height: windowHeight } = useWindowDimensions();
  const heroHeight = Math.min(510, Math.max(220, windowHeight * 0.52));
  const { language, rowDirection, textAlign, writingDirection } = useLanguage();
  const isAr = language === 'ar';
  const { draft, updateDraft } = useHost();

  const [phase, setPhase] = useState<'story' | 'step1'>('story');
  const [addressModalVisible, setAddressModalVisible] = useState(false);
  const [streetDraft, setStreetDraft] = useState(draft.address.street);
  const [cityDraft, setCityDraft] = useState(draft.address.city);
  const [addressError, setAddressError] = useState(false);

  const handleExit = () => {
    hapticLight();
    router.replace('/host' as Href);
  };

  const handleConfirmAddressSheet = () => {
    const street = streetDraft.trim();
    const city = cityDraft.trim();
    if (!street || !city) {
      setAddressError(true);
      return;
    }

    hapticLight();
    updateDraft({
      address: {
        ...draft.address,
        street,
        city,
        pinConfirmed: false,
      },
    });
    setAddressError(false);
    setAddressModalVisible(false);
    setPhase('step1');
  };

  if (phase === 'step1') {
    return (
      <View style={styles.root}>
        <View style={[styles.heroPhotoWrap, { height: heroHeight }]}>
          <Image source={SPACE_HERO} style={styles.heroPhoto} contentFit="cover" />
          <HostHeader showBack={false} onExit={handleExit} transparent />
        </View>

        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.step1Body}
          showsVerticalScrollIndicator={false}>
          <Text style={[styles.eyebrow, { textAlign, writingDirection }]}>
            {isAr ? '01 · الأساسيات' : '01 · The essentials'}
          </Text>
          <Text style={[styles.stepTitle, { textAlign, writingDirection }]}>
            {isAr ? 'ابدأ بمساحتك' : 'Start with your space'}
          </Text>
          <Text style={[styles.stepSubtitle, { textAlign, writingDirection }]}>
            {isAr
              ? 'تساعد التفاصيل المدروسة الضيوف في العثور على المكان المناسب. أخبرنا عن عقارك وكيف سيقيم الضيوف وعدد الأشخاص الذين يمكنك استقبالهم.'
              : 'A few thoughtful details help guests find their fit. Tell us about your property, how they’ll stay and how many people you can welcome.'}
          </Text>
        </ScrollView>

        <HostStepFooter
          stepLabel={isAr ? '01 / 15 · مساحتك' : '01 / 15 · Your space'}
          onContinue={() => router.push('/host/create/basics' as Href)}
        />
      </View>
    );
  }

  return (
    <View style={styles.root}>
      {/* Pure White Top Header with Back, Brand Wordmark & Close Button (`714:7606`) */}
      <View
        style={[
          styles.storyHeader,
          { flexDirection: rowDirection, paddingTop: Math.max(insets.top + 12, 24) },
        ]}>
        <View style={styles.wordmarkCol}>
          <Text style={[styles.wordmarkLine, { textAlign, writingDirection }]}>
            {isAr ? 'قصة' : 'THE'}
          </Text>
          <Text style={[styles.wordmarkLine, { textAlign, writingDirection }]}>
            {isAr ? 'التصميم' : 'DESIGN'}
          </Text>
          {!isAr ? <Text style={styles.wordmarkLine}>STORY</Text> : null}
        </View>
        <PressableScale
          accessibilityRole="button"
          accessibilityLabel={isAr ? 'إغلاق الإعداد' : 'Close setup'}
          onPress={handleExit}>
          <CloseCircleIcon size={40} />
        </PressableScale>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.storyContent, { paddingBottom: Math.max(insets.bottom, 24) }]}
        showsVerticalScrollIndicator={false}>
        <Image
          source={STORY_HERO}
          style={[styles.storyHero, { height: heroHeight * 0.64 }]}
          contentFit="cover"
        />

        <View style={styles.storyCopyWrap}>
          <Text style={[styles.storyTitle, { writingDirection }]}>
            {isAr ? 'لكل مكان قصة.' : 'Every place has a story.'}
          </Text>
          <Text style={[styles.storySubtitle, { writingDirection }]}>
            {isAr
              ? 'لنروِ قصتك. ابدأ بالعنوان ثم أضف تفاصيل مساحتك.'
              : 'Let’s tell yours. Start with the address, then bring your space to life.'}
          </Text>

          <View style={styles.addressPillOuter}>
            <PressableScale
              accessibilityRole="button"
              onPress={() => {
                hapticLight();
                setAddressModalVisible(true);
              }}
              style={[styles.addressSearchPill, { flexDirection: rowDirection }]}>
              <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
                <Circle cx={11} cy={11} r={7} stroke={Palette.textPrimary} strokeWidth={1.8} />
                <Path
                  d="M16.5 16.5L21 21"
                  stroke={Palette.textPrimary}
                  strokeWidth={1.8}
                  strokeLinecap="round"
                />
              </Svg>
              <Text style={[styles.addressPlaceholder, { textAlign, writingDirection }]}>
                {draft.address.street
                  ? `${draft.address.street}, ${draft.address.city}`
                  : isAr
                    ? 'أدخل عنوانك'
                    : 'Enter your address'}
              </Text>
            </PressableScale>
          </View>
        </View>
      </ScrollView>

      <SpringBottomSheet
        visible={addressModalVisible}
        onClose={() => setAddressModalVisible(false)}
        avoidKeyboard>
        <View style={styles.sheetWrap}>
          <View style={styles.sheetTopClose}>
            <PressableScale onPress={() => setAddressModalVisible(false)}>
              <CloseCircleIcon size={40} />
            </PressableScale>
          </View>
          <Text style={[styles.sheetTitle, { textAlign, writingDirection }]}>
            {isAr ? 'أين يقع مكانك؟' : 'Where’s your place?'}
          </Text>
          <Text style={[styles.sheetSub, { textAlign, writingDirection }]}>
            {isAr
              ? 'لن يرى الضيوف عنوان الشارع الدقيق إلا بعد تأكيد الحجز.'
              : 'Guests only receive your exact street details after their reservation is confirmed.'}
          </Text>

          <View style={styles.inputGroup}>
            <Text style={[styles.inputLabel, { textAlign, writingDirection }]}>
              {isAr ? 'عنوان الشارع' : 'Street address'}
            </Text>
            <TextInput
              value={streetDraft}
              onChangeText={(value) => {
                setStreetDraft(value);
                setAddressError(false);
              }}
              placeholder={isAr ? 'مثال: شارع الكاميرون، بولي' : 'e.g. Cameroon Street, Bole'}
              placeholderTextColor={Palette.textSecondary}
              style={[styles.input, { textAlign, writingDirection }]}
            />
          </View>

          {addressError ? (
            <Text
              accessibilityRole="alert"
              style={[styles.addressError, { textAlign, writingDirection }]}>
              {isAr
                ? 'أدخل عنوان الشارع والحي أو المدينة.'
                : 'Enter your street address and neighborhood or city.'}
            </Text>
          ) : null}

          <View style={styles.inputGroup}>
            <Text style={[styles.inputLabel, { textAlign, writingDirection }]}>
              {isAr ? 'الحي / المدينة' : 'Neighborhood / City'}
            </Text>
            <TextInput
              value={cityDraft}
              onChangeText={(value) => {
                setCityDraft(value);
                setAddressError(false);
              }}
              placeholder={isAr ? 'مثال: أديس أبابا' : 'e.g. Addis Ababa'}
              placeholderTextColor={Palette.textSecondary}
              style={[styles.input, { textAlign, writingDirection }]}
            />
          </View>

          <PressableScale onPress={handleConfirmAddressSheet} style={styles.primaryFullBtn}>
            <Text style={[styles.primaryFullText, { writingDirection }]}>
              {isAr ? 'ابدأ قصتك' : 'Start your story'}
            </Text>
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
  storyHeader: {
    backgroundColor: Palette.surface,
    height: 187,
    paddingHorizontal: 15,
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  wordmarkCol: {
    gap: 0,
    marginTop: 6,
  },
  wordmarkLine: {
    fontFamily: FontFamilies.regular,
    fontSize: 32,
    lineHeight: 36,
    color: Palette.primary,
  },
  scroll: {
    flex: 1,
  },
  storyContent: {
    gap: 32,
  },
  storyHero: {
    width: '100%',
    height: 323,
  },
  storyCopyWrap: {
    paddingHorizontal: 26,
    alignItems: 'center',
    gap: 10,
  },
  storyTitle: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 34,
    lineHeight: 43,
    color: Palette.primary,
    textAlign: 'center',
  },
  storySubtitle: {
    fontFamily: FontFamilies.regular,
    fontSize: 16,
    lineHeight: 24,
    color: Palette.textSecondary,
    textAlign: 'center',
    marginBottom: 20,
  },
  addressPillOuter: {
    width: '100%',
    maxWidth: 350,
    alignSelf: 'center',
  },
  addressSearchPill: {
    width: '100%',
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Palette.surface,
    borderWidth: 1,
    borderColor: Palette.border,
    borderRadius: 18,
    paddingHorizontal: 16,
    paddingVertical: 16,
    ...Shadows.soft,
  },
  addressPlaceholder: {
    fontFamily: FontFamilies.medium,
    fontSize: 14,
    color: Palette.textPrimary,
    flex: 1,
  },
  heroPhotoWrap: {
    width: '100%',
    position: 'relative',
  },
  heroPhoto: {
    width: '100%',
    height: '100%',
  },
  step1Body: {
    paddingHorizontal: 24,
    paddingTop: 28,
    paddingBottom: 24,
    gap: 8,
  },
  eyebrow: {
    fontFamily: FontFamilies.regular,
    fontSize: 12,
    letterSpacing: 1.2,
    color: Palette.textPrimary,
  },
  stepTitle: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 30,
    lineHeight: 37,
    color: Palette.primary,
  },
  stepSubtitle: {
    fontFamily: FontFamilies.regular,
    fontSize: 14,
    lineHeight: 22,
    color: Palette.textSecondary,
    marginTop: 2,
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
  sheetSub: {
    fontFamily: FontFamilies.regular,
    fontSize: 13,
    lineHeight: 19,
    color: Palette.textSecondary,
  },
  inputGroup: {
    gap: 6,
  },
  inputLabel: {
    fontFamily: FontFamilies.medium,
    fontSize: 12,
    color: Palette.textSecondary,
  },
  input: {
    height: 50,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Palette.border,
    backgroundColor: Palette.surface,
    paddingHorizontal: 14,
    fontFamily: FontFamilies.regular,
    fontSize: 15,
    color: Palette.textPrimary,
    ...Shadows.card,
  },
  addressError: {
    fontFamily: FontFamilies.medium,
    fontSize: 13,
    lineHeight: 20,
    color: '#A12A2A',
  },
  primaryFullBtn: {
    height: 52,
    borderRadius: Radii.xs,
    backgroundColor: Palette.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  primaryFullText: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 16,
    color: Palette.textInverse,
  },
});
