import { z } from 'zod';

export const weatherPayload = z.object({
  timezone: z.string(),
  current: z.object({ time: z.number(), temperature_2m: z.number(), relative_humidity_2m: z.number(), wind_speed_10m: z.number(), weather_code: z.number() }),
  daily: z.object({ time: z.array(z.number()), temperature_2m_max: z.array(z.number()), temperature_2m_min: z.array(z.number()), weather_code: z.array(z.number()), sunrise: z.array(z.number().nullable()), sunset: z.array(z.number().nullable()), precipitation_probability_max: z.array(z.number().nullable()) }),
});
export function weatherCondition(code: number) {
  if (code === 0) return { label: 'Clear', icon: 'sun' as const };
  if (code <= 3) return { label: code === 1 ? 'Mostly clear' : 'Cloudy', icon: 'cloud' as const };
  if (code <= 48) return { label: 'Fog', icon: 'fog' as const };
  if (code <= 67 || code === 80 || code === 81 || code === 82) return { label: 'Rain', icon: 'rain' as const };
  if (code <= 86) return { label: 'Snow', icon: 'snow' as const };
  return { label: 'Thunderstorm', icon: 'storm' as const };
}
export function citySunTime(seconds: number | null | undefined, timezone: string, language: string) {
  if (!seconds) return 'Unavailable';
  return new Intl.DateTimeFormat(language, { timeZone: timezone, hour: '2-digit', minute: '2-digit' }).format(seconds * 1000);
}
export function cityForecastDate(seconds: number, timezone: string) {
  const parts = new Intl.DateTimeFormat('en-US', { timeZone: timezone, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(seconds * 1000);
  const part = (type: string) => parts.find(p => p.type === type)?.value ?? '';
  return `${part('year')}-${part('month')}-${part('day')}`;
}
/** City search accepts 'City, Country' and Arabic names; falls back to the city part. */
export function geocodeUrl(name: string) {
  const lang = /[\u0600-\u06FF]/.test(name) ? 'ar' : 'en';
  return `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(name.trim())}&count=1&language=${lang}`;
}
