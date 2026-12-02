import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { parseSites } from './space';

const city = z.object({ city: z.string().trim().min(1).max(100) });
import { resolveCity } from './city-search.server';
async function geocode(name: string) {
  const p=await resolveCity(name);
  return p ? { lat: p.latitude, lon: p.longitude, name: p.name, country: p.country ?? '', timezone: p.timezone ?? 'UTC' } : null;
}

// Shared upstream caches (per server instance) keep free, rate-limited sources polite.
const cache = new Map<string, { at: number; value: unknown }>();
async function cached<T>(key: string, ttl: number, load: () => Promise<T>): Promise<T> {
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < ttl) return hit.value as T;
  const value = await load();
  cache.set(key, { at: Date.now(), value });
  return value;
}

export const sunTimes = createServerFn({ method: 'POST' }).inputValidator((d) => city.parse(d)).handler(async ({ data }) => {
  try {
    const place = await geocode(data.city);
    if (!place) return { error: 'City not found.' as string | null, place: null, days: [] };
    const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${place.lat}&longitude=${place.lon}&daily=sunrise,sunset,daylight_duration,uv_index_max&timezone=auto&forecast_days=3&timeformat=unixtime`, { signal: AbortSignal.timeout(8000) });
    if (!r.ok) return { error: 'Sun times are unavailable right now.', place, days: [] };
    const b = (await r.json()) as { utc_offset_seconds: number; timezone: string; daily: { sunrise: number[]; sunset: number[]; daylight_duration: number[]; uv_index_max: number[] } };
    const days = b.daily.sunrise.map((s, i) => ({ sunrise: s * 1000, sunset: (b.daily.sunset[i] ?? 0) * 1000, daylight: b.daily.daylight_duration[i] ?? 0, uv: b.daily.uv_index_max[i] ?? null }));
    return { error: null, place: { ...place, timezone: b.timezone }, days };
  } catch { return { error: 'Sun times are unavailable right now.', place: null, days: [] }; }
});

export const issNow = createServerFn({ method: 'POST' }).inputValidator((d) => city.parse(d)).handler(async ({ data }) => {
  try {
    const [r, place] = await Promise.all([fetch('https://api.wheretheiss.at/v1/satellites/25544', { signal: AbortSignal.timeout(8000) }), cached(`geo:${data.city.toLowerCase()}`, 86400000, () => geocode(data.city))]);
    if (!r.ok) return { error: 'Space station position is unavailable right now.' as string | null, iss: null, place };
    const j = (await r.json()) as { latitude: number; longitude: number; altitude: number; velocity: number; visibility: string; footprint: number; timestamp: number };
    return { error: null, place, iss: { lat: j.latitude, lon: j.longitude, altitude: j.altitude, velocity: j.velocity, daylight: j.visibility === 'daylight', footprint: j.footprint, at: j.timestamp * 1000 } };
  } catch { return { error: 'Space station position is unavailable right now.', iss: null, place: null }; }
});

type Launch = { id: string; name: string; net: string; status: string; provider: string; pad: string; url: string };
export const upcomingLaunches = createServerFn({ method: 'GET' }).handler(async () => {
  try {
    return await cached('launches', 30 * 60000, async () => {
      const r = await fetch('https://ll.thespacedevs.com/2.3.0/launches/upcoming/?limit=8&mode=normal&hide_recent_previous=true', { signal: AbortSignal.timeout(10000), headers: { accept: 'application/json' } });
      if (!r.ok) { console.error(`Launch Library [${r.status}]`); throw new Error('launches'); }
      const j = (await r.json()) as { results?: { id: string; name: string; net: string; slug?: string; status?: { abbrev?: string }; launch_service_provider?: { name?: string }; pad?: { location?: { name?: string } } }[] };
      const items: Launch[] = (j.results ?? []).filter((x) => new Date(x.net).getTime() > Date.now() - 3600000).slice(0, 6).map((x) => ({ id: x.id, name: x.name, net: x.net, status: x.status?.abbrev ?? 'TBD', provider: x.launch_service_provider?.name ?? '', pad: x.pad?.location?.name ?? '', url: `https://www.google.com/search?q=${encodeURIComponent(x.name + ' launch')}` }));
      return { items, error: null as string | null, checkedAt: new Date().toISOString() };
    });
  } catch { return { items: [] as Launch[], error: 'Launch schedule is unavailable right now. Try again later.', checkedAt: new Date().toISOString() }; }
});

