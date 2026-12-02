import { describe, expect, it } from 'vitest';
import { digestInput } from '@/lib/news-digest';
import {selectHeadlines,toggleNewsSource,type Headline} from '@/lib/news-feed';
describe('personalized news selection', () => {
  it('lets users exclude either publisher without replacing their choice',()=>{expect(toggleNewsSource(['BBC','The Guardian'],'BBC',false)).toEqual(['The Guardian']);expect(toggleNewsSource(['BBC','The Guardian'],'The Guardian',false)).toEqual(['BBC']);expect(toggleNewsSource(['BBC'],'BBC',false)).toEqual(['BBC']);});
  it('includes both selected publishers instead of letting a newer source crowd out the other',()=>{const make=(source:Headline['source'],i:number)=>({source,title:String(i),link:`https://${source}/${i}`,date:'2026-10-31'});const selected=selectHeadlines([Array.from({length:6},(_,i)=>make('BBC',i)),Array.from({length:6},(_,i)=>make('The Guardian',i))]);expect(selected.filter(i=>i.source==='BBC')).toHaveLength(3);expect(selected.filter(i=>i.source==='The Guardian')).toHaveLength(3);expect(selectHeadlines([[make('BBC',1)]])[0]?.source).toBe('BBC');});
  it('preserves the chosen category and publisher', () => {
    expect(digestInput.parse({ category: 'Technology', sources: ['BBC'], language: 'ar' })).toEqual({ category: 'Technology', sources: ['BBC'], language: 'ar' });
  });
  it('requires at least one selected source', () => {
    expect(digestInput.safeParse({ category: 'World', sources: [], language: 'en' }).success).toBe(false);
  });
});