import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { trackerOptionsSchema } from './online-trackers';
import { resolveCity } from './city-search.server';

const citySchema=z.object({city:z.string().trim().min(1).max(100)});
async function json(url:string){const response=await fetch(url,{signal:AbortSignal.timeout(10000)});if(!response.ok)throw new Error('Provider unavailable');return response.json();}
async function locate(city:string){const place=await resolveCity(city);if(!place)throw new Error('City not found');return place;}

export const getAirQuality=createServerFn({method:'GET'}).inputValidator((data)=>citySchema.parse(data)).handler(async({data})=>{
 try{const place=await locate(data.city);const body=await json(`https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${place.latitude}&longitude=${place.longitude}&current=us_aqi,pm2_5,pm10&hourly=uv_index&timezone=auto&timeformat=unixtime&forecast_days=1`);
 const parsed=z.object({current:z.object({time:z.number(),us_aqi:z.number().nullable(),pm2_5:z.number().nullable(),pm10:z.number().nullable()}),hourly:z.object({time:z.array(z.number()),uv_index:z.array(z.number().nullable())})}).parse(body);
 const currentHour=Math.floor(Date.now()/3600000)*3600;const index=parsed.hourly.time.findIndex(t=>t>=currentHour);
 return {place,...parsed.current,uv:index>=0?parsed.hourly.uv_index[index]??null:null,uvAt:index>=0?parsed.hourly.time[index]??null:null,fetchedAt:new Date().toISOString(),error:null};
 }catch{return {error:'Air quality is unavailable for this city. Try again later.',place:null,time:null,us_aqi:null,pm2_5:null,pm10:null,uv:null,uvAt:null,fetchedAt:null};}
});
export const getPrayerTimes=createServerFn({method:'GET'}).inputValidator((data)=>citySchema.extend({method:trackerOptionsSchema.shape.method,school:trackerOptionsSchema.shape.school}).parse(data)).handler(async({data})=>{
 try{const place=await locate(data.city);const parts=new Intl.DateTimeFormat('en-GB',{timeZone:place.timezone,day:'2-digit',month:'2-digit',year:'numeric'}).format(new Date()).split('/');
 const body=await json(`https://api.aladhan.com/v1/timings/${parts.join('-')}?latitude=${place.latitude}&longitude=${place.longitude}&method=${data.method??4}&school=${data.school??'0'}`);
 const result=z.object({timings:z.record(z.string(),z.string()),date:z.object({readable:z.string(),gregorian:z.object({date:z.string()})}),meta:z.object({timezone:z.string(),method:z.object({name:z.string()})})}).parse(body.data);
 return {place,timings:result.timings,date:result.date.readable,timezone:result.meta.timezone,method:result.meta.method.name,fetchedAt:new Date().toISOString(),error:null};
 }catch{return {place:null,timings:null,date:null,timezone:null,method:null,fetchedAt:null,error:'Prayer times are unavailable. Check your city or try again later.'};}
});
export const getExchangeRate=createServerFn({method:'GET'}).inputValidator((data)=>z.object({base:z.string().regex(/^[A-Z]{3}$/),quote:z.string().regex(/^[A-Z]{3}$/)}).refine(v=>v.base!==v.quote,'Choose two different currencies').parse(data)).handler(async({data})=>{
 try{const result=z.array(z.object({date:z.string(),base:z.string(),quote:z.string(),rate:z.number().positive()})).parse(await json(`https://api.frankfurter.dev/v2/rates?base=${data.base}&quotes=${data.quote}`));const rate=result.find(r=>r.base===data.base&&r.quote===data.quote);if(!rate)throw new Error('No rate');return {...rate,fetchedAt:new Date().toISOString(),error:null};
 }catch{return {base:data.base,quote:data.quote,rate:null,date:null,fetchedAt:null,error:'This currency pair is unavailable from Frankfurter.'};}
});