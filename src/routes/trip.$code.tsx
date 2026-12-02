import { createFileRoute, Link, useRouter } from '@tanstack/react-router';
import { useEffect, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { getPublicInvite, submitTripReply, getTripChat, postTripMessage } from '@/lib/trip-rsvp.functions';
import { rsvpLabels, rsvpResponses, tally, type RsvpResponse } from '@/lib/trip-rsvp';
import { airports, daysUntil, flightDistanceKm, flightMinutes } from '@/lib/trip-planner';

export const Route = createFileRoute('/trip/$code')({
  loader: ({ params }) => getPublicInvite({ data: { code: params.code } }).catch(() => null),
  head: ({ loaderData }) => { const d = loaderData?.snapshot.destination || loaderData?.title || 'a trip'; const t = `You're invited: ${d} — Orbit`; const desc = `Open the trip plan for ${d} and tell the organizer if you're in.`; return { meta: [{ title: t }, { name: 'description', content: desc }, { property: 'og:title', content: t }, { property: 'og:description', content: desc }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary' }] }; },
  component: InvitePage,
});

function InvitePage() {
  const inv = Route.useLoaderData(); const { code } = Route.useParams(); const router = useRouter();
  const send = useServerFn(submitTripReply);
  const [name, setName] = useState(''); const [note, setNote] = useState(''); const [choice, setChoice] = useState<RsvpResponse | null>(null);
  const [busy, setBusy] = useState(false); const [msg, setMsg] = useState('');
  if (!inv) return <main className="invite-page"><div className="invite-card"><h1>Invitation not found</h1><p>This link may have been removed by the organizer.</p><Button asChild><Link to="/">Open Orbit</Link></Button></div></main>;
  const s = inv.snapshot; const dest = s.destination || inv.title; const days = daysUntil(s.start); const counts = tally(inv.replies);
  const nights = s.start && s.end ? Math.round((Date.parse(s.end) - Date.parse(s.start)) / 86400000) : null;
  const km = s.flights.reduce((a, f) => a + flightDistanceKm(f.from, f.to), 0);
  async function reply(e: React.FormEvent) { e.preventDefault(); if (!choice) { setMsg('Pick a reply first.'); return; } setBusy(true); try { await send({ data: { code, name, response: choice, note } }); setMsg(`Thanks ${name}! Your reply "${rsvpLabels[choice].label}" was sent.`); setNote(''); await router.invalidate(); } catch (err) { setMsg(err instanceof Error ? err.message : 'Could not send reply.'); } finally { setBusy(false); } }
  return <main className="invite-page"><article className="invite-card">
    <header className="invite-hero"><div className="invite-eyebrow">🌍 You're invited</div><h1>{dest}</h1>{inv.title && inv.title !== dest && <p className="invite-sub">“{inv.title}”</p>}
    <div className="invite-stats">{s.start && <span>📅 {s.start}{s.end && ` → ${s.end}`}</span>}{nights !== null && <span>🌙 {nights} nights</span>}{days !== null && days > 0 && <span>⏳ {days} days to go</span>}{km > 0 && <span>✈️ {km.toLocaleString('en-US')} km</span>}</div>{km > 0 && <p className="invite-earth">That's {(km / 40075 * 100).toFixed(0)}% of the way around Earth 🌏</p>}</header>
    {s.notes && <p className="invite-note">💬 {s.notes}</p>}
    {s.flights.length > 0 && <section><h2>🛫 The route</h2>{s.flights.map((f, i) => { const k = flightDistanceKm(f.from, f.to), m = flightMinutes(k); return <p key={i} className="invite-flight">{airports[f.from]?.city ?? f.from} ({f.from}) → {airports[f.to]?.city ?? f.to} ({f.to}) · ~{Math.floor(m / 60)}h {m % 60}m{f.date && ` · ${f.date}`}</p>; })}</section>}
    {s.crew.length > 0 && <section><h2>👯 The crew</h2><p>{s.crew.join(' · ')}</p></section>}
    {s.stops.length > 0 && <section><h2>🗓️ The plan</h2><ul>{s.stops.map((x, i) => <li key={i}>📍 {[x.date, x.time, x.title, x.location].filter(Boolean).join(' · ')}</li>)}</ul></section>}
    {s.guide && <><section><h2>🏛️ Must-see places</h2><ul>{s.guide.places.map(x => <li key={x}>{x}</li>)}</ul></section><section><h2>🍽️ Famous eats</h2><ul>{s.guide.food.map(x => <li key={x}>{x}</li>)}</ul></section><section><h2>🏞️ Scenic spots</h2><ul>{s.guide.scenic.map(x => <li key={x}>{x}</li>)}</ul></section>{s.guide.tip && <p className="invite-note">💡 {s.guide.tip}</p>}<p className="muted-small">Guide picks are AI suggestions — check opening hours before going.</p></>}
    {s.packing.length > 0 && <section><h2>🎒 Packing list</h2><p>{s.packing.join(' · ')}</p></section>}
    <section className="invite-reply"><h2>Are you in?</h2><div className="invite-tally">{rsvpResponses.map(r => <span key={r}>{rsvpLabels[r].emoji} {counts[r]}</span>)}</div>
      <form onSubmit={reply} className="space-y-3"><div className="invite-choices">{rsvpResponses.map(r => <Button type="button" key={r} variant={choice === r ? 'default' : 'outline'} aria-pressed={choice === r} onClick={() => setChoice(r)}>{rsvpLabels[r].emoji} {rsvpLabels[r].label}</Button>)}</div>
        <Input required maxLength={60} placeholder="Your name" value={name} onChange={e => setName(e.target.value)} aria-label="Your name" />
        <Input maxLength={200} placeholder="Add a note (optional)" value={note} onChange={e => setNote(e.target.value)} aria-label="Note" />
        <Button className="w-full" disabled={busy}>{busy ? 'Sending…' : 'Send my reply'}</Button>{msg && <p role="status" className="muted-small">{msg}</p>}
        <p className="muted-small">Your name and reply are visible to anyone with this link.</p></form>
      {inv.replies.length > 0 && <ul className="invite-replies">{inv.replies.map((r, i) => <li key={i}><b>{rsvpLabels[r.response].emoji} {r.name}</b>{r.note && <span> — {r.note}</span>}</li>)}</ul>}
    </section>
    <TripChat code={code} defaultName={name} />
    <p className="muted-small text-center">Planned with <Link to="/">Orbit 🪐</Link></p>
  </article></main>;
}

function TripChat({ code, defaultName }: { code: string; defaultName: string }) {
  const load = useServerFn(getTripChat), post = useServerFn(postTripMessage);
  const chat = useQuery({ queryKey: ['trip-chat', code], queryFn: () => load({ data: { code } }), refetchInterval: 8000, refetchIntervalInBackground: false });
  const [name, setName] = useState(''); const [body, setBody] = useState(''); const [err, setErr] = useState(''); const end = useRef<HTMLDivElement>(null);
  const custom = useRef(false);
  useEffect(() => { const n = localStorage.getItem('orbit-chat-name'); if (n) { custom.current = true; setName(n); } }, []);
  useEffect(() => { if (!custom.current) setName(defaultName); }, [defaultName]);
  useEffect(() => { end.current?.scrollIntoView({ block: 'nearest' }); }, [chat.data?.length]);
  async function send(e: React.FormEvent) { e.preventDefault(); setErr(''); try { await post({ data: { code, name, body } }); localStorage.setItem('orbit-chat-name', name); setBody(''); await chat.refetch(); } catch (x) { setErr(x instanceof Error ? x.message : 'Message could not be sent.'); } }
  const msgs = chat.data ?? [];
  return <section id="chat" className="invite-chat"><h2>💬 Trip chat</h2>
    <div className="invite-chat-log">{msgs.length === 0 ? <p className="muted-small">No messages yet — say hi and share your ideas! 👋</p> : msgs.map((m, i) => <div key={i} className={`chat-bubble${m.name === name ? ' mine' : ''}`}><b>{m.name}</b><span>{m.body}</span><time>{new Date(m.created_at).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}</time></div>)}<div ref={end} /></div>
    <form onSubmit={send} className="invite-chat-form"><Input required maxLength={60} placeholder="Your name" value={name} onChange={e => { custom.current = true; setName(e.target.value); }} aria-label="Chat name" className="chat-name" /><Input required maxLength={500} placeholder="Write a message…" value={body} onChange={e => setBody(e.target.value)} aria-label="Message" /><Button disabled={!name.trim() || !body.trim()}>Send</Button></form>
    {err && <p role="status" className="muted-small">{err}</p>}<p className="muted-small">Everyone with this link can read the chat.</p></section>;
}
