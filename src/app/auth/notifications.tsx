import { type Href, useRouter } from 'expo-router';
import { useEffect } from 'react';
import { useUser } from '@/context/UserContext';

export default function OnboardingNotificationsScreen() {
  const router = useRouter();
  const { updateProfile } = useUser();

  useEffect(() => {
    updateProfile({ hasCompletedOnboarding: true });
    router.replace('/(tabs)' as Href);
  }, [router, updateProfile]);

  return null;
}
