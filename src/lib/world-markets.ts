export type WorldMarket={symbol:string;name:string;country:string;region:'Middle East'|'Asia'|'Americas'|'Europe'};
export const worldMarkets:WorldMarket[]=[
 {symbol:'TASI',name:'Tadawul All Share',country:'Saudi Arabia',region:'Middle East'},
 {symbol:'NOMUC',name:'Nomu Parallel Market',country:'Saudi Arabia',region:'Middle East'},
 {symbol:'ADI',name:'ADX General',country:'UAE · Abu Dhabi',region:'Middle East'},
 {symbol:'DFMGI',name:'DFM General',country:'UAE · Dubai',region:'Middle East'},
 {symbol:'QSI',name:'QE Index',country:'Qatar',region:'Middle East'},
 {symbol:'EGX30',name:'EGX 30',country:'Egypt',region:'Middle East'},
 {symbol:'SHCOMP',name:'Shanghai Composite',country:'China',region:'Asia'},
 {symbol:'SZCOMP',name:'Shenzhen Component',country:'China',region:'Asia'},
 {symbol:'HSI',name:'Hang Seng',country:'Hong Kong',region:'Asia'},
 {symbol:'KOSPI',name:'KOSPI',country:'South Korea',region:'Asia'},
 {symbol:'STI',name:'Straits Times Index',country:'Singapore',region:'Asia'},
 {symbol:'N225',name:'Nikkei 225',country:'Japan',region:'Asia'},
 {symbol:'SENSEX',name:'BSE Sensex',country:'India',region:'Asia'},
 {symbol:'NIFTY50',name:'Nifty 50',country:'India',region:'Asia'},
 {symbol:'TAIEX',name:'TAIEX',country:'Taiwan',region:'Asia'},
 {symbol:'ASX200',name:'S&P/ASX 200',country:'Australia',region:'Asia'},
 {symbol:'SPX',name:'S&P 500',country:'United States',region:'Americas'},
 {symbol:'NDX',name:'Nasdaq 100',country:'United States',region:'Americas'},
 {symbol:'DJI',name:'Dow Jones',country:'United States',region:'Americas'},
 {symbol:'TSX',name:'S&P/TSX Composite',country:'Canada',region:'Americas'},
 {symbol:'IBOV',name:'Bovespa',country:'Brazil',region:'Americas'},
 {symbol:'FTSE',name:'FTSE 100',country:'United Kingdom',region:'Europe'},
 {symbol:'DAX',name:'DAX 40',country:'Germany',region:'Europe'},
 {symbol:'CAC40',name:'CAC 40',country:'France',region:'Europe'},
 {symbol:'SX5E',name:'Euro Stoxx 50',country:'Eurozone',region:'Europe'},
];
export const marketRegions=['Middle East','Asia','Americas','Europe'] as const;
export function parseSymbols(detail:string){return detail.split(',').map(s=>s.trim().toUpperCase()).filter(Boolean);}
export function toggleSymbol(detail:string,symbol:string){const list=parseSymbols(detail);return (list.includes(symbol)?list.filter(s=>s!==symbol):[...list,symbol]).slice(0,20).join(', ');}
export function marketInfo(symbol:string){return worldMarkets.find(m=>m.symbol===symbol.trim().toUpperCase());}
