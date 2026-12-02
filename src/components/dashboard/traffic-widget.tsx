import { useEffect, useState } from 'react';
import { useServerFn } from '@tanstack/react-start';
import { RefreshCw, ArrowUpRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { routeTraffic } from '@/lib/traffic.functions';
import { useDashboardAccount } from '@/lib/dashboard-account';
import type { Widget } from '@/lib/tracking';

/** Detail holds the route as "From → To" (also accepts "->", " to ", ">"). */
export function parseRoute(detail: string) {
  const parts = detail.split(/\s*(?:→|->|>|\bto\b)\s*/i).map((s) => s.trim()).filter(Boolean);
  return parts.length >= 2 ? { from: parts[0]!, to: parts[parts.length - 1]! } : null;
}
const mins = (s: number) => { const m = Math.round(s / 60); return m >= 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${m} min`; };
type Route = { liveSec: number; normalSec: number | null; distanceM: number; via: string | null; slowPct: number; jamPct: number };
const REFRESH_MS = 5 * 60_000;

export function TrafficWidget({ widget: w }: { widget: Widget }) {
  const check = useServerFn(routeTraffic);
  const { signedIn, openSignIn } = useDashboardAccount();
  const [route, setRoute] = useState<Route | null>(null);
  const [at, setAt] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const r = parseRoute(w.detail);

  async function load() {
    if (!r) return;
    if (!signedIn) { openSignIn(); return; }
    setBusy(true); setError(null);
    try { const x = await check({ data: r }); setRoute(x.route); setAt(x.checkedAt); setError(x.error); }
    catch { setError('Live traffic is unavailable. Try again later.'); }
    finally { setBusy(false); }
  }
  // Live traffic refreshes every 5 minutes while the card is open and the tab is visible.
  useEffect(() => {
    if (!r || !signedIn) return;
    void load();
    const id = setInterval(() => { if (document.visibilityState === 'visible') void load(); }, REFRESH_MS);
    return () => clearInterval(id); // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [w.detail, signedIn]);

  const delay = route && route.normalSec !== null ? Math.max(0, route.liveSec - route.normalSec) : 0;
  const level = !route ? null : route.jamPct >= 10 || delay >= 900 ? 'Heavy' : route.slowPct + route.jamPct >= 15 || delay >= 300 ? 'Moderate' : 'Light';
  const maps = r ? `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(r.from)}&destination=${encodeURIComponent(r.to)}&travelmode=driving` : null;

  return <>
    <div className="tracker-title"><h2>{w.subject}</h2><Button variant="ghost" size="icon" className="tracker-refresh" title="Check traffic now" aria-label="Check traffic now" disabled={busy || !r} onClick={() => void load()}><RefreshCw size={14} className={busy ? 'animate-spin' : ''} /></Button></div>
    <p className="muted-small">{r ? `${r.from} → ${r.to}` : 'Add a route in settings, e.g. King Fahd Rd, Riyadh → Riyadh Airport'}</p>
    {route ? <>
      <div className="exchange-value"><strong>{mins(route.liveSec)}</strong><span>Driving now · {(route.distanceM / 1000).toFixed(1)} km{route.via ? ` via ${route.via}` : ''}</span></div>
      <div className="tracker-row"><span>Traffic</span><b className={level === 'Heavy' ? 'text-destructive' : level === 'Moderate' ? '' : 'text-primary'}>{level}</b></div>
      <div className="tracker-row"><span>Delay vs. no traffic</span><b>{delay >= 60 ? `+${mins(delay)}` : 'None'}</b></div>
      <div className="tracker-row"><span>Slow / jammed stretches</span><b>{route.slowPct}% / {route.jamPct}%</b></div>
    </> : <p className="feed-empty">{busy ? 'Checking live traffic…' : !r ? 'No route set yet.' : signedIn ? 'Press refresh to check traffic.' : 'Sign in to see live traffic.'}</p>}
    {error && <p role="status" className="tracker-note">{error}</p>}
    {maps && <a className="tracker-row" href={maps} target="_blank" rel="noopener noreferrer"><span>Open route in Google Maps</span><ArrowUpRight size={12} /></a>}
    <div className="widget-foot tracker-foot"><span>Google Maps live traffic · every 5 min</span>{at && <span>Checked {new Date(at).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}</span>}</div>
  </>;
}
