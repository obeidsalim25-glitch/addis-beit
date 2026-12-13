import { Linking } from 'react-native';
import { ADDIS_BEIT_WHATSAPP_PHONE } from '@/constants/contact';

export { ADDIS_BEIT_WHATSAPP_PHONE } from '@/constants/contact';

export interface WhatsAppBookingPayload {
  apartmentName: string;
  checkInLabel: string;
  checkOutLabel: string;
  nights: number;
  guestsCount: number;
  totalUsd: number;
  depositUsd: number;
  bookingReference?: string;
  language: 'en' | 'ar';
}

export function buildWhatsAppContactUrl(message: string): string {
  return `https://wa.me/${ADDIS_BEIT_WHATSAPP_PHONE}?text=${encodeURIComponent(message)}`;
}

/**
 * Builds a pre-filled WhatsApp booking URL containing all reservation details in Western numerals.
 */
export function buildWhatsAppBookingUrl(payload: WhatsAppBookingPayload): string {
  const {
    apartmentName,
    checkInLabel,
    checkOutLabel,
    nights,
    guestsCount,
    totalUsd,
    depositUsd,
    bookingReference,
    language,
  } = payload;

  const lines =
    language === 'ar'
      ? [
          'مرحباً أديس بيت، أود تأكيد حجزي:',
          `الشقة: ${apartmentName}`,
          `تاريخ الوصول: ${checkInLabel}`,
          `تاريخ المغادرة: ${checkOutLabel}`,
          `عدد الليالي: ${nights}`,
          `عدد الضيوف: ${guestsCount}`,
          `الإجمالي: $${totalUsd}`,
          `العربون (30%): $${depositUsd}`,
        ]
      : [
          'Hello Addis Beit, I would like to confirm my booking:',
          `Apartment: ${apartmentName}`,
          `Check-in: ${checkInLabel}`,
          `Check-out: ${checkOutLabel}`,
          `Nights: ${nights}`,
          `Guests: ${guestsCount}`,
          `Total: $${totalUsd}`,
          `30% Deposit: $${depositUsd}`,
        ];

  if (bookingReference) {
    lines.push(
      language === 'ar'
        ? `رقم المرجع: ${bookingReference}`
        : `Booking Reference: ${bookingReference}`,
    );
  }

  return buildWhatsAppContactUrl(lines.join('\n'));
}

/**
 * Opens WhatsApp with the pre-filled reservation message via Linking.openURL.
 */
export async function openWhatsAppBooking(payload: WhatsAppBookingPayload): Promise<boolean> {
  const url = buildWhatsAppBookingUrl(payload);
  try {
    await Linking.openURL(url);
    return true;
  } catch {
    return false;
  }
}
