/** mm:ss (or h:mm:ss); with tenths for the stopwatch. Rounds countdowns up so 0:00 only shows at the end. */
export function formatDuration(ms: number, tenths = false): string {
  const t = Math.max(0, ms);
  const s = tenths ? Math.floor(t / 1000) : Math.ceil(t / 1000);
  const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, sec = s % 60;
  const core = `${h ? `${h}:${String(m).padStart(2, '0')}` : m}:${String(sec).padStart(2, '0')}`;
  return tenths ? `${core}.${Math.floor(t / 100) % 10}` : core;
}
