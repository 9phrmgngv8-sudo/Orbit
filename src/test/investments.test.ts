import { describe, it, expect } from 'vitest';
import { classify, parseHoldings, mergeQuotes } from '@/lib/investments';
describe('investments', () => {
  it('classifies crypto, bonds, ETFs and stocks', () => {
    expect([classify('btc'), classify('US10Y'), classify('SPY'), classify('2222.SR')]).toEqual(['crypto', 'bond', 'etf', 'stock']);
  });
  it('parses unique holdings', () => { expect(parseHoldings('btc, ETH, btc,, AAPL')).toEqual(['BTC', 'ETH', 'AAPL']); });
  it('keeps old quotes when new ones are missing', () => {
    const old = [{ symbol: 'AAPL', type: 'stock' as const, price: 200, delayed: true }];
    const fresh = [{ symbol: 'BTC', type: 'crypto' as const, price: 70000, delayed: false }];
    expect(mergeQuotes(['BTC', 'AAPL'], old, fresh).map(q => q.price)).toEqual([70000, 200]);
  });
});
