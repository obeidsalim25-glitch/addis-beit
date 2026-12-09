import type { StyleProp, ViewStyle } from 'react-native';

export interface GoogleMapProps {
  latitude: number;
  longitude: number;
  title: string;
  description?: string;
  zoom?: number;
  showAreaCircle?: boolean;
  scrollEnabled?: boolean;
  zoomEnabled?: boolean;
  style?: StyleProp<ViewStyle>;
}

export { GoogleMap } from './GoogleMap.native';
