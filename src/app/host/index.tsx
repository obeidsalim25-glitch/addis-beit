import { Image } from 'expo-image';
import { type Href, useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path } from 'react-native-svg';

import { PressableScale } from '@/components/AnimatedPrimitives';
import {
  type BookingDate,
  DateRangeCalendar,
} from '@/components/booking/DateRangeCalendar';
import {
  ChevronForwardIcon,
  CloseCircleIcon,
  HomeSmallIcon,
} from '@/components/DetailIcons';
import { AddisBeitLogoMark } from '@/components/Icons';
import { SafeText as Text } from '@/components/SafeText';
import { FullScreenDialog, SpringBottomSheet } from '@/components/SpringBottomSheet';
import { FontFamilies, Palette, Radii, Shadows, Spacing, Typography } from '@/constants/theme';
import {
  getTabBarLayout,
  TAB_BAR_HEIGHT,
  TAB_BAR_ICON_LABEL_GAP,
  TAB_BAR_INDICATOR_WIDTH,
} from '@/constants/tabBar';
import { useAuth } from '@/context/AuthContext';
import {
  computeListingReadiness,
  HostListing,
  resolveHostListingPhotos,
  useHost,
} from '@/context/HostContext';
import { useUser } from '@/context/UserContext';
import { useAuthGate } from '@/context/AuthGateContext';
import { SETTINGS_COPY } from '@/data/settingsCopy';
import { useHostBookingRequests } from '@/hooks/useHostBookingRequests';
import { hapticLight } from '@/utils/haptics';

type HostTabKey = 'today' | 'listing' | 'calendar' | 'menu';

