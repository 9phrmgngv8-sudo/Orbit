export const newsCategories=['World','Business','Technology','Science','Sports'] as const;
export const newsSources=['BBC','The Guardian','Sabq','Al Yaum','The Washington Post','Asharq Al-Awsat','Al Jazeera','Global Times','South China Morning Post','The Straits Times','Yonhap','The Hindu','The New York Times','Le Monde','Der Spiegel'] as const;
export type NewsSource=typeof newsSources[number];
export const maxNewsSources=6;
export function toggleNewsSource(selected:readonly string[],source:NewsSource,checked:boolean){
 const supported=newsSources.filter(item=>selected.includes(item));
 if(checked)return supported.length>=maxNewsSources?supported:newsSources.filter(item=>item===source||supported.includes(item));
 return supported.length===1&&supported[0]===source?supported:supported.filter(item=>item!==source);
}
export type Headline={title:string;link:string;date:string;source:NewsSource};
export function selectHeadlines(groups:Headline[][],limit=6){const selected:Headline[]=[];const seen=new Set<string>();for(let row=0;row<limit;row++){for(const group of groups){const item=group[row];if(item&&!seen.has(item.link)){seen.add(item.link);selected.push(item);}if(selected.length===limit)return selected;}}return selected;}
