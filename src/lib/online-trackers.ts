import { z } from 'zod';
import { addMonths, addYears } from 'date-fns';

export const prayerMethods = [{id:4,name:'Umm Al-Qura · Makkah'},{id:3,name:'Muslim World League'},{id:2,name:'ISNA'},{id:5,name:'Egyptian General Authority'},{id:1,name:'University of Islamic Sciences · Karachi'},{id:7,name:'Institute of Geophysics · Tehran'}] as const;
export const trackerOptionsSchema = z.object({
 country:z.string().max(100).optional(), method:z.number().refine(n=>prayerMethods.some(m=>m.id===n)).optional(), school:z.enum(['0','1']).optional(),
 base:z.string().regex(/^[A-Z]{3}$/).optional(), quote:z.string().regex(/^[A-Z]{3}$/).optional(), target:z.number().positive().optional(), targetDirection:z.enum(['above','below']).optional(),
});
export type TrackerOptions = z.infer<typeof trackerOptionsSchema>;
export function targetReached(rate:number,target:number,direction:'above'|'below') {return Number.isFinite(rate)&&Number.isFinite(target)&&target>0&&(direction==='above'?rate>=target:rate<=target);}
export function uvLevel(value:number) {return value<3?'Low':value<6?'Moderate':value<8?'High':value<11?'Very high':'Extreme';}
export function aqiLevel(value:number) {return value<=50?'Good':value<=100?'Moderate':value<=150?'Unhealthy for sensitive groups':value<=200?'Unhealthy':value<=300?'Very unhealthy':'Hazardous';}
export const renewalSchema=z.object({id:z.string().max(100),title:z.string().min(1).max(150),due:z.string().refine(v=>Number.isFinite(Date.parse(v))),amount:z.number().min(0),currency:z.string().regex(/^[A-Z]{3}$/),repeat:z.enum(['once','monthly','yearly']).default('once'),type:z.enum(['bill','expiry']).default('bill'),done:z.boolean(),remind:z.boolean(),notified:z.boolean()});
export type Renewal=z.infer<typeof renewalSchema>;
export function dueRenewals(items:Renewal[],now:number){return items.filter(item=>!item.done&&item.remind&&!item.notified&&Date.parse(item.due)<=now);}
export function renewalOccurrences(item:Renewal,start:number,end:number){if(item.done)return [];const result:Date[]=[];const anchor=new Date(item.due);if(item.repeat==='once')return +anchor>=start&&+anchor<end?[anchor]:[];for(let n=0;n<2400;n++){const date=item.repeat==='monthly'?addMonths(anchor,n):addYears(anchor,n);if(+date>=end)break;if(+date>=start)result.push(date);}return result;}
export function completeRenewal(item:Renewal){if(item.repeat==='once')return {...item,done:true};const next=item.repeat==='monthly'?addMonths(new Date(item.due),1):addYears(new Date(item.due),1);return {...item,due:next.toISOString(),notified:false};}
export type PairSettings={base?:string|undefined;quote?:string|undefined;target?:number|undefined;targetDirection?:'above'|'below'|undefined};
export function flipPair<T extends PairSettings>(t:T|undefined):T{const c=(t??{}) as T;const target=c.target?Number((1/c.target).toPrecision(6)):undefined;return {...c,base:c.quote??'EUR',quote:c.base??'USD',target,targetDirection:c.target?(c.targetDirection==='below'?'above':'below'):c.targetDirection};}
