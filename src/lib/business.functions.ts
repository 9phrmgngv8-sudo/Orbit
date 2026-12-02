import {createServerFn} from '@tanstack/react-start';
import {requireSupabaseAuth} from '@/integrations/supabase/auth-middleware';
import {z} from 'zod';
import {hasBusinessRole} from './business';

export const businessOverview=createServerFn({method:'POST'})
 .middleware([requireSupabaseAuth])
 .inputValidator(d=>z.object({environment:z.enum(['sandbox','live'])}).parse(d))
 .handler(async({context,data})=>{
  const roles=await context.supabase.from('user_roles').select('role').eq('user_id',context.userId);
  if(roles.error||!hasBusinessRole(roles.data??[]))throw new Error('This dashboard is restricted to the business owner.');
  const counts=await context.supabase.rpc('business_signup_counts');
  if(counts.error)throw new Error('Signup totals are unavailable.');
  const signups=z.object({total:z.number(),confirmed:z.number(),last30Days:z.number()}).parse(counts.data);
  const empty={signups,transactions:[] as {id:string;currency:string;total:string;at:string}[],hasMore:false,error:null as string|null};
  try{
   const {gatewayFetch}=await import('./paddle.server');
   const r=await gatewayFetch(data.environment,'/transactions?status=completed&per_page=50&order_by=created_at%5BDESC%5D');
   if(!r.ok){console.error('Business sales request failed',r.status);return {...empty,error:`Sales are unavailable (${r.status}).`};}
   const parsed=z.object({data:z.array(z.object({id:z.string(),currency_code:z.string(),created_at:z.string(),details:z.object({totals:z.object({total:z.string()})}),items:z.array(z.object({price:z.object({custom_data:z.unknown().optional(),import_meta:z.object({external_id:z.string().optional()}).nullable().optional()}).passthrough()}))})),meta:z.object({pagination:z.object({has_more:z.boolean().optional()}).optional()}).optional()}).parse(await r.json());
   const transactions=parsed.data.filter(t=>t.items.some(i=>i.price.import_meta?.external_id?.includes('plus'))).map(t=>({id:t.id,currency:t.currency_code,total:t.details.totals.total,at:t.created_at}));
   return {...empty,transactions,hasMore:parsed.meta?.pagination?.has_more??false};
  }catch{return {...empty,error:'Sales are unavailable. Check payment setup.'};}
 });