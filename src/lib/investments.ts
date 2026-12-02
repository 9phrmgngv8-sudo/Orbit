import { z } from 'zod';

export type AssetType = 'crypto' | 'stock' | 'etf' | 'bond';
export const CRYPTO: Record<string, string> = { BTC: 'bitcoin', ETH: 'ethereum', SOL: 'solana', XRP: 'ripple', BNB: 'binancecoin', DOGE: 'dogecoin', ADA: 'cardano', USDT: 'tether', USDC: 'usd-coin', TRX: 'tron', TON: 'the-open-network', AVAX: 'avalanche-2', LTC: 'litecoin', DOT: 'polkadot', LINK: 'chainlink' };
export const BONDS: Record<string, string> = { US10Y: 'US 10-year Treasury', US2Y: 'US 2-year Treasury', US30Y: 'US 30-year Treasury', DE10Y: 'Germany 10-year Bund', UK10Y: 'UK 10-year Gilt', JP10Y: 'Japan 10-year JGB', SA10Y: 'Saudi Arabia 10-year government bond', CN10Y: 'China 10-year government bond' };
export const ETFS = new Set(['SPY', 'QQQ', 'VOO', 'VTI', 'IVV', 'GLD', 'TLT', 'IWM', 'EEM', 'VEA', 'ARKK', 'KSA', 'SCHD', 'BND']);

export function classify(symbol: string): AssetType {
  const s = symbol.trim().toUpperCase();
  if (CRYPTO[s]) return 'crypto';
  if (BONDS[s]) return 'bond';
  if (ETFS.has(s)) return 'etf';
  return 'stock';
}
export function parseHoldings(detail: string) {
  return [...new Set(detail.split(',').map((x) => x.trim().toUpperCase()).filter((x) => /^[A-Z0-9.^-]{1,15}$/.test(x)))].slice(0, 15);
}

export const quoteSchema = z.object({
  symbol: z.string().min(1).max(60),
  name: z.string().max(200).optional(),
  type: z.enum(['crypto', 'stock', 'etf', 'bond', 'local']),
  price: z.number().finite(),
  currency: z.string().max(10).optional(),
  change: z.number().finite().optional(),
  store: z.string().max(120).optional(),
  url: z.string().url().max(2000).optional(),
  delayed: z.boolean(),
});
export type Quote = z.infer<typeof quoteSchema>;
export const quoteResultSchema = z.object({ items: z.array(quoteSchema).max(30), checkedAt: z.string() });
export type QuoteResult = z.infer<typeof quoteResultSchema>;

/** Merge new quotes over old ones by symbol, keeping the order of the user's list. */
export function mergeQuotes(order: string[], old: Quote[], fresh: Quote[]) {
  const map = new Map(old.map((q) => [q.symbol.toUpperCase(), q]));
  for (const q of fresh) map.set(q.symbol.toUpperCase(), q);
  return order.map((s) => map.get(s.toUpperCase())).filter((q): q is Quote => !!q);
}