export const spaceWeather = createServerFn({ method: 'GET' }).handler(async () => {
  try {
    return await cached('kp', 10 * 60000, async () => {
      const r = await fetch('https://services.swpc.noaa.gov/products/noaa-planetary-k-index.json', { signal: AbortSignal.timeout(8000) });
      if (!r.ok) throw new Error('kp');
      const raw = (await r.json()) as unknown[];
      const rows = raw.flatMap((row) => {
        if (Array.isArray(row)) { const kp = Number(row[1]); return Number.isFinite(kp) ? [{ time: String(row[0]), kp }] : []; }
        const o = row as { time_tag?: string; Kp?: number; kp_index?: number };
        const kp = Number(o.Kp ?? o.kp_index);
        return o.time_tag && Number.isFinite(kp) ? [{ time: o.time_tag, kp }] : [];
      }).slice(-8);
      return { rows, error: rows.length ? null : 'No recent readings.' as string | null, checkedAt: new Date().toISOString() };
    });
  } catch { return { rows: [] as { time: string; kp: number }[], error: 'Space weather is unavailable right now.', checkedAt: new Date().toISOString() }; }
});

export const siteStatus = createServerFn({ method: 'POST' }).inputValidator((d) => z.object({ sites: z.string().max(200) }).parse(d)).handler(async ({ data }) => {
  const sites = parseSites(data.sites);
  const items = await Promise.all(sites.map(async (host) => {
    const start = Date.now();
    try {
      const r = await fetch(`https://${host}/`, { method: 'GET', redirect: 'manual', signal: AbortSignal.timeout(10000), headers: { 'user-agent': 'OrbitStatusCheck/1.0' } });
      void r.body?.cancel();
      return { host, up: r.status < 500, status: r.status, ms: Date.now() - start };
    } catch { return { host, up: false, status: 0, ms: Date.now() - start }; }
  }));
  return { items, checkedAt: new Date().toISOString() };
});

// Station passes over a city: orbit elements from CelesTrak (cached 6h), predicted on the server.
export const issPasses = createServerFn({ method: 'POST' }).inputValidator((d) => city.parse(d)).handler(async ({ data }) => {
  try {
    const place = await cached(`geo:${data.city.toLowerCase()}`, 86400000, () => geocode(data.city));
    if (!place) return { error: 'City not found.' as string | null, place: null, passes: [] as import('./iss-passes').Pass[] };
    const tle = await cached('iss-tle', 6 * 3600000, async () => {
      // A CelesTrak timeout must fall through to the backup source instead of failing the card.
      const lines = await fetch('https://celestrak.org/NORAD/elements/gp.php?CATNR=25544&FORMAT=TLE', { signal: AbortSignal.timeout(8000) })
        .then(async (r) => (r.ok ? (await r.text()).split('\n').map((l) => l.trim()).filter(Boolean) : []))
        .catch(() => [] as string[]);
      if (lines.length >= 3 && lines[1]!.startsWith('1 ')) return [lines[1]!, lines[2]!];
      const w = await fetch('https://api.wheretheiss.at/v1/satellites/25544/tles', { signal: AbortSignal.timeout(8000) });
      const j = (await w.json()) as { line1: string; line2: string };
      return [j.line1, j.line2];
    });
    const { predictPasses } = await import('./iss-passes');
    return { error: null, place, passes: predictPasses(tle[0]!, tle[1]!, place.lat, place.lon, Date.now(), 72).slice(0, 8) };
  } catch (e) { console.error('ISS passes', e); return { error: 'Pass predictions are unavailable right now.', place: null, passes: [] }; }
});
