/** Browser-safe cost guards shared by paid server work. */
export const TRIP_GUIDE_DAILY_LIMIT = 10;
export const TRAFFIC_CACHE_MS = 5 * 60 * 1000;

/** claim_ai_usage returns the new count, or -1 when today's limit is already used. */
export function usageAllowed(claimed: number): boolean { return claimed > 0; }

export function trafficCacheKey(from: string, to: string): string {
  const n = (s: string) => s.trim().toLowerCase().replace(/\s+/g, ' ');
  return `${n(from)}→${n(to)}`;
}

/** Small time-limited cache; entries expire after ttlMs and the oldest is evicted past max. */
export class TtlCache<V> {
  private m = new Map<string, { at: number; v: V }>();
  constructor(private ttlMs: number, private max = 500) {}
  get(k: string, now = Date.now()): V | undefined {
    const e = this.m.get(k); if (!e) return undefined;
    if (now - e.at >= this.ttlMs) { this.m.delete(k); return undefined; }
    return e.v;
  }
  set(k: string, v: V, now = Date.now()) {
    this.m.delete(k); this.m.set(k, { at: now, v });
    if (this.m.size > this.max) { const first = this.m.keys().next().value; if (first !== undefined) this.m.delete(first); }
  }
}

/**
 * Plus cards that call paid services (web reading, Google Maps). Each Plus member gets this many
 * fresh look-ups per card type per day (UTC); answers cached on the server don't count.
 * At US$2.99/month these keep a heavy user's data cost below what they pay. Adjust as costs change.
 */
export const PLUS_DAILY_LIMITS = {
  price_search: 15,
  stock_quotes: 40,
  local_prices: 15,
  city_costs: 10,
  traffic: 60,
} as const;
export type PlusFeature = keyof typeof PLUS_DAILY_LIMITS;

/** How long the same paid answer is reused for everyone who asks the same question. */
export const PLUS_CACHE_MS: Record<PlusFeature, number> = {
  price_search: 6 * 60 * 60 * 1000,
  stock_quotes: 15 * 60 * 1000,
  local_prices: 24 * 60 * 60 * 1000,
  city_costs: 7 * 24 * 60 * 60 * 1000,
  traffic: TRAFFIC_CACHE_MS,
};

export const plusLimitMessage = (feature: PlusFeature) =>
  `You've used today's ${PLUS_DAILY_LIMITS[feature]} live look-ups for this card. It refreshes again tomorrow.`;
