import { GmailWidget } from './gmail-widget';
import { planFor } from '@/lib/plans';
import { TripWidget } from './trip-widget';
import { TimerWidget } from './timer-widget';
import { WeatherWidget } from './weather-widget';
import { FollowersWidget } from './followers-widget';
import { Users } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { Sun, CloudSun, Wind, Droplets, Plane, Ship, Navigation, Clock, TrendingUp, Gem, CalendarDays, Timer, MoreHorizontal, Newspaper, ListTodo, Building2, Tag, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { weather, cityPhoto } from '@/lib/tracking.functions';
import { countdown, type Widget } from '@/lib/tracking';
import { TasksWidget, CostWidget } from './personal-tools';
import { useAppearance } from '@/lib/appearance';
import { labels } from '@/lib/tracking';
import { NewsWidget } from './feed-widgets';
import { CalendarWidget } from './calendar-widget';
import { AtomicClock } from './atomic-clock';
import {AirWidget,PrayerWidget,ExchangeWidget} from './online-trackers';
import {RenewalsWidget} from './renewals-widget';
import {TravelWidget} from './travel-widget';
import {PriceWidget} from './price-widget';
import {TrafficWidget} from './traffic-widget';
import {InvestWidget,LocalPricesWidget} from './invest-widgets';
import {Coins,ShoppingBasket,Moon,Sunrise,Satellite,Rocket,Sparkles,Telescope,Activity} from 'lucide-react';
import {MoonWidget,SunWidget,IssWidget,LaunchesWidget,AuroraWidget,SkyWidget,UptimeWidget} from './space-widgets';
import {MetalsWidget} from './metals-widget';
import { UnavailableFeed } from './unavailable-feed';
import cityImage from '@/assets/riyadh-weather.jpg';
const icons={weather:CloudSun,clocks:Clock,atomic:Clock,markets:TrendingUp,metals:Gem,countdown:Timer,flights:Plane,ships:Ship,traffic:Navigation,holidays:CalendarDays,news:Newspaper,calendar:CalendarDays,gmail:Newspaper,tasks:ListTodo,costs:Building2,air:Wind,prayer:Sun,exchange:TrendingUp,travel:Plane,renewals:CalendarDays,price:Tag,invest:Coins,local:ShoppingBasket,moon:Moon,sun:Sunrise,iss:Satellite,launches:Rocket,aurora:Sparkles,sky:Telescope,uptime:Activity,followers:Users,trip:Plane,timer:Timer};
export function WidgetCard({widget:w,now,onEdit,onChange}:{widget:Widget;now:number;onEdit:()=>void;onChange:(w:Widget)=>void}){
 const {t:tr,appearance}=useAppearance();
 const Icon=icons[w.kind];const q=useQuery({queryKey:['weather',w.subject],queryFn:()=>weather({data:{city:w.subject}}),enabled:w.kind==='weather',staleTime:600000,refetchInterval:600000,refetchIntervalInBackground:false});
 const isRiyadh=w.subject.trim().toLowerCase()==='riyadh';const photo=useQuery({queryKey:['city-photo',w.subject],queryFn:()=>cityPhoto({data:{city:w.subject}}),enabled:w.kind==='weather'&&!isRiyadh,staleTime:86400000,retry:1});
 const t=w.date?countdown(w.date,now):null;

 return <article className={`widget widget-${w.kind} widget-theme-${w.theme??'default'} widget-style-${w.style??'modern'}`}><div className="widget-heading"><span className="widget-label"><Icon size={15}/>{tr(labels[w.kind])}{planFor(w.kind)==='Plus'&&<span className="plan-badge" title="Part of Orbit Plus">Plus</span>}</span><div className="widget-heading-actions">{w.kind==='weather'&&<Button variant="ghost" size="icon" aria-label="Refresh weather" title="Refresh weather" disabled={q.isFetching} onClick={()=>{void q.refetch();if(!isRiyadh)void photo.refetch();}}><RefreshCw size={14} className={q.isFetching?'animate-spin':''}/></Button>}<Button title={`Customize ${w.subject}`} aria-label={`Customize ${w.subject}`} variant="ghost" size="icon" onClick={onEdit}><MoreHorizontal/></Button></div></div>
 {w.kind==='timer'?<TimerWidget/>:w.kind==='trip'?<TripWidget widget={w} onChange={onChange}/>:w.kind==='moon'?<MoonWidget widget={w} now={now}/>:w.kind==='sun'?<SunWidget widget={w}/>:w.kind==='iss'?<IssWidget widget={w} now={now}/>:w.kind==='launches'?<LaunchesWidget widget={w} now={now}/>:w.kind==='aurora'?<AuroraWidget widget={w}/>:w.kind==='sky'?<SkyWidget widget={w} now={now}/>:w.kind==='uptime'?<UptimeWidget widget={w}/>:w.kind==='price'?<PriceWidget widget={w} onChange={onChange}/>:w.kind==='invest'?<InvestWidget widget={w} onChange={onChange}/>:w.kind==='local'?<LocalPricesWidget widget={w} onChange={onChange}/>:w.kind==='air'?<AirWidget widget={w}/>:w.kind==='prayer'?<PrayerWidget widget={w} now={now}/>:w.kind==='exchange'?<ExchangeWidget widget={w} onChange={onChange}/>:w.kind==='travel'?<TravelWidget widget={w}/>:w.kind==='renewals'?<RenewalsWidget widget={w} now={now} onChange={onChange}/>:w.kind==='atomic'?<AtomicClock widget={w}/>:w.kind==='tasks'?<TasksWidget widget={w} now={now} onChange={onChange}/>:w.kind==='costs'?<CostWidget widget={w} onChange={onChange}/>:w.kind==='news'?<NewsWidget widget={w} onChange={onChange}/>:w.kind==='gmail'?<GmailWidget widget={w}/>:w.kind==='calendar'?<CalendarWidget widget={w} now={now}/>:w.kind==='followers'?<FollowersWidget widget={w} onEdit={onEdit}/>:w.kind==='weather'?<WeatherWidget widget={w}/>: 
 w.kind==='traffic'?<TrafficWidget widget={w}/>:w.kind==='markets'?<InvestWidget widget={w} onChange={onChange}/>:
 w.kind==='clocks'?<><h2>{w.subject}</h2><div className="clock-list">{w.detail.split(',').map((zone,i)=>{let formatted='Invalid zone',city=zone.trim().split('/').pop()?.replaceAll('_',' ');try{formatted=new Intl.DateTimeFormat(appearance.language,{timeZone:zone.trim(),hour:'2-digit',minute:'2-digit',hour12:false,second:'2-digit'}).format(now);}catch{}return <div className="clock-row" key={zone}><div className="clock-face"><Clock size={34}/></div><div><b>{city}</b><small>{i===0?'Local time':zone.trim().split('/')[0]}</small></div><strong>{formatted}<small>{i===0?'YOUR TIME':'TODAY'}</small></strong></div>;})}</div></>:
 w.kind==='metals'?<MetalsWidget widget={w}/>:
 w.kind==='countdown'?<><div className="countdown-symbol"><Timer size={27}/></div><h2>{w.subject}</h2><p className="muted-small">{w.detail}</p><div className="countdown-numbers">{[t?.days??0,t?.hours??0,t?.minutes??0].map((n,i)=><div key={i}><strong>{String(n).padStart(2,'0')}</strong><span>{['DAYS','HOURS','MINS'][i]}</span></div>)}</div><div className="countdown-date"><CalendarDays size={14}/>{w.date?new Date(w.date).toLocaleDateString(appearance.language,{month:'long',day:'numeric',year:'numeric'}):'Choose a date'}</div></>:
 <UnavailableFeed widget={w}/>}
 {w.alert&&w.kind!=='exchange'&&w.kind!=='price'&&w.kind!=='invest'&&w.kind!=='local'&&<div className="pending-alert">Reminder enabled while Orbit is open</div>}
 </article>;
}

