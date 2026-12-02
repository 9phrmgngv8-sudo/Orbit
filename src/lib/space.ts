// Browser-safe astronomy helpers and curated sky-event calendar.
const SYNODIC = 29.530588853; // days
const REF_NEW_MOON = Date.UTC(2000, 0, 6, 18, 14); // known new moon
const DAY = 86400000;

export type MoonInfo = { age: number; illumination: number; name: string; emoji: string; nextFull: number; nextNew: number };
const PHASES: [number, string, string][] = [
  [1.84, 'New moon', '🌑'], [5.53, 'Waxing crescent', '🌒'], [9.22, 'First quarter', '🌓'], [12.91, 'Waxing gibbous', '🌔'],
  [16.61, 'Full moon', '🌕'], [20.3, 'Waning gibbous', '🌖'], [23.99, 'Last quarter', '🌗'], [27.68, 'Waning crescent', '🌘'], [99, 'New moon', '🌑'],
];

export function moonPhase(now: number): MoonInfo {
  const days = (now - REF_NEW_MOON) / DAY;
  const age = ((days % SYNODIC) + SYNODIC) % SYNODIC;
  const illumination = (1 - Math.cos((2 * Math.PI * age) / SYNODIC)) / 2;
  const [, name, emoji] = PHASES.find(([limit]) => age < limit)!;
  const toFull = (SYNODIC / 2 - age + SYNODIC) % SYNODIC || SYNODIC;
  const toNew = SYNODIC - age;
  return { age, illumination, name, emoji, nextFull: now + toFull * DAY, nextNew: now + toNew * DAY };
}

export function distanceKm(a: { lat: number; lon: number }, b: { lat: number; lon: number }) {
  const r = Math.PI / 180;
  const h = Math.sin(((b.lat - a.lat) * r) / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(((b.lon - a.lon) * r) / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}

// Kp index → storm scale and the approximate geomagnetic latitude where aurora may be seen.
export function kpLevel(kp: number) {
  const storm = kp >= 9 ? 'G5 extreme storm' : kp >= 8 ? 'G4 severe storm' : kp >= 7 ? 'G3 strong storm' : kp >= 6 ? 'G2 moderate storm' : kp >= 5 ? 'G1 minor storm' : kp >= 4 ? 'Active' : 'Quiet';
  return { storm, auroraLat: Math.round(Math.max(40, 67 - 2.7 * kp)) };
}

export type SkyEvent = { date: string; title: string; kind: 'meteor' | 'eclipse' | 'planet'; note: string };
export const skyEvents: SkyEvent[] = [
  { date: '2026-11-17', title: 'Leonids meteor shower peak', kind: 'meteor', note: 'Up to ~15 meteors/hour after midnight' },
  { date: '2026-12-14', title: 'Geminids meteor shower peak', kind: 'meteor', note: 'Best shower of the year, up to ~120/hour' },
  { date: '2026-12-22', title: 'Ursids meteor shower peak', kind: 'meteor', note: 'Around 10/hour, northern sky' },
  { date: '2027-01-03', title: 'Quadrantids meteor shower peak', kind: 'meteor', note: 'Short, sharp peak, up to ~100/hour' },
  { date: '2027-02-06', title: 'Annular solar eclipse', kind: 'eclipse', note: 'Visible from South America and Africa' },
  { date: '2027-02-20', title: 'Penumbral lunar eclipse', kind: 'eclipse', note: 'Subtle shading of the full moon' },
  { date: '2027-04-22', title: 'Lyrids meteor shower peak', kind: 'meteor', note: 'Around 18/hour' },
  { date: '2027-05-06', title: 'Eta Aquariids peak', kind: 'meteor', note: 'Best from southern latitudes' },
  { date: '2027-07-18', title: 'Penumbral lunar eclipse', kind: 'eclipse', note: 'Slight dimming of the moon' },
  { date: '2027-08-02', title: 'Total solar eclipse', kind: 'eclipse', note: 'Path crosses Spain, North Africa, Egypt and Saudi Arabia' },
  { date: '2027-08-13', title: 'Perseids meteor shower peak', kind: 'meteor', note: 'Up to ~100/hour on dark nights' },
  { date: '2027-10-21', title: 'Orionids meteor shower peak', kind: 'meteor', note: 'Around 20/hour' },
  { date: '2027-11-17', title: 'Leonids meteor shower peak', kind: 'meteor', note: 'Up to ~15/hour' },
  { date: '2027-12-14', title: 'Geminids meteor shower peak', kind: 'meteor', note: 'Up to ~120/hour' },
];
export function upcomingSkyEvents(now: number, limit = 5) {
  const today = new Date(now).toISOString().slice(0, 10);
  return skyEvents.filter((e) => e.date >= today).slice(0, limit);
}

// Website status: only public https hostnames, never IP literals or local names.
export const supportedStatusSites = ['google.com', 'whatsapp.com', 'x.com', 'instagram.com', 'chatgpt.com', 'github.com', 'youtube.com', 'facebook.com', 'discord.com', 'reddit.com', 'my-world-time.com'] as const;
export function parseSites(detail: string) {
  const out: string[] = [];
  for (const raw of detail.split(',')) {
    const s = raw.trim().toLowerCase().replace(/^https?:\/\//, '').replace(/\/.*$/, '');
    if (supportedStatusSites.some(host => host === s) && !out.includes(s)) out.push(s);
  }
  return out.slice(0, 8);
}
