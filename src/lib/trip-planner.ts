import { z } from 'zod';
const date = z.string().refine(s => s === '' || /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s)) && new Date(s).toISOString().slice(0,10) === s, 'Choose a valid date.');

export const tripPlatforms = ['WhatsApp', 'Instagram', 'TikTok', 'X', 'Facebook', 'Snapchat', 'YouTube', 'Bluesky', 'GitHub', 'Other'] as const;
export const shareKinds = ['free','split','percent'] as const;
export const airports: Record<string,{city:string;lat:number;lon:number}> = {
 DMM:{city:'Dammam',lat:26.47,lon:49.8},RUH:{city:'Riyadh',lat:24.96,lon:46.7},JED:{city:'Jeddah',lat:21.68,lon:39.16},MED:{city:'Madinah',lat:24.55,lon:39.7},BAH:{city:'Bahrain',lat:26.27,lon:50.63},DXB:{city:'Dubai',lat:25.25,lon:55.36},AUH:{city:'Abu Dhabi',lat:24.43,lon:54.65},DOH:{city:'Doha',lat:25.27,lon:51.61},KWI:{city:'Kuwait',lat:29.24,lon:47.97},MCT:{city:'Muscat',lat:23.59,lon:58.28},AMM:{city:'Amman',lat:31.72,lon:35.99},CAI:{city:'Cairo',lat:30.12,lon:31.41},IST:{city:'Istanbul',lat:41.28,lon:28.75},LHR:{city:'London',lat:51.47,lon:-0.45},CDG:{city:'Paris',lat:49.01,lon:2.55},FRA:{city:'Frankfurt',lat:50.04,lon:8.56},AMS:{city:'Amsterdam',lat:52.31,lon:4.76},MAD:{city:'Madrid',lat:40.49,lon:-3.57},FCO:{city:'Rome',lat:41.8,lon:12.24},ZRH:{city:'Zurich',lat:47.46,lon:8.55},GVA:{city:'Geneva',lat:46.24,lon:6.11},VIE:{city:'Vienna',lat:48.11,lon:16.57},JFK:{city:'New York',lat:40.64,lon:-73.78},LAX:{city:'Los Angeles',lat:33.94,lon:-118.41},ORD:{city:'Chicago',lat:41.98,lon:-87.9},YYZ:{city:'Toronto',lat:43.68,lon:-79.63},MEX:{city:'Mexico City',lat:19.44,lon:-99.07},GRU:{city:'São Paulo',lat:-23.43,lon:-46.47},BOM:{city:'Mumbai',lat:19.09,lon:72.87},DEL:{city:'Delhi',lat:28.56,lon:77.1},KHI:{city:'Karachi',lat:24.91,lon:67.16},CMB:{city:'Colombo',lat:7.18,lon:79.88},MLE:{city:'Malé',lat:4.19,lon:73.53},BKK:{city:'Bangkok',lat:13.69,lon:100.75},KUL:{city:'Kuala Lumpur',lat:2.75,lon:101.71},SIN:{city:'Singapore',lat:1.36,lon:103.99},CGK:{city:'Jakarta',lat:-6.13,lon:106.66},DPS:{city:'Bali',lat:-8.75,lon:115.17},HKG:{city:'Hong Kong',lat:22.31,lon:113.92},PEK:{city:'Beijing',lat:40.08,lon:116.58},ICN:{city:'Seoul',lat:37.46,lon:126.44},NRT:{city:'Tokyo',lat:35.77,lon:140.39},SYD:{city:'Sydney',lat:-33.95,lon:151.18},JNB:{city:'Johannesburg',lat:-26.14,lon:28.25},NBO:{city:'Nairobi',lat:-1.32,lon:36.93},CMN:{city:'Casablanca',lat:33.37,lon:-7.59},TBS:{city:'Tbilisi',lat:41.67,lon:44.95},BAK:{city:'Baku',lat:40.47,lon:50.05},
};
const iata = z.string().trim().toUpperCase().refine(c=>c in airports,'Choose a supported airport code.');
export const tripFlightSchema = z.object({ id:z.string().max(100), from:iata, to:iata, date, number:z.string().trim().max(12) }).refine(f=>f.from!==f.to,{message:'Departure and arrival airports must differ.'});
export const packingItemSchema = z.object({ id:z.string().max(100), title:z.string().trim().min(1).max(80), done:z.boolean() });
export type TripFlight = z.infer<typeof tripFlightSchema>;
export type PackingItem = z.infer<typeof packingItemSchema>;
export const tripPersonSchema = z.object({ id: z.string().max(100), name: z.string().trim().min(1).max(80), platform: z.enum(tripPlatforms), handle: z.string().trim().min(1).max(200), share: z.enum(shareKinds).optional(), percent: z.number().min(0).max(100).optional(), note: z.string().max(200).optional(), visibility: z.enum(['private','public']).optional() }).refine(p => !/^https?:/i.test(p.handle) || safeProfileUrl(p.handle) !== null, { message: 'Use a public HTTPS profile link.' });
export const tripStopSchema = z.object({ id: z.string().max(100), title: z.string().trim().min(1).max(120), date, time: z.string().refine(s=>s === '' || /^([01]\d|2[0-3]):[0-5]\d$/.test(s)), location: z.string().max(150), notes: z.string().max(500), done: z.boolean() });
const guideItems=(n:number)=>z.array(z.string().trim().min(1).max(160)).max(n);
export const tripGuideSchema = z.object({ places:guideItems(6), food:guideItems(4), scenic:guideItems(4), packing:guideItems(8), tip:z.string().max(240), generatedAt:z.string().max(40) });
export type TripGuide = z.infer<typeof tripGuideSchema>;
export const tripPlanSchema = z.object({ guide: tripGuideSchema.optional(), destination: z.string().max(100), start: date, end: date, notes: z.string().max(1000), people: z.array(tripPersonSchema).max(20), stops: z.array(tripStopSchema).max(100), flights: z.array(tripFlightSchema).max(20).optional(), packing: z.array(packingItemSchema).max(100).optional(), budget: z.number().min(0).max(10_000_000).optional(), currency: z.string().max(3).optional() }).superRefine((p,ctx)=>{
  if(p.start && p.end && p.end < p.start) ctx.addIssue({code:'custom',path:['end'],message:'Return date must be on or after departure.'});
  const pct=p.people.filter(x=>x.share==='percent').reduce((a,x)=>a+(x.percent??0),0);if(pct>100)ctx.addIssue({code:'custom',path:['people'],message:'Tagged percentages cannot exceed 100%.'});
  p.stops.forEach((s,i)=>{if(s.date && ((p.start && s.date < p.start) || (p.end && s.date > p.end))) ctx.addIssue({code:'custom',path:['stops',i,'date'],message:'Activity date must be within the trip dates.'});});
});
export type TripPlan = z.infer<typeof tripPlanSchema>;
export type TripPerson = z.infer<typeof tripPersonSchema>;
export type TripStop = z.infer<typeof tripStopSchema>;
export function emptyTrip(): TripPlan { return {destination:'',start:'',end:'',notes:'',people:[],stops:[]}; }
export function safeProfileUrl(value:string):string|null { try { const u = new URL(value); return u.protocol === 'https:' && !u.username && !u.password ? u.href : null; } catch { return null; } }
export function personLink(p:TripPerson):string|null {
  if(/^https?:/i.test(p.handle))return safeProfileUrl(p.handle);
  const handle=encodeURIComponent(p.handle.replace(/^@/,''));
  const bases:Partial<Record<TripPerson['platform'],string>>={Facebook:'https://www.facebook.com/',Snapchat:'https://www.snapchat.com/add/',Instagram:'https://www.instagram.com/',TikTok:'https://www.tiktok.com/@',X:'https://x.com/',YouTube:'https://www.youtube.com/@',Bluesky:'https://bsky.app/profile/',GitHub:'https://github.com/'};
  return bases[p.platform]?`${bases[p.platform]}${handle}`:null;
}
export function sortedStops(stops:TripStop[]):TripStop[] { return [...stops].sort((a,b)=>(a.date||'9999').localeCompare(b.date||'9999') || (a.time||'99:99').localeCompare(b.time||'99:99')); }
export function tripShareText(title:string,plan:TripPlan):string { return [title,plan.destination,plan.start?`${plan.start}${plan.end?` → ${plan.end}`:''}`:'',plan.notes,plan.people.length?'Traveling with:':'',...plan.people.map(p=>`${p.name} · ${p.platform} ${p.handle}${personLink(p)&&!p.handle.startsWith('https:')?` (${personLink(p)})`:''}${p.share?` — ${p.share==='free'?'free trip':p.share==='split'?'equal split':`${p.percent??0}%`}`:''}${p.note?` · ${p.note}`:''}`),...(plan.flights??[]).map(f=>`✈ ${f.from} → ${f.to}${f.date?` · ${f.date}`:''}${f.number?` · ${f.number}`:''}`),...sortedStops(plan.stops).map(s=>`${s.done?'✓ ':''}${[s.date,s.time,s.title,s.location].filter(Boolean).join(' · ')}${s.notes?`\n${s.notes}`:''}`)].filter(Boolean).join('\n'); }
const R=6371;
export function flightDistanceKm(from:string,to:string):number { const a=airports[from],b=airports[to];if(!a||!b)return 0;const r=(d:number)=>d*Math.PI/180;const h=Math.sin(r(b.lat-a.lat)/2)**2+Math.cos(r(a.lat))*Math.cos(r(b.lat))*Math.sin(r(b.lon-a.lon)/2)**2;return Math.round(2*R*Math.asin(Math.sqrt(h))); }
/** Rough block time: 800 km/h cruise plus 30 minutes for taxi, climb and descent. */
export function flightMinutes(km:number):number { return km?Math.round(km/800*60+30):0; }
/** Who pays what. Free = 0; percent = their %; split = equal share of what remains after percents, shared with the planner. */
export function costShares(plan:TripPlan):{id:string;name:string;label:string;amount:number}[] {
 const total=plan.budget??0;const tagged=plan.people.filter(p=>p.share);const pctSum=tagged.filter(p=>p.share==='percent').reduce((a,p)=>a+(p.percent??0),0);
 const splitters=tagged.filter(p=>p.share==='split').length;const rest=total*(100-pctSum)/100;const each=splitters?rest/(splitters+1):0;
 return tagged.map(p=>({id:p.id,name:p.name,label:p.share==='free'?'Free trip':p.share==='percent'?`${p.percent??0}%`:'Equal split',amount:Math.round((p.share==='free'?0:p.share==='percent'?total*(p.percent??0)/100:each)*100)/100}));
}
export function daysUntil(start:string,today=new Date()):number|null { if(!start)return null;const t=Date.UTC(today.getFullYear(),today.getMonth(),today.getDate());return Math.round((Date.parse(start)-t)/86400000); }
/** World-class invitation: only publicly marked companions; AI guide picks are labelled as suggestions. */
export function inviteText(title:string,plan:TripPlan,today=new Date()):string {
 const L:string[]=[];const sec=(h:string,items:string[])=>{if(items.length)L.push('',h,...items);};
 const dest=plan.destination||title;L.push(`🌍✨ YOU'RE INVITED: ${dest.toUpperCase()} ✨🌍`);if(title&&title!==dest)L.push(`“${title}”`);
 const d=daysUntil(plan.start,today);const nights=plan.start&&plan.end?Math.round((Date.parse(plan.end)-Date.parse(plan.start))/86400000):null;
 if(plan.start)L.push(`📅 ${plan.start}${plan.end?` → ${plan.end}`:''}${nights!==null?` · ${nights} night${nights===1?'':'s'}`:''}`);
 if(d!==null&&d>0)L.push(`⏳ Countdown: ${d} day${d===1?'':'s'} to takeoff!`);else if(d===0)L.push('⏳ We fly TODAY!');
 if(plan.notes)L.push('',`💬 ${plan.notes}`);
 const fl=plan.flights??[];if(fl.length){const km=fl.reduce((a,f)=>a+flightDistanceKm(f.from,f.to),0);const m=fl.reduce((a,f)=>a+flightMinutes(flightDistanceKm(f.from,f.to)),0);
  sec('🛫 THE ROUTE',fl.map(f=>{const k=flightDistanceKm(f.from,f.to),t=flightMinutes(k);return `✈️ ${airports[f.from]?.city??f.from} (${f.from}) → ${airports[f.to]?.city??f.to} (${f.to}) · ${k.toLocaleString('en-US')} km · ~${Math.floor(t/60)}h ${t%60}m${f.date?` · ${f.date}`:''}${f.number?` · ${f.number}`:''}`}));
  L.push(`📏 Total: ${km.toLocaleString('en-US')} km in the air (~${Math.floor(m/60)}h ${m%60}m, estimate) — that's ${(km/40075*100).toFixed(1)}% of the way around Earth 🌐`);}
 const people=plan.people.filter(p=>p.visibility==='public');sec('👯 THE CREW',people.map(p=>`• ${p.name} (${p.platform} ${p.handle})${p.share==='free'?' — on the house 🎁':''}`));
 sec('🗓️ THE PLAN',sortedStops(plan.stops).map(s=>`${s.done?'✅':'📍'} ${[s.date,s.time,s.title,s.location].filter(Boolean).join(' · ')}`));
 const g=plan.guide;if(g){sec('🏛️ MUST-SEE PLACES',g.places.map(x=>`• ${x}`));sec('🍽️ FAMOUS EATS',g.food.map(x=>`• ${x}`));sec('🏞️ SCENIC SPOTS',g.scenic.map(x=>`• ${x}`));}
 const pack=[...new Set([...(plan.packing??[]).map(p=>p.title),...(g?.packing??[])])];sec('🎒 PACKING LIST',pack.map(x=>`☐ ${x}`));
 if(g?.tip)L.push('',`💡 Insider tip: ${g.tip}`);
 if(g)L.push('','(Guide picks are AI suggestions — check opening hours before going.)');
 L.push('','Are you in? Reply with a ✈️ !','— Planned with Orbit 🪐 my-world-time.com');return L.join('\n');
}
export function publicShareText(title:string,plan:TripPlan):string { return inviteText(title,plan); }
/** Every outward share uses the same public-safe message and optional reply link. */
export function invitationShareText(title:string,plan:TripPlan,replyUrl?:string|null):string {
 const text=publicShareText(title,plan);
 return replyUrl?text.replace('Are you in? Reply with a ✈️ !',`Are you in? Tap to reply ✈️ I'm in · 🤔 Maybe · 🙏 Can't make it:\n👉 ${replyUrl}`):text;
}
export function socialShareUrl(platform:'WhatsApp'|'X'|'Facebook',text:string,url='https://my-world-time.com'):string { const t=encodeURIComponent(text);return platform==='WhatsApp'?`https://wa.me/?text=${t}`:platform==='X'?`https://x.com/intent/post?text=${encodeURIComponent(text.slice(0,250))}&url=${encodeURIComponent(url)}`:`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}&quote=${t}`; }
