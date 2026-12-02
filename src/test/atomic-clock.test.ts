import { describe, expect, it } from 'vitest';
import { advanceClock, clockIsFresh, CLOCK_RESYNC_MS, CLOCK_STALE_MS, estimateReceiptTime, parseUtcTimestamp } from '@/lib/atomic-clock';
import { widgetKinds, defaults } from '@/lib/tracking';

describe('atomic-time reference clock', () => {
  it('offers an atomic clock configured for UTC', () => {
    expect(widgetKinds).toContain('atomic');
    expect(defaults.find(widget => widget.kind === 'atomic')?.detail).toBe('UTC');
  });
  it('interprets timezone-less provider timestamps as UTC', () => {
    expect(parseUtcTimestamp('2026-10-31T22:08:01.1533984')).toBe(Date.UTC(2026, 9, 31, 22, 8, 1, 153));
    expect(() => parseUtcTimestamp('not a timestamp')).toThrow();
  });
  it('compensates for half the measured round-trip delay', () => {
    expect(estimateReceiptTime(1000, 200)).toBe(1100);
    expect(() => estimateReceiptTime(1000, -1)).toThrow();
  });
  it('advances one second using elapsed monotonic time instead of device wall time', () => {
    expect(advanceClock(10_000, 200, 1200)).toBe(11_000);
  });
  it('resynchronizes every five minutes and stops reporting fresh after ten minutes', () => {
    expect(CLOCK_RESYNC_MS).toBe(300_000);
    expect(CLOCK_STALE_MS).toBe(600_000);
    expect(clockIsFresh(100, 600_099)).toBe(true);
    expect(clockIsFresh(100, 600_100)).toBe(false);
  });
});