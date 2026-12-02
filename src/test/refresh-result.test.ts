import { describe, expect, it } from 'vitest';
import { refreshResult } from '@/lib/refresh-result';

describe('refresh results', () => {
  it('recognizes unchanged temperature instead of claiming a new reading', () => {
    expect(refreshResult('28', '28', false)).toBe('unchanged');
  });
  it('recognizes a changed temperature', () => {
    expect(refreshResult('28', '29', false)).toBe('changed');
  });
  it('does not present retained readings as a successful failed refresh', () => {
    expect(refreshResult('28', '28', true)).toBe('failed');
  });
  it('distinguishes the first load from an unchanged refresh', () => {
    expect(refreshResult(undefined, '28', false)).toBe('loaded');
  });
});