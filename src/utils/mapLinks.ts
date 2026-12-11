export type NativeMapPlatform = 'ios' | 'android';

export function getNativeMapsUrl(
  platform: NativeMapPlatform,
  latitude: number,
  longitude: number,
  title: string
): string {
  const coordinates = `${latitude},${longitude}`;
  const query = encodeURIComponent(title);

  if (platform === 'ios') {
    return `https://maps.apple.com/?ll=${coordinates}&q=${query}`;
  }

  return `geo:${coordinates}?q=${coordinates}(${query})`;
}

export function getWebMapsUrl(
  latitude: number,
  longitude: number,
  zoom: number
): `https://${string}` {
  return `https://www.openstreetmap.org/?mlat=${latitude}&mlon=${longitude}#map=${zoom}/${latitude}/${longitude}`;
}
