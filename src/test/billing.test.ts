import { describe, it, expect } from 'vitest';
import { plusEntitled, isNewerEvent } from '@/lib/billing';
const now = new Date('2026-11-11T12:00:00Z');
const base = { productId: 'orbit_plus', priceId: 'orbit_plus_monthly', cancelAtPeriodEnd: false };
describe('Plus entitlement', () => {
  it('active subscription unlocks Plus', () => expect(plusEntitled({ ...base, status: 'active', periodEnd: '2026-12-11T00:00:00Z' }, now)).toBe(true));
  it('cancelled keeps Plus until the paid period ends', () => {
    expect(plusEntitled({ ...base, status: 'canceled', periodEnd: '2026-11-20T00:00:00Z' }, now)).toBe(true);
    expect(plusEntitled({ ...base, status: 'canceled', periodEnd: '2026-11-01T00:00:00Z' }, now)).toBe(false);
  });
  it('failed renewal locks Plus right away', () => expect(plusEntitled({ ...base, status: 'past_due', periodEnd: '2026-12-11T00:00:00Z' }, now)).toBe(false));
  it('other products never unlock Plus', () => expect(plusEntitled({ ...base, productId: 'other', status: 'active', periodEnd: null }, now)).toBe(false));
  it('older webhook events are ignored', () => expect(isNewerEvent('2026-11-01T00:00:00Z', '2026-11-05T00:00:00Z')).toBe(false));
});
