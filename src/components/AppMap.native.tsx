import React from 'react';
import {
  Linking,
  Platform,
  Pressable,
  StyleSheet,
  View,
  type GestureResponderEvent,
} from 'react-native';
import MapView, { Circle, Marker, UrlTile } from 'react-native-maps';

import { SafeText as Text } from '@/components/SafeText';
import { FontFamilies, Palette, Radii, Shadows } from '@/constants/theme';
import { hapticLight } from '@/utils/haptics';
import { getNativeMapsUrl } from '@/utils/mapLinks';

import type { AppMapProps } from './AppMap';

const OSM_COPYRIGHT_URL = 'https://www.openstreetmap.org/copyright';

export function AppMap({
  latitude,
  longitude,
  title,
  description,
  zoom = 14,
  showAreaCircle = false,
  showOpenButton = true,
  openMapsLabel = 'Open in Maps',
  editable = false,
  onCoordinateChange,
  onGestureStart,
  onGestureEnd,
  direction = 'ltr',
  style,
}: AppMapProps) {
  const isAndroid = Platform.OS === 'android';
  const coordinate = { latitude, longitude };
  const delta = 360 / 2 ** zoom;
  const mapsUrl = getNativeMapsUrl(isAndroid ? 'android' : 'ios', latitude, longitude, title);

  const handleOpenMaps = (event: GestureResponderEvent) => {
    event.stopPropagation();
    void Linking.openURL(mapsUrl).catch((error: unknown) => {
      console.error('Unable to open maps.', error);
    });
  };

  const handleOpenAttribution = (event: GestureResponderEvent) => {
    event.stopPropagation();
    void Linking.openURL(OSM_COPYRIGHT_URL).catch((error: unknown) => {
      console.error('Unable to open OpenStreetMap attribution.', error);
    });
  };

  const handleMapPress = (event: Parameters<NonNullable<React.ComponentProps<typeof MapView>['onPress']>>[0]) => {
    onCoordinateChange?.(event.nativeEvent.coordinate);
  };

  const handleMarkerDragEnd = (
    event: Parameters<NonNullable<React.ComponentProps<typeof Marker>['onDragEnd']>>[0],
  ) => {
    onCoordinateChange?.(event.nativeEvent.coordinate);
  };

  return (
    <View pointerEvents="box-none" style={[styles.root, style]}>
      <MapView
        pointerEvents="auto"
        style={StyleSheet.absoluteFill}
        mapType={isAndroid ? 'none' : 'standard'}
        initialRegion={{
          ...coordinate,
          latitudeDelta: delta,
          longitudeDelta: delta,
        }}
        scrollEnabled={true}
        zoomEnabled={true}
        rotateEnabled={true}
        pitchEnabled={true}
        onTouchStart={onGestureStart}
        onTouchEnd={onGestureEnd}
        onTouchCancel={onGestureEnd}
        onRegionChangeComplete={onGestureEnd}
        onPress={editable ? handleMapPress : undefined}
        accessibilityLabel={editable ? 'Tap the map to move the location pin' : undefined}
        accessibilityRole={editable ? 'adjustable' : undefined}
      >
        {isAndroid ? (
          <UrlTile
            urlTemplate="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
            maximumZ={19}
            flipY={false}
          />
        ) : null}
        {showAreaCircle ? (
          <Circle
            center={coordinate}
            radius={650}
            fillColor="rgba(11, 79, 50, 0.16)"
            strokeColor="rgba(11, 79, 50, 0.55)"
            strokeWidth={2}
          />
        ) : null}
        <Marker
          coordinate={coordinate}
          title={title}
          description={description}
          pinColor={Palette.primary}
          draggable={editable}
          onDragEnd={editable ? handleMarkerDragEnd : undefined}
        />
      </MapView>

      {isAndroid ? (
        <Pressable
          accessibilityRole="link"
          onPress={handleOpenAttribution}
          style={[
            styles.attribution,
            {
              left: direction === 'rtl' ? 6 : undefined,
              right: direction === 'rtl' ? undefined : 6,
            },
          ]}>
          <Text style={styles.attributionText}>© OpenStreetMap contributors</Text>
        </Pressable>
      ) : null}

      {showOpenButton ? (
        <Pressable
          accessibilityRole="link"
          onPressIn={hapticLight}
          onPress={handleOpenMaps}
          style={[
            styles.openMapsButton,
            {
              flexDirection: direction === 'rtl' ? 'row-reverse' : 'row',
              left: direction === 'rtl' ? 12 : undefined,
              right: direction === 'rtl' ? undefined : 12,
            },
          ]}>
          <Text style={styles.openMapsText}>{openMapsLabel}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    width: '100%',
    height: '100%',
  },
  openMapsButton: {
    position: 'absolute',
    top: 12,
    right: 12,
    minHeight: 44,
    maxWidth: '75%',
    paddingHorizontal: 12,
    paddingVertical: 8,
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
  attribution: {
    position: 'absolute',
    right: 6,
    bottom: 6,
    paddingHorizontal: 4,
    paddingVertical: 2,
    borderRadius: Radii.xs,
    backgroundColor: Palette.surfaceGlass,
  },
  attributionText: {
    fontFamily: FontFamilies.regular,
    fontSize: 9,
    lineHeight: 12,
    color: Palette.textSecondary,
  },
});
