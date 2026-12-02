import { z } from 'zod';

export const weatherRefreshMs = 60_000;
export function normalizeCountry(value: string) {
  const normalized = value.trim().toLowerCase().replace(/\./g, '');
  const aliases: Record<string, string> = {us:'united states',usa:'united states','united states of america':'united states',uk:'united kingdom',uae:'united arab emirates'};
  return aliases[normalized] ?? normalized;
}
export function matchesCountry(place: {country: string; country_code: string}, country: string) {
  return normalizeCountry(place.country) === normalizeCountry(country) || normalizeCountry(place.country_code) === normalizeCountry(country);
}
export const nwsAlertsSchema = z.object({
  updated: z.string().optional(),
  features: z.array(z.object({
    id: z.string().url(),
    properties: z.object({
      headline: z.string().nullable(), event: z.string(), severity: z.string(),
      sent: z.string(), expires: z.string().nullable(), areaDesc: z.string(),
      description: z.string().nullable(), instruction: z.string().nullable(),
    }),
  })),
});