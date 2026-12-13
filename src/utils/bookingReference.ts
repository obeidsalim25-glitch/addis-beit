export function formatBookingReference(bookingId: string): string {
  const shortId = bookingId.replace(/-/g, '').slice(0, 8).toUpperCase();
  return `AB-${shortId}`;
}
