import { describe, expect, it } from 'vitest';
import { installPlatform } from '@/lib/install';
describe('installation device detection', () => {
  it('uses iOS instructions for iPhones', () => expect(installPlatform('iPhone')).toBe('ios'));
  it('uses iOS instructions for iPads using desktop mode', () => expect(installPlatform('Macintosh', 5)).toBe('ios'));
  it('uses Android instructions for Android', () => expect(installPlatform('Android Chrome')).toBe('android'));
  it('uses desktop instructions for computers', () => expect(installPlatform('Windows Chrome')).toBe('desktop'));
});