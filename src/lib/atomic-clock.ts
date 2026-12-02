export const CLOCK_RESYNC_MS = 300_000;
export const CLOCK_STALE_MS = 600_000;

export function parseUtcTimestamp(value: unknown): number {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?$/.test(value)) throw new Error('Invalid UTC timestamp');
  const timestamp = Date.parse(`${value}Z`);
  if (!Number.isFinite(timestamp)) throw new Error('Invalid UTC timestamp');
  return timestamp;
}

// Half the round-trip is an approximation, not a certified error bound.
export function estimateReceiptTime(timestamp: number, roundTripMs: number): number {
  if (!Number.isFinite(timestamp) || !Number.isFinite(roundTripMs) || roundTripMs < 0) throw new Error('Invalid clock sample');
  return timestamp + roundTripMs / 2;
}

export function advanceClock(timestamp: number, receivedAt: number, monotonicNow: number): number {
  return timestamp + Math.max(0, monotonicNow - receivedAt);
}

export function clockIsFresh(receivedAt: number, monotonicNow: number): boolean {
  return monotonicNow >= receivedAt && monotonicNow - receivedAt < CLOCK_STALE_MS;
}