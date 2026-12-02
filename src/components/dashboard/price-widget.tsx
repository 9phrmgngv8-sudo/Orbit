import { useState } from 'react';
import { useServerFn } from '@tanstack/react-start';
import { RefreshCw, ArrowUpRight, Bell } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { searchProductPrices } from '@/lib/price-tracker.functions';
import { belowTarget, sortConverted } from '@/lib/price-tracker';
import { useDashboardAccount } from '@/lib/dashboard-account';
import type { Widget } from '@/lib/tracking';

const money = (n: number, c: string) => { try { return n.toLocaleString(undefined, { style: 'currency', currency: c }); } catch { return `${n} ${c}`; } };

export function PriceWidget({ widget: w, onChange }: { widget: Widget; onChange: (w: Widget) => void }) {
  const search = useServerFn(searchProductPrices);
  const { signedIn, openSignIn } = useDashboardAccount();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const offers = w.prices?.offers ?? [];
  const cur = w.currency ?? 'USD';
  const city = w.tracker?.country ?? '';
  const sameSettings = (w.prices?.currency ?? cur) === cur;
  const sorted = sortConverted(offers);
  const best = sameSettings ? sorted.find((o) => o.converted !== undefined) ?? null : null;
  const target = w.tracker?.target;
  const hit = belowTarget(best?.converted, target);

  async function refresh() {
    if (!signedIn) { openSignIn(); return; }
    setBusy(true); setError(null);
    try {
      const r = await search({ data: { product: w.subject, currency: cur, city } });
      setError(r.error);
      if (r.offers.length) onChange({ ...w, prices: { offers: r.offers, checkedAt: r.checkedAt, currency: cur, ...(city ? { city } : {}) } });
    } catch { setError('Price search is unavailable. Try again later.'); }
    finally { setBusy(false); }
  }

  return <>
    <div className="tracker-title"><h2>{w.subject}</h2><Button variant="ghost" size="icon" className="tracker-refresh" title="Check prices now" aria-label="Check prices now" disabled={busy} onClick={() => void refresh()}><RefreshCw size={14} className={busy ? 'animate-spin' : ''} /></Button></div>
    <p className="muted-small">Lowest to highest in {cur}{city ? ` · near ${city}` : ''} · press refresh to check</p>
    {best && <div className="exchange-value"><strong>{money(best.converted!, cur)}</strong><span>Lowest found · {best.store}</span></div>}
    {target !== undefined && <div className="tracker-row"><span><Bell size={12} /> Alert at or below {money(target, cur)}</span><b>{hit ? 'Target reached' : 'Watching'}</b></div>}
    {hit && w.alert && <p role="status" className="tracker-alert">{w.subject} is now {money(best!.converted!, cur)} at {best!.store} — at or below your target.</p>}
    {offers.length ? <div className="price-offers">{!sameSettings && <p className="tracker-note">Currency changed — press refresh to update prices.</p>}{sorted.map((o, i) => <a key={o.url} className="tracker-row" href={o.url} target="_blank" rel="noopener noreferrer"><span className="price-store">{o.store} <ArrowUpRight size={10} /></span><b>{o.converted !== undefined ? money(o.converted, sameSettings ? cur : (w.prices?.currency ?? cur)) : money(o.price, o.currency)}{o.currency !== (w.prices?.currency ?? cur) && <small className="text-muted-foreground"> ({money(o.price, o.currency)})</small>}{i === 0 && sameSettings && o.converted !== undefined && <small> · cheapest</small>}</b></a>)}</div>
      : <p className="feed-empty">{busy ? 'Searching shops…' : signedIn ? 'Press refresh to compare prices.' : 'Sign in, then press refresh to compare prices.'}</p>}
    {error && <p role="status" className="tracker-note">{error}</p>}
    <p className="tracker-note">Converted with daily reference rates. Prices are read automatically from shop pages and may miss shipping, tax, or sale changes. Confirm on the store before buying.</p>
    <div className="widget-foot tracker-foot"><span>Web search</span>{w.prices?.checkedAt && <span>Checked {new Date(w.prices.checkedAt).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>}</div>
  </>;
}
