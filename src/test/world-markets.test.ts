import { describe, expect, it } from 'vitest';
import { marketInfo, toggleSymbol } from '@/lib/world-markets';
describe('world markets',()=>{
 it('includes Tadawul, China, Korea and Singapore',()=>{for(const s of ['TASI','SHCOMP','KOSPI','STI'])expect(marketInfo(s)).toBeDefined();});
 it('toggles symbols in the watchlist',()=>{expect(toggleSymbol('AAPL, MSFT','TASI')).toBe('AAPL, MSFT, TASI');expect(toggleSymbol('AAPL, TASI','tasi'.toUpperCase())).toBe('AAPL');});
});
