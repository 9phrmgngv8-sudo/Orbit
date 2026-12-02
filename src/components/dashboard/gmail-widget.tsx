import {useState} from 'react';
import {useServerFn} from '@tanstack/react-start';
import {useQuery,useQueryClient} from '@tanstack/react-query';
import {Mail,RefreshCw,Unplug,ArrowUpRight} from 'lucide-react';
import {Button} from '@/components/ui/button';
import {useDashboardAccount} from '@/lib/dashboard-account';
import {authorizeGooglePopup} from '@/integrations/lovable/google-popup';
import {startGoogleConnection,finishGoogleConnection,readGoogleInbox,disconnectGoogleConnection} from '@/lib/google-connections.functions';
import type {Widget} from '@/lib/tracking';
import {RefreshStatus} from './refresh-status';
export function GmailWidget({widget}:{widget:Widget}){
 const {signedIn,openSignIn}=useDashboardAccount();const queryClient=useQueryClient();const read=useServerFn(readGoogleInbox),start=useServerFn(startGoogleConnection),finish=useServerFn(finishGoogleConnection),disconnect=useServerFn(disconnectGoogleConnection);const [busy,setBusy]=useState(false),[note,setNote]=useState<string|null>(null);
 const q=useQuery({queryKey:['google-inbox'],queryFn:()=>read(),enabled:signedIn,staleTime:60000,refetchInterval:60000,refetchIntervalInBackground:false,retry:false});const connected=signedIn&&!!q.data?.connected;
 async function connect(){if(!signedIn){openSignIn();return;}setBusy(true);setNote(null);try{await authorizeGooglePopup('google_mail',()=>start({data:'google_mail'}),code=>finish({data:{connectorId:'google_mail',code}}));await q.refetch();setNote('Connected to Gmail.');}catch(e){setNote(e instanceof Error?e.message:'Could not connect Gmail.');}finally{setBusy(false);}}
 async function unlink(){setBusy(true);try{await disconnect({data:'google_mail'});queryClient.removeQueries({queryKey:['google-inbox']});await q.refetch();setNote('Gmail disconnected.');}catch(e){setNote(e instanceof Error?e.message:'Could not disconnect.');}finally{setBusy(false);}}
 return <><div className="tracker-title"><h2>{widget.subject}</h2><Button variant="ghost" size="icon" aria-label="Refresh inbox" title="Refresh inbox" disabled={busy||q.isFetching} onClick={()=>{if(connected)void q.refetch();else setNote('Connect Gmail to receive inbox updates.');}}><RefreshCw size={14} className={q.isFetching?'animate-spin':''}/></Button></div>
 {connected&&<RefreshStatus fetching={q.isFetching} failed={q.isError||!!q.data?.error} updatedAt={q.dataUpdatedAt} readings={q.data?.messages}/>}
 {!connected&&<Button variant="outline" size="sm" disabled={busy} onClick={()=>void connect()}><Mail size={15}/>{busy?'Connecting…':q.data?.reconnectRequired?'Reconnect Gmail':'Connect Gmail'}</Button>}
 {q.data?.reconnectRequired&&<p className="tracker-note">Your Gmail access needs to be renewed.</p>}
 <div className="news-list">{connected&&q.data?.messages.map(m=><a key={m.id} className="news-item" href={`https://mail.google.com/mail/u/?authuser=${encodeURIComponent(q.data.email??'')}#inbox/${encodeURIComponent(m.threadId)}`} target="_blank" rel="noopener noreferrer"><small>{m.from}<span>{m.date?new Date(m.date).toLocaleDateString():''}</span></small><b>{m.subject||'(No subject)'}</b><ArrowUpRight size={13}/></a>)}{(!connected||!q.data?.messages.length)&&<p className="feed-empty">{q.isFetching?'Loading inbox…':connected?'Your inbox is empty.':'Google connection required.'}</p>}</div>
 {(note||q.error||q.data?.error)&&<p role="status" className="tracker-note">{note??q.data?.error??(q.error instanceof Error?q.error.message:'Gmail unavailable.')}</p>}
 <div className="widget-foot"><span>{connected?`Gmail · ${q.data?.updatedAt?new Date(q.data.updatedAt).toLocaleTimeString(undefined,{hour:'2-digit',minute:'2-digit'}):'Update unavailable'}`:'Not connected'}</span>{connected&&<Button variant="ghost" size="icon" aria-label="Disconnect Gmail" title="Disconnect Gmail" disabled={busy} onClick={()=>void unlink()}><Unplug size={14}/></Button>}</div></>;
}