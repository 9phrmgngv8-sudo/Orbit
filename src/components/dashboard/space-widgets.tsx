import { useQuery } from '@tanstack/react-query';
import { RefreshCw, Eye, EyeOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { moonPhase, distanceKm, kpLevel, upcomingSkyEvents, parseSites } from '@/lib/space';
import { sunTimes, issNow, issPasses, upcomingLaunches, spaceWeather, siteStatus } from '@/lib/space.functions';
import { directFirst, launchesDirect, sunTimesDirect } from '@/lib/direct-sources';
import { useAppearance } from '@/lib/appearance';
import type { Widget } from '@/lib/tracking';
import { RefreshStatus } from './refresh-status';

function Title({ title, busy, onRefresh, label }: { title: string; busy?: boolean; onRefresh?: () => void; label: string }) {
  return <div className="tracker-title"><h2>{title}</h2>{onRefresh && <Button variant="ghost" size="icon" className="tracker-refresh" title={label} aria-label={label} disabled={busy} onClick={onRefresh}><RefreshCw size={14} className={busy ? 'animate-spin' : ''} /></Button>}</div>;
}
const untilText = (ms: number) => { if (ms <= 0) return 'now'; const d = Math.floor(ms / 86400000), h = Math.floor(ms / 3600000) % 24, m = Math.floor(ms / 60000) % 60; return d ? `in ${d}d ${h}h` : h ? `in ${h}h ${m}m` : `in ${m} min`; };

export function MoonWidget({ widget: w, now }: { widget: Widget; now: number }) {
  const { appearance } = useAppearance();
  const m = moonPhase(now);
  const date = (t: number) => new Date(t).toLocaleDateString(appearance.language, { weekday: 'short', month: 'short', day: 'numeric' });
  const lit = Math.round(m.illumination * 100);
  const waxing = m.age < 14.77;
  return <>
    <Title title={w.subject} label="Moon phase" />
    <p className="muted-small">{new Date(now).toLocaleDateString(appearance.language, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}</p>
    <div className="space-hero">
      <div className="moon-disc" aria-hidden style={{ ['--lit' as string]: `${lit}%`, ['--side' as string]: waxing ? 'right' : 'left' }}><span>{m.emoji}</span></div>
      <div><strong className="space-big">{m.name}</strong><p className="muted-small">{lit}% illuminated · day {m.age.toFixed(1)} of 29.5</p></div>
    </div>
    <div className="space-grid">
      <div><small>Next new moon</small><b>{date(m.nextNew)}</b><span>{untilText(m.nextNew - now)}</span></div>
      <div><small>Next full moon</small><b>{date(m.nextFull)}</b><span>{untilText(m.nextFull - now)}</span></div>
    </div>
    <p className="tracker-note">{lit < 20 ? 'Dark skies — great for stargazing and meteors.' : lit > 85 ? 'Bright moon — faint stars and meteors are harder to see.' : waxing ? 'Moon sets later each night.' : 'Moon rises later each night.'}</p>
    <div className="widget-foot tracker-foot"><span>Calculated on your device</span><span>±1 day</span></div>
  </>;
}

export function SunWidget({ widget: w }: { widget: Widget }) {
  const { appearance } = useAppearance();
  const q = useQuery({ queryKey: ['sun', w.subject], queryFn: () => directFirst(() => sunTimesDirect(w.subject) as unknown as ReturnType<typeof sunTimes>, () => sunTimes({ data: { city: w.subject } })), staleTime: 3600000 });
  const tz = q.data?.place?.timezone;
  const t = (ms: number) => new Date(ms).toLocaleTimeString(appearance.language, { hour: '2-digit', minute: '2-digit', timeZone: tz });
  const d = q.data?.days[0];
  const tomorrow=q.data?.days[1];
  return <>
    <Title title={w.subject} busy={q.isFetching} onRefresh={() => void q.refetch()} label="Refresh sun times" />
    <RefreshStatus key={w.subject} fetching={q.isFetching} failed={q.isError || !!q.data?.error} updatedAt={q.dataUpdatedAt} readings={q.data?.days} />
    <p className="muted-small">{q.data?.place?.country ?? 'Sunrise, sunset and photo light'}</p>
    {d ? <>
      <div className="space-grid">
        <div><small>Sunrise</small><b>{t(d.sunrise)}</b><span>Golden until {t(d.sunrise + 3600000)}</span></div>
        <div><small>Sunset</small><b>{t(d.sunset)}</b><span>Golden from {t(d.sunset - 3600000)}</span></div>
        <div><small>Blue hour</small><b>{t(d.sunset)}–{t(d.sunset + 1800000)}</b><span>after sunset</span></div>
        <div><small>Daylight</small><b>{Math.floor(d.daylight / 3600)}h {Math.round((d.daylight % 3600) / 60)}m</b><span>{d.uv !== null ? `UV max ${Math.round(d.uv)}` : ''}</span></div>
      </div>
      {tomorrow && <p className="tracker-note">Tomorrow: sunrise {t(tomorrow.sunrise)} · sunset {t(tomorrow.sunset)}</p>}
    </> : <p className="feed-empty">{q.isFetching ? 'Loading…' : q.data?.error ?? 'Sun times are unavailable.'}</p>}
    <div className="widget-foot tracker-foot"><a href="https://open-meteo.com/" target="_blank" rel="noopener noreferrer">Open-Meteo</a><span>Golden/blue hour approximate</span></div>
  </>;
}

export function IssWidget({ widget: w, now }: { widget: Widget; now: number }) {
  const { appearance } = useAppearance();
  const live = useQuery({ queryKey: ['iss-now', w.subject], queryFn: () => issNow({ data: { city: w.subject } }), refetchInterval: 30000, refetchIntervalInBackground: false });
  const passes = useQuery({ queryKey: ['iss-passes', w.subject], queryFn: () => issPasses({ data: { city: w.subject } }), staleTime: 1800000, refetchInterval: 1800000 });
  const tz = passes.data?.place?.timezone;
  const fmt = (ms: number) => new Date(ms).toLocaleString(appearance.language, { weekday: 'short', hour: '2-digit', minute: '2-digit', timeZone: tz });
  const iss = live.data?.iss; const place = live.data?.place;
  const dist = iss && place ? Math.round(distanceKm(place, iss)) : null;
  const overhead = iss && dist !== null && dist < iss.footprint / 2;
  const list = (passes.data?.passes ?? []).filter((p) => p.end > now);
  const nextVisible = list.find((p) => p.visible);
  return <>
    <Title title={w.subject} busy={live.isFetching || passes.isFetching} onRefresh={() => { void live.refetch(); void passes.refetch(); }} label="Refresh space station" />
    <RefreshStatus key={w.subject} fetching={live.isFetching || passes.isFetching} failed={live.isError || !!live.data?.error} updatedAt={Math.max(live.dataUpdatedAt, passes.dataUpdatedAt)} readings={{ iss: live.data?.iss, passes: passes.data?.passes }} />
    <p className="muted-small">International Space Station over {w.subject}</p>
    {nextVisible ? <div className="space-highlight"><Eye size={18} /><div><b>Next time you can see it: {fmt(nextVisible.start)}</b><small>{untilText(nextVisible.start - now)} · {nextVisible.minutes} min · rises {nextVisible.from}, {nextVisible.maxElevation}° high, sets {nextVisible.to}</small></div></div>
      : passes.isFetching||passes.isError||passes.data?.error ? <p className="tracker-note" role="status">{passes.isFetching?'Calculating passes…':passes.data?.error??'Pass predictions could not be checked. Try refreshing.'}</p>
      : <div className="space-highlight"><EyeOff size={18} /><div><b>No visible passes in the next 3 days</b><small>It passes over in daylight or sunlit sky; check again later.</small></div></div>}
    <div className="price-offers">{list.slice(0, 5).map((p) => <div key={p.start} className="tracker-row"><span className="price-store">{fmt(p.start)}<small className="text-muted-foreground"> · {p.from}→{p.to} · {p.maxElevation}°</small></span><b className={p.visible ? 'text-primary' : 'text-muted-foreground'}>{p.visible ? 'Visible' : 'Not visible'}</b></div>)}</div>
    {!list.length && <p className="feed-empty">{passes.isFetching ? 'Calculating passes…' : passes.data?.error ?? 'No passes found.'}</p>}
    {iss && <p className="tracker-note">Now: {overhead ? 'overhead your region! ' : `${dist?.toLocaleString()} km away · `}{Math.round(iss.altitude)} km up · {Math.round(iss.velocity).toLocaleString()} km/h · {iss.daylight ? 'in sunlight' : 'in Earth’s shadow'}</p>}
    <div className="widget-foot tracker-foot"><span>CelesTrak · wheretheiss.at</span><span>Position every 30 s</span></div>
  </>;
}

export function LaunchesWidget({ widget: w, now }: { widget: Widget; now: number }) {
  const { appearance } = useAppearance();
  const q = useQuery({ queryKey: ['launches'], queryFn: () => directFirst(() => launchesDirect() as unknown as ReturnType<typeof upcomingLaunches>, () => upcomingLaunches()), staleTime: 1800000, refetchInterval: 1800000 });
  const items = q.data?.items ?? [];
  return <>
    <Title title={w.subject} busy={q.isFetching} onRefresh={() => void q.refetch()} label="Refresh launches" />
    <RefreshStatus fetching={q.isFetching} failed={q.isError || !!q.data?.error} updatedAt={q.dataUpdatedAt} readings={q.data?.items} />
    <p className="muted-small">Upcoming rocket launches worldwide</p>
    <div className="price-offers">{items.slice(0, 5).map((l, i) => { const t = new Date(l.net).getTime(); return <div key={l.id} className={`tracker-row ${i === 0 ? 'space-next' : ''}`}><span className="price-store"><a href={l.url} target="_blank" rel="noopener noreferrer">{l.name}</a><small className="text-muted-foreground"> · {l.provider}{l.pad ? ` · ${l.pad}` : ''}</small></span><b title={new Date(t).toLocaleString(appearance.language)}>{untilText(t - now)}<small className="text-muted-foreground"> {l.status}</small></b></div>; })}</div>
    {!items.length && <p className="feed-empty">{q.isFetching ? 'Loading launches…' : q.data?.error ?? 'No launches scheduled.'}</p>}
    <div className="widget-foot tracker-foot"><a href="https://thespacedevs.com/llapi" target="_blank" rel="noopener noreferrer">Launch Library 2</a><span>Times can slip</span></div>
  </>;
}

export function AuroraWidget({ widget: w }: { widget: Widget }) {
  const q = useQuery({ queryKey: ['kp'], queryFn: () => spaceWeather(), staleTime: 600000, refetchInterval: 900000 });
  const rows = q.data?.rows ?? [];
  const last = rows[rows.length - 1];
  const lvl = last ? kpLevel(last.kp) : null;
  return <>
    <Title title={w.subject} busy={q.isFetching} onRefresh={() => void q.refetch()} label="Refresh space weather" />
    <RefreshStatus fetching={q.isFetching} failed={q.isError || !!q.data?.error} updatedAt={q.dataUpdatedAt} readings={q.data?.rows} />
    <p className="muted-small">Geomagnetic activity (Kp index, 0–9)</p>
    {last && lvl ? <>
      <div className="space-hero"><strong className="space-kp">{last.kp.toFixed(1)}</strong><div><strong className="space-big">{lvl.storm}</strong><p className="muted-small">Aurora possible above ~{lvl.auroraLat}° latitude</p></div></div>
      <div className="kp-bars" aria-label="Kp over the last 24 hours">{rows.map((r) => <span key={r.time} title={`${r.time} UTC · Kp ${r.kp}`} style={{ height: `${Math.max(6, (r.kp / 9) * 100)}%` }} className={r.kp >= 5 ? 'kp-storm' : ''} />)}</div>
      <p className="tracker-note">Last 24 hours in 3-hour steps. {last.kp >= 5 ? 'Storm in progress — watch the northern sky after dark, away from city lights.' : 'Calm conditions; aurora limited to polar regions.'}</p>
    </> : <p className="feed-empty">{q.isFetching ? 'Loading…' : q.data?.error ?? 'Unavailable.'}</p>}
    <div className="widget-foot tracker-foot"><a href="https://www.swpc.noaa.gov/" target="_blank" rel="noopener noreferrer">NOAA SWPC</a><span>Every 3 hours</span></div>
  </>;
}

export function SkyWidget({ widget: w, now }: { widget: Widget; now: number }) {
  const { appearance } = useAppearance();
  const m = moonPhase(now);
  const events = [...upcomingSkyEvents(now, 6).map((e) => ({ t: new Date(e.date + 'T12:00:00Z').getTime(), title: e.title, note: e.note, tag: e.kind })), { t: m.nextFull, title: 'Full moon', note: 'Bright night sky', tag: 'moon' }].sort((a, b) => a.t - b.t).slice(0, 5);
  return <>
    <Title title={w.subject} label="Sky events" />
    <p className="muted-small">Meteor showers, eclipses and full moons</p>
    <div className="price-offers">{events.map((e) => <div key={e.title + e.t} className="tracker-row"><span className="price-store">{e.title}<small className="text-muted-foreground"> · {e.note}</small></span><b>{new Date(e.t).toLocaleDateString(appearance.language, { month: 'short', day: 'numeric' })}<small className="text-muted-foreground"> {untilText(e.t - now)}</small></b></div>)}</div>
    <div className="widget-foot tracker-foot"><span>Astronomical calendar</span><span>Peak dates</span></div>
  </>;
}

export function UptimeWidget({ widget: w }: { widget: Widget }) {
  const sites = parseSites(w.detail);
  const q = useQuery({ queryKey: ['uptime', sites.join(',')], queryFn: () => siteStatus({ data: { sites: sites.join(',') } }), enabled: sites.length > 0, refetchInterval: 300000, refetchIntervalInBackground: false });
  const items = q.data?.items ?? [];
  const down = items.filter((x) => !x.up).length;
  return <>
    <Title title={w.subject} busy={q.isFetching} onRefresh={() => void q.refetch()} label="Check websites now" />
    {sites.length > 0 && <RefreshStatus key={sites.join(',')} fetching={q.isFetching} failed={q.isError} updatedAt={q.dataUpdatedAt} readings={q.data?.items.map((x) => [x.host, x.up])} />}
    <p className="muted-small">{items.length ? (down ? `${down} of ${items.length} not responding` : `All ${items.length} online`) : 'Checks every 5 minutes'}</p>
    <div className="price-offers">{sites.map((s) => { const r = items.find((x) => x.host === s); return <div key={s} className="tracker-row"><span className="price-store"><span className={`status-dot ${r ? (r.up ? 'status-up' : 'status-down') : ''}`} />{s}</span><b>{r ? (r.up ? `${r.ms} ms` : 'Down') : '—'}</b></div>; })}</div>
    {!sites.length && <p className="feed-empty">Add websites in Details, like google.com, x.com</p>}
    <div className="widget-foot tracker-foot"><span>Checked from our server</span>{q.data && <span>{new Date(q.data.checkedAt).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}</span>}</div>
  </>;
}
