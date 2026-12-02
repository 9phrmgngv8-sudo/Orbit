import { describe, it, expect } from 'vitest';
import { planFor } from '@/lib/plans';
describe('plans', () => {
  it('keeps costly cards in Plus', () => { for (const k of ['price','traffic','invest','markets','local','costs'] as const) expect(planFor(k)).toBe('Plus'); });
  it('keeps free-source cards free', () => { for (const k of ['weather','moon','iss','metals','exchange','news','trip','followers'] as const) expect(planFor(k)).toBe('Free'); });
});
