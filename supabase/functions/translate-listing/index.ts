const GOOGLE_TRANSLATE_URL = 'https://translation.googleapis.com/language/translate/v2';
const MAX_BODY_BYTES = 32_000;

const edgeRuntime = globalThis as typeof globalThis & {
  Deno: {
    env: { get(name: string): string | undefined };
    serve(
      handler: (request: Request) => Response | Promise<Response>,
    ): void;
  };
};

type Language = 'en' | 'ar';
type TranslationField =
  | 'title_en'
  | 'title_ar'
  | 'description_en'
  | 'description_ar';

interface ListingRecord {
  id: string;
  source_hash: string;
  source_lang: Language;
  title: string;
  description: string;
  title_en: string | null;
  title_ar: string | null;
  description_en: string | null;
  description_ar: string | null;
  neighborhood: string | null;
  address: string | null;
  translation_status: string;
}

interface ProtectedTerm {
  token: string;
  value: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function jsonResponse(body: Record<string, unknown>, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

function getDefaultSecretKey(): string | null {
  const directKey = edgeRuntime.Deno.env.get('SUPABASE_SECRET_KEY');
  if (directKey) return directKey;

  const secretKeysJson = edgeRuntime.Deno.env.get('SUPABASE_SECRET_KEYS');
  if (secretKeysJson) {
    let secretKeys: unknown;
    try {
      secretKeys = JSON.parse(secretKeysJson);
    } catch (error) {
      if (!(error instanceof SyntaxError)) throw error;
      throw new Error('SUPABASE_SECRET_KEYS must be valid JSON.');
    }

    if (isRecord(secretKeys) && typeof secretKeys.default === 'string') {
      return secretKeys.default;
    }
  }

  return edgeRuntime.Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? null;
}

function isLanguage(value: unknown): value is Language {
  return value === 'en' || value === 'ar';
}

function isListingRecord(value: unknown): value is ListingRecord {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.source_hash === 'string' &&
    isLanguage(value.source_lang) &&
    typeof value.title === 'string' &&
    typeof value.description === 'string' &&
    (typeof value.title_en === 'string' || value.title_en === null) &&
    (typeof value.title_ar === 'string' || value.title_ar === null) &&
    (typeof value.description_en === 'string' || value.description_en === null) &&
    (typeof value.description_ar === 'string' || value.description_ar === null) &&
    (typeof value.neighborhood === 'string' || value.neighborhood === null) &&
    (typeof value.address === 'string' || value.address === null) &&
    typeof value.translation_status === 'string'
  );
}

function protectTerms(text: string, terms: string[]): {
  text: string;
  protectedTerms: ProtectedTerm[];
} {
  const protectedTerms: ProtectedTerm[] = [];
  let protectedText = text;
  const uniqueTerms = [...new Set(terms.map((term) => term.trim()).filter(Boolean))]
    .sort((left, right) => right.length - left.length);

  for (const [index, term] of uniqueTerms.entries()) {
    const token = `ZXQABKEEP${index}QXZ`;
    const escapedTerm = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const expression = new RegExp(escapedTerm, 'gi');
    const nextText = protectedText.replace(expression, token);
    if (nextText !== protectedText) {
      protectedTerms.push({ token, value: term });
      protectedText = nextText;
    }
  }

  return { text: protectedText, protectedTerms };
}

function restoreTerms(text: string, protectedTerms: ProtectedTerm[]): string {
  let restoredText = text;
  for (const { token, value } of protectedTerms) {
    const expression = new RegExp(token, 'i');
    if (!expression.test(restoredText)) {
      throw new Error('The translation service changed a protected proper noun.');
    }
    restoredText = restoredText.replace(new RegExp(token, 'gi'), value);
  }
  return restoredText;
}

async function translateTexts(
  texts: string[],
  source: Language,
  target: Language,
  terms: string[],
  apiKey: string,
): Promise<string[]> {
  const protectedInputs = texts.map((text) => protectTerms(text, terms));
  const url = new URL(GOOGLE_TRANSLATE_URL);
  url.searchParams.set('key', apiKey);

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      q: protectedInputs.map(({ text }) => text),
      source,
      target,
      format: 'text',
    }),
  });
  if (!response.ok) {
    throw new Error(`Translation provider returned ${response.status}.`);
  }

  const result: unknown = await response.json();
  if (!isRecord(result) || !isRecord(result.data) || !Array.isArray(result.data.translations)) {
    throw new Error('Translation provider returned an invalid response.');
  }
  if (result.data.translations.length !== protectedInputs.length) {
    throw new Error('Translation provider returned an incomplete response.');
  }

  return result.data.translations.map((entry: unknown, index: number) => {
    if (!isRecord(entry) || typeof entry.translatedText !== 'string') {
      throw new Error('Translation provider returned invalid translated text.');
    }
    return restoreTerms(entry.translatedText, protectedInputs[index].protectedTerms);
  });
}

