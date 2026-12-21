import { useRouter } from 'expo-router';
import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';
import { useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackArrowIcon } from '@/components/DetailIcons';
import { SafeText as Text } from '@/components/SafeText';
import { FontFamilies, Palette, Spacing } from '@/constants/theme';
import { useLanguage } from '@/context/LanguageContext';
import { useUser } from '@/context/UserContext';
import { SETTINGS_COPY } from '@/data/settingsCopy';
import { useNotificationPreferences } from '@/hooks/useNotificationPreferences';
import { hapticLight, hapticSelection } from '@/utils/haptics';

const APPLE_SWITCH_GREEN = '#34C759';
const APPLE_SWITCH_INACTIVE = '#E5E5EA';
const APPLE_SWITCH_DISABLED = '#D1D1D6';

interface AppleSwitchProps {
  accessibilityLabel: string;
  disabled?: boolean;
  onValueChange: (value: boolean) => void;
  value: boolean;
}

function AppleSwitch({
  accessibilityLabel,
  disabled = false,
  onValueChange,
  value,
}: AppleSwitchProps) {
  const activeTrackColor = disabled
    ? APPLE_SWITCH_DISABLED
    : APPLE_SWITCH_GREEN;

  if (Platform.OS === 'web') {
    return (
      <Pressable
        accessibilityLabel={accessibilityLabel}
        accessibilityRole="switch"
        accessibilityState={{ checked: value, disabled }}
        disabled={disabled}
        onPress={() => onValueChange(!value)}
        style={({ pressed }) => [
          styles.appleSwitchTarget,
          pressed && styles.switchPressed,
        ]}>
        <View
          style={[
            styles.appleSwitchTrack,
            {
              backgroundColor: value
                ? activeTrackColor
                : APPLE_SWITCH_INACTIVE,
            },
          ]}>
          <View
            style={[
              styles.appleSwitchThumb,
              value ? styles.appleSwitchThumbOn : styles.appleSwitchThumbOff,
            ]}
          />
        </View>
      </Pressable>
    );
  }

  return (
    <Switch
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="switch"
      disabled={disabled}
      ios_backgroundColor={APPLE_SWITCH_INACTIVE}
      onValueChange={onValueChange}
      thumbColor="#FFFFFF"
      trackColor={{
        false: APPLE_SWITCH_INACTIVE,
        true: activeTrackColor,
      }}
      value={value}
    />
  );
}

