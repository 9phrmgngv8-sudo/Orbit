import { describe, it, expect } from 'vitest';
import { TRIP_GUIDE_DAILY_LIMIT, TRAFFIC_CACHE_MS, TtlCache, trafficCacheKey, usageAllowed } from '@/lib/usage-limits';
describe('cost guards', () => {
  it('allows 10 AI trip guides per day', () => { expect(TRIP_GUIDE_DAILY_LIMIT).toBe(10); expect(usageAllowed(10)).toBe(true); expect(usageAllowed(-1)).toBe(false); });
  it('reuses a traffic result for 5 minutes, then checks again', () => {
    const c = new TtlCache<number>(TRAFFIC_CACHE_MS); c.set('a', 1, 0);
    expect(c.get('a', TRAFFIC_CACHE_MS - 1)).toBe(1); expect(c.get('a', TRAFFIC_CACHE_MS)).toBeUndefined();
  });
  it('treats the same route typed differently as one route', () => { expect(trafficCacheKey(' Riyadh ', 'King  Fahd Rd')).toBe(trafficCacheKey('riyadh', 'king fahd rd')); });
});
