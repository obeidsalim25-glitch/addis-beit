const SUPPORT_EMAIL = 'addisbeit.app@gmail.com';
const RESEND_URL = 'https://api.resend.com/emails';

const edgeRuntime = globalThis as typeof globalThis & {
  Deno: {
    env: { get(name: string): string | undefined };
    serve(
      handler: (request: Request) => Response | Promise<Response>,
    ): void;
  };
};

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers':
    'authorization, apikey, x-client-info, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Content-Type': 'application/json',
};

const feedbackTypeLabels: Record<string, string> = {
  renting: 'Renting',
  service: 'Service',
  hosting: 'Hosting',
  other: 'Other',
};

function jsonResponse(
  body: Record<string, string | boolean>,
  status = 200,
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: corsHeaders,
  });
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

edgeRuntime.Deno.serve(async (request: Request) => {
  if (request.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  if (request.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed.' }, 405);
  }

  const rawBody = await request.text();
  if (rawBody.length > 12_000) {
    return jsonResponse({ error: 'Feedback is too long.' }, 413);
  }

  let payload: unknown;
  try {
    payload = JSON.parse(rawBody);
  } catch (error) {
    if (!(error instanceof SyntaxError)) throw error;
    return jsonResponse({ error: 'Invalid request body.' }, 400);
  }

  if (!isRecord(payload)) {
    return jsonResponse({ error: 'Invalid feedback.' }, 400);
  }

  const type = typeof payload.type === 'string' ? payload.type : '';
  const typeLabel = feedbackTypeLabels[type];
  const topic = typeof payload.topic === 'string' ? payload.topic.trim() : '';
  const details =
    typeof payload.details === 'string' ? payload.details.trim() : '';

  if (!typeLabel || !topic || details.length > 4_000) {
    return jsonResponse({ error: 'Invalid feedback.' }, 400);
  }

  const apiKey = edgeRuntime.Deno.env.get('RESEND_API_KEY');
  const from = edgeRuntime.Deno.env.get('FEEDBACK_FROM_EMAIL');
  if (!apiKey || !from) {
    console.error(
      'Feedback email is not configured. Set RESEND_API_KEY and FEEDBACK_FROM_EMAIL.',
    );
    return jsonResponse(
      { error: 'Feedback email is temporarily unavailable.' },
      503,
    );
  }

  const emailText = [
    'New feedback submitted through Addis Beit.',
    '',
    `Feedback type: ${typeLabel}`,
    `Topic: ${topic}`,
    '',
    'Details:',
    details || '(No additional details provided.)',
  ].join('\n');

  let resendResponse: Response;
  try {
    resendResponse = await fetch(RESEND_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to: [SUPPORT_EMAIL],
        subject: 'New Addis Beit feedback',
        text: emailText,
      }),
    });
  } catch (error) {
    console.error('Could not reach Resend to deliver feedback.', error);
    return jsonResponse(
      { error: 'Feedback could not be sent. Please try again.' },
      502,
    );
  }

  if (!resendResponse.ok) {
    console.error('Resend rejected feedback delivery.', {
      status: resendResponse.status,
    });
    return jsonResponse(
      { error: 'Feedback could not be sent. Please try again.' },
      502,
    );
  }

  return jsonResponse({ ok: true });
});
