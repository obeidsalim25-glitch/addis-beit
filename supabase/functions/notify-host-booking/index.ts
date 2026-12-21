const RESEND_URL = 'https://api.resend.com/emails';
const EXPO_PUSH_URL = 'https://exp.host/--/api/v2/push/send';

const edgeRuntime = globalThis as typeof globalThis & {
  Deno: {
    env: { get(name: string): string | undefined };
    serve(
      handler: (request: Request) => Response | Promise<Response>,
    ): void;
  };
};

type BookingNotificationType =
  | 'booking_request'
  | 'booking_confirmed'
  | 'booking_declined';

interface ExpoPushMessage {
  to: string;
  sound: 'default';
  channelId: 'default';
  title: string;
  body: string;
  data: {
    bookingId: string;
    type: BookingNotificationType;
  };
}

const responseHeaders = { 'Content-Type': 'application/json' };

function jsonResponse(
  body: Record<string, string | boolean>,
  status = 200,
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: responseHeaders,
  });
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

async function fetchRow(
  supabaseUrl: string,
  serviceRoleKey: string,
  table: string,
  query: URLSearchParams,
): Promise<Record<string, unknown> | null> {
  const rows = await fetchRows(supabaseUrl, serviceRoleKey, table, query);
  return rows[0] ?? null;
}

async function fetchRows(
  supabaseUrl: string,
  serviceRoleKey: string,
  table: string,
  query: URLSearchParams,
): Promise<Record<string, unknown>[]> {
  const response = await fetch(`${supabaseUrl}/rest/v1/${table}?${query}`, {
    headers: {
      apikey: serviceRoleKey,
      Authorization: `Bearer ${serviceRoleKey}`,
    },
  });
  if (!response.ok) {
    throw new Error(`Supabase ${table} lookup failed with ${response.status}.`);
  }
  const rows: unknown = await response.json();
  if (!Array.isArray(rows)) {
    throw new Error(`Supabase ${table} lookup returned invalid data.`);
  }
  return rows.map((row: unknown) => {
    if (!isRecord(row)) {
      throw new Error(`Supabase ${table} lookup returned an invalid row.`);
    }
    return row;
  });
}

async function sendExpoPushMessages(
  messages: ExpoPushMessage[],
): Promise<void> {
  for (let index = 0; index < messages.length; index += 100) {
    const batch = messages.slice(index, index + 100);
    const response = await fetch(EXPO_PUSH_URL, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Accept-Encoding': 'gzip, deflate',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(batch),
    });
    if (!response.ok) {
      throw new Error(`Expo Push Service rejected the request with ${response.status}.`);
    }

    const result: unknown = await response.json();
    if (
      !isRecord(result) ||
      !Array.isArray(result.data) ||
      result.data.length !== batch.length
    ) {
      throw new Error('Expo Push Service returned an invalid response.');
    }

    const failures = result.data.filter(
      (ticket: unknown) => !isRecord(ticket) || ticket.status !== 'ok',
    );
    if (failures.length > 0) {
      throw new Error(
        `Expo Push Service rejected ${failures.length} notification(s).`,
      );
    }
  }
}

async function insertNotification(
  supabaseUrl: string,
  serviceRoleKey: string,
  notification: {
    user_id: string;
    booking_id: string;
    type: BookingNotificationType;
    title: string;
    body: string;
  },
): Promise<void> {
  const query = new URLSearchParams({
    on_conflict: 'booking_id,user_id,type',
  });
  const response = await fetch(
    `${supabaseUrl}/rest/v1/notifications?${query}`,
    {
      method: 'POST',
      headers: {
        apikey: serviceRoleKey,
        Authorization: `Bearer ${serviceRoleKey}`,
        'Content-Type': 'application/json',
        Prefer: 'resolution=ignore-duplicates,return=minimal',
      },
      body: JSON.stringify(notification),
    },
  );
  if (!response.ok) {
    throw new Error(`Notification insert failed with ${response.status}.`);
  }
}

