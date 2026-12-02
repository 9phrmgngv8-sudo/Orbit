import { useQuery } from '@tanstack/react-query';
import { RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { metalQuotes } from '@/lib/investments.functions';
import type { Widget } from '@/lib/tracking';
import { RefreshStatus } from './refresh-status';

const money = (n: number, c: string) => { try { return n.toLocaleString(undefined, { style: 'currency', currency: c, maximumFractionDigits: 2 }); } catch { return `${n.toFixed(2)} ${c}`; } };

export function MetalsWidget({ widget: w }: { widget: Widget }) {
  const cur = w.currency ?? 'USD';
  const q = useQuery({ queryKey: ['metals', cur], queryFn: () => metalQuotes({ data: { currency: cur } }), staleTime: 50000, refetchInterval: 60000, refetchIntervalInBackground: false });
  const items = q.data?.items ?? [];
  return <>
    <div className="tracker-title"><h2>{w.subject}</h2><Button variant="ghost" size="icon" className="tracker-refresh" title="Refresh metal prices" aria-label="Refresh metal prices" disabled={q.isFetching} onClick={() => void q.refetch()}><RefreshCw size={14} className={q.isFetching ? 'animate-spin' : ''} /></Button></div>
    <RefreshStatus key={cur} fetching={q.isFetching} failed={q.isError||!!q.data?.error} updatedAt={q.dataUpdatedAt} readings={items}/>
    <p className="muted-small">Spot price per troy ounce · updates every minute</p>
    <div className="market-list">{items.map((m) => <div key={m.symbol} className="market-row"><span className="symbol-icon">{({ XAU: 'Au', XAG: 'Ag', XPT: 'Pt', XPD: 'Pd' } as Record<string, string>)[m.symbol] ?? m.symbol}</span><b>{m.name}</b><small className="text-muted-foreground">{m.symbol}</small><span className="ml-auto text-end">{money(m.price, m.currency)}</span></div>)}</div>
    {!items.length && <p className="feed-empty">{q.isFetching ? 'Loading prices…' : q.data?.error ?? 'Metal prices are unavailable right now.'}</p>}
    <p className="tracker-note">Market spot prices; jewellery and bullion shop prices include premiums.</p>
    <div className="widget-foot tracker-foot"><a href="https://gold-api.com/" target="_blank" rel="noopener noreferrer">gold-api.com</a>{q.data && <span>Checked {new Date(q.data.checkedAt).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}</span>}</div>
  </>;
}
