import { Stack } from 'expo-router';
import React from 'react';

import { Palette } from '@/constants/theme';

export default function ApartmentLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: Palette.surfaceAlt },
      }}
    />
  );
}