edgeRuntime.Deno.serve(async (request: Request) => {
  if (request.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed.' }, 405);
  }

  const webhookSecret = edgeRuntime.Deno.env.get('BOOKING_WEBHOOK_SECRET');
  if (!webhookSecret) {
    console.error('Booking webhook secret is not configured.');
    return jsonResponse({ error: 'Webhook is not configured.' }, 503);
  }
  if (request.headers.get('x-booking-webhook-secret') !== webhookSecret) {
    return jsonResponse({ error: 'Unauthorized.' }, 401);
  }

  const rawBody = await request.text();
  if (rawBody.length > 32_000) {
    return jsonResponse({ error: 'Request body is too large.' }, 413);
  }

  let payload: unknown;
  try {
    payload = JSON.parse(rawBody);
  } catch (error) {
    if (!(error instanceof SyntaxError)) throw error;
    return jsonResponse({ error: 'Invalid request body.' }, 400);
  }

  if (
    !isRecord(payload) ||
    payload.schema !== 'public' ||
    payload.table !== 'bookings' ||
    !isRecord(payload.record) ||
    (payload.type !== 'INSERT' && payload.type !== 'UPDATE')
  ) {
    return jsonResponse(
      { error: 'Expected a public.bookings INSERT or UPDATE event.' },
      400,
    );
  }

  const booking = payload.record;
  const isInsert = payload.type === 'INSERT';
  const oldRecord = isRecord(payload.old_record) ? payload.old_record : null;
  if (!isInsert && oldRecord === null) {
    return jsonResponse(
      { error: 'Booking UPDATE event must include old_record.' },
      400,
    );
  }

  const status = typeof booking.status === 'string' ? booking.status : '';
  if (
    (isInsert && status !== 'pending') ||
    (!isInsert &&
      (oldRecord?.status !== 'pending' ||
        (status !== 'confirmed' && status !== 'declined')))
  ) {
    return jsonResponse({ ok: true, skipped: true });
  }

  const bookingId = typeof booking.id === 'string' ? booking.id : '';
  const listingId =
    typeof booking.listing_id === 'string' ? booking.listing_id : '';
  const hostId = typeof booking.host_id === 'string' ? booking.host_id : '';
  const guestId = typeof booking.guest_id === 'string' ? booking.guest_id : '';
  const checkIn = typeof booking.check_in === 'string' ? booking.check_in : '';
  const checkOut = typeof booking.check_out === 'string' ? booking.check_out : '';
  const total = Number(booking.total_amount);
  if (
    !bookingId ||
    !listingId ||
    !hostId ||
    !guestId ||
    !checkIn ||
    !checkOut ||
    !Number.isFinite(total)
  ) {
    return jsonResponse({ error: 'Booking record is missing required fields.' }, 400);
  }

  const notificationType: BookingNotificationType = isInsert
    ? 'booking_request'
    : status === 'confirmed'
      ? 'booking_confirmed'
      : 'booking_declined';
  const recipientId = isInsert ? hostId : guestId;
  const supabaseUrl = edgeRuntime.Deno.env.get('SUPABASE_URL');
  const serviceRoleKey = edgeRuntime.Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  const resendApiKey = edgeRuntime.Deno.env.get('RESEND_API_KEY');
  const from = edgeRuntime.Deno.env.get('FEEDBACK_FROM_EMAIL');
  if (!supabaseUrl || !serviceRoleKey || !resendApiKey || !from) {
    console.error('Booking notification is missing required Supabase or Resend configuration.');
    return jsonResponse({ error: 'Booking notification is not configured.' }, 503);
  }

  let listingRow: Record<string, unknown> | null;
  let recipientRow: Record<string, unknown> | null;
  try {
    const listingQuery = new URLSearchParams({
      id: `eq.${listingId}`,
      select: 'title,currency',
      limit: '1',
    });
    const recipientQuery = new URLSearchParams({
      id: `eq.${recipientId}`,
      select: 'email',
      limit: '1',
    });
    [listingRow, recipientRow] = await Promise.all([
      fetchRow(supabaseUrl, serviceRoleKey, 'listings', listingQuery),
      fetchRow(supabaseUrl, serviceRoleKey, 'profiles', recipientQuery),
    ]);
  } catch (error) {
    console.error('Could not load booking notification details.', error);
    return jsonResponse({ error: 'Booking details could not be loaded.' }, 502);
  }

  const listingTitle =
    typeof listingRow?.title === 'string' ? listingRow.title : '';
  const currency =
    typeof listingRow?.currency === 'string' ? listingRow.currency : 'USD';
  const recipientEmail =
    typeof recipientRow?.email === 'string' ? recipientRow.email : '';
  if (!listingTitle || !recipientEmail) {
    console.error('Booking notification has no listing title or recipient email.', {
      bookingId,
      recipientId,
    });
    return jsonResponse(
      { error: 'Recipient email or listing was not found.' },
      422,
    );
  }

  const deposit = Math.round(total * 0.3 * 100) / 100;
  const guestName =
    typeof booking.guest_name === 'string' && booking.guest_name.trim()
      ? booking.guest_name.trim()
      : 'Guest';
  const guestPhone =
    typeof booking.guest_phone === 'string' && booking.guest_phone.trim()
      ? booking.guest_phone.trim()
      : 'Not provided';

  let title: string;
  let body: string;
  let subject: string;
  let emailText: string;
  if (notificationType === 'booking_request') {
    title = 'New booking request';
    body = `${guestName} requested ${listingTitle} for ${checkIn} to ${checkOut}.`;
    subject = 'New Addis Beit booking request';
    emailText = [
      'A guest sent a booking request through Addis Beit.',
      '',
      `Apartment: ${listingTitle}`,
      `Check-in: ${checkIn}`,
      `Check-out: ${checkOut}`,
      `Total: ${currency} ${total.toFixed(2)}`,
      `30% deposit: ${currency} ${deposit.toFixed(2)}`,
      '',
      `Guest: ${guestName}`,
      `Phone / WhatsApp: ${guestPhone}`,
      `Request ID: ${bookingId}`,
      '',
      'Open the Addis Beit host dashboard to accept or decline this request.',
    ].join('\n');
  } else if (notificationType === 'booking_confirmed') {
    title = 'Booking confirmed';
    body = `Your dates for ${listingTitle} (${checkIn} to ${checkOut}) are approved. 30% deposit: ${currency} ${deposit.toFixed(2)}.`;
    subject = 'Your Addis Beit booking is confirmed';
    emailText = [
      `Your dates for ${listingTitle} have been approved.`,
      '',
      `Check-in: ${checkIn}`,
      `Check-out: ${checkOut}`,
      `Total: ${currency} ${total.toFixed(2)}`,
      `30% deposit: ${currency} ${deposit.toFixed(2)}`,
      '',
      'To pay, open Trips in Addis Beit and tap Complete payment on WhatsApp.',
      `Booking reference: ${bookingId}`,
    ].join('\n');
  } else {
    title = 'Booking declined';
    body = `Your request for ${listingTitle} (${checkIn} to ${checkOut}) was declined. Choose different dates.`;
    subject = 'Update on your Addis Beit booking request';
    emailText = [
      `Your request for ${listingTitle} was declined for these dates.`,
      '',
      `Check-in: ${checkIn}`,
      `Check-out: ${checkOut}`,
      '',
      'Please choose different dates and submit a new booking request.',
      `Booking reference: ${bookingId}`,
    ].join('\n');
  }

  try {
    await insertNotification(supabaseUrl, serviceRoleKey, {
      user_id: recipientId,
      booking_id: bookingId,
      type: notificationType,
      title,
      body,
    });
  } catch (error) {
    console.error('Could not save booking notification.', error);
    return jsonResponse({ error: 'Booking notification could not be saved.' }, 502);
  }

  let resendResponse: Response;
  try {
    resendResponse = await fetch(RESEND_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        'Content-Type': 'application/json',
        'Idempotency-Key': `addis-beit-${bookingId}-${notificationType}`,
      },
      body: JSON.stringify({
        from,
        to: [recipientEmail],
        subject,
        text: emailText,
      }),
    });
  } catch (error) {
    console.error('Could not reach Resend for booking notification.', error);
    return jsonResponse({ error: 'Booking notification email could not be sent.' }, 502);
  }

  if (!resendResponse.ok) {
    console.error('Resend rejected booking notification.', {
      status: resendResponse.status,
    });
    return jsonResponse({ error: 'Booking notification email could not be sent.' }, 502);
  }

  const preferenceColumn =
    notificationType === 'booking_request'
      ? 'booking_requests_enabled'
      : 'booking_updates_enabled';
  let pushEnabled = true;
  let pushTokenRows: Record<string, unknown>[];
  try {
    const preferenceQuery = new URLSearchParams({
      user_id: `eq.${recipientId}`,
      select: preferenceColumn,
      limit: '1',
    });
    const preferenceRow = await fetchRow(
      supabaseUrl,
      serviceRoleKey,
      'notification_preferences',
      preferenceQuery,
    );
    if (preferenceRow) {
      const categoryEnabled = preferenceRow[preferenceColumn];
      if (typeof categoryEnabled !== 'boolean') {
        throw new Error('Notification preference has an invalid category value.');
      }
      pushEnabled = categoryEnabled;
    }

    if (pushEnabled) {
      const pushTokenQuery = new URLSearchParams({
        user_id: `eq.${recipientId}`,
        enabled: 'eq.true',
        select: 'expo_push_token,language',
      });
      pushTokenRows = await fetchRows(
        supabaseUrl,
        serviceRoleKey,
        'push_tokens',
        pushTokenQuery,
      );
    } else {
      pushTokenRows = [];
    }
  } catch (error) {
    console.error('Could not load booking push preferences or tokens.', error);
    return jsonResponse(
      { error: 'Booking push notification settings could not be loaded.' },
      502,
    );
  }

  try {
    const pushMessages = pushTokenRows.map((row): ExpoPushMessage => {
      if (
        typeof row.expo_push_token !== 'string' ||
        row.expo_push_token.length === 0
      ) {
        throw new Error('A booking push token is invalid.');
      }
      const isArabic = row.language === 'ar';
      const isConfirmed = notificationType === 'booking_confirmed';
      return {
        to: row.expo_push_token,
        sound: 'default',
        channelId: 'default',
        title: isArabic
          ? notificationType === 'booking_request'
            ? 'طلب حجز جديد'
            : isConfirmed
              ? 'تم تأكيد الحجز'
              : 'تم رفض طلب الحجز'
          : notificationType === 'booking_request'
            ? 'New booking request'
            : isConfirmed
              ? 'Booking confirmed'
              : 'Booking request declined',
        body: isArabic
          ? notificationType === 'booking_request'
            ? `طلب ${guestName} الإقامة في ${listingTitle} من ${checkIn} إلى ${checkOut}.`
            : isConfirmed
              ? `تمت الموافقة على طلبك في ${listingTitle}. افتح أديس بيت لإكمال الدفع.`
              : `تعذر قبول طلبك في ${listingTitle} لهذه التواريخ. اختر تواريخ أخرى.`
          : notificationType === 'booking_request'
            ? `${guestName} requested ${listingTitle} from ${checkIn} to ${checkOut}.`
            : isConfirmed
              ? `Your request for ${listingTitle} is confirmed. Open Addis Beit to continue with payment.`
              : `Your request for ${listingTitle} was declined. Choose different dates.`,
        data: {
          bookingId,
          type: notificationType,
        },
      };
    });
    if (pushMessages.length > 0) {
      await sendExpoPushMessages(pushMessages);
    }
  } catch (error) {
    console.error('Could not send booking push notification.', error);
    return jsonResponse(
      { error: 'Booking push notification could not be sent.' },
      502,
    );
  }

  return jsonResponse({ ok: true });
});
