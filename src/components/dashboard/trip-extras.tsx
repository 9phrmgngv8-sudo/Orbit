import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { publishTripInvite, getTripReplies } from '@/lib/trip-rsvp.functions';
import { useDashboardAccount } from '@/lib/dashboard-account';
import { inviteUrl } from '@/lib/trip-rsvp';
import { Sparkles, Plane, Plus, Trash2, Wallet, Luggage, Check, Timer } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { geoEqualEarth, geoPath } from 'd3-geo';
import { feature } from 'topojson-client';
import type { Topology, GeometryCollection } from 'topojson-specification';
import landTopo from 'world-atlas/land-110m.json';
import { useServerFn } from '@tanstack/react-start';
import { generateTripGuide } from '@/lib/trip-guide.functions';
import { airports, costShares, daysUntil, flightDistanceKm, flightMinutes, invitationShareText, socialShareUrl, type TripPlan, type TripFlight } from '@/lib/trip-planner';

const codes = Object.keys(airports).sort();
const W = 360, H = 190;
const projection = geoEqualEarth().fitSize([W, H], { type: 'Sphere' });
const path = geoPath(projection);
const land = path(feature(landTopo as unknown as Topology, (landTopo as unknown as Topology).objects['land'] as GeometryCollection)) ?? '';
const sphere = path({ type: 'Sphere' }) ?? '';
const pos = (c: string) => { const a = airports[c] ?? { lat: 0, lon: 0 }; return projection([a.lon, a.lat]) ?? [0, 0]; };

function FlightMap({ flights }: { flights: TripFlight[] }) {
  if (!flights.length) return null;
  const pts = [...new Set(flights.flatMap(f => [f.from, f.to]))];
  return <svg className="trip-map" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`World map of ${flights.length} flights`}>
    <path d={sphere} className="trip-map-sea" />
    <path d={land} className="trip-map-land" />
    {flights.map(f => { const a = airports[f.from], b = airports[f.to]; if (!a || !b) return null; return <path key={f.id} className="trip-map-arc" d={path({ type: 'LineString', coordinates: [[a.lon, a.lat], [b.lon, b.lat]] }) ?? ''} />; })}
    {pts.map(c => { const [x, y] = pos(c); return <g key={c}><circle cx={x} cy={y} r="2.6" className="trip-map-dot" /><text x={x + 3.5} y={y - 3} className="trip-map-label">{c}</text></g>; })}
  </svg>;
}

