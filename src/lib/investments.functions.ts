import { paidPlusCall, requirePlus } from './plus.server';
import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import {aggregateCityEvidence,cityEvidenceSchema} from './city-costs';
import { marketInfo } from './world-markets';
import { CRYPTO, BONDS, classify, quoteSchema, type Quote } from './investments';

const GATEWAY = 'https://connector-gateway.lovable.dev/firecrawl/v2';
const symbols = z.array(z.string().trim().toUpperCase().regex(/^[A-Z0-9.^-]{1,15}$/)).max(15);

// Free public crypto prices (CoinGecko, ~1 minute fresh). No paid work, so no sign-in needed.
export const cryptoQuotes = createServerFn({ method: 'POST' })
  .inputValidator((d) => z.object({ symbols, currency: z.string().regex(/^[A-Z]{3}$/).default('USD') }).parse(d))
  .handler(async ({ data }) => {
    const list = data.symbols.filter((s) => CRYPTO[s]);
    if (!list.length) return { items: [] as Quote[], error: null as string | null };
    const vs = data.currency.toLowerCase();
    try {
      const r = await fetch(`https://api.coingecko.com/api/v3/simple/price?ids=${list.map((s) => CRYPTO[s]).join(',')}&vs_currencies=${vs}&include_24hr_change=true`, { signal: AbortSignal.timeout(8000), headers: { accept: 'application/json' } });
      if (!r.ok) { console.error(`CoinGecko [${r.status}]: ${await r.text()}`); return { items: [], error: r.status === 429 ? 'Crypto prices are busy. Try again in a minute.' : 'Crypto prices are unavailable right now.' }; }
      const body = (await r.json()) as Record<string, Record<string, number>>;
      const items: Quote[] = [];
      for (const s of list) {
        const row = body[CRYPTO[s]!];
        const p = quoteSchema.safeParse({ symbol: s, type: 'crypto', price: row?.[vs], currency: data.currency, change: row?.[`${vs}_24h_change`], delayed: false });
        if (p.success) items.push(p.data);
      }
      return { items, error: null };
    } catch (e) { console.error('CoinGecko error', e); return { items: [], error: 'Crypto prices are unavailable right now.' }; }
  });

