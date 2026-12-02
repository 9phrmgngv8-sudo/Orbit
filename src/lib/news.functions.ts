import {createServerFn} from '@tanstack/react-start';
import {z} from 'zod';
import {newsCategories,newsSources} from './news-feed';
export {newsCategories,newsSources} from './news-feed';
export const getHeadlines=createServerFn({method:'GET'}).inputValidator((data)=>z.object({category:z.enum(newsCategories),sources:z.array(z.enum(newsSources)).min(1).max(6)}).parse(data)).handler(async({data})=>{
 const {fetchSelectedHeadlines}=await import('./news-feed.server');return fetchSelectedHeadlines(data);
});
