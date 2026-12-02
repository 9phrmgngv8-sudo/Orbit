import { describe, expect, it } from 'vitest';
import { widgetStyleSchema } from '@/lib/widget-style';
describe('widget styles', () => {
  it('supports retro widgets', () => expect(widgetStyleSchema.parse('retro')).toBe('retro'));
  it('supports classic widgets', () => expect(widgetStyleSchema.parse('classic')).toBe('classic'));
  it('rejects unsupported styles', () => expect(widgetStyleSchema.safeParse('unknown').success).toBe(false));
});