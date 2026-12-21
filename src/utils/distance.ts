const BOLE_AIRPORT = { latitude: 8.9779, longitude: 38.7993 };
const EARTH_RADIUS_KM = 6371;
const ROAD_ROUTING_FACTOR = 1.35;
const ADDIS_URBAN_SPEED_KMH = 28;

export function getDistanceToBoleAirport(
  lat?: number | null,
  lng?: number | null,
): { distanceKm: number; estimatedMinutes: number } | null {
  if (
    typeof lat !== 'number' ||
    typeof lng !== 'number' ||
    !Number.isFinite(lat) ||
    !Number.isFinite(lng) ||
    lat < -90 ||
    lat > 90 ||
    lng < -180 ||
    lng > 180
  ) {
    return null;
  }

  const toRadians = (degrees: number) => (degrees * Math.PI) / 180;
  const latitudeDelta = toRadians(BOLE_AIRPORT.latitude - lat);
  const longitudeDelta = toRadians(BOLE_AIRPORT.longitude - lng);
  const haversineTerm =
    Math.sin(latitudeDelta / 2) ** 2 +
    Math.cos(toRadians(lat)) *
      Math.cos(toRadians(BOLE_AIRPORT.latitude)) *
      Math.sin(longitudeDelta / 2) ** 2;
  const clampedHaversineTerm = Math.min(1, Math.max(0, haversineTerm));
  const centralAngle =
    2 *
    Math.atan2(
      Math.sqrt(clampedHaversineTerm),
      Math.sqrt(1 - clampedHaversineTerm),
    );
  const roadDistanceKm = EARTH_RADIUS_KM * centralAngle * ROAD_ROUTING_FACTOR;

  return {
    distanceKm: Math.round(roadDistanceKm * 10) / 10,
    estimatedMinutes: Math.round((roadDistanceKm / ADDIS_URBAN_SPEED_KMH) * 60),
  };
}
