import { z } from 'zod';
import { geocodeUrl } from './weather';

/**
 * Free public sources (Open-Meteo, Launch Library) rate-limit by IP address. The website's
 * server shares its IP addresses with many other sites, so those limits are often used up
 * and the cards showed "unavailable". These helpers ask the same sources directly from the
 * visitor's own browser or app, which has its own allowance; the server stays as a fallback.
 */
const TIMEOUT = 10000;

async function getJson(url: string): Promise<unknown> {
  const response = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT), headers: { accept: 'application/json' } });
  if (!response.ok) throw new Error(`Source unavailable (${response.status})`);
  return response.json();
}

const placeSchema = z.object({
  name: z.string(),
  country: z.string().default(''),
  country_code: z.string().default(''),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  timezone: z.string().default('UTC'),
});
export type DirectPlace = z.infer<typeof placeSchema>;

const places = new Map<string, DirectPlace>();
export async function findPlace(city: string): Promise<DirectPlace> {
  const key = city.trim().toLowerCase();
  const known = places.get(key);
  if (known) return known;
  const tryName = async (name: string) =>
    z.object({ results: z.array(placeSchema).optional() }).parse(await getJson(geocodeUrl(name))).results?.[0] ?? null;
  const first = city.split(/[,،]/)[0]?.trim() ?? city;
  const place = (await tryName(city)) ?? (first !== city.trim() ? await tryName(first) : null);
  if (!place) throw new Error('City not found');
  places.set(key, place);
  return place;
}

/** Same shape as getAirQuality on the server. */
export async function airQualityDirect(city: string) {
  const place = await findPlace(city);
  const body = await getJson(`https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${place.latitude}&longitude=${place.longitude}&current=us_aqi,pm2_5,pm10&hourly=uv_index&timezone=auto&timeformat=unixtime&forecast_days=1`);
  const parsed = z.object({
    current: z.object({ time: z.number(), us_aqi: z.number().nullable(), pm2_5: z.number().nullable(), pm10: z.number().nullable() }),
    hourly: z.object({ time: z.array(z.number()), uv_index: z.array(z.number().nullable()) }),
  }).parse(body);
  const currentHour = Math.floor(Date.now() / 3600000) * 3600;
  const index = parsed.hourly.time.findIndex(t => t >= currentHour);
  return {
    place, ...parsed.current,
    uv: index >= 0 ? parsed.hourly.uv_index[index] ?? null : null,
    uvAt: index >= 0 ? parsed.hourly.time[index] ?? null : null,
    fetchedAt: new Date().toISOString(), error: null,
  };
}

/** Same shape as sunTimes on the server. */
export async function sunTimesDirect(city: string) {
  const found = await findPlace(city);
  const body = z.object({
    timezone: z.string(),
    daily: z.object({ sunrise: z.array(z.number()), sunset: z.array(z.number()), daylight_duration: z.array(z.number()), uv_index_max: z.array(z.number().nullable()) }),
  }).parse(await getJson(`https://api.open-meteo.com/v1/forecast?latitude=${found.latitude}&longitude=${found.longitude}&daily=sunrise,sunset,daylight_duration,uv_index_max&timezone=auto&forecast_days=3&timeformat=unixtime`));
  const days = body.daily.sunrise.map((s, i) => ({ sunrise: s * 1000, sunset: (body.daily.sunset[i] ?? 0) * 1000, daylight: body.daily.daylight_duration[i] ?? 0, uv: body.daily.uv_index_max[i] ?? null }));
  return { error: null as string | null, place: { lat: found.latitude, lon: found.longitude, name: found.name, country: found.country, timezone: body.timezone }, days };
}

/** Same shape as upcomingLaunches on the server. */
export async function launchesDirect() {
  const body = z.object({
    results: z.array(z.object({
      id: z.string(), name: z.string(), net: z.string(),
      status: z.object({ abbrev: z.string().optional() }).nullish(),
      launch_service_provider: z.object({ name: z.string().optional() }).nullish(),
      pad: z.object({ location: z.object({ name: z.string().optional() }).nullish() }).nullish(),
    })).default([]),
  }).parse(await getJson('https://ll.thespacedevs.com/2.3.0/launches/upcoming/?limit=8&mode=normal&hide_recent_previous=true'));
  const items = body.results
    .filter(x => new Date(x.net).getTime() > Date.now() - 3600000)
    .slice(0, 6)
    .map(x => ({ id: x.id, name: x.name, net: x.net, status: x.status?.abbrev ?? 'TBD', provider: x.launch_service_provider?.name ?? '', pad: x.pad?.location?.name ?? '', url: `https://www.google.com/search?q=${encodeURIComponent(`${x.name} launch`)}` }));
  return { items, error: null as string | null, checkedAt: new Date().toISOString() };
}

/** Try the visitor's own connection first; if that fails, use the server's answer. */
export async function directFirst<T>(direct: () => Promise<T>, server: () => Promise<T>): Promise<T> {
  try { return await direct(); } catch { return server(); }
}
