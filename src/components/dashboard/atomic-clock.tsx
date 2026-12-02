import { useEffect, useState } from 'react';
import { useServerFn } from '@tanstack/react-start';
import { RefreshCw, ArrowUpRight, Radio } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAppearance } from '@/lib/appearance';
import { getUtcTime } from '@/lib/atomic-clock.functions';
import { advanceClock, clockIsFresh, CLOCK_RESYNC_MS, estimateReceiptTime } from '@/lib/atomic-clock';
import type { Widget } from '@/lib/tracking';

type Sample = { timestamp: number; receivedAt: number; latency: number; source: string };

export function AtomicClock({ widget }: { widget: Widget }) {
  const sync = useServerFn(getUtcTime);
  const { appearance } = useAppearance();
  const [sample, setSample] = useState<Sample | null>(null);
  const [monotonicNow, setMonotonicNow] = useState(0);
  const [pending, setPending] = useState(true);
  const [failed, setFailed] = useState(false);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let active = true;
    let syncing = false;
    async function synchronize() {
      if (syncing) return;
      syncing = true;
      setPending(true);
      const start = performance.now();
      try {
        const result = await sync();
        const receivedAt = performance.now();
        if (active) {
          setSample({ timestamp: estimateReceiptTime(result.timestamp, receivedAt - start), receivedAt, latency: result.sourceRoundTripMs + receivedAt - start, source: result.source });
          setMonotonicNow(receivedAt);
          setFailed(false);
        }
      } catch { if (active) setFailed(true); }
      finally { syncing = false; if (active) setPending(false); }
    }
    void synchronize();
    const resync = setInterval(() => { if (document.visibilityState === 'visible') void synchronize(); }, CLOCK_RESYNC_MS);
    const tick = setInterval(() => setMonotonicNow(performance.now()), 1000);
    const onVisible = () => { if (document.visibilityState === 'visible') void synchronize(); };
    document.addEventListener('visibilitychange', onVisible);
    return () => { active = false; clearInterval(resync); clearInterval(tick); document.removeEventListener('visibilitychange', onVisible); };
  }, [sync, retry]);

  const fresh = sample && clockIsFresh(sample.receivedAt, monotonicNow);
  const time = sample ? advanceClock(sample.timestamp, sample.receivedAt, monotonicNow) : null;
  const formatter = new Intl.DateTimeFormat(appearance.language, { timeZone: 'UTC', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' });
  return <>
    <h2>{widget.subject}</h2>
    <p className="muted-small">UTC · Coordinated Universal Time</p>
    <div className="atomic-display" dir="ltr"><Radio size={22} className="text-primary"/><time aria-label="UTC time">{time === null ? '—:—:—' : formatter.format(time)}</time><span className="muted-small">{time === null ? 'Waiting for time source' : new Intl.DateTimeFormat(appearance.language, { timeZone: 'UTC', dateStyle: 'full' }).format(time)}</span></div>
    <div className="flex items-center justify-between gap-2 py-2"><span role="status" className={`text-xs ${fresh && !failed ? 'text-primary' : 'text-muted-foreground'}`}>{pending ? 'Synchronizing…' : failed ? 'Sync unavailable' : fresh ? 'UTC synchronized' : 'Sync expired'}</span><Button variant="ghost" size="icon" title="Synchronize clock" aria-label="Synchronize clock" disabled={pending} onClick={() => setRetry(value => value + 1)}><RefreshCw size={15}/></Button></div>
    <p className="text-xs text-muted-foreground pb-3">{sample ? `${sample.source} · ${Math.round(sample.latency)} ms measured round-trip. ` : 'No verified time available. '}{failed && sample ? 'Showing the last estimate. ' : ''}Atomic-source precision not verified.</p>
    <div className="widget-foot"><a href="https://www.time.gov/" target="_blank" rel="noopener noreferrer" className="flex items-center gap-1">Official NIST atomic time <ArrowUpRight size={12}/></a><span>UTC+00:00</span></div>
  </>;
}