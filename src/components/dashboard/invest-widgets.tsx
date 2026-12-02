import { useEffect, useState } from 'react';
import { useServerFn } from '@tanstack/react-start';
import { RefreshCw, ArrowUpRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cryptoQuotes, delayedQuotes, localPrices } from '@/lib/investments.functions';
import { classify, parseHoldings, mergeQuotes, type Quote } from '@/lib/investments';
import { useDashboardAccount } from '@/lib/dashboard-account';
import { marketInfo } from '@/lib/world-markets';
import type { Widget } from '@/lib/tracking';

const fmt = (q: Quote) => q.currency === '%' ? `${q.price.toFixed(3)}%` : (() => { try { return q.price.toLocaleString(undefined, { style: 'currency', currency: q.currency ?? 'USD', maximumFractionDigits: q.price < 1 ? 6 : 2 }); } catch { return `${q.price} ${q.currency ?? ''}`; } })();
const when = (s?: string) => s ? new Date(s).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : '';
const TAG: Record<string, string> = { crypto: 'Crypto · live', stock: 'Stock · delayed', etf: 'ETF · delayed', bond: 'Bond yield · delayed' };

export function InvestWidget({ widget: w, onChange }: { widget: Widget; onChange: (w: Widget) => void }) {
  const crypto = useServerFn(cryptoQuotes);
  const delayed = useServerFn(delayedQuotes);
  const { signedIn, openSignIn } = useDashboardAccount();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const order = parseHoldings(w.detail);
  const cur = w.currency ?? 'USD';
  const items = mergeQuotes(order, [], w.quotes?.items ?? []);
  const needsDelayed = order.some((s) => classify(s) !== 'crypto');

  async function load(full: boolean) {
    setBusy(true); setError(null);
    try {
      const c = await crypto({ data: { symbols: order, currency: cur } });
      let fresh = c.items; let err = c.error;
      if (full && needsDelayed) {
        if (!signedIn) { openSignIn(); } else { const d = await delayed({ data: { symbols: order } }); fresh = [...fresh, ...d.items]; err = err ?? d.error; }
      }
      setError(err);
      onChange({ ...w, quotes: { items: mergeQuotes(order, w.quotes?.items ?? [], fresh), checkedAt: new Date().toISOString() } });
    } catch { setError('Prices are unavailable. Try again later.'); }
    finally { setBusy(false); }
  }
  // Free crypto prices refresh every minute while the card is open; paid delayed quotes only on refresh.
  useEffect(() => { if (!order.some((s) => classify(s) === 'crypto')) return; void load(false); const id = setInterval(() => void load(false), 60000); return () => clearInterval(id); // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [w.detail, cur]);

  return <>
    <div className="tracker-title"><h2>{w.subject}</h2><Button variant="ghost" size="icon" className="tracker-refresh" title="Refresh all prices" aria-label="Refresh all prices" disabled={busy} onClick={() => void load(true)}><RefreshCw size={14} className={busy ? 'animate-spin' : ''} /></Button></div>
    <p className="muted-small">{order.some((s) => classify(s) === 'crypto') ? 'Crypto updates every minute · ' : ''}Stocks, indices, ETFs and bonds on refresh (15–20 min delayed)</p>
    <div className="market-list">{order.map((s) => { const q = items.find((x) => x.symbol === s); return <div key={s} className="market-row"><span className="symbol-icon">{s.slice(0, 1)}</span><b>{s}</b><small className="text-muted-foreground truncate">{q?.name ?? marketInfo(s)?.name ?? TAG[classify(s)]}</small><span className="ml-auto text-end">{q ? <>{q.url ? <a href={q.url} target="_blank" rel="noopener noreferrer">{fmt(q)}</a> : fmt(q)}{q.change !== undefined && <small className={q.change >= 0 ? 'text-primary' : 'text-destructive'}> {q.change >= 0 ? '+' : ''}{q.change.toFixed(2)}%</small>}</> : <span className="text-muted-foreground">—</span>}</span></div>; })}</div>
    {needsDelayed && !items.some((q) => q.delayed) && <p className="feed-empty">{signedIn ? 'Press refresh for stock, ETF and bond prices.' : 'Sign in, then press refresh for stock, ETF and bond prices.'}</p>}
    {error && <p role="status" className="tracker-note">{error}</p>}
    <p className="tracker-note">{order.some((s) => classify(s) === 'crypto') ? 'Crypto data by CoinGecko. ' : ''}Stock, index, ETF and bond figures are read from public pages, delayed, and not for trading decisions.</p>
    <div className="widget-foot tracker-foot"><span>{order.some((s) => classify(s) === 'crypto') ? 'CoinGecko · web pages' : 'Public quote pages'}</span>{w.quotes?.checkedAt && <span>Checked {when(w.quotes.checkedAt)}</span>}</div>
  </>;
}

export function LocalPricesWidget({ widget: w, onChange }: { widget: Widget; onChange: (w: Widget) => void }) {
  const run = useServerFn(localPrices);
  const { signedIn, openSignIn } = useDashboardAccount();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const list = [...new Set(w.detail.split(',').map((x) => x.trim()).filter((x) => x.length >= 2))].slice(0, 8);
  const items = w.quotes?.items ?? [];

  async function refresh() {
    if (!signedIn) { openSignIn(); return; }
    setBusy(true); setError(null);
    try {
      const r = await run({ data: { city: w.subject, items: list } });
      setError(r.error);
      if (r.items.length) onChange({ ...w, quotes: { items: mergeQuotes(list, items, r.items), checkedAt: r.checkedAt } });
    } catch { setError('Local prices are unavailable. Try again later.'); }
    finally { setBusy(false); }
  }

  return <>
    <div className="tracker-title"><h2>{w.subject}</h2><Button variant="ghost" size="icon" className="tracker-refresh" title="Check local prices" aria-label="Check local prices" disabled={busy} onClick={() => void refresh()}><RefreshCw size={14} className={busy ? 'animate-spin' : ''} /></Button></div>
    <p className="muted-small">Lowest price found in {w.subject} · press refresh to check</p>
    <div className="price-offers">{list.map((name) => { const q = items.find((x) => x.symbol.toLowerCase() === name.toLowerCase()); return <div key={name} className="tracker-row"><span className="price-store">{name}{q?.store && <small className="text-muted-foreground"> · {q.store}</small>}</span><b>{q ? (q.url ? <a href={q.url} target="_blank" rel="noopener noreferrer">{fmt(q)} <ArrowUpRight size={10} /></a> : fmt(q)) : '—'}</b></div>; })}</div>
    {!items.length && <p className="feed-empty">{busy ? 'Checking local shops…' : signedIn ? 'Press refresh to check prices.' : 'Sign in, then press refresh to check prices.'}</p>}
    {error && <p role="status" className="tracker-note">{error}</p>}
    <p className="tracker-note">Read automatically from shop and provider pages; sizes and offers vary. Confirm before buying.</p>
    <div className="widget-foot tracker-foot"><span>Web search</span>{w.quotes?.checkedAt && <span>Checked {when(w.quotes.checkedAt)}</span>}</div>
  </>;
}
