import { describe, it, expect } from 'vitest';
import { formatDuration } from '@/lib/timer';
describe('formatDuration', () => {
  it('shows 5 minute preset as 5:00', () => expect(formatDuration(5 * 60000)).toBe('5:00'));
  it('shows 60 minute preset as 1:00:00', () => expect(formatDuration(60 * 60000)).toBe('1:00:00'));
  it('rounds countdown up', () => expect(formatDuration(1200)).toBe('0:02'));
  it('shows stopwatch tenths', () => expect(formatDuration(65430, true)).toBe('1:05.4'));
});