type Hit = { url?: string; title?: string; markdown?:string; json?: Record<string, unknown> };
async function webSearch(query: string, prompt: string, schema: object, limit: number, location?: string, evidenceOnly=false) {
  const lovableKey = process.env['LOVABLE_API_KEY'];
  const key = process.env['FIRECRAWL_API_KEY'];
  if (!lovableKey || !key) throw new Error('not-configured');
  const res = await fetch(`${GATEWAY}/search`, { method: 'POST', signal: AbortSignal.timeout(55000), headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${lovableKey}`, 'X-Connection-Api-Key': key }, body: JSON.stringify({ query, limit, ...(location ? { location } : {}), scrapeOptions: { onlyMainContent: true, formats: [...(evidenceOnly?['markdown']:[]),{ type: 'json', prompt, schema }] } }) });
  if (!res.ok) { const t = await res.text(); console.error(`Web search failed [${res.status}]: ${t}`); throw new Error(res.status === 402 || res.status === 403 ? 'credits' : 'failed'); }
  return (((await res.json()) as { data?: { web?: Hit[] } }).data?.web ?? []);
}
const errText = (e: unknown) => (e instanceof Error && e.message === 'credits' ? 'Price reading is out of credits right now.' : e instanceof Error && e.message === 'not-configured' ? 'Price reading is not configured.' : 'Price reading is unavailable. Try again later.');
const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : undefined);

// Signed-in only: stocks, ETFs and bond yields are read from public quote pages (paid, delayed ~15-20 min).
export const delayedQuotes = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ symbols }).parse(d))
  .handler(async ({ data, context }) => {
    await requirePlus(context as never);
    return paidPlusCall(context, 'stock_quotes', JSON.stringify(data.symbols), async () => {
      const list = data.symbols.filter((s) => classify(s) !== 'crypto').slice(0, 8);
      const schema = { type: 'object', properties: { name: { type: 'string' }, price: { type: ['number', 'null'] }, currency: { type: 'string' }, change_percent: { type: ['number', 'null'] } } };
      let error: string | null = null;
      const items = (await Promise.all(list.map(async (s): Promise<Quote | null> => {
        const type = classify(s);
        const bond = type === 'bond';
        const index = marketInfo(s);
        try {
          const hits = await webSearch(bond ? `${BONDS[s]} yield today` : index ? `${index.name} index today` : `${s} ${type === 'etf' ? 'ETF' : 'stock'} price today`, bond ? `Extract the latest yield in percent for the ${BONDS[s]}. price = yield percent number.` : index ? `Extract the latest level (points) of the ${index.name} index and today's change percent. currency = local currency ISO code.` : `Extract the latest trading price of ticker ${s}, its full name, currency (ISO code) and today's change percent. Null price if not a quote page for ${s}.`, schema, 2);
          for (const h of hits) {
            const p = quoteSchema.safeParse({ symbol: s, name: bond ? BONDS[s] : index ? index.name : (h.json?.['name'] as string | undefined)?.slice(0, 200), type, price: num(h.json?.['price']), currency: bond ? '%' : (h.json?.['currency'] as string | undefined)?.toUpperCase().slice(0, 10), change: num(h.json?.['change_percent']), store: h.url ? new URL(h.url).hostname.replace(/^www\./, '') : undefined, url: h.url, delayed: true });
            if (p.success && p.data.price > 0) return p.data;
          }
        } catch (e) { error = errText(e); }
        return null;
      }))).filter((q): q is Quote => !!q);
      return { items, checkedAt: new Date().toISOString(), error: error ?? (list.length && !items.length ? 'No prices found. Check the symbols.' : null) };
    }, (message) => ({ items: [] as Quote[], checkedAt: new Date().toISOString(), error: message as string | null }));
  });

// Signed-in only: everyday goods and services prices in the user's city, read from local shop pages.
export const localPrices = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ city: z.string().trim().min(2).max(80), items: z.array(z.string().trim().min(2).max(60)).max(8) }).parse(d))
  .handler(async ({ data, context }) => {
    await requirePlus(context as never);
    return paidPlusCall(context, 'local_prices', JSON.stringify([data.city.toLowerCase(), data.items]), async () => {
      const schema = { type: 'object', properties: { price: { type: ['number', 'null'] }, currency: { type: 'string' }, store: { type: 'string' } } };
      let error: string | null = null;
      const items = (await Promise.all(data.items.map(async (item): Promise<Quote | null> => {
        try {
          const hits = await webSearch(`${item} price in ${data.city}`, `Extract the current price of "${item}" in ${data.city}, with currency ISO code and the shop or provider name. Null price if not shown.`, schema, 3, data.city);
          const found = hits.map((h) => quoteSchema.safeParse({ symbol: item, type: 'local', price: num(h.json?.['price']), currency: (h.json?.['currency'] as string | undefined)?.toUpperCase().slice(0, 10), store: (h.json?.['store'] as string | undefined)?.slice(0, 120) || (h.url ? new URL(h.url).hostname.replace(/^www\./, '') : undefined), url: h.url, delayed: true })).flatMap((p) => (p.success && p.data.price > 0 ? [p.data] : []));
          return found.sort((a, b) => a.price - b.price)[0] ?? null;
        } catch (e) { error = errText(e); return null; }
      }))).filter((q): q is Quote => !!q);
      return { items, checkedAt: new Date().toISOString(), error: error ?? (items.length ? null : 'No local prices found. Try more specific items.') };
    }, (message) => ({ items: [] as Quote[], checkedAt: new Date().toISOString(), error: message as string | null }));
  });

const cats = ['rent', 'utilities', 'groceries', 'transport', 'healthcare', 'other'] as const;
// Signed-in only: monthly cost-of-living estimates for two cities from public pages, converted to one currency.
export const cityCostEstimates = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ cities: z.array(z.string().trim().min(2).max(100)).length(2), currency: z.string().regex(/^[A-Z]{3}$/) }).parse(d))
  .handler(async ({ data, context }) => {
    await requirePlus(context as never);
    return paidPlusCall(context, 'city_costs', JSON.stringify([data.cities.map((c) => c.toLowerCase()), data.currency]), async () => {
      const schema = { type: 'object', properties: { evidence: {type:'array',items:{type:'object',properties:{category:{type:'string',enum:[...cats]},amount:{type:'number'},currency:{type:'string'},period:{type:'string',enum:['month','year']},published:{type:'string'},basis:{type:'string',enum:['one-adult']},quote:{type:'string'}}}}} };
      let rates: Record<string, number> = {};
      try { const rr = await fetch(`https://api.frankfurter.dev/v2/rates?base=${data.currency}`, { signal: AbortSignal.timeout(8000) }); if (rr.ok) for (const x of (await rr.json()) as { quote: string; rate: number }[]) rates[x.quote] = x.rate; } catch { rates = {}; }
      let error: string | null = null;
      const cities = await Promise.all(data.cities.map(async (city) => {
        try {
          const hits = await webSearch(`cost of living ${city} single adult one bedroom outside city centre monthly rent groceries utilities public transport dated -site:numbeo.com`, `Extract ONLY explicit dated evidence for ${city}. Compare ONE ADULT: one-bedroom rent outside city centre; utilities for that apartment; monthly grocery basket for one adult; public transport monthly pass; recurring monthly healthcare/insurance; other recurring spending excluding all preceding categories. Never infer grocery budgets from individual unit prices, substitute total living costs, family budgets, tourist spending, or fill missing categories. Preserve original ISO currency and actual billing period month/year (annual rent stays annual). Each evidence item needs category, amount, currency, period, published YYYY-MM-DD as printed on page (never today's date unless printed), basis one-adult, and a verbatim quote containing the price and basis. Return empty evidence for unsuitable or undated pages.`, schema, 3, undefined, true);
          const evidence=hits.flatMap(h=>{if(!h.url)return [];const rows=Array.isArray(h.json?.['evidence'])?h.json['evidence']:[];return rows.flatMap(row=>{const parsed=cityEvidenceSchema.safeParse({...((row&&typeof row==='object')?row:{}),url:h.url});const plain=(h.markdown??'').replace(/\s+/g,' ').toLowerCase();return parsed.success&&plain.includes(parsed.data.quote.replace(/\s+/g,' ').toLowerCase())?[parsed.data]:[];});});
          const result=aggregateCityEvidence(evidence,data.currency,rates,Date.now());
          if(!result.covered.some(Boolean))return null;
          return {city,...result,source:'Dated public sources',basis:'One adult · 1-bedroom outside centre · public transport',estimateCurrency:data.currency};
        } catch (e) { error = errText(e); }
        return null;
      }));
      return { cities, date: new Date().toISOString().slice(0, 10), error: error ?? (cities.every(c=>c?.covered.every(Boolean)) ? null : 'Incomplete published costs: missing categories are unknown, not zero. No full-city comparison until all categories are filled.') };
    }, (message) => ({ cities: [null, null], date: new Date().toISOString().slice(0, 10), error: message as string | null }));
  });

