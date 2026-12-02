import {XMLParser} from 'fast-xml-parser';
import {newsCategories,selectHeadlines,type Headline,type NewsSource} from './news-feed';
type Category=typeof newsCategories[number];
const bbc={World:'world',Business:'business',Technology:'technology',Science:'science_and_environment',Sports:'sport'};
const guardian={World:'world',Business:'business',Technology:'technology',Science:'science',Sports:'sport'};
const feeds:Record<NewsSource,{url:(c:Category)=>string;hosts:string[]}>={
 'BBC':{url:c=>c==='Sports'?'https://feeds.bbci.co.uk/sport/rss.xml':`https://feeds.bbci.co.uk/news/${bbc[c]}/rss.xml`,hosts:['bbc.com','bbc.co.uk']},
 'The Guardian':{url:c=>`https://www.theguardian.com/${guardian[c]}/rss`,hosts:['theguardian.com']},
 'Sabq':{url:()=>'https://sabq.org/api/rss/articles',hosts:['sabq.org']},
 'Al Yaum':{url:()=>'https://www.alyaum.com/rssFeed/0',hosts:['alyaum.com']},
 'The Washington Post':{url:()=>'https://feeds.washingtonpost.com/rss/world',hosts:['washingtonpost.com']},
 'Asharq Al-Awsat':{url:()=>'https://aawsat.com/feed',hosts:['aawsat.com']},
 'Al Jazeera':{url:()=>'https://www.aljazeera.com/xml/rss/all.xml',hosts:['aljazeera.com']},
 'Global Times':{url:()=>'https://www.globaltimes.cn/rss/outbrain.xml',hosts:['globaltimes.cn']},
 'South China Morning Post':{url:()=>'https://www.scmp.com/rss/91/feed',hosts:['scmp.com']},
 'The Straits Times':{url:()=>'https://www.straitstimes.com/news/world/rss.xml',hosts:['straitstimes.com']},
 'Yonhap':{url:()=>'https://en.yna.co.kr/RSS/news.xml',hosts:['yna.co.kr']},
 'The Hindu':{url:()=>'https://www.thehindu.com/news/international/feeder/default.rss',hosts:['thehindu.com']},
 'The New York Times':{url:()=>'https://rss.nytimes.com/services/xml/rss/nyt/HomePage.xml',hosts:['nytimes.com']},
 'Le Monde':{url:()=>'https://www.lemonde.fr/rss/une.xml',hosts:['lemonde.fr']},
 'Der Spiegel':{url:()=>'https://www.spiegel.de/international/index.rss',hosts:['spiegel.de']},
};
const text=(v:unknown)=>typeof v==='string'?v.trim():typeof v==='object'&&v&&'#text' in v?String((v as {'#text':unknown})['#text']).trim():'';
export async function fetchSelectedHeadlines(data:{category:Category;sources:NewsSource[]}){
 const results=await Promise.all(data.sources.map(async source=>{const feed=feeds[source];
 try{const response=await fetch(feed.url(data.category),{headers:{'User-Agent':'Mozilla/5.0 OrbitDashboard'},signal:AbortSignal.timeout(8000)});if(!response.ok)throw new Error('Feed unavailable');const parsed=new XMLParser({ignoreAttributes:true,processEntities:true,htmlEntities:true}).parse(await response.text());const items=parsed?.rss?.channel?.item;const rows=Array.isArray(items)?items:items?[items]:[];
 const entries:Headline[]=rows.flatMap((item:{title?:unknown;link?:unknown;pubDate?:unknown})=>{const title=text(item.title),link=text(item.link),date=text(item.pubDate);if(!title||!link||!Number.isFinite(Date.parse(date)))return [];try{const url=new URL(link);if(url.protocol!=='https:'||!feed.hosts.some(h=>url.hostname===h||url.hostname.endsWith('.'+h)))return [];}catch{return [];}return [{title,link,date:new Date(date).toUTCString(),source}];}).sort((a,b)=>Date.parse(b.date)-Date.parse(a.date)).slice(0,6);
 return {source,items:entries,unavailable:entries.length===0};}catch{return {source,items:[],unavailable:true};}}));
 return {items:selectHeadlines(results.map(r=>r.items),8),unavailable:results.filter(r=>r.unavailable).map(r=>r.source),fetchedAt:new Date().toISOString()};
}
