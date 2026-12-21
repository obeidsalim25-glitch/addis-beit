import {
  ReadexPro_400Regular,
  ReadexPro_500Medium,
  ReadexPro_600SemiBold,
  ReadexPro_700Bold,
  useFonts,
} from '@expo-google-fonts/readex-pro';
import {
  type ErrorBoundaryProps,
  type Href,
  Stack,
  useGlobalSearchParams,
  usePathname,
  useRouter,
} from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import React, { useCallback, useEffect, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import '@/utils/fontScaling';
import { AddisBeitLogoMark } from '@/components/Icons';
import { AnimatedSplash } from '@/components/AnimatedSplash';
import { type AuthGateReason } from '@/components/AuthGateModal';
import { FontFamilies, Palette, Radii } from '@/constants/theme';
import { AuthGateProvider, useAuthGate } from '@/context/AuthGateContext';
import { AuthProvider } from '@/context/AuthContext';
import { HostProvider } from '@/context/HostContext';
import { LanguageProvider, useLanguage } from '@/context/LanguageContext';
import { SavedProvider } from '@/context/SavedContext';
import { UserProvider, useUser } from '@/context/UserContext';
import { usePushNotifications } from '@/hooks/usePushNotifications';

SplashScreen.preventAutoHideAsync().catch(() => {});

let coldLaunchRouted = false;

export function ErrorBoundary({ error, retry }: ErrorBoundaryProps) {
  return (
    <View style={styles.errorRoot}>
      <AddisBeitLogoMark size={64} />
      <Text style={styles.errorTitle}>Something went wrong</Text>
      <Text style={styles.errorMessage} numberOfLines={4}>
        {error?.message || 'An unexpected error occurred while loading Addis Beit.'}
      </Text>
      <Pressable accessibilityRole="button" onPress={retry} style={styles.retryBtn}>
        <Text style={styles.retryText}>Try again</Text>
      </Pressable>
    </View>
  );
}

function RootNavigator({
  fontsReady,
  fontError,
}: {
  fontsReady: boolean;
  fontError: Error | null;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { language } = useLanguage();
  const isHostRoute = pathname.startsWith('/host');
  const layoutDirection = isHostRoute || language === 'en' ? 'ltr' : 'rtl';
  const rootDirection = Platform.OS === 'web' ? layoutDirection : 'ltr';
  const params = useGlobalSearchParams<{ onboarding?: string }>();
  const { profile, hydrated } = useUser();
  const { showAuthGate } = useAuthGate();
  const [splashVisible, setSplashVisible] = useState(true);

  usePushNotifications();

  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') return;
    document.documentElement.lang = isHostRoute ? 'en' : language;
    document.documentElement.dir = layoutDirection;
  }, [isHostRoute, language, layoutDirection]);

  const isAuthRoute = pathname.startsWith('/auth');
  const protectedReason: AuthGateReason | null =
    pathname.startsWith('/host/create') || pathname.startsWith('/host/edit')
      ? 'listing'
      : /^\/apartment\/[^/]+\/(checkout|reserved)$/.test(pathname)
        ? 'booking'
        : null;

  const forceReplay = params.onboarding === '1' && !isAuthRoute;
  const needsOnboarding =
    hydrated && !profile.isSignedIn && !coldLaunchRouted && !isAuthRoute;
  const blockProtectedGuestRoute =
    hydrated && !profile.isSignedIn && protectedReason !== null;

  const appReady =
    fontsReady && hydrated && !forceReplay && !needsOnboarding && !blockProtectedGuestRoute;
  const finishSplash = useCallback(() => setSplashVisible(false), []);

  useEffect(() => {
    if (fontError && hydrated) {
      SplashScreen.hideAsync().catch((error: unknown) => {
        console.error('Unable to hide the native splash screen after a font error.', error);
      });
    }
  }, [fontError, hydrated]);

  useEffect(() => {
    if (!fontsReady || !hydrated) return;
    if (forceReplay || needsOnboarding) {
      coldLaunchRouted = true;
      router.replace('/auth' as Href);
    }
  }, [fontsReady, hydrated, forceReplay, needsOnboarding, router]);

  useEffect(() => {
    if (
      !fontsReady ||
      !hydrated ||
      profile.isSignedIn ||
      isAuthRoute ||
      forceReplay ||
      needsOnboarding ||
      !protectedReason
    ) {
      return;
    }

    showAuthGate(protectedReason);
    router.replace((protectedReason === 'listing' ? '/host' : '/(tabs)') as Href);
  }, [
    fontsReady,
    hydrated,
    profile.isSignedIn,
    isAuthRoute,
    forceReplay,
    needsOnboarding,
    protectedReason,
    showAuthGate,
    router,
  ]);

  return (
    <View style={[styles.navWrap, { direction: rootDirection }]}>
      <StatusBar style="dark" />
      {fontsReady && !fontError ? (
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: Palette.background },
          }}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="apartment/[id]" />
        </Stack>
      ) : null}
      {(fontsReady || Platform.OS === 'web') && !fontError && splashVisible ? (
        <AnimatedSplash ready={appReady} onComplete={finishSplash} />
      ) : null}
      {fontError ? (
        <View style={styles.holdOverlay} pointerEvents="auto">
          <Text style={styles.fontLoadError}>
            Readex Pro could not load. Close and reopen Addis Beit.
          </Text>
        </View>
      ) : null}
    </View>
  );
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    ReadexPro_400Regular,
    ReadexPro_500Medium,
    ReadexPro_600SemiBold,
    ReadexPro_700Bold,
  });

  return (
    <GestureHandlerRootView style={styles.rootContainer}>
      <LanguageProvider>
        <AuthProvider>
          <UserProvider>
            <SavedProvider>
              <HostProvider>
                <AuthGateProvider>
                  <RootNavigator fontsReady={fontsLoaded} fontError={fontError} />
                </AuthGateProvider>
              </HostProvider>
            </SavedProvider>
          </UserProvider>
        </AuthProvider>
      </LanguageProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  rootContainer: {
    flex: 1,
    width: '100%',
    minHeight: Platform.OS === 'web' ? ('100dvh' as unknown as number) : undefined,
    backgroundColor: Palette.background,
  },
  navWrap: {
    flex: 1,
    width: '100%',
    position: 'relative',
  },
  holdOverlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    zIndex: 999,
    backgroundColor: Palette.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fontLoadError: {
    maxWidth: 280,
    paddingHorizontal: 8,
    color: Palette.textPrimary,
    fontSize: 16,
    lineHeight: 24,
    textAlign: 'center',
  },
  errorRoot: {
    flex: 1,
    backgroundColor: Palette.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 28,
    gap: 14,
  },
  errorTitle: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 22,
    color: Palette.textPrimary,
    textAlign: 'center',
    paddingHorizontal: 2,
  },
  errorMessage: {
    fontFamily: FontFamilies.regular,
    fontSize: 14,
    lineHeight: 20,
    color: Palette.textSecondary,
    textAlign: 'center',
    paddingHorizontal: 2,
  },
  retryBtn: {
    marginTop: 6,
    minHeight: 46,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: Radii.sm,
    backgroundColor: Palette.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  retryText: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 15,
    color: Palette.textInverse,
    paddingHorizontal: 2,
  },
});
