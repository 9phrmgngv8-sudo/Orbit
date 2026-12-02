import { createServerFn } from '@tanstack/react-start';
import { estimateReceiptTime, parseUtcTimestamp } from './atomic-clock';

export const getUtcTime = createServerFn({ method: 'GET' }).handler(async () => {
  const started = performance.now();
  const response = await fetch(`https://timeapi.io/api/time/current/zone?timeZone=UTC&_=${Date.now()}`, {
    cache: 'no-store', signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new Error('UTC time service unavailable');
  const body = await response.json() as { dateTime?: unknown; timeZone?: unknown };
  if (body.timeZone !== 'UTC') throw new Error('Unexpected time zone');
  const timestamp = parseUtcTimestamp(body.dateTime);
  if (Math.abs(timestamp - Date.now()) > 60_000) throw new Error('UTC time service returned an outdated sample');
  const sourceRoundTripMs = performance.now() - started;
  return { timestamp: estimateReceiptTime(timestamp, sourceRoundTripMs), sourceRoundTripMs, source: 'TimeAPI.io' };
});