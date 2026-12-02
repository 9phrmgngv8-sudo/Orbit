import {useState} from 'react';
import {Link} from '@tanstack/react-router';
import {ArrowLeft,Activity,Clock,Unplug} from 'lucide-react';
import {Button} from '@/components/ui/button';
import {trackerStatuses} from '@/lib/tracker-status';
import {labels} from '@/lib/tracking';

export function TrackerStatusDashboard(){
 const [filter,setFilter]=useState('All');
 const rows=trackerStatuses.filter(row=>filter==='All'||(filter==='One minute'?row.refreshMs===60_000:row.state==='Not connected'));
 return <main className="max-w-6xl space-y-8">
  <Button asChild variant="ghost"><Link to="/"><ArrowLeft size={16}/>Back to Orbit</Link></Button>
  <header className="space-y-3"><p className="text-primary text-sm font-semibold">ORBIT · DATA STATUS</p><h1 className="text-3xl font-semibold">Tracker frequency & accuracy</h1><p className="text-muted-foreground max-w-3xl">Refresh frequency is how often Orbit checks a source—not how often the source measures or publishes new data. No certified accuracy percentages are available.</p></header>
  <section className="grid grid-cols-1 sm:grid-cols-3 gap-6 border-y border-border py-6" aria-label="Feed summary">
   <div className="space-y-2"><Clock className="text-primary" size={20}/><strong className="block text-2xl">1 minute</strong><p className="text-muted-foreground text-sm">U.S. weather alerts and destination advisories</p></div>
   <div className="space-y-2"><Activity className="text-sky" size={20}/><strong className="block text-2xl">Daily rates</strong><p className="text-muted-foreground text-sm">Currency source · checked hourly</p></div>
   <div className="space-y-2"><Unplug className="text-gold" size={20}/><strong className="block text-2xl">6 disconnected</strong><p className="text-muted-foreground text-sm">Markets, metals, flights, ships, traffic, holidays</p></div>
  </section>
  <div className="flex flex-wrap gap-2" aria-label="Filter trackers">{['All','One minute','Not connected'].map(value=><Button key={value} variant={filter===value?'default':'outline'} aria-pressed={filter===value} onClick={()=>setFilter(value)}>{value}</Button>)}</div>
  <section aria-label="Tracker status list" className="divide-y divide-border">{rows.map(row=><article key={row.kind} className="grid grid-cols-1 md:grid-cols-[1fr_1fr_1.4fr] gap-5 py-6 text-sm">
   <div className="space-y-2"><h2 className="font-semibold text-base">{labels[row.kind]}</h2><p className="text-muted-foreground">{row.source}</p><span className={row.state==='Connected'?'text-primary':row.state==='Local'?'text-sky':'text-muted-foreground'}>{row.state}</span></div>
   <div className="space-y-2"><p className="font-semibold">Orbit checks</p><p>{row.refresh}</p><p className="text-muted-foreground">Source cadence: {row.cadence}</p></div>
   <div className="space-y-2"><p className="font-semibold">Accuracy & limitations</p><p className="text-muted-foreground leading-relaxed">{row.accuracy}</p></div>
  </article>)}</section>
  <footer className="text-sm text-muted-foreground border-t border-border pt-5">Intervals apply while the relevant widget is open. Sleeping tabs, lost connectivity and provider delays can postpone checks. Source issue times and fetch times are shown separately on connected widgets.</footer>
 </main>;
}