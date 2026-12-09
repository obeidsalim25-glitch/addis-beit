import { Platform } from 'react-native';
import * as Haptics from 'expo-haptics';

/**
 * Triggers subtle light impact feedback on native devices for primary CTAs and hearts.
 */
export function hapticLight(): void {
  if (Platform.OS === 'web') return;
  void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
}

/**
 * Triggers selection tick feedback on native devices for date cells, tabs, and language toggle.
 */
export function hapticSelection(): void {
  if (Platform.OS === 'web') return;
  void Haptics.selectionAsync().catch(() => {});
}

/**
 * Triggers success notification feedback when a booking is confirmed.
 */
export function hapticSuccess(): void {
  if (Platform.OS === 'web') return;
  void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
}
