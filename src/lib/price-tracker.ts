import { z } from 'zod';

export const priceOfferSchema = z.object({
  store: z.string().min(1).max(120),
  title: z.string().min(1).max(300),
  url: z.string().url().max(2000).refine((u) => /^https?:\/\//.test(u)),
  price: z.number().positive().finite(),
  currency: z.string().regex(/^[A-Z]{3}$/),
  converted: z.number().positive().finite().optional(),
});
export type PriceOffer = z.infer<typeof priceOfferSchema>;
export const priceResultSchema = z.object({ offers: z.array(priceOfferSchema).max(12), checkedAt: z.string(), currency: z.string().optional(), city: z.string().optional() });
export type PriceResult = z.infer<typeof priceResultSchema>;

/** Cheapest first; offers in other currencies are kept but never compared against the main currency. */
export function sortOffers(offers: PriceOffer[]) {
  return [...offers].sort((a, b) => a.currency.localeCompare(b.currency) || a.price - b.price);
}
export function mainCurrency(offers: PriceOffer[]) {
  const counts = new Map<string, number>();
  for (const o of offers) counts.set(o.currency, (counts.get(o.currency) ?? 0) + 1);
  return [...counts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
}
export function cheapestOffer(offers: PriceOffer[]) {
  const cur = mainCurrency(offers);
  return offers.filter((o) => o.currency === cur).sort((a, b) => a.price - b.price)[0] ?? null;
}
/** Target alert: fires when the best price is at or below the target. */
export function belowTarget(price: number | null | undefined, target: number | undefined) {
  return price != null && target != null && target > 0 && price <= target;
}

/** Convert using rates quoted as 1 target = rate[x] units of x. */
export function convertOffers(offers: PriceOffer[], target: string, rates: Record<string, number>): PriceOffer[] {
  return offers.map((o) => {
    if (o.currency === target) return { ...o, converted: o.price };
    const r = rates[o.currency];
    return r && r > 0 ? { ...o, converted: Math.round((o.price / r) * 100) / 100 } : { ...o, converted: undefined };
  });
}
/** Lowest to highest in the chosen currency; offers that couldn't be converted go last. */
export function sortConverted(offers: PriceOffer[]) {
  return [...offers].sort((a, b) => (a.converted ?? Infinity) - (b.converted ?? Infinity));
}
