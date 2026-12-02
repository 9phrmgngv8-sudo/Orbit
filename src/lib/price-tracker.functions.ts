import { paidPlusCall, requirePlus } from './plus.server';
import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { priceOfferSchema, convertOffers, sortConverted, type PriceOffer } from './price-tracker';

const GATEWAY = 'https://connector-gateway.lovable.dev/firecrawl/v2';

// Signed-in only: each search uses paid web-reading credits.
export const searchProductPrices = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => z.object({ product: z.string().trim().min(2).max(120), currency: z.string().regex(/^[A-Z]{3}$/).default('USD'), city: z.string().trim().max(80).default('') }).parse(data))
  .handler(async ({ data, context }) => {
    await requirePlus(context as never);
    return paidPlusCall(context, 'price_search', JSON.stringify([data.product.toLowerCase(), data.currency, data.city.toLowerCase()]), async () => {
      const lovableKey = process.env['LOVABLE_API_KEY'];
      const firecrawlKey = process.env['FIRECRAWL_API_KEY'];
      if (!lovableKey || !firecrawlKey) return { offers: [] as PriceOffer[], checkedAt: new Date().toISOString(), error: 'Price search is not configured.' };
      try {
        const scrape = { onlyMainContent: true, formats: [{ type: 'json', prompt: `Extract the current selling price of "${data.product}" on this shop page. Return null price if the page is not a shop listing for this product.`, schema: { type: 'object', properties: { product: { type: 'string' }, price: { type: ['number', 'null'] }, currency: { type: 'string', description: 'ISO 4217 code' }, store: { type: 'string' } } } }] };
        const run = (query: string, limit: number) => fetch(`${GATEWAY}/search`, { method: 'POST', signal: AbortSignal.timeout(55000), headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${lovableKey}`, 'X-Connection-Api-Key': firecrawlKey }, body: JSON.stringify({ query, limit, ...(data.city ? { location: data.city } : {}), scrapeOptions: scrape }) });
        const base = data.city ? `${data.product} price ${data.city}` : `${data.product} price`;
        // Big marketplaces often rank below local shops, so check them separately too.
        const [res, extra] = await Promise.all([run(base, 8), run(`${data.product} price (site:amazon.sa OR site:amazon.ae OR site:amazon.com OR site:noon.com OR site:aliexpress.com OR site:temu.com)`, 4).catch(() => null)]);
        type Body = { data?: { web?: { url?: string; title?: string; json?: { product?: string; price?: number | null; currency?: string; store?: string } }[] } };
        if (!res.ok) {
          const t = await res.text();
          console.error(`Price search failed [${res.status}]: ${t}`);
          return { offers: [] as PriceOffer[], checkedAt: new Date().toISOString(), error: res.status === 402 || res.status === 403 ? 'Price search is out of credits right now.' : 'Price search is unavailable. Try again later.' };
        }
        const body = (await res.json()) as Body;
        const more = (extra?.ok ? await extra.json().catch(() => ({})) : {}) as Body;
        const offers: PriceOffer[] = [];
        for (const r of [...(body.data?.web ?? []), ...(more.data?.web ?? [])]) {
          const parsed = priceOfferSchema.safeParse({
            store: r.json?.store || (r.url ? new URL(r.url).hostname.replace(/^www\./, '') : ''),
            title: r.json?.product || r.title || data.product,
            url: r.url,
            price: r.json?.price ?? undefined,
            currency: r.json?.currency?.toUpperCase(),
          });
          if (parsed.success && !offers.some(o => o.store.toLowerCase() === parsed.data.store.toLowerCase())) offers.push(parsed.data);
          if (offers.length >= 12) break;
        }
        let rates: Record<string, number> = {};
        try {
          const rr = await fetch(`https://api.frankfurter.dev/v2/rates?base=${data.currency}`, { signal: AbortSignal.timeout(8000) });
          if (rr.ok) for (const x of (await rr.json()) as { quote: string; rate: number }[]) rates[x.quote] = x.rate;
        } catch { rates = {}; }
        const converted = sortConverted(convertOffers(offers, data.currency, rates));
        return { offers: converted, currency: data.currency, city: data.city || undefined, checkedAt: new Date().toISOString(), error: offers.length ? null : 'No shop prices found. Try a more specific product name.' };
      } catch (e) {
        console.error('Price search error', e);
        return { offers: [], checkedAt: new Date().toISOString(), error: 'Price search is unavailable. Try again later.' };
      }
    }, (message) => ({ offers: [] as PriceOffer[], checkedAt: new Date().toISOString(), error: message as string | null }));
  });
