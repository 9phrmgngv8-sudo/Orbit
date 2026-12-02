import { claimPlusUsage, requirePlus } from './plus.server';
import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { trafficFailure } from './traffic-errors';
import { TRAFFIC_CACHE_MS, TtlCache, trafficCacheKey } from './usage-limits';

type RouteResult = { liveSec: number; normalSec: number | null; distanceM: number; via: string | null; slowPct: number; jamPct: number };
const cache = new TtlCache<{ route: RouteResult; checkedAt: string }>(TRAFFIC_CACHE_MS);

const GATEWAY = 'https://connector-gateway.lovable.dev/google_maps';
const secs = (d?: string) => (d ? Number.parseFloat(d) : NaN);

// Signed-in only: each check is a paid Google Maps live-traffic route request.
export const routeTraffic = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ from: z.string().trim().min(2).max(150), to: z.string().trim().min(2).max(150) }).parse(d))
  .handler(async ({ data, context }) => {
    await requirePlus(context as never);
    const lovableKey = process.env['LOVABLE_API_KEY'];
    const mapsKey = process.env['GOOGLE_MAPS_API_KEY_1'] ?? process.env['GOOGLE_MAPS_API_KEY'];
    const key = trafficCacheKey(data.from, data.to);
    const hit = cache.get(key);
    if (hit) return { route: hit.route, checkedAt: hit.checkedAt, error: null as string | null };
    const checkedAt = new Date().toISOString();
    if (!lovableKey || !mapsKey) return { route: null, checkedAt, error: 'Live traffic is not configured.' };
    const blocked = await claimPlusUsage(context, 'traffic');
    if (blocked) return { route: null, checkedAt, error: blocked };
    try {
      const res = await fetch(`${GATEWAY}/routes/directions/v2:computeRoutes`, {
        method: 'POST', signal: AbortSignal.timeout(15000),
        headers: { Authorization: `Bearer ${lovableKey}`, 'X-Connection-Api-Key': mapsKey, 'Content-Type': 'application/json', 'X-Goog-FieldMask': 'routes.duration,routes.staticDuration,routes.distanceMeters,routes.description,routes.travelAdvisory.speedReadingIntervals' },
        body: JSON.stringify({ origin: { address: data.from }, destination: { address: data.to }, travelMode: 'DRIVE', routingPreference: 'TRAFFIC_AWARE_OPTIMAL', extraComputations: ['TRAFFIC_ON_POLYLINE'] }),
      });
      if (!res.ok) {
        const t = await res.text();
        console.error(`Routes failed [${res.status}]: ${t}`);
        return { route: null, checkedAt, error: trafficFailure(res.status,t) };
      }
      type R = { duration?: string; staticDuration?: string; distanceMeters?: number; description?: string; travelAdvisory?: { speedReadingIntervals?: { startPolylinePointIndex?: number; endPolylinePointIndex?: number; speed?: string }[] } };
      const r = ((await res.json()) as { routes?: R[] }).routes?.[0];
      const live = secs(r?.duration), normal = secs(r?.staticDuration);
      if (!r || !Number.isFinite(live)) return { route: null, checkedAt, error: 'No driving route found between those places.' };
      const iv = r.travelAdvisory?.speedReadingIntervals ?? [];
      const len = (i: { startPolylinePointIndex?: number; endPolylinePointIndex?: number }) => Math.max(0, (i.endPolylinePointIndex ?? 0) - (i.startPolylinePointIndex ?? 0));
      const total = iv.reduce((s, i) => s + len(i), 0) || 1;
      const share = (k: string) => Math.round((iv.filter((i) => i.speed === k).reduce((s, i) => s + len(i), 0) / total) * 100);
      const route: RouteResult = { liveSec: Math.round(live), normalSec: Number.isFinite(normal) ? Math.round(normal) : null, distanceM: r.distanceMeters ?? 0, via: r.description ?? null, slowPct: share('SLOW'), jamPct: share('TRAFFIC_JAM') };
      cache.set(key, { route, checkedAt });
      return { route, checkedAt, error: null as string | null };
    } catch (e) {
      console.error('Routes error', e);
      return { route: null, checkedAt, error: 'Live traffic is unavailable. Try again later.' };
    }
  });
