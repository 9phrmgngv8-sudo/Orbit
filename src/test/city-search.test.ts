import { afterEach, describe, expect, it, vi } from 'vitest';
import { resolveCity } from '@/lib/city-search.server';
const place={name:'Jeddah',country:'Saudi Arabia',country_code:'SA',latitude:21.5,longitude:39.2,timezone:'Asia/Riyadh'};
afterEach(()=>vi.unstubAllGlobals());
describe('shared city resolution',()=>{
 it('resolves Arabic جدة through an English title when the location source has no match',async()=>{
  const fetcher=vi.fn().mockResolvedValueOnce(Response.json({})).mockResolvedValueOnce(Response.json({query:{pages:{one:{langlinks:[{'*':'Jeddah'}]}}}})).mockResolvedValueOnce(Response.json({results:[place]}));vi.stubGlobal('fetch',fetcher);
  expect(await resolveCity('جدة')).toEqual(place);expect(String(fetcher.mock.calls[2]?.[0])).toContain('name=Jeddah');
 });
 it('accepts City, Country without inventing coordinates',async()=>{
  vi.stubGlobal('fetch',vi.fn().mockResolvedValueOnce(Response.json({})).mockResolvedValueOnce(Response.json({results:[place]})));
  expect((await resolveCity('Jeddah, Saudi Arabia'))?.latitude).toBe(21.5);
 });
 it('returns no match instead of a default city',async()=>{
  vi.stubGlobal('fetch',vi.fn().mockResolvedValue(Response.json({})));
  expect(await resolveCity('Unknown place')).toBeNull();
 });
});