export default function NotificationSettingsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { language, isRTL, rowDirection, textAlign, writingDirection } =
    useLanguage();
  const { profile, updateProfile } = useUser();
  const {
    preferences,
    loading,
    saving,
    error,
    errorKind,
    savePreferences,
    reload,
  } = useNotificationPreferences();
  const [permissionDenied, setPermissionDenied] = useState(false);
  const [permissionError, setPermissionError] = useState(false);
  const copy = SETTINGS_COPY[language].settings;

  const handleMasterToggle = async (enabled: boolean) => {
    hapticSelection();
    setPermissionDenied(false);
    setPermissionError(false);
    if (!enabled) {
      updateProfile({ notificationsEnabled: false });
      return;
    }

    if (Platform.OS === 'web') {
      updateProfile({ notificationsEnabled: true });
      return;
    }

    try {
      if (Platform.OS === 'android') {
        await Notifications.setNotificationChannelAsync('default', {
          name: 'Default',
          importance: AndroidImportance.MAX,
        });
      }

      const { status: existingStatus } =
        await Notifications.getPermissionsAsync();
      const permission =
        existingStatus === 'granted'
          ? { status: existingStatus }
          : await Notifications.requestPermissionsAsync();
      if (permission.status !== 'granted') {
        setPermissionDenied(true);
        return;
      }
      updateProfile({ notificationsEnabled: true });
    } catch (error) {
      console.error('Could not enable push notification permissions.', error);
      setPermissionError(true);
    }
  };

  const handleCategoryToggle = async (
    key: 'booking_requests_enabled' | 'booking_updates_enabled',
    value: boolean,
  ) => {
    hapticSelection();
    await savePreferences({ ...preferences, [key]: value });
  };

  const categorySwitchDisabled =
    loading || saving || error !== null || !profile.notificationsEnabled;

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <View style={[styles.header, { flexDirection: rowDirection }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={copy.back}
          hitSlop={4}
          onPress={() => {
            hapticSelection();
            router.back();
          }}
          style={({ pressed }) => [
            styles.backButton,
            pressed && styles.pressed,
          ]}>
          <BackArrowIcon size={20} color={Palette.textPrimary} mirrored={isRTL} />
        </Pressable>
        <Text
          style={[styles.headerTitle, { writingDirection }]}
          numberOfLines={1}>
          {copy.pushNotificationsTitle}
        </Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom, Spacing.base) },
        ]}
        showsVerticalScrollIndicator={false}>
        <View style={[styles.masterCard, { flexDirection: rowDirection }]}>
          <Text style={[styles.masterTitle, { textAlign, writingDirection }]}>
            {copy.notificationsTitle}
          </Text>
          <AppleSwitch
            accessibilityLabel={copy.notificationsTitle}
            value={profile.notificationsEnabled}
            onValueChange={handleMasterToggle}
          />
        </View>

        {permissionDenied ? (
          <Text style={[styles.errorText, { textAlign, writingDirection }]}>
            {copy.notificationPermissionDenied}
          </Text>
        ) : null}
        {permissionError ? (
          <Text style={[styles.errorText, { textAlign, writingDirection }]}>
            {copy.notificationPermissionError}
          </Text>
        ) : null}

        <View style={styles.categorySection}>
          <Text style={[styles.sectionTitle, { textAlign, writingDirection }]}>
            {copy.notifyMeAbout}
          </Text>

          <View style={styles.categoryCard}>
            {loading ? (
              <View style={styles.loadingState}>
                <ActivityIndicator color={Palette.primary} />
              </View>
            ) : (
              <>
                <View style={[styles.categoryRow, { flexDirection: rowDirection }]}>
                  <View style={styles.categoryCopy}>
                    <Text
                      style={[
                        styles.categoryTitle,
                        { textAlign, writingDirection },
                      ]}>
                      {copy.newBookingRequestsTitle}
                    </Text>
                    <Text
                      style={[
                        styles.categoryDescription,
                        { textAlign, writingDirection },
                      ]}>
                      {copy.newBookingRequestsDesc}
                    </Text>
                  </View>
                  <AppleSwitch
                    accessibilityLabel={copy.newBookingRequestsTitle}
                    disabled={categorySwitchDisabled}
                    value={preferences.booking_requests_enabled}
                    onValueChange={(value) =>
                      void handleCategoryToggle('booking_requests_enabled', value)
                    }
                  />
                </View>

                <View style={styles.divider} />

                <View style={[styles.categoryRow, { flexDirection: rowDirection }]}>
                  <View style={styles.categoryCopy}>
                    <Text
                      style={[
                        styles.categoryTitle,
                        { textAlign, writingDirection },
                      ]}>
                      {copy.bookingUpdatesTitle}
                    </Text>
                    <Text
                      style={[
                        styles.categoryDescription,
                        { textAlign, writingDirection },
                      ]}>
                      {copy.bookingUpdatesDesc}
                    </Text>
                  </View>
                  <AppleSwitch
                    accessibilityLabel={copy.bookingUpdatesTitle}
                    disabled={categorySwitchDisabled}
                    value={preferences.booking_updates_enabled}
                    onValueChange={(value) =>
                      void handleCategoryToggle('booking_updates_enabled', value)
                    }
                  />
                </View>
              </>
            )}
          </View>

          {error ? (
            <View style={styles.errorBlock}>
              <Text style={[styles.errorText, { textAlign, writingDirection }]}>
                {loading
                  ? copy.notificationPreferencesLoadError
                  : errorKind === 'load'
                    ? copy.notificationPreferencesLoadError
                    : copy.notificationPreferencesSaveError}
              </Text>
              <Pressable
                accessibilityRole="button"
                onPress={() => {
                  hapticLight();
                  reload();
                }}
                style={({ pressed }) => [
                  styles.retryButton,
                  pressed && styles.pressed,
                ]}>
                <Text style={[styles.retryText, { writingDirection }]}>
                  {copy.notificationPreferencesRetry}
                </Text>
              </Pressable>
            </View>
          ) : null}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Palette.surfaceAlt,
  },
  header: {
    minHeight: 52,
    alignItems: 'center',
    paddingHorizontal: Spacing.base,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Palette.surfaceSubtle,
  },
  headerTitle: {
    flex: 1,
    fontFamily: FontFamilies.semiBold,
    fontSize: 17,
    lineHeight: 24,
    textAlign: 'center',
    color: Palette.textPrimary,
  },
  headerSpacer: {
    width: 44,
    height: 44,
  },
  scrollContent: {
    width: '100%',
    maxWidth: 560,
    alignSelf: 'center',
    paddingHorizontal: Spacing.base,
    paddingTop: Spacing.base,
    gap: Spacing.three,
  },
  masterCard: {
    minHeight: 60,
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.base,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Palette.border,
    backgroundColor: Palette.surface,
  },
  masterTitle: {
    flex: 1,
    fontFamily: FontFamilies.medium,
    fontSize: 16,
    lineHeight: 23,
    color: Palette.textPrimary,
  },
  categorySection: {
    gap: 8,
  },
  sectionTitle: {
    paddingHorizontal: 4,
    fontFamily: FontFamilies.medium,
    fontSize: 13,
    lineHeight: 19,
    color: Palette.textSecondary,
  },
  categoryCard: {
    overflow: 'hidden',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Palette.border,
    backgroundColor: Palette.surface,
  },
  categoryRow: {
    minHeight: 82,
    alignItems: 'center',
    gap: Spacing.base,
    paddingHorizontal: Spacing.base,
    paddingVertical: 12,
  },
  categoryCopy: {
    flex: 1,
    gap: 3,
  },
  categoryTitle: {
    fontFamily: FontFamilies.medium,
    fontSize: 14,
    lineHeight: 20,
    color: Palette.textPrimary,
  },
  categoryDescription: {
    fontFamily: FontFamilies.regular,
    fontSize: 12,
    lineHeight: 17,
    color: Palette.textSecondary,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    marginHorizontal: Spacing.base,
    backgroundColor: Palette.border,
  },
  loadingState: {
    minHeight: 164,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorBlock: {
    alignItems: 'flex-start',
    gap: 8,
  },
  errorText: {
    fontFamily: FontFamilies.regular,
    fontSize: 13,
    lineHeight: 19,
    color: '#B42318',
  },
  retryButton: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  retryText: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 14,
    lineHeight: 20,
    color: Palette.primary,
  },
  appleSwitchTarget: {
    width: 52,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  appleSwitchTrack: {
    width: 51,
    height: 31,
    borderRadius: 16,
    position: 'relative',
  },
  appleSwitchThumb: {
    position: 'absolute',
    top: 2,
    width: 27,
    height: 27,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.18,
    shadowRadius: 1.5,
    elevation: 1,
  },
  appleSwitchThumbOff: {
    left: 2,
  },
  appleSwitchThumbOn: {
    right: 2,
  },
  switchPressed: {
    opacity: 0.88,
  },
  pressed: {
    opacity: 0.78,
  },
});
