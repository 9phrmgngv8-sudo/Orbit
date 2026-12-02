import { z } from 'zod';
import { geocodeUrl } from './weather';

const placeSchema=z.object({name:z.string(),country:z.string().default(''),country_code:z.string().default(''),latitude:z.number().min(-90).max(90),longitude:z.number().min(-180).max(180),timezone:z.string().default('UTC')});
async function find(name:string){
 const response=await fetch(geocodeUrl(name),{signal:AbortSignal.timeout(8000)});
 if(!response.ok)return null;
 const body=z.object({results:z.array(placeSchema).optional()}).parse(await response.json());
 return body.results?.[0]??null;
}
/** The same city resolution for weather, air, prayers and sky cards. */
export async function resolveCity(input:string){
 const name=input.trim();if(!name)return null;
 const direct=await find(name);if(direct)return direct;
 const city=name.split(/[,،]/)[0]?.trim()??name;
 if(city!==name){const partial=await find(city);if(partial)return partial;}
 if(!/[\u0600-\u06FF]/.test(city))return null;
 const response=await fetch(`https://ar.wikipedia.org/w/api.php?action=query&prop=langlinks&lllang=en&redirects=1&format=json&titles=${encodeURIComponent(city)}`,{signal:AbortSignal.timeout(6000),headers:{'User-Agent':'Orbit/1.0 (my-world-time.com)'}});
 if(!response.ok)return null;
 const body=await response.json() as {query?:{pages?:Record<string,{langlinks?:{'*':string}[]}>}};
 const english=Object.values(body.query?.pages??{})[0]?.langlinks?.[0]?.['*']?.split(',')[0]?.trim();
 return english?find(english):null;
}