import {useState} from 'react';
import {useServerFn} from '@tanstack/react-start';
import {useQuery,useQueryClient} from '@tanstack/react-query';
import {CalendarDays,RefreshCw,Unplug} from 'lucide-react';
import {Button} from '@/components/ui/button';
import {useDashboardAccount} from '@/lib/dashboard-account';
import {parseCalendar,eventDate} from '@/lib/calendar';
import {calendarEventActive,allDayLastDate} from '@/lib/google-connections';
import {startGoogleConnection,finishGoogleConnection,readGoogleCalendar,disconnectGoogleConnection} from '@/lib/google-connections.functions';
import type {Widget} from '@/lib/tracking';
import {authorizeGooglePopup} from '@/integrations/lovable/google-popup';
import {RefreshStatus} from './refresh-status';
export function CalendarWidget({widget:w,now}:{widget:Widget;now:number}){
 const {signedIn,openSignIn}=useDashboardAccount();const queryClient=useQueryClient();const read=useServerFn(readGoogleCalendar),start=useServerFn(startGoogleConnection),finish=useServerFn(finishGoogleConnection),disconnect=useServerFn(disconnectGoogleConnection);
 const [busy,setBusy]=useState(false),[note,setNote]=useState<string|null>(null);
 const q=useQuery({queryKey:['google-calendar'],queryFn:()=>read(),enabled:signedIn,staleTime:60000,refetchInterval:60000,refetchIntervalInBackground:false,retry:false});
 async function connect(){if(!signedIn){openSignIn();return;}setBusy(true);setNote(null);
 try{await authorizeGooglePopup('google_calendar',()=>start({data:'google_calendar'}),code=>finish({data:{connectorId:'google_calendar',code}}));await q.refetch();setNote('Connected to Google Calendar.');}catch(e){setNote(e instanceof Error?e.message:'Could not connect Google Calendar.');}finally{setBusy(false);}}
 async function unlink(){setBusy(true);try{await disconnect({data:'google_calendar'});queryClient.removeQueries({queryKey:['google-calendar']});setNote('Google Calendar disconnected.');await q.refetch();}catch(e){setNote(e instanceof Error?e.message:'Could not disconnect.');}finally{setBusy(false);}}
 let imported:ReturnType<typeof parseCalendar>=[];try{if(w.calendarData)imported=parseCalendar(w.calendarData);}catch{}
 const connected=signedIn&&!!q.data?.connected;const rows=(connected?q.data?.events??[]:imported).filter(e=>calendarEventActive(e,now)).slice(0,8);
 return <><div className="tracker-title"><h2>{w.subject}</h2><Button variant="ghost" size="icon" title="Refresh calendar" aria-label="Refresh calendar" disabled={busy||q.isFetching} onClick={()=>{if(connected)void q.refetch();else setNote('Connect Google Calendar to receive automatic updates.');}}><RefreshCw size={14} className={q.isFetching?'animate-spin':''}/></Button></div>
 {connected&&<RefreshStatus fetching={q.isFetching} failed={q.isError||!!q.data?.error} updatedAt={q.dataUpdatedAt} readings={q.data?.events}/>}
 {!connected&&<Button variant="outline" size="sm" disabled={busy} onClick={()=>void connect()}><CalendarDays size={15}/>{busy?'Connecting…':q.data?.reconnectRequired?'Reconnect Google Calendar':'Connect Google Calendar'}</Button>}
 {q.data?.reconnectRequired&&<p className="tracker-note">Your Google Calendar access needs to be renewed.</p>}
 <div className="calendar-events">{rows.map((event,i)=><div key={i} className="calendar-event"><CalendarDays size={20}/><div><b>{event.title}</b><small>{eventDate(event)}{event.allDay&&allDayLastDate(event.end)!==event.start.slice(0,10)?` – ${allDayLastDate(event.end)}`:''} · {event.allDay?'All day':new Date(event.start).toLocaleTimeString(undefined,{hour:'2-digit',minute:'2-digit'})}{'calendar' in event?` · ${event.calendar}`:''}</small></div></div>)}{!rows.length&&<p className="feed-empty">{q.isFetching?'Loading your calendars…':connected?'No upcoming events in the next 30 days.':w.calendarData?'No upcoming events in your imported calendar.':'Google connection required. No file needed.'}</p>}</div>
 {(note||q.error||q.data?.error)&&<p className="tracker-note" role="status">{note??q.data?.error??(q.error instanceof Error?q.error.message:'Calendar unavailable.')}</p>}
 <div className="widget-foot"><span>{connected?`Google Calendar · ${q.data?.updatedAt?new Date(q.data.updatedAt).toLocaleTimeString(undefined,{hour:'2-digit',minute:'2-digit'}):'Update unavailable'}`:w.calendarData?'Imported snapshot':'Not connected'}</span>{connected&&<Button variant="ghost" size="icon" aria-label="Disconnect Google Calendar" title="Disconnect Google Calendar" disabled={busy} onClick={()=>void unlink()}><Unplug size={14}/></Button>}</div></>;
}