async function fetchCurrentListing(
  supabaseUrl: string,
  serviceKey: string,
  id: string,
): Promise<ListingRecord | null> {
  const query = new URLSearchParams({
    select:
      'id,source_hash,source_lang,title,description,title_en,title_ar,description_en,description_ar,neighborhood,address,translation_status',
    id: `eq.${id}`,
    limit: '1',
  });
  const response = await fetch(
    `${supabaseUrl}/rest/v1/listings?${query.toString()}`,
    {
      headers: {
        apikey: serviceKey,
        Authorization: `Bearer ${serviceKey}`,
      },
    },
  );
  if (!response.ok) {
    throw new Error(`Supabase listing lookup returned ${response.status}.`);
  }

  const rows: unknown = await response.json();
  if (!Array.isArray(rows)) {
    throw new Error('Supabase listing lookup returned invalid data.');
  }
  const row = rows[0];
  if (row === undefined) return null;
  if (!isListingRecord(row)) {
    throw new Error('Supabase listing lookup returned an invalid listing.');
  }
  return row;
}

async function updatePendingListing(
  supabaseUrl: string,
  serviceKey: string,
  listing: ListingRecord,
  update: Record<string, string>,
): Promise<boolean> {
  const query = new URLSearchParams({
    id: `eq.${listing.id}`,
    source_hash: `eq.${listing.source_hash}`,
    translation_status: 'eq.pending',
  });
  const response = await fetch(
    `${supabaseUrl}/rest/v1/listings?${query.toString()}`,
    {
      method: 'PATCH',
      headers: {
        apikey: serviceKey,
        Authorization: `Bearer ${serviceKey}`,
        'Content-Type': 'application/json',
        Prefer: 'return=representation',
      },
      body: JSON.stringify(update),
    },
  );
  if (!response.ok) {
    throw new Error(`Supabase listing update returned ${response.status}.`);
  }

  const rows: unknown = await response.json();
  if (!Array.isArray(rows)) {
    throw new Error('Supabase listing update returned invalid data.');
  }
  return rows.length > 0;
}