// Free spot prices for precious metals (gold-api.com, no key). Converted with Frankfurter when not USD.
const METALS = { XAU: 'Gold', XAG: 'Silver', XPT: 'Platinum', XPD: 'Palladium' } as const;
export const metalQuotes = createServerFn({ method: 'POST' })
  .inputValidator((d) => z.object({ currency: z.string().regex(/^[A-Z]{3}$/).default('USD') }).parse(d))
  .handler(async ({ data }) => {
    let rate = 1;
    if (data.currency !== 'USD') {
      try { const r = await fetch(`https://api.frankfurter.dev/v1/latest?base=USD&symbols=${data.currency}`, { signal: AbortSignal.timeout(8000) }); const j = (await r.json()) as { rates?: Record<string, number> }; rate = j.rates?.[data.currency] ?? NaN; } catch { rate = NaN; }
    }
    const cur = Number.isFinite(rate) ? data.currency : 'USD';
    if (!Number.isFinite(rate)) rate = 1;
    const items = (await Promise.all(Object.entries(METALS).map(async ([sym, name]) => {
      try {
        const r = await fetch(`https://api.gold-api.com/price/${sym}`, { signal: AbortSignal.timeout(8000), headers: { accept: 'application/json' } });
        if (!r.ok) return null;
        const j = (await r.json()) as { price?: number; updatedAt?: string };
        if (typeof j.price !== 'number' || !(j.price > 0)) return null;
        return { symbol: sym, name, price: j.price * rate, currency: cur, updatedAt: j.updatedAt ?? new Date().toISOString() };
      } catch { return null; }
    }))).filter((x): x is NonNullable<typeof x> => !!x);
    return { items, currency: cur, checkedAt: new Date().toISOString(), error: items.length ? null : 'Metal prices are unavailable right now.' };
  });
