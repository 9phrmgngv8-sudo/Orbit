import { describe,it,expect } from 'vitest';
import { emptyTrip,personLink,sortedStops,tripPlanSchema,tripShareText } from '@/lib/trip-planner';
describe('trip planning rules',()=>{
 it('rejects returning before departure',()=>expect(tripPlanSchema.safeParse({...emptyTrip(),start:'2026-12-20',end:'2026-12-19'}).success).toBe(false));
 it('rejects activities outside the trip dates',()=>expect(tripPlanSchema.safeParse({...emptyTrip(),start:'2026-12-20',end:'2026-12-22',stops:[{id:'a',title:'Museum',date:'2026-12-23',time:'10:00',location:'Dubai',notes:'',done:false}]}).success).toBe(false));
 it('creates a social profile link for a tagged handle',()=>expect(personLink({id:'p',name:'Ali',platform:'Instagram',handle:'@ali'})).toBe('https://www.instagram.com/ali'));
 it('rejects unsafe profile links',()=>expect(personLink({id:'p',name:'Ali',platform:'Other',handle:'http://example.com'})).toBeNull());
 it('shares tagged people and their links without needing accounts',()=>expect(tripShareText('Dubai trip',{...emptyTrip(),people:[{id:'p',name:'Ali',platform:'Instagram',handle:'@ali'}]})).toContain('Ali · Instagram @ali (https://www.instagram.com/ali)'));
 it('orders itinerary activities chronologically',()=>{const base={title:'Stop',location:'',notes:'',done:false};expect(sortedStops([{...base,id:'late',date:'2026-12-21',time:'09:00'},{...base,id:'early',date:'2026-12-20',time:'11:00'}]).map(s=>s.id)).toEqual(['early','late']);});
});import { costShares,flightDistanceKm,flightMinutes,publicShareText } from '@/lib/trip-planner';
describe('trip extras',()=>{
 const ali={id:'a',name:'Ali',platform:'X' as const,handle:'@ali'};
 it('free trip companions pay nothing',()=>expect(costShares({...emptyTrip(),budget:1000,people:[{...ali,share:'free'}]})[0]?.amount).toBe(0));
 it('percent companions pay their percentage',()=>expect(costShares({...emptyTrip(),budget:1000,people:[{...ali,share:'percent',percent:30}]})[0]?.amount).toBe(300));
 it('50-50 split halves the budget with the planner',()=>expect(costShares({...emptyTrip(),budget:1000,people:[{...ali,share:'split'}]})[0]?.amount).toBe(500));
 it('rejects percentages above 100',()=>expect(tripPlanSchema.safeParse({...emptyTrip(),people:[{...ali,share:'percent',percent:60},{...ali,id:'b',share:'percent',percent:50}]}).success).toBe(false));
 it('measures Dammam to London around 4,900 km',()=>{const km=flightDistanceKm('DMM','LHR');expect(km).toBeGreaterThan(4800);expect(km).toBeLessThan(5100);expect(flightMinutes(800)).toBe(90);});
 it('public sharing omits privately tagged people',()=>expect(publicShareText('T',{...emptyTrip(),people:[{...ali,visibility:'private'}]})).not.toContain('Ali'));
});
import { inviteText, invitationShareText, socialShareUrl } from '@/lib/trip-planner';
it('invitation hides private companions and shows distance',()=>{const t=inviteText('Fun',{...emptyTrip(),destination:'Dubai',flights:[{id:'f',from:'RUH',to:'DXB',date:'',number:''}],people:[{id:'a',name:'Pub',platform:'X',handle:'@p',visibility:'public'},{id:'b',name:'Secret',platform:'X',handle:'@s'}]});expect(t).toContain('Pub');expect(t).not.toContain('Secret');expect(t).toMatch(/\d+ km/);});
it('all invitation shares include the reply link without exposing private tags',()=>{
 const url='https://my-world-time.com/trip/ABCDEFGHJKLM';
 const text=invitationShareText('Dubai trip',{...emptyTrip(),destination:'Dubai',people:[{id:'p',name:'Private friend',platform:'X',handle:'@private',visibility:'private'}]},url);
 expect(text).toContain(url);expect(text).not.toContain('@private');
 for(const platform of ['WhatsApp','X','Facebook'] as const) expect(decodeURIComponent(socialShareUrl(platform,text,url))).toContain(url);
});
