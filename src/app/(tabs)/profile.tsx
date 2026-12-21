import { type Href, useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { PressableScale } from '@/components/AnimatedPrimitives';
import { ChevronForwardIcon, HomeSmallIcon } from '@/components/DetailIcons';
import { Header } from '@/components/Header';
import { SafeText as Text } from '@/components/SafeText';
import { FontFamilies, Palette, Shadows, Spacing } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { useUser } from '@/context/UserContext';
import { SETTINGS_COPY } from '@/data/settingsCopy';
import { type AppNotification, useNotifications } from '@/hooks/useNotifications';
import { hapticLight, hapticSelection } from '@/utils/haptics';

export default function ProfileScreen() {
  const router = useRouter();
  const {
    language,
    isRTL,
    rowDirection,
    alignStart,
    textAlign,
    writingDirection,
    t,
  } = useLanguage();
  const { profile, updateProfile } = useUser();
  const { signOut, profile: authProfile, profileError } = useAuth();
  const {
    notifications,
    unreadCount,
    loading: notificationsLoading,
    error: notificationsError,
    actionError: notificationActionError,
    markAsRead,
    reload: reloadNotifications,
  } = useNotifications();
  const isSignedIn = profile.isSignedIn;

  const copy = SETTINGS_COPY[language].settings;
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

  const handleOpenNotification = async (notification: AppNotification) => {
    hapticSelection();
    const markedAsRead = await markAsRead(notification.id);
    if (!markedAsRead) return;
    if (notification.type === 'booking_request') {
      router.push('/host?tab=today' as Href);
      return;
    }
    if (notification.type === 'listing_approved') {
      router.push('/host?tab=listing' as Href);
      return;
    }
    router.push('/(tabs)/trips' as Href);
  };

  return (
    <View style={styles.screen}>
      <Header />

      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: 120 }]}>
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

            {authProfile?.is_admin === true ? (
              <>
                <View style={styles.rowDivider} />
                <Pressable
                  accessibilityRole="button"
                  onPress={() => navigate('/admin' as Href)}
                  style={({ pressed }) => [
                    styles.rowItem,
                    { flexDirection: rowDirection },
                    pressed && styles.pressed,
                  ]}>
                  <View style={[styles.rowCopy, { alignItems: alignStart }]}>
                    <Text style={[styles.rowTitle, { textAlign, writingDirection }]}>
                      Admin Bookings
                    </Text>
                    <Text style={[styles.rowSubtitle, { textAlign, writingDirection }]}>
                      Manage deposits and host payouts
                    </Text>
                  </View>
                  <View style={styles.chevronCircle}>
                    <ChevronForwardIcon size={18} color={Palette.textSecondary} mirrored={isRTL} />
                  </View>
                </Pressable>
              </>
            ) : null}
          </View>
          </Animated.View>
        ) : null}

        {isSignedIn ? (
          <Animated.View
            entering={FadeInDown.delay(80).duration(280)}
            style={styles.groupBlock}>
            <View
              style={[
                styles.notificationHeading,
                { flexDirection: rowDirection },
              ]}>
              <Text style={[styles.groupTitle, { textAlign, writingDirection }]}>
                {t.notifications.bookingUpdates}
              </Text>
              {unreadCount > 0 ? (
                <View style={styles.unreadBadge}>
                  <Text
                    accessibilityLabel={t.notifications.unreadCount(unreadCount)}
                    accessibilityLiveRegion="polite"
                    style={styles.unreadBadgeText}>
                    {unreadCount > 99 ? '99+' : unreadCount}
                  </Text>
                </View>
              ) : null}
            </View>

            {notificationActionError ? (
              <Text style={[styles.notificationError, { textAlign, writingDirection }]}>
                {t.notifications.markReadError}
              </Text>
            ) : null}

            {notificationsLoading ? (
              <View style={styles.card}>
                <Text style={[styles.notificationNotice, { textAlign, writingDirection }]}>
                  {t.notifications.loading}
                </Text>
              </View>
            ) : notificationsError ? (
              <View style={styles.card}>
                <Text style={[styles.notificationNotice, { textAlign, writingDirection }]}>
                  {t.notifications.error}
                </Text>
                <PressableScale
                  accessibilityRole="button"
                  onPress={() => reloadNotifications()}
                  style={styles.notificationRetry}>
                  <Text style={[styles.notificationRetryText, { writingDirection }]}>
                    {t.notifications.retry}
                  </Text>
                </PressableScale>
              </View>
            ) : notifications.length === 0 ? (
              <View style={styles.card}>
                <Text style={[styles.notificationNotice, { textAlign, writingDirection }]}>
                  {t.notifications.empty}
                </Text>
              </View>
            ) : (
              <View style={styles.card}>
                {notifications.map((notification, index) => (
                  <React.Fragment key={notification.id}>
                    {index > 0 ? <View style={styles.rowDivider} /> : null}
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`${notification.title}. ${notification.body}`}
                      accessibilityHint={t.notifications.openHint}
                      onPress={() =>
                        void handleOpenNotification(notification)
                      }
                      style={({ pressed }) => [
                        styles.notificationItem,
                        { flexDirection: rowDirection },
                        pressed && styles.pressed,
                      ]}>
                      <View
                        style={[
                          styles.notificationCopy,
                          { alignItems: alignStart },
                        ]}>
                        <Text
                          numberOfLines={1}
                          style={[
                            styles.notificationTitle,
                            notification.is_read && styles.notificationTitleRead,
                            { textAlign, writingDirection },
                          ]}>
                          {notification.title}
                        </Text>
                        <Text
                          numberOfLines={3}
                          style={[
                            styles.notificationBody,
                            { textAlign, writingDirection },
                          ]}>
                          {notification.body}
                        </Text>
                        <Text style={styles.notificationDate}>
                          {new Date(notification.created_at).toLocaleDateString(
                            'en-US',
                            { month: 'short', day: 'numeric' },
                          )}
                        </Text>
                      </View>
                      <View
                        accessibilityElementsHidden
                        importantForAccessibility="no-hide-descendants"
                        style={
                          notification.is_read
                            ? styles.notificationReadMark
                            : styles.notificationUnreadMark
                        }
                      />
                    </Pressable>
                  </React.Fragment>
                ))}
              </View>
            )}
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
                  {language === 'ar' ? 'العربية' : 'English'}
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
                onPress={() => navigate('/settings/notifications' as Href)}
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
    gap: Spacing.four,
  },
  headingBlock: {
    gap: Spacing.two,
  },
  eyebrow: {
    fontFamily: FontFamilies.medium,
    fontSize: 12,
    lineHeight: 18,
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
  },
  guestSignInCopy: {
    flex: 1,
    minWidth: 0,
    flexShrink: 1,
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
  notificationHeading: {
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  unreadBadge: {
    minWidth: 26,
    height: 26,
    paddingHorizontal: 7,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Palette.primary,
  },
  unreadBadgeText: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 11,
    lineHeight: 16,
    color: Palette.textInverse,
  },
  notificationItem: {
    minHeight: 72,
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
  },
  notificationCopy: {
    flex: 1,
    minWidth: 0,
    gap: 3,
  },
  notificationTitle: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 14,
    lineHeight: 20,
    color: Palette.textPrimary,
  },
  notificationTitleRead: {
    fontFamily: FontFamilies.medium,
  },
  notificationBody: {
    fontFamily: FontFamilies.regular,
    fontSize: 12,
    lineHeight: 18,
    color: Palette.textSecondary,
  },
  notificationDate: {
    fontFamily: FontFamilies.regular,
    fontSize: 11,
    lineHeight: 16,
    color: Palette.textMuted,
  },
  notificationUnreadMark: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Palette.primary,
  },
  notificationReadMark: {
    width: 8,
    height: 8,
  },
  notificationNotice: {
    paddingVertical: 12,
    fontFamily: FontFamilies.regular,
    fontSize: 13,
    lineHeight: 20,
    color: Palette.textSecondary,
  },
  notificationError: {
    fontFamily: FontFamilies.regular,
    fontSize: 12,
    lineHeight: 18,
    color: '#B42318',
  },
  notificationRetry: {
    alignSelf: 'flex-start',
    minHeight: 40,
    justifyContent: 'center',
  },
  notificationRetryText: {
    fontFamily: FontFamilies.medium,
    fontSize: 13,
    lineHeight: 18,
    color: Palette.primary,
  },
  card: {
    backgroundColor: Palette.surface,
    borderWidth: 1,
    borderColor: Palette.border,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 4,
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
    minWidth: 0,
    flexShrink: 1,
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
  listHomeBtn: {
    alignSelf: 'center',
    position: 'absolute',
    bottom: 12,
    zIndex: 1,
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
    fontSize: 12,
    lineHeight: 18,
    color: Palette.textSecondary,
    textAlign: 'center',
  },
  copyrightText: {
    fontFamily: FontFamilies.regular,
    fontSize: 11,
    lineHeight: 17,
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
  pressed: {
    opacity: 0.82,
  },
});
