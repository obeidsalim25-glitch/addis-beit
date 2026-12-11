import { type Href, useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { PressableScale } from '@/components/AnimatedPrimitives';
import { ChevronForwardIcon, CloseCircleIcon, HomeSmallIcon } from '@/components/DetailIcons';
import { Header } from '@/components/Header';
import { SpringBottomSheet } from '@/components/SpringBottomSheet';
import { FontFamilies, Palette, Shadows, Spacing } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { useUser } from '@/context/UserContext';
import { SETTINGS_COPY } from '@/data/settingsCopy';
import { hapticLight, hapticSelection } from '@/utils/haptics';

export default function ProfileScreen() {
  const router = useRouter();
  const { language, isRTL, rowDirection, alignStart, textAlign, writingDirection } =
    useLanguage();
  const { profile, updateProfile } = useUser();
  const { signOut, profileError } = useAuth();
  const isSignedIn = profile.isSignedIn;

  const copy = SETTINGS_COPY[language].settings;
  const [showNotificationsModal, setShowNotificationsModal] = useState(false);
  const [signOutError, setSignOutError] = useState(false);

  const currencyLabel =
    profile.currency === 'USD' ? copy.currencyUsd : copy.currencyEtb;

  const navigate = (href: Href) => {
    hapticSelection();
    router.push(href);
  };

  const handleSignOut = async () => {
    setSignOutError(false);
    try {
      await signOut();
      updateProfile({ hasCompletedOnboarding: true });
      router.push('/auth' as Href);
    } catch (error) {
      console.error('Could not sign out from the profile screen.', error);
      setSignOutError(true);
    }
  };

  return (
    <View style={styles.screen}>
      <Header />

      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: 94 }]}>
        {/* Overview Heading */}
        <View style={[styles.headingBlock, { alignItems: alignStart }]}>
          <Text
            style={[
              styles.eyebrow,
              !isSignedIn && styles.guestModeEyebrow,
              { textAlign, writingDirection },
            ]}>
            {isSignedIn ? copy.eyebrow : 'GUEST MODE'}
          </Text>
          <Text style={[styles.title, { textAlign, writingDirection }]}>
            {copy.title}
          </Text>
          <Text style={[styles.subtitle, { textAlign, writingDirection }]}>
            {copy.subtitle}
          </Text>
        </View>

        {isSignedIn && profileError ? (
          <Text style={[styles.signOutError, { textAlign, writingDirection }]}>
            {SETTINGS_COPY[language].auth.profileSyncError}
          </Text>
        ) : null}

        {!isSignedIn ? (
          <Animated.View
            entering={FadeInDown.duration(240)}
            style={[styles.guestSignInCard, { flexDirection: rowDirection }]}>
            <View style={styles.guestSignInCopy}>
              <Text style={[styles.guestSignInTitle, { textAlign, writingDirection }]}>
                {copy.guestWelcomeTitle}
              </Text>
              <Text style={[styles.guestSignInSubtitle, { textAlign, writingDirection }]}>
                {copy.guestWelcomeSubtitle}
              </Text>
            </View>
            <Pressable
              accessibilityRole="button"
              onPress={() => navigate('/auth' as Href)}
              style={({ pressed }) => [
                styles.guestSignInButton,
                { flexDirection: rowDirection },
                pressed && styles.pressed,
              ]}>
              <Text style={[styles.guestSignInButtonText, { writingDirection }]}>
                {copy.guestSignInCta}
              </Text>
              <ChevronForwardIcon size={18} color={Palette.textInverse} mirrored={isRTL} />
            </Pressable>
          </Animated.View>
        ) : null}

        {/* Account Section */}
        {isSignedIn ? (
          <Animated.View entering={FadeInDown.delay(40).duration(280)} style={styles.groupBlock}>
          <Text style={[styles.groupTitle, { textAlign, writingDirection }]}>
            {copy.accountHeading}
          </Text>

          <View style={styles.card}>
            <Pressable
              onPress={() => navigate('/settings/personal-info' as Href)}
              style={({ pressed }) => [
                styles.rowItem,
                { flexDirection: rowDirection },
                pressed && styles.pressed,
              ]}>
              <View style={[styles.rowCopy, { alignItems: alignStart }]}>
                <Text style={[styles.rowTitle, { textAlign, writingDirection }]}>
                  {copy.personalDetailsTitle}
                </Text>
                <Text style={[styles.rowSubtitle, { textAlign, writingDirection }]}>
                  {copy.personalDetailsDesc}
                </Text>
              </View>
              <View style={styles.chevronCircle}>
                <ChevronForwardIcon size={18} color={Palette.textSecondary} mirrored={isRTL} />
              </View>
            </Pressable>

            <View style={styles.rowDivider} />

            <Pressable
              onPress={() => navigate('/settings/security' as Href)}
              style={({ pressed }) => [
                styles.rowItem,
                { flexDirection: rowDirection },
                pressed && styles.pressed,
              ]}>
              <View style={[styles.rowCopy, { alignItems: alignStart }]}>
                <Text style={[styles.rowTitle, { textAlign, writingDirection }]}>
                  {copy.securityTitle}
                </Text>
                <Text style={[styles.rowSubtitle, { textAlign, writingDirection }]}>
                  {copy.securityDesc}
                </Text>
              </View>
              <View style={styles.chevronCircle}>
                <ChevronForwardIcon size={18} color={Palette.textSecondary} mirrored={isRTL} />
              </View>
            </Pressable>

            <View style={styles.rowDivider} />

            <Pressable
              onPress={() => navigate('/settings/payments' as Href)}
              style={({ pressed }) => [
                styles.rowItem,
                { flexDirection: rowDirection },
                pressed && styles.pressed,
              ]}>
              <View style={[styles.rowCopy, { alignItems: alignStart }]}>
                <Text style={[styles.rowTitle, { textAlign, writingDirection }]}>
                  {copy.paymentsTitle}
                </Text>
                <Text style={[styles.rowSubtitle, { textAlign, writingDirection }]}>
                  {copy.paymentsDesc}
                </Text>
              </View>
              <View style={styles.chevronCircle}>
                <ChevronForwardIcon size={18} color={Palette.textSecondary} mirrored={isRTL} />
              </View>
            </Pressable>
          </View>
          </Animated.View>
        ) : null}

        {/* Preferences Section */}
        <Animated.View entering={FadeInDown.delay(isSignedIn ? 100 : 40).duration(280)} style={styles.groupBlock}>
          <Text style={[styles.groupTitle, { textAlign, writingDirection }]}>
            {copy.preferencesHeading}
          </Text>

          <View style={styles.card}>
            <View style={[styles.rowItem, { flexDirection: rowDirection }]}>
              <View style={[styles.rowCopy, { alignItems: alignStart }]}>
                <Text style={[styles.rowTitle, { textAlign, writingDirection }]}>
                  {copy.languageTitle}
                </Text>
                <Text style={[styles.rowSubtitle, { textAlign, writingDirection }]}>
                  English
                </Text>
              </View>
            </View>

            <View style={styles.rowDivider} />

            <Pressable
              onPress={() => {
                hapticSelection();
                updateProfile({
                  currency: profile.currency === 'USD' ? 'ETB' : 'USD',
                });
              }}
              style={({ pressed }) => [
                styles.rowItem,
                { flexDirection: rowDirection },
                pressed && styles.pressed,
              ]}>
              <View style={[styles.rowCopy, { alignItems: alignStart }]}>
                <Text style={[styles.rowTitle, { textAlign, writingDirection }]}>
                  {copy.currencyTitle}
                </Text>
                <Text style={[styles.rowSubtitle, { textAlign, writingDirection }]}>
                  {currencyLabel}
                </Text>
              </View>
              <View style={styles.chevronCircle}>
                <ChevronForwardIcon size={18} color={Palette.textSecondary} mirrored={isRTL} />
              </View>
            </Pressable>

            {isSignedIn ? <View style={styles.rowDivider} /> : null}

            {isSignedIn ? (
              <Pressable
                onPress={() => {
                  hapticSelection();
                  setShowNotificationsModal(true);
                }}
                style={({ pressed }) => [
                  styles.rowItem,
                  { flexDirection: rowDirection },
                  pressed && styles.pressed,
                ]}>
                <View style={[styles.rowCopy, { alignItems: alignStart }]}>
                  <Text style={[styles.rowTitle, { textAlign, writingDirection }]}>
                    {copy.notificationsTitle}
                  </Text>
                  <Text style={[styles.rowSubtitle, { textAlign, writingDirection }]}>
                    {copy.notificationsDesc}
                  </Text>
                </View>
                <View style={styles.chevronCircle}>
                  <ChevronForwardIcon size={18} color={Palette.textSecondary} mirrored={isRTL} />
                </View>
              </Pressable>
            ) : null}
          </View>
        </Animated.View>

        {/* Privacy & Support Section */}
        <Animated.View entering={FadeInDown.delay(isSignedIn ? 160 : 100).duration(280)} style={styles.groupBlock}>
          <Text style={[styles.groupTitle, { textAlign, writingDirection }]}>
            {copy.supportHeading}
          </Text>

          <View style={styles.card}>
            <Pressable
              onPress={() => navigate('/settings/help' as Href)}
              style={({ pressed }) => [
                styles.rowItem,
                { flexDirection: rowDirection },
                pressed && styles.pressed,
              ]}>
              <View style={[styles.rowCopy, { alignItems: alignStart }]}>
                <Text style={[styles.rowTitle, { textAlign, writingDirection }]}>
                  {copy.getHelpTitle}
                </Text>
                <Text style={[styles.rowSubtitle, { textAlign, writingDirection }]}>
                  {copy.getHelpDesc}
                </Text>
              </View>
              <View style={styles.chevronCircle}>
                <ChevronForwardIcon size={18} color={Palette.textSecondary} mirrored={isRTL} />
              </View>
            </Pressable>

            <View style={styles.rowDivider} />

            <Pressable
              onPress={() => navigate('/settings/privacy' as Href)}
              style={({ pressed }) => [
                styles.rowItem,
                { flexDirection: rowDirection },
                pressed && styles.pressed,
              ]}>
              <View style={[styles.rowCopy, { alignItems: alignStart }]}>
                <Text style={[styles.rowTitle, { textAlign, writingDirection }]}>
                  {copy.privacyTitle}
                </Text>
                <Text style={[styles.rowSubtitle, { textAlign, writingDirection }]}>
                  {copy.privacyDesc}
                </Text>
              </View>
              <View style={styles.chevronCircle}>
                <ChevronForwardIcon size={18} color={Palette.textSecondary} mirrored={isRTL} />
              </View>
            </Pressable>
          </View>
        </Animated.View>

        {/* Log out / Auth CTA (`446:15179`) & Footer */}
        <View style={styles.sessionSection}>
          {isSignedIn ? (
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                hapticLight();
                void handleSignOut();
              }}
              style={({ pressed }) => [
                styles.logoutButton,
                styles.logoutCompactButton,
                pressed && styles.pressed,
              ]}>
              <Text style={[styles.logoutText, { writingDirection }]}>
                {copy.logOut}
              </Text>
            </Pressable>
          ) : null}
          {signOutError ? (
            <Text style={[styles.signOutError, { textAlign, writingDirection }]}>
              {SETTINGS_COPY[language].auth.signOutError}
            </Text>
          ) : null}

          <Pressable
            onPress={() => navigate('/settings/privacy' as Href)}
            hitSlop={6}>
            <Text style={[styles.legalLinksText, { writingDirection }]}>
              {copy.legalLinks}
            </Text>
          </Pressable>

          <Text style={[styles.copyrightText, { writingDirection }]}>
            © 2026 Addis Beit. All rights reserved.
          </Text>
        </View>
      </ScrollView>

      <View style={styles.listHomeWrap}>
        <Pressable
          accessibilityRole="button"
          onPress={() => {
            hapticLight();
            router.push('/host' as Href);
          }}
          style={({ pressed }) => [
            styles.listHomeBtn,
            { flexDirection: rowDirection },
            pressed && styles.pressed,
          ]}>
          <HomeSmallIcon size={18} color={Palette.primary} />
          <Text style={[styles.listHomeText, { writingDirection }]}>
            {copy.listYourHome}
          </Text>
        </Pressable>
      </View>

      {/* Turn on notifications sheet (`924:5222`) */}
      <SpringBottomSheet
        visible={showNotificationsModal}
        onClose={() => setShowNotificationsModal(false)}
        sheetStyle={styles.notifSheet}>
        <View style={styles.notifBody}>
          <View style={[styles.modalTopRow, { flexDirection: rowDirection }]}>
            <View style={{ width: 40 }} />
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close notifications"
              onPress={() => setShowNotificationsModal(false)}>
              <CloseCircleIcon size={40} />
            </Pressable>
          </View>

          <View style={styles.notifHeaderBlock}>
            <Text style={[styles.notifTitle, { writingDirection }]}>
              {copy.notifModalTitle}
            </Text>
            <Text style={[styles.notifSubtitle, { writingDirection }]}>
              {copy.notifModalSubtitle}
            </Text>
          </View>

          <View style={[styles.notifToggleRow, { flexDirection: rowDirection }]}>
            <Text style={[styles.notifToggleLabel, { textAlign, writingDirection }]}>
              {copy.notifToggleCopy}
            </Text>
            <Switch
              value={profile.notificationsEnabled}
              onValueChange={(val) => {
                hapticSelection();
                updateProfile({ notificationsEnabled: val });
              }}
              trackColor={{ false: '#D1D5DB', true: Palette.primary }}
              thumbColor={Palette.surface}
            />
          </View>

          <PressableScale
            accessibilityRole="button"
            onPress={() => {
              hapticLight();
              updateProfile({ notificationsEnabled: true });
              setShowNotificationsModal(false);
            }}
            style={styles.notifConfirmBtn}>
            <Text style={[styles.notifConfirmText, { writingDirection }]}>
              {copy.notifButton}
            </Text>
          </PressableScale>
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
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: Spacing.base,
    paddingTop: Spacing.base,
    gap: 24,
  },
  headingBlock: {
    gap: 6,
  },
  eyebrow: {
    fontFamily: FontFamilies.medium,
    fontSize: 11,
    lineHeight: 16,
    letterSpacing: 1.3,
    color: Palette.textSecondary,
  },
  guestModeEyebrow: {
    color: Palette.primary,
  },
  title: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 28,
    lineHeight: 38,
    color: Palette.textPrimary,
  },
  subtitle: {
    fontFamily: FontFamilies.regular,
    fontSize: 13,
    lineHeight: 19,
    color: Palette.textSecondary,
  },
  guestSignInCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 20,
    backgroundColor: Palette.surface,
    borderWidth: 1,
    borderColor: Palette.border,
    ...Shadows.card,
  },
  guestSignInCopy: {
    flex: 1,
    gap: 3,
  },
  guestSignInTitle: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 15,
    lineHeight: 21,
    color: Palette.textPrimary,
  },
  guestSignInSubtitle: {
    fontFamily: FontFamilies.regular,
    fontSize: 12,
    lineHeight: 17,
    color: Palette.textSecondary,
  },
  guestSignInButton: {
    minHeight: 44,
    paddingHorizontal: 13,
    borderRadius: 13,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    backgroundColor: Palette.primary,
  },
  guestSignInButtonText: {
    fontFamily: FontFamilies.medium,
    fontSize: 13,
    lineHeight: 18,
    color: Palette.textInverse,
  },
  groupBlock: {
    gap: 12,
    overflow: 'visible',
  },
  groupTitle: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 18,
    lineHeight: 26,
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
    gap: 14,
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
  rowSubtitle: {
    fontFamily: FontFamilies.regular,
    fontSize: 12,
    lineHeight: 18,
    color: Palette.textSecondary,
  },
  chevronCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: Palette.surfaceSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowDivider: {
    height: 1,
    backgroundColor: Palette.border,
  },
  listHomeWrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    paddingHorizontal: Spacing.base,
    paddingVertical: 12,
    zIndex: 1,
  },
  listHomeBtn: {
    height: 46,
    paddingHorizontal: 22,
    borderRadius: 14,
    backgroundColor: Palette.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    cursor: 'pointer',
  },
  listHomeText: {
    fontFamily: FontFamilies.medium,
    fontSize: 14,
    lineHeight: 20,
    color: Palette.primary,
  },
  sessionSection: {
    marginTop: 8,
    gap: 18,
    alignItems: 'center',
    overflow: 'visible',
  },
  logoutButton: {
    paddingHorizontal: 22,
    borderRadius: 14,
    backgroundColor: Palette.surface,
    borderWidth: 1,
    borderColor: Palette.border,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadows.card,
  },
  logoutCompactButton: {
    width: '100%',
    maxWidth: 353,
    height: 46,
  },
  logoutText: {
    fontFamily: FontFamilies.medium,
    fontSize: 14,
    lineHeight: 20,
    color: Palette.textSecondary,
  },
  legalLinksText: {
    fontFamily: FontFamilies.regular,
    fontSize: 11,
    lineHeight: 16,
    color: Palette.textSecondary,
    textAlign: 'center',
  },
  copyrightText: {
    fontFamily: FontFamilies.regular,
    fontSize: 10,
    lineHeight: 15,
    color: Palette.textSecondary,
    textAlign: 'center',
  },
  signOutError: {
    fontFamily: FontFamilies.regular,
    fontSize: 13,
    lineHeight: 20,
    color: '#B42318',
    textAlign: 'center',
  },
  notifSheet: {
    borderTopLeftRadius: 34,
    borderTopRightRadius: 34,
    paddingHorizontal: 24,
    paddingTop: 22,
  },
  notifBody: {
    gap: 16,
    paddingBottom: 6,
  },
  modalTopRow: {
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  notifHeaderBlock: {
    gap: 8,
    alignItems: 'center',
    paddingHorizontal: Spacing.two,
  },
  notifTitle: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 22,
    lineHeight: 32,
    color: Palette.textPrimary,
    textAlign: 'center',
  },
  notifSubtitle: {
    fontFamily: FontFamilies.regular,
    fontSize: 14,
    lineHeight: 20,
    color: Palette.textSecondary,
    textAlign: 'center',
  },
  notifToggleRow: {
    backgroundColor: Palette.primarySoft,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  notifToggleLabel: {
    flex: 1,
    fontFamily: FontFamilies.regular,
    fontSize: 14,
    lineHeight: 19,
    color: Palette.textSecondary,
  },
  notifConfirmBtn: {
    marginTop: 4,
    minHeight: 48,
    paddingHorizontal: 22,
    paddingVertical: 14,
    borderRadius: 10,
    backgroundColor: Palette.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notifConfirmText: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 15,
    lineHeight: 21,
    color: Palette.textInverse,
  },
  pressed: {
    opacity: 0.82,
  },
});
