export function getOtpRetryAfterSeconds(error: unknown): number | undefined {
  const message = error instanceof Error ? error.message : '';
  const match = /only request this after\s+(\d+)\s+seconds/i.exec(message);
  if (!match) return undefined;

  const seconds = Number(match[1]);
  return Number.isFinite(seconds) && seconds > 0 ? seconds : undefined;
}
