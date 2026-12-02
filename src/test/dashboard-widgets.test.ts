import { describe, expect, it } from 'vitest';
import { inCollection, removeDuplicateCommutes } from '@/lib/dashboard-widgets';
import type { Widget } from '@/lib/tracking';
const commute: Widget = { id: 'traffic', kind: 'traffic', subject: 'My commute', detail: 'Riyadh → Dammam', alert: false };
describe('daily travel collections', () => {
  it('includes weather, clocks and currency alongside trip planning in Travel', () => {
    for (const kind of ['weather', 'clocks', 'exchange', 'trip', 'calendar', 'tasks'] as const) expect(inCollection(kind, 'Travel')).toBe(true);
    expect(inCollection('gmail', 'Travel')).toBe(false);
  });
  it('keeps the timer accessible in Everyday', () => expect(inCollection('timer', 'Everyday')).toBe(true));
});
describe('commute duplicates', () => {
  it('keeps one identical My commute card', () => {
    expect(removeDuplicateCommutes([commute, { ...commute, id: 'copy' }])).toEqual([commute]);
  });
  it('preserves different roads', () => {
    const second = { ...commute, id: 'other', detail: 'Riyadh → Khobar' };
    expect(removeDuplicateCommutes([commute, second])).toEqual([commute, second]);
  });
  it('removes the unconfigured Home → Office commute when a real route exists', () => {
    const placeholder = { ...commute, id: 'placeholder', detail: 'Home → Office' };
    const real = { ...commute, id: 'real', detail: 'AL JISR, Dammam → King Fahad International Airport' };
    expect(removeDuplicateCommutes([placeholder, real])).toEqual([real]);
    expect(removeDuplicateCommutes([placeholder])).toEqual([placeholder]);
  });
  it('removes appearance-only copies and preserves other widget kinds', () => {
    const styled = { ...commute, id: 'styled', style: 'retro' as const };
    const clock = { ...commute, id: 'clock', kind: 'clocks' as const };
    expect(removeDuplicateCommutes([commute, styled, clock])).toEqual([commute, clock]);
  });
});