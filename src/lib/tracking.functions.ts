import { resolveCity } from './city-search.server';
import {cityBudgetMetadata} from './city-costs';
import {removeDuplicateCommutes} from './dashboard-widgets';
import type {Widget} from './tracking';
import { tripPlanSchema } from './trip-planner';
import { weatherPayload, cityForecastDate } from './weather';
import { followerAccountSchema } from './followers';
import { quoteResultSchema } from './investments';
import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { widgetStyleSchema } from './widget-style';
import { widgetKinds } from './tracking';
import { trackerOptionsSchema, renewalSchema } from './online-trackers';
import { priceResultSchema } from './price-tracker';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
export const weather = createServerFn({method:'GET'}).inputValidator((data: {city:string})=>z.object({city:z.string().min(1).max(100)}).parse(data)).handler(async({data})=>{
 try {
 const place=await resolveCity(data.city);if(!place)throw new Error('Weather location unavailable');
 const res=await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&daily=temperature_2m_max,temperature_2m_min,weather_code,sunrise,sunset,precipitation_probability_max&timezone=auto&timeformat=unixtime&forecast_days=5`,{signal:AbortSignal.timeout(8000)});
 if(!res.ok) throw new Error('Weather provider unavailable'); const body=weatherPayload.parse(await res.json());
 return {...body,daily:{...body.daily,time:body.daily.time.map(time=>cityForecastDate(time,body.timezone))},place,source:'Open-Meteo',observedAt:new Date(body.current.time*1000).toISOString(),fetchedAt:new Date().toISOString()};
 } catch {throw new Error('Weather could not be checked. Try refreshing again shortly.');}
});
const schema=z.object({widgets:z.array(z.object({id:z.string().max(100),kind:z.enum(widgetKinds),subject:z.string().min(1).max(100),detail:z.string().max(200),date:z.string().optional(),alert:z.boolean(),category:z.string().optional(),sources:z.array(z.string()).optional(),calendarData:z.string().max(300000).optional(),style:widgetStyleSchema.optional(),theme:z.enum(['default','forest','ocean','warm']).optional(),size:z.enum(['standard','wide']).optional(),tasks:z.array(z.object({id:z.string(),title:z.string().min(1).max(150),due:z.string(),priority:z.enum(['low','normal','high']),done:z.boolean(),remind:z.boolean(),notified:z.boolean()})).max(200).optional(),budgets:z.array(z.object({city:z.string().max(100),amounts:z.array(z.number().min(0)).length(6),source:z.string().max(200),date:z.string(),...cityBudgetMetadata})).length(2).optional(),currency:z.enum(['USD','SAR','EUR','GBP','JPY','CNY','AED','INR','CAD','AUD','CHF','EGP','PKR','TRY']).optional(),tracker:trackerOptionsSchema.optional(),renewals:z.array(renewalSchema).max(200).optional(),prices:priceResultSchema.optional(),quotes:quoteResultSchema.optional(),trip:tripPlanSchema.optional(),followerAccounts:z.array(followerAccountSchema).max(6).optional()})).max(60),appearance:z.object({language:z.string().max(10),mode:z.enum(['light','dark','system']),background:z.enum(['default','forest','ocean','warm'])}).optional()});
export const getPreferences=createServerFn({method:'GET'}).middleware([requireSupabaseAuth]).handler(async({context})=>{const {data,error}=await context.supabase.from('dashboard_preferences').select('widgets,appearance').eq('user_id',context.userId).maybeSingle();if(error)throw error;return data?{...data,widgets:removeDuplicateCommutes(data.widgets as unknown as Widget[])}:null;});
export const savePreferences=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator((data)=>schema.parse(data)).handler(async({context,data})=>{const {error}=await context.supabase.from('dashboard_preferences').upsert({user_id:context.userId,widgets:removeDuplicateCommutes(data.widgets),...(data.appearance?{appearance:data.appearance}:{}),updated_at:new Date().toISOString()});if(error)throw error;return {saved:true};});
// City photo from Wikipedia's free page summary (Wikimedia Commons image); null when none exists.
export const cityPhoto=createServerFn({method:'GET'}).inputValidator((data:{city:string})=>z.object({city:z.string().trim().min(1).max(100)}).parse(data)).handler(async({data})=>(await summaryPhoto(data.city))??(await searchPhoto(data.city)));
async function summaryPhoto(city:string){const data={city};
 try{const r=await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(data.city.replaceAll(' ','_'))}`,{headers:{'User-Agent':'Orbit dashboard (city photos)'},signal:AbortSignal.timeout(6000)});if(!r.ok)return null;
 const b=await r.json() as {type?:string;title?:string;originalimage?:{source:string};thumbnail?:{source:string};content_urls?:{desktop?:{page?:string}}};if(b.type==='disambiguation')return null;const src=b.thumbnail?.source?.replace(/\/\d+px-/,'/960px-')??b.originalimage?.source;if(!src||!/^https:\/\/upload\.wikimedia\.org\//.test(src.replace('thumb.wikimedia.org','upload.wikimedia.org'))&&!src.startsWith('https://thumb.wikimedia.org/'))return null;return {src,fallback:b.thumbnail?.source??b.originalimage?.source??src,title:b.title??data.city,page:b.content_urls?.desktop?.page??null};}catch{return null;}
}
async function searchPhoto(city:string){try{const r=await fetch(`https://en.wikipedia.org/w/api.php?action=query&format=json&generator=search&gsrsearch=${encodeURIComponent(city)}&gsrlimit=3&prop=pageimages|info&inprop=url&piprop=thumbnail&pithumbsize=960`,{headers:{'User-Agent':'Orbit dashboard (city photos)'},signal:AbortSignal.timeout(6000)});if(!r.ok)return null;const b=await r.json() as {query?:{pages?:Record<string,{index?:number;title:string;fullurl?:string;thumbnail?:{source:string}}>}};const page=Object.values(b.query?.pages??{}).sort((a,c)=>(a.index??9)-(c.index??9)).find(p=>p.thumbnail?.source&&/^https:\/\/(upload|thumb)\.wikimedia\.org\//.test(p.thumbnail.source));if(!page?.thumbnail)return null;return {src:page.thumbnail.source,fallback:page.thumbnail.source,title:page.title,page:page.fullurl??null};}catch{return null;}}
