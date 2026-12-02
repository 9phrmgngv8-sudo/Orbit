import { describe, expect, it } from 'vitest';
import { orbitPlus, subscriptionEstimate, yearlySavingCents } from '@/lib/store-plans';

describe('draft store subscription model', () => {
  it('keeps proposed monthly and yearly prices separate', () => {
    expect(orbitPlus.monthlyCents).toBe(999);
    expect(orbitPlus.yearlyCents).toBe(9999);
    expect(orbitPlus.status).toBe('draft');
  });
  it('annual savings compare against twelve monthly payments', () => {
    expect(yearlySavingCents()).toBe(1989);
  });
  it('uses monthly equivalent annual revenue and a conservative commission', () => {
    const result = subscriptionEstimate(100, 'yearly');
    expect(result.proceeds).toBeCloseTo(583.275);
    expect(result.operatingCost).toBe(830);
    expect(result.margin).toBeCloseTo(-246.725);
  });
  it('includes fixed costs even before any subscribers exist', () => {
    expect(subscriptionEstimate(0, 'monthly').margin).toBe(-750);
  });
  it('rejects invalid subscriber counts', () => {
    expect(() => subscriptionEstimate(-1, 'monthly')).toThrow();
  });
});