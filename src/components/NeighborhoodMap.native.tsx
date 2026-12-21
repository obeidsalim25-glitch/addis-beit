import React from 'react';
import { Linking, Platform, Pressable, StyleSheet, View } from 'react-native';
import Svg, { Circle as SvgCircle, Path } from 'react-native-svg';

import { AppMap } from '@/components/AppMap';
import { PlaneIcon } from '@/components/DetailIcons';
import { FontFamilies, Palette, Radii, Shadows } from '@/constants/theme';
import { SafeText as Text } from '@/components/SafeText';
import { useLanguage, type NeighborhoodKey } from '@/context/LanguageContext';
import { NEIGHBORHOOD_LOCATIONS } from '@/data/apartments';
import { hapticLight } from '@/utils/haptics';
import { getNativeMapsUrl } from '@/utils/mapLinks';
import type { MapCoordinate } from '@/components/AppMap';

export interface NeighborhoodMapProps {
  neighborhood?: NeighborhoodKey;
  latitude?: number;
  longitude?: number;
  title?: string;
  subtitle?: string;
  airportDistanceLabel?: string;
  height?: number;
  showOpenButton?: boolean;
  editable?: boolean;
  onCoordinateChange?: (coordinate: MapCoordinate) => void;
  onMapGestureStart?: () => void;
  onMapGestureEnd?: () => void;
}

export function NeighborhoodMap({
  neighborhood = 'bole',
  latitude,
  longitude,
  title,
  subtitle,
  airportDistanceLabel,
  height = 220,
  showOpenButton = true,
  editable = false,
  onCoordinateChange,
  onMapGestureStart,
  onMapGestureEnd,
}: NeighborhoodMapProps) {
  const { language, isRTL, rowDirection, alignStart, textAlign, writingDirection, t } = useLanguage();
  const info = NEIGHBORHOOD_LOCATIONS[neighborhood];
  const lat = latitude ?? info.latitude;
  const lng = longitude ?? info.longitude;

  const headingLabel = title ?? `${t.neighborhoods[neighborhood]} · Addis Ababa`;
  const distanceLabel = subtitle ?? info.airportDistance[language];
  const mapsUrl = getNativeMapsUrl(
    Platform.OS === 'ios' ? 'ios' : 'android',
    lat,
    lng,
    headingLabel
  );
  const openMaps = () => {
    void Linking.openURL(mapsUrl).catch((error: unknown) => {
      console.error('Unable to open maps.', error);
    });
  };

  return (
    <View style={styles.container}>
      <View style={[styles.mapFrame, { height }]}>
        <AppMap
          latitude={lat}
          longitude={lng}
          title={headingLabel}
          description={subtitle ?? info.landmark[language]}
          zoom={14}
          showAreaCircle
          showOpenButton={false}
          editable={editable}
          onCoordinateChange={onCoordinateChange}
          onGestureStart={onMapGestureStart}
          onGestureEnd={onMapGestureEnd}
          direction={language === 'ar' ? 'rtl' : 'ltr'}
          style={StyleSheet.absoluteFill}
        />

        <View
          style={[
            styles.floatingPill,
            {
              flexDirection: rowDirection,
              left: isRTL ? undefined : 12,
              right: isRTL ? 12 : undefined,
            },
          ]}>
          <Svg width={14} height={14} viewBox="0 0 24 24" fill="none">
            <Path
              d="M12 21C15.5 17.4 19 14.1764 19 10.2C19 6.22355 15.866 3 12 3C8.13401 3 5 6.22355 5 10.2C5 14.1764 8.5 17.4 12 21Z"
              fill={Palette.primary}
            />
            <SvgCircle cx={12} cy={10} r={3} fill="#FFFFFF" />
          </Svg>
          <Text style={[styles.floatingPillText, { writingDirection }]}>
            {headingLabel}
          </Text>
        </View>
      </View>

      <View style={[styles.metaRow, { alignItems: alignStart }]}>
        <Text style={[styles.distanceText, { textAlign, writingDirection }]}>
          {distanceLabel}
        </Text>
        {airportDistanceLabel ? (
          <View style={[styles.airportDistanceRow, { flexDirection: rowDirection }]}>
            <PlaneIcon size={16} color={Palette.textSecondary} />
            <Text style={[styles.airportDistanceText, { textAlign, writingDirection }]}>
              {airportDistanceLabel}
            </Text>
          </View>
        ) : null}
        <Text style={[styles.noteText, { textAlign, writingDirection }]}>
          {t.details.approximateArea}
        </Text>
      </View>

      {showOpenButton ? (
        <Pressable
          accessibilityRole="link"
          onPressIn={hapticLight}
          onPress={openMaps}
          style={[styles.openMapsBtn, { flexDirection: rowDirection }]}>
          <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
            <Path
              d="M12 21C15.5 17.4 19 14.1764 19 10.2C19 6.22355 15.866 3 12 3C8.13401 3 5 6.22355 5 10.2C5 14.1764 8.5 17.4 12 21Z"
              stroke={Palette.primary}
              strokeWidth={1.8}
            />
            <SvgCircle cx={12} cy={10} r={2.5} stroke={Palette.primary} strokeWidth={1.8} />
          </Svg>
          <Text style={[styles.openMapsText, { writingDirection }]}>{t.details.openInMaps}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    gap: 12,
  },
  mapFrame: {
    width: '100%',
    borderRadius: 18,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Palette.border,
    backgroundColor: Palette.surface,
    position: 'relative',
    ...Shadows.card,
  },
  floatingPill: {
    position: 'absolute',
    top: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: Radii.pill,
    paddingHorizontal: 12,
    paddingVertical: 6,
    alignItems: 'center',
    gap: 6,
    maxWidth: '85%',
    ...Shadows.soft,
  },
  floatingPillText: {
    fontFamily: FontFamilies.medium,
    fontSize: 12,
    color: Palette.textPrimary,
    flexShrink: 1,
  },
  metaRow: {
    gap: 4,
  },
  distanceText: {
    fontFamily: FontFamilies.medium,
    fontSize: 13,
    lineHeight: 20,
    color: Palette.textPrimary,
  },
  airportDistanceRow: {
    alignItems: 'center',
    gap: 6,
  },
  airportDistanceText: {
    fontFamily: FontFamilies.regular,
    fontSize: 12,
    lineHeight: 18,
    color: Palette.textSecondary,
  },
  noteText: {
    fontFamily: FontFamilies.regular,
    fontSize: 12,
    lineHeight: 18,
    color: Palette.textSecondary,
  },
  openMapsBtn: {
    width: '100%',
    minHeight: 46,
    paddingHorizontal: 18,
    paddingVertical: 12,
    display: 'flex',
    gap: 4,
    borderRadius: Radii.sm,
    borderWidth: 1,
    borderColor: Palette.border,
    backgroundColor: Palette.surface,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadows.soft,
  },
  openMapsContent: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  openMapsText: {
    fontFamily: FontFamilies.medium,
    fontSize: 14,
    lineHeight: 20,
    color: Palette.primary,
  },
});
