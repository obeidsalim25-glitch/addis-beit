import React from 'react';
import { StyleSheet, View } from 'react-native';

import type { GoogleMapProps } from './GoogleMap';

export function GoogleMap({
  latitude,
  longitude,
  title,
  zoom = 14,
  scrollEnabled = false,
  zoomEnabled = true,
  style,
}: GoogleMapProps) {
  const embedUrl = `https://maps.google.com/maps?q=${latitude},${longitude}&z=${zoom}&output=embed`;
  const interactive = scrollEnabled || zoomEnabled;

  return (
    <View
      pointerEvents={interactive ? 'auto' : 'none'}
      style={[StyleSheet.absoluteFill, style]}>
      <iframe
        title={title}
        src={embedUrl}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        style={{
          width: '100%',
          height: '100%',
          border: 'none',
          display: 'block',
        }}
      />
    </View>
  );
}