edgeRuntime.Deno.serve(async (request: Request) => {
  if (request.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed.' }, 405);
  }

  const defaultSecretKey = getDefaultSecretKey();
  if (!defaultSecretKey) {
    console.error('Supabase secret key is not configured for listing translation.');
    return jsonResponse({ error: 'Translation webhook is not configured.' }, 503);
  }
  if (request.headers.get('apikey') !== defaultSecretKey) {
    return jsonResponse({ error: 'Unauthorized.' }, 401);
  }

  const supabaseUrl = edgeRuntime.Deno.env.get('SUPABASE_URL');
  const serviceKey =
    edgeRuntime.Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? defaultSecretKey;
  if (!supabaseUrl) {
    console.error('SUPABASE_URL is not configured for listing translation.');
    return jsonResponse({ error: 'Translation service is not configured.' }, 503);
  }

  const rawBody = await request.text();
  if (new TextEncoder().encode(rawBody).length > MAX_BODY_BYTES) {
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
    payload.table !== 'listings' ||
    (payload.type !== 'INSERT' && payload.type !== 'UPDATE') ||
    !isListingRecord(payload.record)
  ) {
    return jsonResponse(
      { error: 'Expected a public.listings INSERT or UPDATE event.' },
      400,
    );
  }

  if (payload.type === 'UPDATE') {
    if (!isRecord(payload.old_record)) {
      return jsonResponse(
        { error: 'Listing UPDATE event must include old_record.' },
        400,
      );
    }
    if (payload.old_record.source_hash === payload.record.source_hash) {
      return jsonResponse({ ignored: true, reason: 'Source text is unchanged.' });
    }
  }

  if (payload.record.translation_status !== 'pending') {
    return jsonResponse({ ignored: true, reason: 'Translation is not pending.' });
  }

  let currentListing: ListingRecord | null;
  try {
    currentListing = await fetchCurrentListing(
      supabaseUrl,
      serviceKey,
      payload.record.id,
    );
  } catch (error) {
    console.error('Could not load listing for translation.', error);
    return jsonResponse({ error: 'Listing could not be loaded for translation.' }, 502);
  }

  if (
    !currentListing ||
    currentListing.source_hash !== payload.record.source_hash ||
    currentListing.translation_status !== 'pending'
  ) {
    return jsonResponse({ ignored: true, reason: 'Listing has changed.' });
  }

  const sourceLanguage = currentListing.source_lang;
  const targetLanguage: Language = sourceLanguage === 'en' ? 'ar' : 'en';
  const sourceTitle =
    currentListing[`title_${sourceLanguage}`]?.trim() || currentListing.title.trim();
  const sourceDescription =
    currentListing[`description_${sourceLanguage}`]?.trim() ??
    currentListing.description.trim();
  const titleField = `title_${targetLanguage}` as TranslationField;
  const descriptionField = `description_${targetLanguage}` as TranslationField;
  const pendingTexts: { field: TranslationField; text: string }[] = [];
  const update: Record<string, string> = {};

  if (!currentListing[titleField]?.trim()) {
    pendingTexts.push({ field: titleField, text: sourceTitle });
  }
  if (!currentListing[descriptionField]?.trim()) {
    if (sourceDescription) {
      pendingTexts.push({ field: descriptionField, text: sourceDescription });
    } else {
      update[descriptionField] = '';
    }
  }

  const apiKey = edgeRuntime.Deno.env.get('GOOGLE_TRANSLATE_API_KEY');
  if (!apiKey) {
    console.error('GOOGLE_TRANSLATE_API_KEY is not configured.');
    try {
      await updatePendingListing(supabaseUrl, serviceKey, currentListing, {
        translation_status: 'failed',
      });
    } catch (error) {
      console.error('Could not mark listing translation as failed.', error);
      return jsonResponse({ error: 'Translation could not be completed.' }, 502);
    }
    return jsonResponse({ error: 'Translation provider is not configured.' }, 503);
  }

  try {
    if (pendingTexts.length > 0) {
      const properNouns = [
        currentListing.neighborhood ?? '',
        currentListing.address ?? '',
        currentListing.address?.split(/[,\n]/)[0] ?? '',
        'Addis Ababa',
        'Addis Beit',
        'Bole',
        'Fiyal Bet',
        'Feyal Bet',
        'Kazanchis',
        'CMC',
        'Old Airport',
      ];
      const translations = await translateTexts(
        pendingTexts.map(({ text }) => text),
        sourceLanguage,
        targetLanguage,
        properNouns,
        apiKey,
      );
      pendingTexts.forEach(({ field }, index) => {
        update[field] = translations[index];
      });
    }

    update.translation_status = 'auto';
    const updated = await updatePendingListing(
      supabaseUrl,
      serviceKey,
      currentListing,
      update,
    );
    return jsonResponse({
      translated: updated,
      status: updated ? 'auto' : 'superseded',
    });
  } catch (error) {
    console.error('Listing translation failed.', error);
    try {
      await updatePendingListing(supabaseUrl, serviceKey, currentListing, {
        translation_status: 'failed',
      });
    } catch (statusError) {
      console.error('Could not mark listing translation as failed.', statusError);
    }
    return jsonResponse({ error: 'Listing translation failed.' }, 502);
  }
});
