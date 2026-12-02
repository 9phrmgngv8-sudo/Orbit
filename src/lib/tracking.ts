import type { TripPlan } from './trip-planner';
import type { FollowerAccount } from './followers';
import type {Task,CityBudget} from './tasks';
import type { WidgetStyle } from './widget-style';
import type { TrackerOptions, Renewal } from './online-trackers';
import type { PriceResult } from './price-tracker';
import type { QuoteResult } from './investments';
export const widgetKinds = ['weather','clocks','atomic','markets','metals','countdown','flights','ships','traffic','holidays','news','calendar','gmail','tasks','costs','air','prayer','exchange','travel','renewals','price','invest','local','moon','sun','iss','launches','aurora','sky','uptime','followers','trip','timer'] as const;
export type WidgetKind = typeof widgetKinds[number];
export type Widget = { id: string; kind: WidgetKind; subject: string; detail: string; date?: string; alert: boolean; category?: string; sources?: string[]; calendarData?: string; style?: WidgetStyle; theme?: 'default'|'forest'|'ocean'|'warm'; size?: 'standard'|'wide'; tasks?: Task[]; budgets?: CityBudget[]; currency?: string; tracker?:TrackerOptions; renewals?:Renewal[]; prices?:PriceResult; quotes?:QuoteResult; followerAccounts?: FollowerAccount[]; trip?: TripPlan };
export const defaults: Widget[] = [
 {id:'air',kind:'air',subject:'Riyadh',detail:'Air quality & UV',alert:false},
 {id:'timer',kind:'timer',subject:'Timer & stopwatch',detail:'',alert:false},
 {id:'trip',kind:'trip',subject:'My next trip',detail:'',alert:false,style:'retro',trip:{destination:'',start:'',end:'',notes:'',people:[],stops:[]}},
 {id:'prayer',kind:'prayer',subject:'Riyadh',detail:'Daily prayer schedule',alert:false,tracker:{method:4,school:'0'}},
 {id:'exchange',kind:'exchange',subject:'Currency watch',detail:'Daily reference rate',alert:false,tracker:{base:'USD',quote:'EUR',targetDirection:'above'}},
 {id:'travel',kind:'travel',subject:'Riyadh',detail:'',alert:false,tracker:{country:'Saudi Arabia'}},
 {id:'renewals',kind:'renewals',subject:'Renewals & bills',detail:'Charges & expiry dates',alert:false,renewals:[]},
 {id:'invest',kind:'invest',subject:'My investments',detail:'BTC, ETH, SPY, AAPL, US10Y',alert:false},
 {id:'local',kind:'local',subject:'Riyadh',detail:'Milk 1L, Bread, Eggs 30 pack, Rice 5kg, Petrol 91 litre',alert:false},
 {id:'price',kind:'price',subject:'Sony WH-1000XM5',detail:'Price comparison',alert:true,tracker:{target:200}},
 {id:'weather',kind:'weather',subject:'Riyadh',detail:'Saudi Arabia',alert:false},
 {id:'markets',kind:'markets',subject:'My watchlist',detail:'AAPL, MSFT, NVDA',alert:false},
 {id:'clocks',kind:'clocks',subject:'World clock',detail:'Asia/Riyadh, Europe/London, America/New_York',alert:false},
 {id:'atomic',kind:'atomic',subject:'Atomic clock',detail:'UTC',alert:false},
 {id:'metals',kind:'metals',subject:'Precious metals',detail:'Gold & silver · USD / oz',alert:false},
 {id:'countdown',kind:'countdown',subject:'Next adventure',detail:'A little time away',date:'2026-12-20T09:00',alert:false},
 {id:'flights',kind:'flights',subject:'SV 123',detail:'Riyadh → London',alert:false},
 {id:'holidays',kind:'holidays',subject:'Upcoming holidays',detail:'Saudi Arabia',alert:false},
 {id:'ships',kind:'ships',subject:'MSC Isabella',detail:'Singapore → Jeddah',alert:false},
 {id:'news',kind:'news',subject:'The daily briefing',detail:'World headlines',category:'World',sources:['BBC','The Guardian'],alert:false},
 {id:'calendar',kind:'calendar',subject:'My calendar',detail:'Personal events',alert:false},
 {id:'gmail',kind:'gmail',subject:'My inbox',detail:'Gmail',alert:false},
 {id:'tasks',kind:'tasks',subject:'To-do list',detail:'My personal plans',alert:false,tasks:[]},
 {id:'costs',kind:'costs',subject:'City comparison',detail:'Monthly budget',alert:false},
 {id:'moon',kind:'moon',subject:'Moon phase',detail:'Tonight\'s moon',alert:false},
 {id:'iss',kind:'iss',subject:'Riyadh',detail:'Space station passes',alert:false},
 {id:'sun',kind:'sun',subject:'Riyadh',detail:'Sunrise & golden hour',alert:false},
 {id:'launches',kind:'launches',subject:'Rocket launches',detail:'Worldwide',alert:false},
 {id:'aurora',kind:'aurora',subject:'Northern lights',detail:'Solar storms & aurora',alert:false},
 {id:'sky',kind:'sky',subject:'Sky events',detail:'Meteors & eclipses',alert:false},
 {id:'uptime',kind:'uptime',subject:'Outage tracker',detail:'google.com, whatsapp.com, x.com, instagram.com, chatgpt.com',alert:false},
 {id:'traffic',kind:'traffic',subject:'My commute',detail:'Kingdom Centre, Riyadh → King Khalid International Airport',alert:false},
 {id:'followers',kind:'followers',subject:'My audience',detail:'Public follower counts',alert:false,style:'retro',followerAccounts:[]},
];
export const labels: Record<WidgetKind,string> = {weather:'Weather',clocks:'World clock',atomic:'Atomic clock',markets:'Stocks & indices',metals:'Gold & silver',countdown:'Countdown',flights:'Flight tracking',ships:'Ship tracking',traffic:'Traffic',holidays:'Holidays',news:'News headlines',calendar:'Calendar',gmail:'Gmail inbox',tasks:'To-do list',costs:'City comparison',air:'Air quality & UV',prayer:'Prayer times',exchange:'Currency exchange',travel:'Travel alerts',renewals:'Renewals & bills',price:'Price tracker',invest:'Investments',local:'Local prices',moon:'Moon phase',sun:'Sun & golden hour',iss:'Space station',launches:'Rocket launches',aurora:'Northern lights',sky:'Sky events',uptime:'Outage tracker',followers:'Followers & subscribers',trip:'Trip planner',timer:'Timer & stopwatch'};
export function countdown(date: string, now: number) { const remaining = Math.max(0,new Date(date).getTime()-now); return {days:Math.floor(remaining/86400000),hours:Math.floor(remaining/3600000)%24,minutes:Math.floor(remaining/60000)%60}; }
export function updateWidget(widgets: Widget[], updated: Widget) { return widgets.map(w=>w.id===updated.id?updated:w); }
