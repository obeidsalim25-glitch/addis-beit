import { Stack } from 'expo-router';
import { Platform, StyleSheet, View } from 'react-native';

import { EnglishOnlyLanguageProvider } from '@/context/LanguageContext';

const nativeLtrStyle = Platform.OS === 'web' ? undefined : { direction: 'ltr' as const };

export default function HostLayout() {
  return (
    <EnglishOnlyLanguageProvider>
      <View style={[styles.root, nativeLtrStyle]}>
        <Stack screenOptions={{ headerShown: false }} />
      </View>
    </EnglishOnlyLanguageProvider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
});
