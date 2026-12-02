import * as sat from 'satellite.js';

const rad = Math.PI / 180;
// Low-precision sun position (ECI unit vector, km scale irrelevant), good to ~0.01°.
function sunEci(date: Date) {
  const n = date.getTime() / 86400000 + 2440587.5 - 2451545.0;
  const L = (280.46 + 0.9856474 * n) * rad;
  const g = (357.528 + 0.9856003 * n) * rad;
  const lambda = L + (1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * rad;
  const eps = (23.439 - 0.0000004 * n) * rad;
  return { x: Math.cos(lambda), y: Math.cos(eps) * Math.sin(lambda), z: Math.sin(eps) * Math.sin(lambda) };
}
function sunElevation(date: Date, latDeg: number, lonDeg: number) {
  const s = sunEci(date);
  const gmst = sat.gstime(date);
  const ra = Math.atan2(s.y, s.x), dec = Math.asin(s.z);
  const ha = gmst + lonDeg * rad - ra;
  const lat = latDeg * rad;
  return Math.asin(Math.sin(lat) * Math.sin(dec) + Math.cos(lat) * Math.cos(dec) * Math.cos(ha)) / rad;
}
function inSunlight(p: { x: number; y: number; z: number }, date: Date) {
  const s = sunEci(date);
  const dot = p.x * s.x + p.y * s.y + p.z * s.z;
  if (dot > 0) return true;
  const perp = Math.sqrt(Math.max(0, p.x * p.x + p.y * p.y + p.z * p.z - dot * dot));
  return perp > 6371;
}
const COMPASS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
const dir = (az: number) => COMPASS[Math.round((((az / rad) % 360) + 360) % 360 / 45) % 8]!;

export type Pass = { start: number; peak: number; end: number; maxElevation: number; from: string; to: string; visible: boolean; minutes: number };

/** Passes above 10° over the next `hours`, marking those where the station is sunlit while the sky is dark. */
export function predictPasses(tle1: string, tle2: string, lat: number, lon: number, now: number, hours = 72): Pass[] {
  const rec = sat.twoline2satrec(tle1, tle2);
  const obs = { latitude: lat * rad, longitude: lon * rad, height: 0.05 };
  const passes: Pass[] = [];
  let cur: (Pass & { visSteps: number }) | null = null;
  const step = 20000;
  for (let t = now; t < now + hours * 3600000; t += step) {
    const d = new Date(t);
    const pv = sat.propagate(rec, d);
    const pos = pv?.position;
    if (!pos || typeof pos === 'boolean') continue;
    const look = sat.ecfToLookAngles(obs, sat.eciToEcf(pos, sat.gstime(d)));
    const el = look.elevation / rad;
    if (el >= 10) {
      const seen = inSunlight(pos, d) && sunElevation(d, lat, lon) < -6;
      if (!cur) cur = { start: t, peak: t, end: t, maxElevation: el, from: dir(look.azimuth), to: dir(look.azimuth), visible: false, minutes: 0, visSteps: 0 };
      if (el > cur.maxElevation) { cur.maxElevation = el; cur.peak = t; }
      cur.end = t; cur.to = dir(look.azimuth);
      if (seen) cur.visSteps++;
    } else if (cur) {
      const { visSteps, ...p } = cur;
      passes.push({ ...p, maxElevation: Math.round(p.maxElevation), visible: visSteps >= 3, minutes: Math.max(1, Math.round((p.end - p.start) / 60000)) });
      cur = null;
    }
  }
  return passes;
}