export function TripExtras({ plan, title, widgetId, save, setNote }: { plan: TripPlan; widgetId: string; title: string; save: (p: TripPlan) => boolean; setNote: (s: string) => void }) {
  const [flight, setFlight] = useState<TripFlight | null>(null);
  const [item, setItem] = useState('');
  const [budget, setBudget] = useState<string | null>(null);
  const [guideBusy, setGuideBusy] = useState(false);
  const makeGuide = useServerFn(generateTripGuide);
  async function createGuide() { if (!plan.destination.trim()) { setNote('Add a destination first.'); return; } setGuideBusy(true); try { const nights = plan.start && plan.end ? Math.round((Date.parse(plan.end) - Date.parse(plan.start)) / 86400000) : null; const month = plan.start ? new Date(plan.start).toLocaleString('en-US', { month: 'long', timeZone: 'UTC' }) : ''; const guide = await makeGuide({ data: { destination: plan.destination, nights, month } }); if (save({ ...plan, guide })) setNote('Trip guide added to your invitation ✨'); } catch (e) { setNote(e instanceof Error && /unauthor/i.test(e.message) ? 'Sign in to create a trip guide.' : 'The guide could not be created. Try again.'); } finally { setGuideBusy(false); } }
  const flights = plan.flights ?? [], packing = plan.packing ?? [], shares = costShares(plan), cur = plan.currency || 'SAR';
  const days = daysUntil(plan.start);
  const totalKm = flights.reduce((a, f) => a + flightDistanceKm(f.from, f.to), 0);
  const fmt = (n: number) => `${n.toLocaleString(undefined, { maximumFractionDigits: 2 })} ${cur}`;
  const { signedIn, openSignIn } = useDashboardAccount();
  const qc = useQueryClient();
  const publish = useServerFn(publishTripInvite), loadReplies = useServerFn(getTripReplies);
  const replies = useQuery({ queryKey: ['trip-replies', widgetId], queryFn: () => loadReplies({ data: { widgetId } }), enabled: signedIn, refetchInterval: 60000, refetchIntervalInBackground: false });
  const [linkBusy, setLinkBusy] = useState(false);
  const replyUrl = replies.data?.code ? inviteUrl(replies.data.code) : null;
  async function makeLink() { if (!signedIn) { openSignIn(); return; } setLinkBusy(true); try { await publish({ data: { widgetId, title, plan } }); await qc.invalidateQueries({ queryKey: ['trip-replies', widgetId] }); setNote('Reply link ready — it is now in your invitation.'); } catch { setNote('Could not create the reply link. Try again.'); } finally { setLinkBusy(false); } }
  const text = invitationShareText(title, plan, replyUrl);
  const counts: Record<'going' | 'maybe' | 'no', number> = { going: 0, maybe: 0, no: 0 }; (replies.data?.replies ?? []).forEach(r => { counts[r.response] = (counts[r.response] ?? 0) + 1; });
  async function nativeShare() { try { if (navigator.share) { await navigator.share({ title, text }); } else { await navigator.clipboard.writeText(text); setNote('Copied. Paste it into Instagram, TikTok or Snapchat.'); } } catch (e) { if (!(e instanceof Error && e.name === 'AbortError')) setNote('Sharing unavailable on this device.'); } }
  return <>
    {days !== null && <div className="trip-countdown"><Timer size={14} />{days > 0 ? `${days} day${days === 1 ? '' : 's'} until departure` : days === 0 ? 'Departure is today' : 'Trip started or finished'}</div>}
    <div className="trip-section-heading"><b><Plane size={14} />Flights</b><Button variant="ghost" size="icon" aria-label="Add flight" title="Add flight" disabled={flights.length >= 20} onClick={() => setFlight({ id: crypto.randomUUID(), from: 'DMM', to: 'DXB', date: plan.start, number: '' })}><Plus size={16} /></Button></div>
    <FlightMap flights={flights} />
    {flights.map(f => { const km = flightDistanceKm(f.from, f.to), m = flightMinutes(km); return <div className="trip-person" key={f.id}><div><b>{f.from} → {f.to}{f.number && ` · ${f.number}`}</b><small>{airports[f.from]?.city} → {airports[f.to]?.city} · {km.toLocaleString()} km · ~{Math.floor(m / 60)}h {m % 60}m{f.date && ` · ${f.date}`}</small></div><Button variant="ghost" size="icon" aria-label={`Remove flight ${f.from} to ${f.to}`} title="Remove flight" onClick={() => save({ ...plan, flights: flights.filter(x => x.id !== f.id) })}><Trash2 size={14} /></Button></div>; })}
    {flights.length > 1 && <p className="muted-small">Total {totalKm.toLocaleString()} km · times are estimates, not schedules</p>}
    {!flights.length && !flight && <p className="muted-small">No flights yet</p>}
    {flight && <form className="trip-form" onSubmit={e => { e.preventDefault(); if (save({ ...plan, flights: [...flights, flight] })) setFlight(null); }}>
      <div className="grid grid-cols-2 gap-2"><label className="field">From<select className="native-select" value={flight.from} onChange={e => setFlight({ ...flight, from: e.target.value })}>{codes.map(c => <option key={c} value={c}>{c} · {airports[c]?.city}</option>)}</select></label><label className="field">To<select className="native-select" value={flight.to} onChange={e => setFlight({ ...flight, to: e.target.value })}>{codes.map(c => <option key={c} value={c}>{c} · {airports[c]?.city}</option>)}</select></label></div>
      <div className="grid grid-cols-2 gap-2"><label className="field">Flight date<Input type="date" value={flight.date} onChange={e => setFlight({ ...flight, date: e.target.value })} /></label><label className="field">Flight number<Input maxLength={12} placeholder="SV 123" value={flight.number} onChange={e => setFlight({ ...flight, number: e.target.value })} /></label></div>
      <div className="flex gap-2"><Button size="sm">Add flight</Button><Button type="button" size="sm" variant="ghost" onClick={() => setFlight(null)}>Cancel</Button></div></form>}
    <div className="trip-section-heading"><b><Wallet size={14} />Shared costs</b><Button variant="ghost" size="sm" onClick={() => setBudget(String(plan.budget ?? ''))}>{plan.budget ? fmt(plan.budget) : 'Set budget'}</Button></div>
    {budget !== null && <form className="trip-form" onSubmit={e => { e.preventDefault(); const n = Number(budget); if (save({ ...plan, budget: Number.isFinite(n) && n >= 0 ? n : 0, currency: cur })) setBudget(null); }}><div className="grid grid-cols-2 gap-2"><label className="field">Trip budget<Input type="number" min={0} step="0.01" value={budget} onChange={e => setBudget(e.target.value)} /></label><label className="field">Currency<select className="native-select" value={cur} onChange={e => save({ ...plan, currency: e.target.value })}>{['SAR', 'USD', 'EUR', 'GBP', 'AED'].map(c => <option key={c}>{c}</option>)}</select></label></div><div className="flex gap-2"><Button size="sm">Save budget</Button><Button type="button" size="sm" variant="ghost" onClick={() => setBudget(null)}>Cancel</Button></div></form>}
    {shares.map(s => <div className="trip-person" key={s.id}><div><b>{s.name}</b><small>{s.label}</small></div><b>{fmt(s.amount)}</b></div>)}
    {!shares.length && <p className="muted-small">Tag a companion with a free trip, 50/50 or a percentage</p>}
    {plan.budget ? <p className="muted-small">You pay {fmt(Math.max(0, plan.budget - shares.reduce((a, s) => a + s.amount, 0)))}</p> : null}
    <div className="trip-section-heading"><b><Luggage size={14} />Packing list</b><span className="muted-small">{packing.filter(p => p.done).length}/{packing.length}</span></div>
    {packing.map(p => <div className="trip-person" key={p.id}><Button variant="outline" size="icon" aria-pressed={p.done} aria-label={`Packed ${p.title}`} onClick={() => save({ ...plan, packing: packing.map(x => x.id === p.id ? { ...x, done: !x.done } : x) })}>{p.done && <Check size={14} />}</Button><div><b className={p.done ? 'line-through opacity-60' : ''}>{p.title}</b></div><Button variant="ghost" size="icon" aria-label={`Remove ${p.title}`} onClick={() => save({ ...plan, packing: packing.filter(x => x.id !== p.id) })}><Trash2 size={14} /></Button></div>)}
    <form className="flex gap-2 mt-2" onSubmit={e => { e.preventDefault(); if (item.trim() && save({ ...plan, packing: [...packing, { id: crypto.randomUUID(), title: item.trim(), done: false }] })) setItem(''); }}><Input aria-label="Packing item" placeholder="Passport, charger…" maxLength={80} value={item} onChange={e => setItem(e.target.value)} /><Button size="sm" variant="outline">Add</Button></form>
    <div className="trip-section-heading"><b><Sparkles size={14} />Invitation</b><Button size="sm" variant="outline" disabled={guideBusy} onClick={() => void createGuide()}>{guideBusy ? 'Creating…' : plan.guide ? 'Refresh guide' : '✨ Add places, food & packing'}</Button></div>
    <details className="trip-preview-disclosure"><summary>Preview invitation</summary><pre className="trip-invite-preview" aria-label="Invitation preview">{text}</pre></details>
    <div className="trip-share-row">
      {(['WhatsApp', 'X', 'Facebook'] as const).map(p => <Button key={p} asChild size="sm" variant="outline"><a href={socialShareUrl(p, text, replyUrl ?? undefined)} target="_blank" rel="noopener noreferrer">{p}</a></Button>)}
      <Button size="sm" variant="outline" onClick={() => void nativeShare()}>Instagram · TikTok · Snap</Button>
    </div>
    <div className="trip-section-heading"><b>💌 Replies</b><Button size="sm" variant="outline" disabled={linkBusy} onClick={() => void makeLink()}>{linkBusy ? 'Creating…' : replyUrl ? 'Update reply link' : 'Create reply link'}</Button></div>
    {replies.isError&&<p role="status" className="tracker-note">Replies could not be loaded. <Button variant="link" size="sm" onClick={()=>void replies.refetch()}>Try again</Button></p>}
    {replyUrl ? <><p className="muted-small"><a href={replyUrl} target="_blank" rel="noopener noreferrer">{replyUrl}</a> · <a href={`${replyUrl}#chat`} target="_blank" rel="noopener noreferrer">💬 Open trip chat</a> · ✈️ {counts.going} in · 🤔 {counts.maybe} maybe · 🙏 {counts.no} can't</p>
      {(replies.data?.replies ?? []).slice(0, 20).map(r => <div className="trip-person" key={r.id}><div><b>{r.response === 'going' ? '✈️' : r.response === 'maybe' ? '🤔' : '🙏'} {r.name}</b>{r.note && <small>{r.note}</small>}</div><small>{new Date(r.created_at).toLocaleDateString()}</small></div>)}
      {!replies.data?.replies.length && <p className="muted-small">No replies yet. Share the invitation and answers appear here.</p>}</>
      : <p className="muted-small">{replies.isPending&&signedIn?'Loading replies…':signedIn ? 'Create a link so friends can answer “I’m in”, “Maybe” or “Can’t make it”.' : 'Sign in to create a reply link.'}</p>}
    <p className="muted-small">Only companions marked public are included. You post it yourself; nobody is notified automatically.</p>
  </>;
}
