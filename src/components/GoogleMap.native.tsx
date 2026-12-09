import React from 'react';
import { StyleSheet, View } from 'react-native';
import MapView, { Circle, Marker, PROVIDER_GOOGLE } from 'react-native-maps';

import { Palette } from '@/constants/theme';
import type { GoogleMapProps } from './GoogleMap';

export function GoogleMap({
  latitude,
  longitude,
  title,
  description,
  zoom = 14,
  showAreaCircle = false,
  scrollEnabled = false,
  zoomEnabled = true,
  style,
}: GoogleMapProps) {
  const delta = 360 / 2 ** zoom;
  const coordinate = { latitude, longitude };

  return (
    <View pointerEvents={scrollEnabled || zoomEnabled ? 'auto' : 'none'} style={style}>
      <MapView
        provider={PROVIDER_GOOGLE}
        style={StyleSheet.absoluteFill}
        initialRegion={{
          ...coordinate,
          latitudeDelta: delta,
          longitudeDelta: delta,
        }}
        scrollEnabled={scrollEnabled}
        zoomEnabled={zoomEnabled}
        pitchEnabled={false}
        rotateEnabled={false}>
        {showAreaCircle ? (
          <Circle
            center={coordinate}
            radius={650}
            fillColor="rgba(0, 84, 48, 0.16)"
            strokeColor="rgba(0, 84, 48, 0.55)"
            strokeWidth={2}
          />
        ) : null}
        <Marker
          coordinate={coordinate}
          title={title}
          description={description}
          pinColor={Palette.primary}
        />
      </MapView>
    </View>
  );
}
