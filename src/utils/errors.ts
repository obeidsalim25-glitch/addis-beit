function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function readStringField(record: Record<string, unknown>, key: string): string {
  const value = record[key];
  return typeof value === 'string' ? value.trim() : '';
}

export function getErrorMessage(error: unknown): string {
  const record = isRecord(error) ? error : null;
  const message =
    error instanceof Error
      ? error.message
      : typeof error === 'string'
        ? error
        : record
          ? readStringField(record, 'message')
          : String(error);

  const description = message || 'Request failed';
  const code = record ? readStringField(record, 'code') : '';
  const details = record ? readStringField(record, 'details') : '';
  const hint = record ? readStringField(record, 'hint') : '';
  const metadata = [
    code ? `code: ${code}` : '',
    details ? `details: ${details}` : '',
    hint ? `hint: ${hint}` : '',
  ].filter(Boolean);

  return metadata.length
    ? `${description} (${metadata.join('; ')})`
    : description;
}

export function toError(error: unknown): Error {
  return error instanceof Error ? error : new Error(getErrorMessage(error));
}
