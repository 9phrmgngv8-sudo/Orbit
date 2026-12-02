import { useEffect, useRef, useState } from 'react';
import { Play, Pause, RotateCcw, Flag } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { formatDuration } from '@/lib/timer';

function beep() {
  try {
    const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new Ctx();
    [0, 0.35, 0.7].forEach(t => { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = 880; o.connect(g); g.connect(ctx.destination); g.gain.setValueAtTime(0.25, ctx.currentTime + t); g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + t + 0.3); o.start(ctx.currentTime + t); o.stop(ctx.currentTime + t + 0.3); });
    setTimeout(() => void ctx.close(), 1500);
  } catch { /* sound unavailable */ }
}

/** Elapsed time uses performance.now() so it stays accurate while the tab is busy. */
function useTicker(running: boolean) {
  const [, force] = useState(0);
  useEffect(() => { if (!running) return; const id = setInterval(() => force(n => n + 1), 100); return () => clearInterval(id); }, [running]);
}

function Countdown() {
  const [total, setTotal] = useState(5 * 60000);
  const [left, setLeft] = useState(5 * 60000);
  const [endAt, setEndAt] = useState<number | null>(null);
  const [done, setDone] = useState(false);
  useTicker(endAt !== null);
  const remaining = endAt !== null ? Math.max(0, endAt - performance.now()) : left;
  useEffect(() => { if (endAt !== null && remaining === 0) { setEndAt(null); setLeft(0); setDone(true); beep(); } }, [endAt, remaining]);
  const pick = (m: number) => { setTotal(m * 60000); setLeft(m * 60000); setEndAt(null); setDone(false); };
  return <>
    <div className="timer-display" aria-live="polite">{done ? '⏰ Time’s up!' : formatDuration(remaining)}</div>
    <div className="timer-bar"><span style={{ width: `${total ? (1 - remaining / total) * 100 : 0}%` }} /></div>
    <div className="timer-row">{[5, 15, 60].map(m => <Button key={m} size="sm" variant={total === m * 60000 ? 'default' : 'outline'} onClick={() => pick(m)}>{m} min</Button>)}</div>
    <div className="timer-row">
      {endAt !== null ? <Button size="sm" onClick={() => { setLeft(remaining); setEndAt(null); }}><Pause size={14} />Pause</Button>
        : <Button size="sm" disabled={left === 0} onClick={() => { setDone(false); setEndAt(performance.now() + left); }}><Play size={14} />Start</Button>}
      <Button size="sm" variant="outline" onClick={() => pick(total / 60000)}><RotateCcw size={14} />Reset</Button>
    </div>
  </>;
}

function Stopwatch() {
  const [base, setBase] = useState(0);
  const start = useRef<number | null>(null);
  const [running, setRunning] = useState(false);
  const [laps, setLaps] = useState<number[]>([]);
  useTicker(running);
  const elapsed = base + (running && start.current !== null ? performance.now() - start.current : 0);
  return <>
    <div className="timer-display">{formatDuration(elapsed, true)}</div>
    <div className="timer-row">
      {running ? <Button size="sm" onClick={() => { setBase(elapsed); setRunning(false); }}><Pause size={14} />Pause</Button>
        : <Button size="sm" onClick={() => { start.current = performance.now(); setRunning(true); }}><Play size={14} />Start</Button>}
      <Button size="sm" variant="outline" disabled={!running} onClick={() => setLaps(l => [elapsed, ...l].slice(0, 50))}><Flag size={14} />Lap</Button>
      <Button size="sm" variant="outline" onClick={() => { setRunning(false); setBase(0); setLaps([]); }}><RotateCcw size={14} />Reset</Button>
    </div>
    {laps.length > 0 && <ol className="timer-laps">{laps.map((t, i) => <li key={laps.length - i}><span>Lap {laps.length - i}</span><b>{formatDuration(t - (laps[i + 1] ?? 0), true)}</b><small>{formatDuration(t, true)}</small></li>)}</ol>}
  </>;
}

export function TimerWidget() {
  const [tab, setTab] = useState<'timer' | 'stopwatch'>('timer');
  return <>
    <div className="timer-row" role="tablist">{(['timer', 'stopwatch'] as const).map(t => <Button key={t} role="tab" aria-selected={tab === t} size="sm" variant={tab === t ? 'default' : 'ghost'} onClick={() => setTab(t)}>{t === 'timer' ? 'Timer' : 'Stopwatch'}</Button>)}</div>
    <div hidden={tab !== 'timer'}><Countdown /></div>
    <div hidden={tab !== 'stopwatch'}><Stopwatch /></div>
    <div className="widget-foot"><span>Runs on this device</span><span>Sound plays when the timer ends</span></div>
  </>;
}
