import type { StyleProp, ViewStyle } from 'react-native';

export interface MapCoordinate {
  latitude: number;
  longitude: number;
}

export interface AppMapProps {
  latitude: number;
  longitude: number;
  title: string;
  description?: string;
  zoom?: number;
  showAreaCircle?: boolean;
  showOpenButton?: boolean;
  openMapsLabel?: string;
  editable?: boolean;
  onCoordinateChange?: (coordinate: MapCoordinate) => void;
  onGestureStart?: () => void;
  onGestureEnd?: () => void;
  direction?: 'ltr' | 'rtl';
  style?: StyleProp<ViewStyle>;
}

export { AppMap } from './AppMap.native';
