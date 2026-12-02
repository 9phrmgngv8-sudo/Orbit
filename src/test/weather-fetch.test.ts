import { afterEach, describe, expect, it, vi } from 'vitest';
vi.mock('@tanstack/react-start', () => ({ createServerFn: () => {
  const builder = {
    inputValidator: () => builder,
    middleware: () => builder,
    handler: (handler: (input: unknown) => unknown) => handler,
  };
  return builder;
} }));
vi.mock('@/integrations/supabase/auth-middleware', () => ({ requireSupabaseAuth: {} }));
vi.mock('@/lib/city-search.server', () => ({ resolveCity: vi.fn() }));
import { resolveCity } from '@/lib/city-search.server';
import { weather } from '@/lib/tracking.functions';
const invoke = weather as unknown as (input: { data: { city: string } }) => Promise<unknown>;
afterEach(() => { vi.unstubAllGlobals(); vi.clearAllMocks(); });
describe('weather request failures', () => {
  it('rejects a missing location rather than treating it as unchanged readings', async () => {
    vi.mocked(resolveCity).mockResolvedValue(null);
    await expect(invoke({ data: { city: 'Khobar' } })).rejects.toThrow();
  });
  it('rejects an upstream failure so cached readings are not replaced with null', async () => {
    vi.mocked(resolveCity).mockResolvedValue({ name: 'Khobar', country: 'Saudi Arabia', country_code: 'SA', latitude: 26.27944, longitude: 50.20833, timezone: 'Asia/Riyadh' });
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('', { status: 429 })));
    await expect(invoke({ data: { city: 'Khobar' } })).rejects.toThrow();
  });
});