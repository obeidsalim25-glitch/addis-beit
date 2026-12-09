import { Stack } from 'expo-router';

import { EnglishOnlyLanguageProvider } from '@/context/LanguageContext';

export default function HostLayout() {
  return (
    <EnglishOnlyLanguageProvider>
      <Stack screenOptions={{ headerShown: false }} />
    </EnglishOnlyLanguageProvider>
  );
}
