import { Linking } from 'react-native';

export const ADDIS_BEIT_WHATSAPP_PHONE = '251911000000';

export interface WhatsAppBookingPayload {
  apartmentName: string;
  checkInLabel: string;
  checkOutLabel: string;
  nights: number;
  guestsCount: number;
  totalUsd: number;
  depositUsd: number;
  bookingReference: string;
  language: 'en' | 'ar';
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
          `رقم المرجع: ${bookingReference}`,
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
          `Booking Reference: ${bookingReference}`,
        ];

  const encodedText = encodeURIComponent(lines.join('\n'));
  return `https://wa.me/${ADDIS_BEIT_WHATSAPP_PHONE}?text=${encodedText}`;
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
