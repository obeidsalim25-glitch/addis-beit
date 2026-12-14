import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { ExternalLink } from '@/components/external-link';
import { SafeText as Text } from '@/components/SafeText';
import { FontFamilies, Palette, Radii, Shadows } from '@/constants/theme';
import { getWebMapsUrl } from '@/utils/mapLinks';

import type { AppMapProps } from './AppMap';

export function AppMap({
  latitude,
  longitude,
  title,
  description,
  zoom = 14,
  showOpenButton = true,
  openMapsLabel = 'Open in Maps',
  direction = 'ltr',
  style,
}: AppMapProps) {
  const mapsUrl = getWebMapsUrl(latitude, longitude, zoom);
  const writingDirection = direction;
  const rowDirection = direction === 'rtl' ? 'row-reverse' : 'row';

  return (
    <View style={[styles.card, style]}>
      <View style={styles.content}>
        <Text style={[styles.title, { writingDirection }]}>{title}</Text>
        {description ? (
          <Text style={[styles.description, { writingDirection }]}>{description}</Text>
        ) : null}
        <Text style={styles.coordinates}>
          {latitude.toFixed(5)}, {longitude.toFixed(5)}
        </Text>
        {showOpenButton ? (
          <ExternalLink accessibilityRole="link" href={mapsUrl} asChild>
            <Pressable
              onPress={(event) => event.stopPropagation()}
              style={StyleSheet.flatten([styles.openMapsButton, { flexDirection: rowDirection }])}>
              <Text style={styles.openMapsText}>{openMapsLabel}</Text>
            </Pressable>
          </ExternalLink>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
    height: '100%',
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Palette.surface,
  },
  content: {
    width: '100%',
    maxWidth: 360,
    alignItems: 'center',
    gap: 6,
  },
  title: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 16,
    lineHeight: 23,
    color: Palette.textPrimary,
    textAlign: 'center',
  },
  description: {
    fontFamily: FontFamilies.regular,
    fontSize: 12,
    lineHeight: 18,
    color: Palette.textSecondary,
    textAlign: 'center',
  },
  coordinates: {
    fontFamily: FontFamilies.regular,
    fontSize: 11,
    lineHeight: 16,
    color: Palette.textSecondary,
    textAlign: 'center',
  },
  openMapsButton: {
    minHeight: 44,
    alignSelf: 'stretch',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: Palette.border,
    borderRadius: Radii.sm,
    backgroundColor: Palette.surface,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadows.soft,
  },
  openMapsText: {
    fontFamily: FontFamilies.medium,
    fontSize: 12,
    lineHeight: 18,
    color: Palette.primary,
  },
});