function formatRequestDate(value: string): string {
  const date = new Date(`${value}T12:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function HostNavIcon({ name, active }: { name: HostTabKey; active: boolean }) {
  const color = active ? Palette.primary : Palette.textPrimary;

  switch (name) {
    case 'today':
      return (
        <Svg width={13.791} height={20} viewBox="0 0 14.7912 20.9995" fill="none">
          <Path
            d="M4.36153 5.46483H10.4297M0.5 3.25824C0.5 2.52671 0.790599 1.82514 1.30787 1.30787C1.82514 0.790599 2.52671 0.5 3.25824 0.5H11.533C12.2645 0.5 12.9661 0.790599 13.4833 1.30787C14.0006 1.82514 14.2912 2.52671 14.2912 3.25824V19.3664C14.2912 20.3042 13.2431 20.8006 12.5259 20.3042L7.3956 16.4978L2.26527 20.3042C1.54813 20.8006 0.5 20.3042 0.5 19.3664V3.25824Z"
            stroke={color}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      );
    case 'listing':
      return (
        <Image
          source={
            active
              ? require('../../../assets/svg/host-nav/listing-active-house.svg')
              : require('../../../assets/svg/host-nav/listing-inactive-house.svg')
          }
          style={{ width: 21.33, height: 20 }}
          contentFit="contain"
          transition={200}
        />
      );
    case 'calendar':
      return (
        <Svg width={20.001} height={20.001} viewBox="0 0 21.0007 21" fill="none">
          <Path
            d="M4.50014 2.49936H16.5006C18.7098 2.49936 20.5007 4.29029 20.5007 6.4995V16.4999C20.5007 18.7091 18.7098 20.5 16.5006 20.5H4.50014C2.29092 20.5 0.5 18.7091 0.5 16.4999V6.4995C0.5 4.29029 2.29092 2.49936 4.50014 2.49936Z"
            stroke={color}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Path
            d="M6.50021 0.5V4.50014M14.5005 0.5V4.50014M0.5 8.50028H20.5007"
            stroke={color}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      );
    case 'menu':
      return (
        <Svg width={18.932} height={17.855} viewBox="0 0 19.8796 18.8016" fill="none">
          <Path
            d="M17.8468 6.48697L17.5002 6.29379L17.3932 6.23319C17.135 6.07825 16.9175 5.86399 16.7587 5.60819C16.7417 5.58262 16.7265 5.55516 16.6962 5.50213C16.492 5.17442 16.3929 4.79213 16.4121 4.4065L16.4178 4.00404C16.4292 3.3601 16.4348 3.03624 16.3439 2.74647C16.2635 2.48865 16.1289 2.25102 15.949 2.04951C15.7464 1.82224 15.4651 1.65936 14.9017 1.3355L14.4339 1.06561C13.8733 0.742698 13.5921 0.580768 13.2938 0.519215C13.0302 0.464681 12.7581 0.466941 12.4955 0.525844C12.1991 0.592131 11.9216 0.758797 11.3676 1.09023L11.3648 1.09213L11.0296 1.29194C10.9765 1.32413 10.9491 1.33928 10.9226 1.35444C10.6593 1.50122 10.3658 1.58171 10.0637 1.59118C10.0334 1.59307 10.0021 1.59307 9.94057 1.59307L9.81746 1.59212C9.51529 1.5825 9.21981 1.50067 8.95573 1.35349C8.92921 1.33929 8.90364 1.32319 8.85061 1.29099L8.51255 1.08834C7.95479 0.753115 7.67543 0.58645 7.37714 0.519215C7.11355 0.460216 6.8404 0.458278 6.57601 0.513534C6.27677 0.576033 5.99647 0.738911 5.43492 1.06467L5.43208 1.06561L4.96996 1.3336L4.96522 1.33739C4.40841 1.65936 4.12906 1.82224 3.9283 2.04856C3.7494 2.24969 3.61542 2.48665 3.53531 2.74363C3.44535 3.03435 3.45008 3.35821 3.46145 4.00593L3.46808 4.40744C3.46808 4.469 3.47092 4.4993 3.46997 4.52865C3.46507 4.87271 3.36653 5.20892 3.18493 5.50119C3.15368 5.55422 3.13948 5.58073 3.12338 5.60535C2.96372 5.86309 2.74451 6.07872 2.48418 6.23413L2.37812 6.29379L2.03627 6.48319C1.4662 6.79852 1.18116 6.95667 0.974724 7.18204C0.791184 7.38075 0.652337 7.61646 0.56753 7.87333C0.472833 8.16404 0.472833 8.48885 0.47378 9.14036L0.475674 9.6735C0.476621 10.3203 0.478515 10.6432 0.574158 10.932C0.658613 11.1873 0.796454 11.4216 0.978512 11.6195C1.18495 11.843 1.46714 12.0002 2.03248 12.3146L2.37149 12.503C2.42926 12.5352 2.45861 12.5504 2.48608 12.5674C2.78283 12.7453 3.02518 13.0011 3.18683 13.307L3.25027 13.4206C3.41023 13.7226 3.48549 14.0623 3.46808 14.4036L3.46145 14.789C3.45008 15.4386 3.44535 15.7644 3.53626 16.0551C3.61675 16.3127 3.75122 16.5503 3.93114 16.752C4.13379 16.9793 4.41599 17.1413 4.97848 17.4661L5.44628 17.7359C6.00783 18.0589 6.28813 18.2208 6.58642 18.2823C6.84997 18.3369 7.12211 18.3346 7.38471 18.2757C7.68206 18.2094 7.95952 18.0428 8.51539 17.7094L8.85061 17.5087L8.95762 17.4462C9.22088 17.3003 9.51443 17.2189 9.81651 17.2094L9.93962 17.2085H10.0627C10.3639 17.218 10.6593 17.3003 10.9245 17.4471L11.0116 17.4992L11.3676 17.7132C11.9263 18.0484 12.2048 18.2151 12.503 18.2814C12.7665 18.341 13.0396 18.3436 13.3042 18.289C13.6025 18.2265 13.8847 18.0626 14.4462 17.7369L14.915 17.4651C15.4718 17.1413 15.7511 16.9793 15.9519 16.753C16.1318 16.5513 16.2644 16.3146 16.3449 16.0579C16.4348 15.7691 16.4301 15.4481 16.4187 14.8098L16.4112 14.3932V14.2729C16.4156 13.9286 16.5138 13.5921 16.6953 13.2994L16.7568 13.1953C16.9165 12.9375 17.1357 12.7219 17.396 12.5665L17.5002 12.5087L17.5021 12.5078L17.8439 12.3184C18.414 12.0021 18.699 11.8449 18.9064 11.6195C19.0901 11.4207 19.2284 11.1839 19.3127 10.9282C19.4074 10.6394 19.4074 10.3155 19.4055 9.67161L19.4036 9.12805C19.4026 8.48128 19.4017 8.15742 19.306 7.86859C19.2212 7.61358 19.083 7.37954 18.9007 7.18204C18.6952 6.95856 18.413 6.80137 17.8487 6.48792L17.8468 6.48697Z"
            stroke={color}
            strokeWidth={0.946963}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Path
            d="M6.15169 9.39934C6.15169 10.4039 6.55077 11.3674 7.26113 12.0778C7.97149 12.7881 8.93494 13.1872 9.93954 13.1872C10.9441 13.1872 11.9076 12.7881 12.618 12.0778C13.3283 11.3674 13.7274 10.4039 13.7274 9.39934C13.7274 8.39474 13.3283 7.43129 12.618 6.72093C11.9076 6.01057 10.9441 5.61149 9.93954 5.61149C8.93494 5.61149 7.97149 6.01057 7.26113 6.72093C6.55077 7.43129 6.15169 8.39474 6.15169 9.39934Z"
            stroke={color}
            strokeWidth={0.946963}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      );
  }
}

export default function HostHubScreen() {
  const router = useRouter();
  const routeParams = useLocalSearchParams<{ tab?: string }>();
  const insets = useSafeAreaInsets();
  const tabBarLayout = getTabBarLayout(insets.bottom);
  const accountCopy = SETTINGS_COPY.en.settings;
  const {
    listings,
    listingsLoading,
    listingsError,
    reloadListings,
    deleteListing,
    resetDraft,
  } = useHost();
  const { profile, updateProfile } = useUser();
  const { loading: authLoading, signOut, updateProfile: syncProfile } = useAuth();
  const { showAuthGate } = useAuthGate();
  const {
    requests,
    loading: requestsLoading,
    error: requestsError,
    actionError: requestActionError,
    updatingBookingId,
    reload: reloadRequests,
    respond: respondToRequest,
  } = useHostBookingRequests();
  const isGuest = !profile.isSignedIn;
  const accountName = profile.preferredName.trim() || profile.legalName.trim();
  const accountInitial = Array.from(accountName)[0]?.toLocaleUpperCase() || '';

  const [activeTab, setActiveTab] = useState<HostTabKey>(
    routeParams.tab === 'today' ? 'today' : 'listing',
  );
  const [selectedListing, setSelectedListing] = useState<HostListing | null>(null);
  const [deleteDialogVisible, setDeleteDialogVisible] = useState(false);
  const [createSheetVisible, setCreateSheetVisible] = useState(false);
  const [tabBarWidth, setTabBarWidth] = useState(0);
  const [hostCalStart, setHostCalStart] = useState<BookingDate | null>(null);
  const [hostCalEnd, setHostCalEnd] = useState<BookingDate | null>(null);
  const [signOutError, setSignOutError] = useState(false);
  const [roleSaveError, setRoleSaveError] = useState(false);

  useEffect(() => {
    if (authLoading || !profile.isSignedIn || profile.role === 'host') return;
    void syncProfile({ role: 'host' })
      .then(() => setRoleSaveError(false))
      .catch((error: unknown) => {
        console.error('Could not save the host role to Supabase.', error);
        setRoleSaveError(true);
      });
  }, [authLoading, profile.isSignedIn, profile.role, syncProfile]);

  const hostTabKeys = ['today', 'listing', 'menu'] as const;
  const activeHostTabIndex =
    activeTab === 'calendar' ? 1 : hostTabKeys.indexOf(activeTab);
  const primaryListing = listings[0];
  const calendarDays = useMemo(() => {
    const rate = primaryListing?.nightlyRate ?? 100;
    const weekendPct = primaryListing?.weekendRateEnabled ? primaryListing.weekendPercent : 0;
    return Array.from({ length: 14 }, (_, idx) => {
      const date = new Date();
      date.setDate(date.getDate() + idx);
      const isWeekend = date.getDay() === 5 || date.getDay() === 6;
      const nightly = isWeekend ? Math.round(rate * (1 + weekendPct / 100)) : rate;
      return {
        key: idx,
        dayName: date.toLocaleDateString('en-US', { weekday: 'short' }),
        dayNum: date.getDate(),
        monthShort: date.toLocaleDateString('en-US', { month: 'short' }),
        price: nightly,
        booked: idx === 3 || idx === 4,
      };
    });
  }, [primaryListing]);

  const handleOpenCreate = () => {
    hapticLight();
    if (isGuest) {
      showAuthGate('listing');
      return;
    }
    setCreateSheetVisible(true);
  };

  const handleStartNewListing = () => {
    hapticLight();
    if (isGuest) {
      showAuthGate('listing');
      return;
    }
    resetDraft();
    setCreateSheetVisible(false);
    router.push('/host/create' as Href);
  };

  const handleResumeDraft = () => {
    hapticLight();
    if (isGuest) {
      showAuthGate('listing');
      return;
    }
    setCreateSheetVisible(false);
    router.push('/host/create' as Href);
  };

  const handleSelectListing = (listing: HostListing) => {
    hapticLight();
    setSelectedListing(listing);
  };

  const handleConfirmDelete = () => {
    if (!selectedListing) return;
    hapticLight();
    deleteListing(selectedListing.id);
    setDeleteDialogVisible(false);
    setSelectedListing(null);
  };

  const handleSignOut = async () => {
    setSignOutError(false);
    try {
      await signOut();
      updateProfile({ hasCompletedOnboarding: true });
      router.replace('/auth' as Href);
    } catch (error) {
      console.error('Could not sign out from the host menu.', error);
      setSignOutError(true);
    }
  };

  return (
    <View style={styles.root}>
      {/* Pure White Top Header (`1054:3106`) */}
      <View
        style={[
          styles.topHeader,
          activeTab === 'menu' && styles.topHeaderMenu,
          { paddingTop: insets.top + 12, flexDirection: 'row' },
        ]}>
        {activeTab === 'menu' ? (
          <View style={[styles.menuHeader, { flexDirection: 'row' }]}>
            <PressableScale
              accessibilityRole="link"
              accessibilityLabel="Addis Beit home"
              onPress={() => {
                hapticLight();
                router.replace('/(tabs)' as Href);
              }}
              style={[styles.menuHeaderBrand, { flexDirection: 'row' }]}>
              <AddisBeitLogoMark size={35} />
              <Text style={styles.menuBrandTitle}>
                Addis Beit
              </Text>
            </PressableScale>

            {!isGuest ? (
              <View style={[styles.menuHeaderActions, { flexDirection: 'row' }]}>
                <View
                  accessible
                  accessibilityRole="image"
                  accessibilityLabel="Notifications"
                  style={styles.menuNotification}>
                  <Image
                    source={require('../../../assets/svg/notification-bell-figma.svg')}
                    style={styles.menuNotificationIcon}
                    contentFit="contain"
                  />
                </View>
                <View
                  accessible
                  accessibilityRole="image"
                  accessibilityLabel="Account"
                  style={styles.menuAvatar}>
                  <Text style={styles.menuAvatarInitial}>{accountInitial}</Text>
                </View>
              </View>
            ) : null}
          </View>
        ) : (
          <View style={[styles.headerActions, { flexDirection: 'row' }]}>
            <PressableScale
              accessibilityRole="button"
              accessibilityLabel="Host resources"
              onPress={() => {
                hapticLight();
                router.push('/host/resources' as Href);
              }}
              hitSlop={2}
              style={styles.circleActionBtn}>
              <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
                <Circle cx={12} cy={12} r={9} stroke={Palette.textPrimary} strokeWidth={1.6} />
                <Path
                  d="M12 16V12M12 8H12.01"
                  stroke={Palette.textPrimary}
                  strokeWidth={1.8}
                  strokeLinecap="round"
                />
              </Svg>
            </PressableScale>

            <PressableScale
              accessibilityRole="button"
              accessibilityLabel="Create a new listing"
              onPress={handleOpenCreate}
              hitSlop={2}
              style={styles.circleActionBtn}>
              <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
                <Path
                  d="M12 5V19M5 12H19"
                  stroke={Palette.textPrimary}
                  strokeWidth={2}
                  strokeLinecap="round"
                />
              </Svg>
            </PressableScale>
          </View>
        )}
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          activeTab === 'menu' && styles.menuScrollContent,
        ]}
        showsVerticalScrollIndicator={false}>
        {activeTab === 'listing' ? (
          <View style={styles.sectionWrap}>
            <Text style={styles.heroTitle}>
              Your listings
            </Text>

            {isGuest ? (
              <View style={styles.guestModeCard}>
                <Text style={styles.guestModeLabel}>GUEST MODE</Text>
                <Text style={styles.guestModeTitle}>Ready to host?</Text>
                <Text style={styles.guestModeBody}>
                  Create an account to list your home and manage your property.
                </Text>
                <PressableScale
                  accessibilityRole="button"
                  onPress={() => showAuthGate('listing')}
                  style={styles.emptyBtn}>
                  <Text style={styles.emptyBtnText}>List your home</Text>
                </PressableScale>
              </View>
            ) : listingsLoading ? (
              <View style={styles.emptyCard}>
                <ActivityIndicator color={Palette.primary} />
                <Text style={styles.emptyBody}>Loading your listings…</Text>
              </View>
            ) : listingsError ? (
              <View style={styles.emptyCard}>
                <Text style={styles.emptyTitle}>Could not load your listings</Text>
                <Text style={styles.emptyBody}>
                  Check your connection and try again.
                </Text>
                <PressableScale onPress={() => void reloadListings()} style={styles.emptyBtn}>
                  <Text style={styles.emptyBtnText}>Try again</Text>
                </PressableScale>
              </View>
            ) : listings.length === 0 ? (
              <View style={styles.emptyCard}>
                <Text style={styles.emptyTitle}>No listings yet</Text>
                <Text style={styles.emptyBody}>
                  Share your home in Addis Ababa with trusted guests worldwide.
                </Text>
                <PressableScale onPress={handleStartNewListing} style={styles.emptyBtn}>
                  <Text style={styles.emptyBtnText}>Create your first listing</Text>
                </PressableScale>
              </View>
            ) : (
              listings.map((item) => (
                <View key={item.id}>
                  <View style={styles.listingCard}>
                    <View style={styles.listingImageWrap}>
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel={`Open listing ${item.title}`}
                        onPress={() => handleSelectListing(item)}
                        style={styles.listingImageTapArea}>
                        <Image
                          source={resolveHostListingPhotos(item)[0]?.source}
                          style={styles.listingImage}
                          contentFit="cover"
                        />
                      </Pressable>
                      <View style={styles.statusBadge}>
                        <View
                          style={[
                            styles.statusDot,
                            item.status === 'published' ? styles.dotPublished : styles.dotProgress,
                          ]}
                        />
                        <Text style={styles.statusText}>
                          {item.status === 'pending_review'
                            ? 'Pending review'
                            : item.status === 'published'
                              ? 'Listed'
                              : 'In progress'}
                        </Text>
                      </View>
                      <PressableScale
                        accessibilityRole="button"
                        accessibilityLabel="Listing options"
                        onPress={() => handleSelectListing(item)}
                        style={styles.moreDotsBtn}>
                        <Text style={styles.moreDotsText}>•••</Text>
                      </PressableScale>
                    </View>

                    <View style={styles.listingInfo}>
                      <PressableScale
                        accessibilityRole="button"
                        accessibilityLabel={`Open listing ${item.title}`}
                        onPress={() => handleSelectListing(item)}
                        style={styles.listingSummaryAction}>
                        <Text style={styles.listingTitle}>
                          {item.title}
                        </Text>
                        <Text style={styles.listingMeta}>
                          {item.spaceType} · {item.address.city} · ${item.nightlyRate} USD / night
                        </Text>
                      </PressableScale>

                      {(() => {
                        const readiness = computeListingReadiness(item);
                        return (
                          <PressableScale
                            accessibilityRole="button"
                            accessibilityLabel={`Manage listing ${item.title}`}
                            onPress={() => handleSelectListing(item)}
                            style={styles.readinessWrap}>
                            <View style={[styles.readinessTopRow, { flexDirection: 'row' }]}>
                              <Text style={styles.readinessCount}>
                                {readiness.readyCount} / {readiness.total} ready
                              </Text>
                              <Text style={styles.readinessAction}>
                                {'Manage listing →'}
                              </Text>
                            </View>
                          </PressableScale>
                        );
                      })()}
                    </View>
                  </View>
                </View>
              ))
            )}
          </View>
        ) : null}

        {activeTab === 'today' ? (
          isGuest ? (
            <View style={styles.sectionWrap}>
              <Text style={styles.heroTitle}>Today</Text>
              <View style={styles.guestModeCard}>
                <Text style={styles.guestModeLabel}>GUEST MODE</Text>
                <Text style={styles.guestModeTitle}>Your hosting activity</Text>
                <Text style={styles.guestModeBody}>
                  Log in or sign up to manage your hosting activity.
                </Text>
                <PressableScale
                  accessibilityRole="button"
                  onPress={() => router.push('/auth' as Href)}
                  style={styles.emptyBtn}>
                  <Text style={styles.emptyBtnText}>Log in or sign up</Text>
                </PressableScale>
              </View>
            </View>
          ) : (
            <View style={styles.sectionWrap}>
              <Text style={styles.heroTitle}>Today</Text>
              <View style={styles.statGrid}>
                <View style={styles.statCard}>
                  <Text style={styles.statNum}>{listings.length}</Text>
                  <Text style={styles.statLabel}>Active listings</Text>
                </View>
                <View style={styles.statCard}>
                  <Text style={styles.statNum}>${primaryListing?.nightlyRate ?? 100}</Text>
                  <Text style={styles.statLabel}>Base rate (USD)</Text>
                </View>
              </View>

              <View style={styles.summaryCard}>
                <Text style={styles.cardHeading}>Welcome back, {profile.preferredName || 'Host'}</Text>
                <Text style={styles.cardSub}>
                  Review reservation requests, keep your calendar updated, and fine-tune your listing
                  details anytime.
                </Text>
                <PressableScale
                  onPress={() => {
                    hapticLight();
                    setActiveTab('listing');
                  }}
                  style={styles.outlineBtn}>
                  <Text style={styles.outlineBtnText}>Manage your listings</Text>
                </PressableScale>
              </View>

              <View style={styles.requestsSection}>
                <Text style={styles.cardHeading}>Booking requests</Text>
                {requestActionError ? (
                  <Text style={styles.requestError}>
                    {requestActionError.message}
                  </Text>
                ) : null}
                {requestsLoading ? (
                  <Text style={styles.cardSub}>Loading requests…</Text>
                ) : requestsError ? (
                  <View style={styles.requestNotice}>
                    <Text style={styles.cardSub}>Booking requests could not be loaded.</Text>
                    <PressableScale onPress={() => void reloadRequests()}>
                      <Text style={styles.requestRetry}>Try again</Text>
                    </PressableScale>
                  </View>
                ) : requests.length === 0 ? (
                  <View style={styles.requestNotice}>
                    <Text style={styles.cardSub}>No booking requests yet.</Text>
                  </View>
                ) : (
                  requests.map((request) => {
                    const currency = request.listing?.currency ?? 'USD';
                    const total = Number(request.total_amount);
                    const guestCount = request.adults + request.children + request.infants;
                    const isSaving = updatingBookingId === request.id;

                    return (
                      <View key={request.id} style={styles.requestCard}>
                        <View style={styles.requestHeader}>
                          <View style={styles.requestHeading}>
                            <Text style={styles.requestTitle}>
                              {request.listing?.title ?? 'Apartment booking'}
                            </Text>
                            <Text style={styles.requestSubtitle}>Booking request</Text>
                          </View>
                          <View style={styles.requestStatusBadge}>
                            <Text style={styles.requestStatusText}>
                              {request.status === 'pending' ? 'Pending' : 'Confirmed'}
                            </Text>
                          </View>
                        </View>

                        <View style={styles.requestDivider} />

                        <View style={styles.requestDates}>
                          <View style={styles.requestDateCell}>
                            <Text style={styles.requestLabel}>Check-in</Text>
                            <Text style={styles.requestDateValue}>
                              {formatRequestDate(request.check_in)}
                            </Text>
                          </View>
                          <View style={styles.requestDateDivider} />
                          <View style={styles.requestDateCell}>
                            <Text style={styles.requestLabel}>Check-out</Text>
                            <Text style={styles.requestDateValue}>
                              {formatRequestDate(request.check_out)}
                            </Text>
                          </View>
                        </View>

                        <View style={styles.requestGuest}>
                          <Text style={styles.requestGuestName}>
                            {request.guest_name || 'Guest'}
                          </Text>
                          {request.deposit_status === 'received' ? (
                            <Text style={styles.requestDetails}>
                              {[request.guest_phone, request.guest_email]
                                .filter((detail): detail is string => Boolean(detail))
                                .join(' · ') || 'No contact provided'}
                            </Text>
                          ) : (
                            <Text style={styles.requestDetails}>
                              Contact shared after 30% deposit is confirmed
                            </Text>
                          )}
                          <Text style={styles.requestDetails}>
                            {guestCount} {guestCount === 1 ? 'guest' : 'guests'}
                          </Text>
                        </View>

                        <View style={styles.requestPriceRow}>
                          <View style={styles.requestPriceCell}>
                            <Text style={styles.requestLabel}>Total</Text>
                            <Text style={styles.requestAmount}>
                              {currency} {total.toFixed(2)}
                            </Text>
                          </View>
                          <View style={styles.requestPriceCell}>
                            <Text style={styles.requestLabel}>30% deposit</Text>
                            <Text style={styles.requestAmount}>
                              {currency} {(total * 0.3).toFixed(2)}
                            </Text>
                          </View>
                        </View>

                        {request.status === 'pending' ? (
                          <View style={styles.requestActions}>
                            <PressableScale
                              containerStyle={styles.requestActionSlot}
                              accessibilityRole="button"
                              accessibilityLabel={`Accept booking request for ${
                                request.listing?.title ?? 'apartment'
                              }`}
                              disabled={updatingBookingId !== null}
                              onPress={() => {
                                hapticLight();
                                void respondToRequest(request.id, 'confirmed');
                              }}
                              style={[
                                styles.requestAccept,
                                updatingBookingId !== null &&
                                  styles.requestActionDisabled,
                              ]}>
                              {isSaving ? (
                                <ActivityIndicator
                                  color={Palette.textInverse}
                                  size="small"
                                />
                              ) : (
                                <Text style={styles.requestAcceptText}>
                                  Accept
                                </Text>
                              )}
                            </PressableScale>
                            <PressableScale
                              containerStyle={styles.requestActionSlot}
                              accessibilityRole="button"
                              accessibilityLabel={`Decline booking request for ${
                                request.listing?.title ?? 'apartment'
                              }`}
                              disabled={updatingBookingId !== null}
                              onPress={() => {
                                hapticLight();
                                Alert.alert(
                                  'Decline booking request?',
                                  `Decline the request for ${
                                    request.listing?.title ?? 'this apartment'
                                  }?`,
                                  [
                                    { text: 'Keep request', style: 'cancel' },
                                    {
                                      text: 'Decline',
                                      style: 'destructive',
                                      onPress: () => {
                                        void respondToRequest(
                                          request.id,
                                          'declined',
                                        );
                                      },
                                    },
                                  ],
                                  { cancelable: true },
                                );
                              }}
                              style={[
                                styles.requestDecline,
                                updatingBookingId !== null &&
                                  styles.requestActionDisabled,
                              ]}>
                              {isSaving ? (
                                <ActivityIndicator
                                  color={Palette.textPrimary}
                                  size="small"
                                />
                              ) : (
                                <Text style={styles.requestDeclineText}>
                                  Decline
                                </Text>
                              )}
                            </PressableScale>
                          </View>
                        ) : null}
                      </View>
                    );
                  })
                )}
              </View>
            </View>
          )
        ) : null}

        {activeTab === 'calendar' && !isGuest ? (
          <View style={styles.sectionWrap}>
            <Text style={styles.heroTitle}>Calendar</Text>
            <Text style={styles.sectionLead}>
              12-month availability & rate preview · {primaryListing ? primaryListing.title : 'Your stay'}
            </Text>

            <DateRangeCalendar
              checkIn={hostCalStart}
              checkOut={hostCalEnd}
              nightlyRate={primaryListing?.nightlyRate ?? 100}
              cleaningFee={10}
              onChangeRange={(nextIn, nextOut) => {
                setHostCalStart(nextIn);
                setHostCalEnd(nextOut);
              }}
            />

            <View style={styles.calendarGrid}>
              {calendarDays.slice(0, 6).map((day) => (
                <View
                  key={day.key}
                  style={[styles.calendarDayCard, day.booked && styles.calendarDayBooked]}>
                  <Text style={styles.calendarMonth}>{day.monthShort}</Text>
                  <Text style={styles.calendarNum}>{day.dayNum}</Text>
                  <Text style={styles.calendarWeekday}>{day.dayName}</Text>
                  <Text
                    style={[styles.calendarPrice, day.booked && styles.calendarPriceBooked]}>
                    {day.booked ? 'Booked' : `$${day.price}`}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        ) : null}

        {activeTab === 'menu' ? (
          <View style={styles.sectionWrap}>
            <View style={[styles.menuOverview, { alignItems: 'flex-start' }]}>
              <Text
                style={[
                  styles.eyebrowText,
                  isGuest && styles.guestModeEyebrow,
                ]}>
                {isGuest ? 'GUEST MODE' : 'YOUR ACCOUNT'}
              </Text>
              <Text style={styles.heroTitle}>
                Menu
              </Text>
              <Text style={styles.menuOverviewSub}>
                {isGuest
                  ? 'Guest access to general settings and support.'
                  : 'A little more you. A smoother stay.'}
              </Text>
            </View>

            {isGuest ? (
              <View style={[styles.guestWelcomeCard, { flexDirection: 'row' }]}>
                <View style={[styles.guestWelcomeCopy, { alignItems: 'flex-start' }]}>
                  <Text style={styles.guestWelcomeTitle}>
                    Welcome to Addis Beit
                  </Text>
                  <Text style={styles.guestWelcomeBody}>
                    Sign in or create an account to manage your stays.
                  </Text>
                </View>
                <PressableScale
                  accessibilityRole="button"
                  accessibilityLabel="Sign in to Addis Beit"
                  onPress={() => router.push('/auth' as Href)}
                  style={[styles.guestWelcomeButton, { flexDirection: 'row' }]}>
                  <Text style={styles.guestWelcomeButtonText}>
                    Sign in
                  </Text>
                  <ChevronForwardIcon size={16} color={Palette.textInverse}  />
                </PressableScale>
              </View>
            ) : null}

            {!isGuest ? (
              <View style={styles.menuGroup}>
              <Text style={styles.menuGroupHeading}>
                Account
              </Text>
              <View style={styles.menuCard}>
                <PressableScale
                  onPress={() => {
                    hapticLight();
                    router.push('/settings/personal-info' as Href);
                  }}
                  style={[styles.menuRow, { flexDirection: 'row' }]}>
                  <View style={[styles.menuTextCol, { alignItems: 'flex-start' }]}>
                    <Text style={styles.menuRowTitle}>
                      {accountCopy.personalDetailsTitle}
                    </Text>
                    <Text style={styles.menuRowSub}>
                      {accountCopy.personalDetailsDesc}
                    </Text>
                  </View>
                  <ChevronForwardIcon size={18} color={Palette.textSecondary}  />
                </PressableScale>

                <View style={styles.menuDivider} />

                <PressableScale
                  onPress={() => {
                    hapticLight();
                    router.push('/settings/security' as Href);
                  }}
                  style={[styles.menuRow, { flexDirection: 'row' }]}>
                  <View style={[styles.menuTextCol, { alignItems: 'flex-start' }]}>
                    <Text style={styles.menuRowTitle}>
                      {accountCopy.securityTitle}
                    </Text>
                    <Text style={styles.menuRowSub}>
                      {accountCopy.securityDesc}
                    </Text>
                  </View>
                  <ChevronForwardIcon size={18} color={Palette.textSecondary}  />
                </PressableScale>

                <View style={styles.menuDivider} />

                <PressableScale
                  onPress={() => {
                    hapticLight();
                    router.push('/host/resources' as Href);
                  }}
                  style={[styles.menuRow, { flexDirection: 'row' }]}>
                  <View style={[styles.menuTextCol, { alignItems: 'flex-start' }]}>
                    <Text style={styles.menuRowTitle}>
                      Hosting resources
                    </Text>
                  </View>
                  <ChevronForwardIcon size={18} color={Palette.textSecondary}  />
                </PressableScale>

                <View style={styles.menuDivider} />

                <PressableScale
                  onPress={() => {
                    hapticLight();
                    handleStartNewListing();
                  }}
                  style={[styles.menuRow, { flexDirection: 'row' }]}>
                  <View style={[styles.menuTextCol, { alignItems: 'flex-start' }]}>
                    <Text style={styles.menuRowTitle}>
                      Create a new listing
                    </Text>
                  </View>
                  <ChevronForwardIcon size={18} color={Palette.textSecondary}  />
                </PressableScale>
              </View>
              </View>
            ) : null}

            <View style={styles.menuGroup}>
              <Text style={styles.menuGroupHeading}>
                {isGuest ? 'General' : 'Privacy & support'}
              </Text>
              <View style={styles.menuCard}>
                {isGuest ? (
                  <>
                    <PressableScale
                      onPress={() => {
                        hapticLight();
                        updateProfile({ currency: profile.currency === 'USD' ? 'ETB' : 'USD' });
                      }}
                      style={[styles.menuRow, { flexDirection: 'row' }]}>
                      <View style={[styles.menuTextCol, { alignItems: 'flex-start' }]}>
                        <Text style={styles.menuRowTitle}>
                          Currency
                        </Text>
                        <Text style={styles.menuRowSub}>
                          Choose your display currency
                        </Text>
                      </View>
                      <Text style={styles.menuAction}>{profile.currency}</Text>
                    </PressableScale>

                    <View style={styles.menuDivider} />
                  </>
                ) : null}

                <PressableScale
                  onPress={() => {
                    hapticLight();
                    router.push('/settings/privacy' as Href);
                  }}
                  style={[styles.menuRow, { flexDirection: 'row' }]}>
                  <View style={[styles.menuTextCol, { alignItems: 'flex-start' }]}>
                    <Text style={styles.menuRowTitle}>
                      Privacy
                    </Text>
                    <Text style={styles.menuRowSub}>
                      Manage your data and permissions
                    </Text>
                  </View>
                  <ChevronForwardIcon size={18} color={Palette.textSecondary}  />
                </PressableScale>

                <View style={styles.menuDivider} />

                <PressableScale
                  onPress={() => {
                    hapticLight();
                    router.push('/settings/help' as Href);
                  }}
                  style={[styles.menuRow, { flexDirection: 'row' }]}>
                  <View style={[styles.menuTextCol, { alignItems: 'flex-start' }]}>
                    <Text style={styles.menuRowTitle}>
                      Get help
                    </Text>
                    <Text style={styles.menuRowSub}>
                      Contact our team for help.
                    </Text>
                  </View>
                  <ChevronForwardIcon size={18} color={Palette.textSecondary}  />
                </PressableScale>
              </View>
            </View>

            {!isGuest ? (
              <PressableScale
                onPress={() => {
                  hapticLight();
                  void handleSignOut();
                }}
                style={styles.logoutPill}>
                <Text style={styles.logoutPillText}>
                  Log out
                </Text>
              </PressableScale>
            ) : null}
            {signOutError ? (
              <Text style={styles.signOutError}>
                {SETTINGS_COPY.en.auth.signOutError}
              </Text>
            ) : null}
            {roleSaveError ? (
              <Text style={styles.signOutError}>
                {SETTINGS_COPY.en.auth.profileSaveError}
              </Text>
            ) : null}

            <View style={styles.menuFooter}>
              <Text style={styles.menuFooterLinks}>Terms of service  ·  Privacy policy</Text>
              <Text style={styles.menuFooterCopy}>© 2026 Addis Beit. All rights reserved.</Text>
            </View>
          </View>
        ) : null}
      </ScrollView>

      {activeTab === 'menu' ? (
        <View
          pointerEvents="box-none"
          style={[
            styles.floatingSwitchToRenting,
            { bottom: tabBarLayout.height + 12 },
          ]}>
          <PressableScale
            accessibilityRole="button"
            onPress={() => {
              hapticLight();
              router.replace('/(tabs)' as Href);
            }}
            style={styles.switchToRentingBtn}>
            <HomeSmallIcon size={18} color={Palette.primary} />
            <Text style={styles.switchToRentingText}>Switch to renting</Text>
          </PressableScale>
        </View>
      ) : null}

      {/* Host Bottom Navigation: Today, Listing, Menu */}
      <View
        style={[
          styles.tabBar,
          {
            flexDirection: 'row',
            ...tabBarLayout,
          },
        ]}
        onLayout={(event) => setTabBarWidth(event.nativeEvent.layout.width)}>
        {tabBarWidth > 0 ? (
          <View
            pointerEvents="none"
            style={[
              styles.activeTabIndicator,
              {
                left:
                  (tabBarWidth / hostTabKeys.length) *
                    (activeHostTabIndex) +
                  (tabBarWidth / hostTabKeys.length - TAB_BAR_INDICATOR_WIDTH) / 2,
              },
            ]}
          />
        ) : null}
        <Pressable
          accessibilityRole="button"
          onPress={() => {
            hapticLight();
            setActiveTab('today');
          }}
          style={styles.tabItem}>
          <HostNavIcon name="today" active={activeTab === 'today'} />
          <Text
            style={[styles.tabLabel, activeTab === 'today' && styles.tabLabelActive]}>
            Today
          </Text>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          onPress={() => {
            hapticLight();
            setActiveTab('listing');
          }}
          style={styles.tabItem}>
          <HostNavIcon name="listing" active={activeTab === 'listing'} />
          <Text
            style={[styles.tabLabel, activeTab === 'listing' && styles.tabLabelActive]}>
            Listing
          </Text>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          onPress={() => {
            hapticLight();
            setActiveTab('menu');
          }}
          style={styles.tabItem}>
          <HostNavIcon name="menu" active={activeTab === 'menu'} />
          <Text
            style={[styles.tabLabel, activeTab === 'menu' && styles.tabLabelActive]}>
            Menu
          </Text>
        </Pressable>
      </View>

      {/* Edit or Delete Bottom Sheet (`1054:3239`) */}
      <SpringBottomSheet
        visible={!!selectedListing && !deleteDialogVisible}
        onClose={() => setSelectedListing(null)}>
        {selectedListing ? (
          <View style={styles.sheetWrap}>
            <View style={styles.sheetTopClose}>
              <PressableScale
                onPress={() => setSelectedListing(null)}
                accessibilityLabel="Close">
                <CloseCircleIcon size={40} />
              </PressableScale>
            </View>

            <Image
              source={resolveHostListingPhotos(selectedListing)[0]?.source}
              style={styles.sheetThumb}
              contentFit="cover"
            />

            <Text style={styles.sheetDateCopy}>
              Your {selectedListing.spaceType} listing started on {selectedListing.createdAtLabel}
            </Text>

            <PressableScale
              onPress={() => {
                hapticLight();
                setSelectedListing(null);
                router.push(`/host/edit/${selectedListing.id}` as Href);
              }}
              style={[styles.primaryFullBtn, styles.editListingBtn]}>
              <Text style={styles.primaryFullBtnText}>Edit listing</Text>
            </PressableScale>

            <PressableScale
              onPress={() => {
                hapticLight();
                setDeleteDialogVisible(true);
              }}
              style={styles.textDangerBtn}>
              <Text style={styles.textDangerLabel}>Delete listing</Text>
            </PressableScale>
          </View>
        ) : null}
      </SpringBottomSheet>

      {/* Delete Confirmation Dialog (`1054:3229`) */}
      <FullScreenDialog
        visible={deleteDialogVisible}
        onClose={() => setDeleteDialogVisible(false)}
        motion="subtle">
        <View style={styles.dialogBody}>
          <Text style={styles.dialogTitle}>Delete this listing?</Text>
          <Text style={styles.dialogSubtitle}>
            This removes the listing and its saved setup details permanently.
          </Text>
          <View style={styles.dialogActions}>
            <PressableScale onPress={handleConfirmDelete} style={styles.deleteConfirmBtn}>
              <Text style={styles.deleteConfirmText}>Delete listing</Text>
            </PressableScale>
            <PressableScale
              onPress={() => setDeleteDialogVisible(false)}
              style={styles.outlineBtn}>
              <Text style={styles.outlineBtnText}>Keep listing</Text>
            </PressableScale>
          </View>
        </View>
      </FullScreenDialog>

      {/* Create New Listing Sheet (`1160:4041`) */}
      <SpringBottomSheet
        visible={createSheetVisible}
        onClose={() => setCreateSheetVisible(false)}>
        <View style={styles.sheetWrapLeft}>
          <View style={styles.sheetTopClose}>
            <PressableScale
              onPress={() => setCreateSheetVisible(false)}
              accessibilityLabel="Close">
              <CloseCircleIcon size={40} />
            </PressableScale>
          </View>
          <Text style={styles.sheetTitle}>Create a new listing</Text>
          <Text style={styles.sheetBody}>
            Share your apartment, house, or suite on Addis Beit in a few guided steps.
          </Text>
          <PressableScale onPress={handleStartNewListing} style={styles.primaryFullBtn}>
            <Text style={styles.primaryFullBtnText}>Start a new listing</Text>
          </PressableScale>
          <PressableScale onPress={handleResumeDraft} style={styles.outlineBtn}>
            <Text style={styles.outlineBtnText}>Continue saved setup</Text>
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
  topHeader: {
    backgroundColor: Palette.surface,
    paddingHorizontal: 22,
    paddingBottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    borderBottomWidth: 1,
    borderBottomColor: Palette.dividerLight,
  },
  topHeaderMenu: {
    paddingHorizontal: 20,
    justifyContent: 'space-between',
  },
  menuHeader: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  menuHeaderBrand: {
    alignItems: 'center',
    gap: 10,
  },
  menuBrandTitle: {
    ...Typography.brandTitle,
    color: Palette.textPrimary,
    flexShrink: 1,
  },
  menuHeaderActions: {
    alignItems: 'center',
    gap: 8,
  },
  menuNotification: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Palette.surfaceSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuNotificationIcon: {
    width: 18,
    height: 18,
  },
  menuAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Palette.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuAvatarInitial: {
    fontFamily: FontFamilies.regular,
    fontSize: 22,
    lineHeight: 33,
    color: Palette.primary,
    textAlign: 'center',
  },
  switchGuestBtn: {
    minHeight: 40,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: Radii.pill,
    backgroundColor: Palette.surfaceSubtle,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  switchGuestText: {
    fontFamily: FontFamilies.medium,
    fontSize: 13,
    color: Palette.textPrimary,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  circleActionBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Palette.surfaceSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  circleAddBtn: {
    backgroundColor: Palette.primarySoft,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 32,
  },
  menuScrollContent: {
    paddingBottom: 100,
  },
  sectionWrap: {
    gap: 18,
  },
  heroTitle: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 27,
    lineHeight: 33,
    color: Palette.textPrimary,
  },
  sectionLead: {
    fontFamily: FontFamilies.regular,
    fontSize: 14,
    color: Palette.textSecondary,
    marginTop: -10,
  },
  listingCard: {
    backgroundColor: Palette.surface,
    borderRadius: 18,
    padding: 8,
    borderWidth: 1,
    borderColor: Palette.border,
    ...Shadows.card,
  },
  listingImageWrap: {
    aspectRatio: 1.62,
    borderRadius: 14,
    overflow: 'hidden',
    position: 'relative',
  },
  listingImage: {
    width: '100%',
    height: '100%',
  },
  listingImageTapArea: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  statusBadge: {
    position: 'absolute',
    top: 12,
    left: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Palette.surface,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: Radii.pill,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  dotProgress: {
    backgroundColor: '#E59500',
  },
  dotPublished: {
    backgroundColor: Palette.primary,
  },
  statusText: {
    fontFamily: FontFamilies.medium,
    fontSize: 12,
    color: Palette.textPrimary,
  },
  moreDotsBtn: {
    position: 'absolute',
    top: 12,
    right: 12,
    height: 32,
    paddingHorizontal: 10,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.92)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  moreDotsText: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 12,
    color: Palette.textPrimary,
  },
  listingInfo: {
    paddingHorizontal: 8,
    paddingTop: 12,
    paddingBottom: 6,
    gap: 4,
  },
  listingSummaryAction: {
    alignSelf: 'stretch',
    minWidth: 0,
    gap: 4,
  },
  listingTitle: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 18,
    color: Palette.textPrimary,
    flexShrink: 1,
    minWidth: 0,
    paddingEnd: 4,
    overflow: 'visible',
  },
  listingMeta: {
    fontFamily: FontFamilies.regular,
    fontSize: 13,
    color: Palette.textSecondary,
  },
  readinessWrap: {
    marginTop: 8,
    backgroundColor: Palette.surfaceAlt,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  readinessTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  readinessCount: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 12,
    color: Palette.textPrimary,
  },
  readinessAction: {
    fontFamily: FontFamilies.medium,
    fontSize: 11,
    color: Palette.primary,
  },
  emptyCard: {
    backgroundColor: Palette.surface,
    borderRadius: 18,
    padding: 24,
    borderWidth: 1,
    borderColor: Palette.border,
    gap: 12,
    ...Shadows.card,
  },
  emptyTitle: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 18,
    color: Palette.textPrimary,
  },
  emptyBody: {
    fontFamily: FontFamilies.regular,
    fontSize: 14,
    lineHeight: 20,
    color: Palette.textSecondary,
  },
  emptyBtn: {
    height: 50,
    borderRadius: Radii.xs,
    backgroundColor: Palette.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  emptyBtnText: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 15,
    color: Palette.textInverse,
  },
  guestModeCard: {
    backgroundColor: Palette.surface,
    borderRadius: 18,
    padding: 20,
    borderWidth: 1,
    borderColor: Palette.border,
    gap: 10,
    ...Shadows.card,
  },
  guestWelcomeCard: {
    backgroundColor: Palette.surface,
    borderRadius: 20,
    padding: 14,
    borderWidth: 1,
    borderColor: Palette.border,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  guestWelcomeCopy: {
    flex: 1,
    minWidth: 0,
    gap: 3,
  },
  guestWelcomeTitle: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 15,
    lineHeight: 21,
    color: Palette.textPrimary,
    flexShrink: 1,
  },
  guestWelcomeBody: {
    fontFamily: FontFamilies.regular,
    fontSize: 12,
    lineHeight: 17,
    color: Palette.textSecondary,
    flexShrink: 1,
  },
  guestWelcomeButton: {
    minHeight: 44,
    paddingHorizontal: 13,
    borderRadius: 13,
    backgroundColor: Palette.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    flexShrink: 0,
  },
  guestWelcomeButtonText: {
    fontFamily: FontFamilies.medium,
    fontSize: 13,
    lineHeight: 18,
    color: Palette.textInverse,
  },
  guestModeLabel: {
    fontFamily: FontFamilies.medium,
    fontSize: 11,
    color: Palette.primary,
  },
  guestModeTitle: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 18,
    lineHeight: 24,
    color: Palette.textPrimary,
  },
  guestModeBody: {
    fontFamily: FontFamilies.regular,
    fontSize: 14,
    lineHeight: 20,
    color: Palette.textSecondary,
  },
  statGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: Palette.surface,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: Palette.border,
    ...Shadows.soft,
  },
  statNum: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 26,
    color: Palette.primary,
  },
  statLabel: {
    fontFamily: FontFamilies.regular,
    fontSize: 13,
    color: Palette.textSecondary,
    marginTop: 4,
  },
  summaryCard: {
    backgroundColor: Palette.surface,
    borderRadius: 18,
    padding: 20,
    borderWidth: 1,
    borderColor: Palette.border,
    gap: 12,
    ...Shadows.card,
  },
  cardHeading: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 17,
    color: Palette.textPrimary,
  },
  cardSub: {
    fontFamily: FontFamilies.regular,
    fontSize: 14,
    lineHeight: 21,
    color: Palette.textSecondary,
  },
  requestsSection: {
    gap: 12,
  },
  requestNotice: {
    backgroundColor: Palette.surface,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: Palette.border,
    gap: 8,
  },
  requestRetry: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 14,
    color: Palette.primary,
  },
  requestError: {
    fontFamily: FontFamilies.medium,
    fontSize: 13,
    lineHeight: 19,
    color: Palette.textSecondary,
    backgroundColor: Palette.surfaceMuted,
    borderRadius: 12,
    padding: 12,
  },
  requestCard: {
    backgroundColor: Palette.surface,
    borderRadius: 18,
    padding: 18,
    borderWidth: 1,
    borderColor: Palette.dividerLight,
    gap: 14,
    ...Shadows.card,
  },
  requestHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
  },
  requestHeading: {
    flex: 1,
    minWidth: 0,
    gap: 3,
  },
  requestTitle: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 16,
    lineHeight: 22,
    color: Palette.textPrimary,
  },
  requestSubtitle: {
    fontFamily: FontFamilies.regular,
    fontSize: 12,
    lineHeight: 17,
    color: Palette.textSecondary,
  },
  requestStatusBadge: {
    backgroundColor: Palette.primarySoft,
    borderRadius: Radii.pill,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  requestStatusText: {
    fontFamily: FontFamilies.medium,
    fontSize: 11,
    lineHeight: 16,
    color: Palette.primary,
  },
  requestDivider: {
    height: 1,
    backgroundColor: Palette.dividerLight,
  },
  requestDates: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  requestDateCell: {
    flex: 1,
    minWidth: 0,
    gap: 4,
  },
  requestDateDivider: {
    width: 1,
    height: 32,
    backgroundColor: Palette.dividerLight,
  },
  requestLabel: {
    fontFamily: FontFamilies.regular,
    fontSize: 12,
    lineHeight: 17,
    color: Palette.textSecondary,
  },
  requestDateValue: {
    fontFamily: FontFamilies.medium,
    fontSize: 13,
    lineHeight: 19,
    color: Palette.textPrimary,
  },
  requestGuest: {
    gap: 3,
  },
  requestGuestName: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 14,
    lineHeight: 20,
    color: Palette.textPrimary,
  },
  requestDetails: {
    fontFamily: FontFamilies.regular,
    fontSize: 13,
    lineHeight: 19,
    color: Palette.textSecondary,
  },
  requestPriceRow: {
    flexDirection: 'row',
    gap: 12,
    backgroundColor: Palette.surfaceMuted,
    borderRadius: 12,
    padding: 12,
  },
  requestPriceCell: {
    flex: 1,
    minWidth: 0,
    gap: 3,
  },
  requestAmount: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 14,
    lineHeight: 20,
    color: Palette.textPrimary,
  },
  requestActions: {
    flexDirection: 'row',
    gap: 10,
  },
  requestActionSlot: {
    flex: 1,
    minWidth: 0,
  },
  requestAccept: {
    flex: 1,
    minHeight: 48,
    borderRadius: 12,
    backgroundColor: Palette.primary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  requestAcceptText: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 14,
    color: Palette.textInverse,
  },
  requestDecline: {
    flex: 1,
    minHeight: 48,
    borderRadius: 12,
    backgroundColor: Palette.surface,
    borderWidth: 1,
    borderColor: Palette.border,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 14,
  },
  requestDeclineText: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 14,
    color: Palette.textPrimary,
  },
  requestActionDisabled: {
    opacity: 0.55,
  },
  calendarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  calendarDayCard: {
    width: '48%',
    backgroundColor: Palette.surface,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: Palette.border,
    gap: 2,
    ...Shadows.soft,
  },
  calendarDayBooked: {
    backgroundColor: Palette.surface,
    borderColor: Palette.primary,
  },
  calendarMonth: {
    fontFamily: FontFamilies.regular,
    fontSize: 11,
    color: Palette.textSecondary,
  },
  calendarNum: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 22,
    color: Palette.textPrimary,
  },
  calendarWeekday: {
    fontFamily: FontFamilies.regular,
    fontSize: 12,
    color: Palette.textSecondary,
  },
  calendarPrice: {
    fontFamily: FontFamilies.medium,
    fontSize: 13,
    color: Palette.primary,
    marginTop: 6,
  },
  calendarPriceBooked: {
    color: Palette.textPrimary,
  },
  menuCard: {
    backgroundColor: Palette.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: Palette.border,
    overflow: 'hidden',
    ...Shadows.card,
  },
  menuRow: {
    paddingHorizontal: 18,
    paddingVertical: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  menuTextCol: {
    flex: 1,
    gap: 2,
  },
  menuRowTitle: {
    fontFamily: FontFamilies.medium,
    fontSize: 15,
    color: Palette.textPrimary,
  },
  menuRowSub: {
    fontFamily: FontFamilies.regular,
    fontSize: 13,
    color: Palette.textSecondary,
  },
  menuAction: {
    fontFamily: FontFamilies.medium,
    fontSize: 14,
    color: Palette.primary,
  },
  menuDivider: {
    height: 1,
    backgroundColor: Palette.border,
    marginHorizontal: 18,
  },
  tabBar: {
    backgroundColor: 'rgba(255, 255, 255, 0.85)',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: Palette.border,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadows.navbar,
  },
  activeTabIndicator: {
    position: 'absolute',
    top: 0,
    width: TAB_BAR_INDICATOR_WIDTH,
    height: 4,
    borderRadius: 2,
    backgroundColor: Palette.primary,
    shadowColor: Palette.primary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.22,
    shadowRadius: 5,
    elevation: 3,
  },
  tabItem: {
    flex: 1,
    minWidth: 0,
    height: TAB_BAR_HEIGHT,
    alignItems: 'center',
    justifyContent: 'center',
    gap: TAB_BAR_ICON_LABEL_GAP,
  },
  tabLabel: {
    ...Typography.tabLabel,
    color: Palette.textMuted,
    width: '100%',
    minWidth: 0,
    flexShrink: 1,
    textAlign: 'center',
  },
  tabLabelActive: {
    color: Palette.primary,
  },
  sheetWrap: {
    alignItems: 'center',
    gap: 16,
  },
  sheetWrapLeft: {
    gap: 14,
  },
  sheetTopClose: {
    width: '100%',
    alignItems: 'flex-end',
  },
  sheetThumb: {
    width: 146,
    height: 146,
    borderRadius: 18,
  },
  sheetDateCopy: {
    fontFamily: FontFamilies.regular,
    fontSize: 13,
    color: Palette.textSecondary,
    textAlign: 'center',
  },
  sheetTitle: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 22,
    color: Palette.textPrimary,
  },
  sheetBody: {
    fontFamily: FontFamilies.regular,
    fontSize: 14,
    lineHeight: 20,
    color: Palette.textSecondary,
  },
  switchToRentingBtn: {
    alignSelf: 'center',
    minHeight: 46,
    paddingHorizontal: 22,
    borderRadius: 14,
    backgroundColor: Palette.primarySoft,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    cursor: 'pointer',
    ...Shadows.card,
  },
  floatingSwitchToRenting: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
    paddingHorizontal: 20,
    zIndex: 2,
  },
  switchToRentingText: {
    fontFamily: FontFamilies.medium,
    fontSize: 14,
    lineHeight: 20,
    color: Palette.primary,
  },
  primaryFullBtn: {
    width: '100%',
    minHeight: 50,
    paddingHorizontal: 20,
    paddingVertical: 13,
    borderRadius: Radii.xs,
    backgroundColor: Palette.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  editListingBtn: {
    width: '100%',
    maxWidth: 350,
  },
  primaryFullBtnText: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 16,
    color: Palette.textInverse,
  },
  outlineBtn: {
    width: '100%',
    minHeight: 48,
    paddingHorizontal: 20,
    paddingVertical: 13,
    borderRadius: Radii.xs,
    borderWidth: 1,
    borderColor: Palette.primary,
    backgroundColor: Palette.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  outlineBtnText: {
    fontFamily: FontFamilies.medium,
    fontSize: 15,
    color: Palette.primary,
  },
  textDangerBtn: {
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  textDangerLabel: {
    fontFamily: FontFamilies.medium,
    fontSize: 15,
    color: '#B42318',
  },
  dialogBody: {
    gap: 12,
  },
  dialogTitle: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 20,
    color: Palette.textPrimary,
  },
  dialogSubtitle: {
    fontFamily: FontFamilies.regular,
    fontSize: 14,
    lineHeight: 20,
    color: Palette.textSecondary,
  },
  dialogActions: {
    gap: 10,
    marginTop: 8,
  },
  deleteConfirmBtn: {
    width: '100%',
    height: 48,
    borderRadius: Radii.xs,
    backgroundColor: '#B42318',
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteConfirmText: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 15,
    color: Palette.textInverse,
  },
  textInput: {
    height: 54,
    borderRadius: Radii.xs,
    borderWidth: 1,
    borderColor: Palette.border,
    paddingHorizontal: 14,
    fontFamily: FontFamilies.regular,
    fontSize: 15,
    color: Palette.textPrimary,
    backgroundColor: Palette.surface,
    ...Shadows.card,
  },
  helperCaption: {
    fontFamily: FontFamilies.regular,
    fontSize: 12,
    color: Palette.textSecondary,
    marginTop: -6,
  },
  menuOverview: {
    gap: 4,
  },
  eyebrowText: {
    fontFamily: FontFamilies.medium,
    fontSize: 11,
    color: Palette.textSecondary,
    marginBottom: 4,
  },
  guestModeEyebrow: {
    color: Palette.primary,
  },
  menuOverviewSub: {
    fontFamily: FontFamilies.regular,
    fontSize: 13,
    color: Palette.textSecondary,
  },
  menuGroup: {
    gap: 8,
  },
  menuGroupHeading: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 18,
    color: Palette.textPrimary,
  },
  logoutPill: {
    alignSelf: 'center',
    width: '100%',
    maxWidth: 353,
    minHeight: 46,
    paddingHorizontal: 22,
    borderRadius: 14,
    backgroundColor: Palette.surface,
    borderWidth: 1,
    borderColor: Palette.border,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadows.card,
  },
  logoutPillText: {
    fontFamily: FontFamilies.medium,
    fontSize: 14,
    lineHeight: 20,
    color: Palette.primary,
  },
  menuFooter: {
    alignItems: 'center',
    gap: 8,
    marginTop: 0,
  },
  signOutError: {
    fontFamily: FontFamilies.regular,
    fontSize: 13,
    lineHeight: 20,
    color: '#B42318',
    textAlign: 'center',
    paddingHorizontal: Spacing.base,
  },
  menuFooterLinks: {
    fontFamily: FontFamilies.regular,
    fontSize: 11,
    color: Palette.textSecondary,
  },
  menuFooterCopy: {
    fontFamily: FontFamilies.regular,
    fontSize: 10,
    color: Palette.textSecondary,
  },
});
