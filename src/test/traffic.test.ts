import { describe, it, expect } from 'vitest';
import { parseRoute } from '@/components/dashboard/traffic-widget';
describe('parseRoute', () => {
  it('reads From → To', () => expect(parseRoute('Home, Riyadh → Airport')).toEqual({ from: 'Home, Riyadh', to: 'Airport' }));
  it('accepts "to"', () => expect(parseRoute('Dammam to Khobar')).toEqual({ from: 'Dammam', to: 'Khobar' }));
  it('needs two places', () => expect(parseRoute('Riyadh')).toBeNull());
});
