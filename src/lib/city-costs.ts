import {z} from 'zod';
export const cityCategories=['rent','utilities','groceries','transport','healthcare','other'] as const;
export const cityEvidenceSchema=z.object({category:z.enum(cityCategories),url:z.string().url().max(2000).refine(u=>u.startsWith('https://')),amount:z.number().positive().finite(),currency:z.string().regex(/^[A-Z]{3}$/),period:z.enum(['month','year']),published:z.string().regex(/^\d{4}-\d{2}-\d{2}$/),basis:z.literal('one-adult'),quote:z.string().min(10).max(600)});
export type CityEvidence=z.infer<typeof cityEvidenceSchema>;
export const cityBudgetMetadata={evidence:z.array(cityEvidenceSchema).max(36).optional(),covered:z.array(z.boolean()).length(6).optional(),basis:z.string().max(160).optional(),estimateCurrency:z.string().regex(/^[A-Z]{3}$/).optional()};
/** Rates are units of the source currency per one unit of the target currency. */
export function convertCityAmounts(amounts:number[],source:string,target:string,rates:Record<string,number>):number[]|null{
 const rate=source===target?1:rates[source];if(!rate||!Number.isFinite(rate)||rate<=0)return null;
 return amounts.map(a=>Math.round(a/rate*100)/100);
}
export function aggregateCityEvidence(evidence:CityEvidence[],target:string,rates:Record<string,number>,now:number){
 const fresh=evidence.filter(e=>{const date=Date.parse(`${e.published}T00:00:00Z`);return Number.isFinite(date)&&date<=now+86400000&&now-date<=548*86400000;});
 const used:CityEvidence[]=[];const covered:boolean[]=[];
 const amounts=cityCategories.map(category=>{
  const rows=fresh.filter(e=>e.category===category);const byHost=new Map<string,{value:number;e:CityEvidence}>();
  for(const e of rows){const converted=convertCityAmounts([e.amount/(e.period==='year'?12:1)],e.currency,target,rates);const value=converted?.[0];if(value===undefined)continue;const host=new URL(e.url).hostname.replace(/^www\./,'');if(!byHost.has(host))byHost.set(host,{value,e});}
  const values=[...byHost.values()].sort((a,b)=>a.value-b.value);covered.push(values.length>0);used.push(...values.map(v=>v.e));const middle=Math.floor(values.length/2);const upper=values[middle];const lower=values[middle-1];return upper?Math.round((values.length%2?upper.value:((lower?.value??upper.value)+upper.value)/2)*100)/100:0;
 });
 return {amounts,covered,evidence:used};
}
export function clearCityBudget<T extends {city:string;amounts:number[];source:string;date:string}>(budget:T,city:string){return {...budget,city,amounts:[0,0,0,0,0,0],source:'',date:'',covered:undefined,evidence:undefined,basis:undefined,estimateCurrency:undefined};}
export function comparableBudgets(budgets:{amounts:number[];covered?:boolean[]|undefined;city:string;source?:string;estimateCurrency?:string|undefined}[],currency?:string){
 if(budgets.length!==2||!budgets.every(b=>b.city.trim()&&b.amounts.length===6))return false;
 if(budgets.some(b=>b.source?.startsWith('Estimate from')&&(!b.covered||b.estimateCurrency!==currency)))return false;
 return budgets.every(b=>b.amounts.every((a,i)=>Number.isFinite(a)&&a>0&&b.covered?.[i]!==false));
}