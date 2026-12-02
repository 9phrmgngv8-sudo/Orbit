import { describe, it, expect } from 'vitest';
import { moonPhase, kpLevel, parseSites, upcomingSkyEvents } from '@/lib/space';
describe('space helpers', () => {
  it('reports a full moon near a known full moon', () => { const m = moonPhase(Date.UTC(2026, 9, 26, 4)); expect(m.name).toBe('Full moon'); expect(m.illumination).toBeGreaterThan(0.95); });
  it('next new moon is within one cycle', () => { const now = Date.UTC(2026, 10, 7); const m = moonPhase(now); expect(m.nextNew - now).toBeLessThan(29.6 * 86400000); expect(m.nextNew).toBeGreaterThan(now); });
  it('labels storm levels', () => { expect(kpLevel(5).storm).toBe('G1 minor storm'); expect(kpLevel(2).storm).toBe('Quiet'); });
  it('accepts only public hostnames', () => { expect(parseSites('https://Google.com/x, 127.0.0.1, localhost, printer.local, x.com')).toEqual(['google.com', 'x.com']); });
  it('blocks arbitrary outbound destinations and deceptive subdomains', () => { expect(parseSites('attacker-controlled.example, google.com.attacker.example, private.internal')).toEqual([]); });
  it('lists only future sky events', () => { expect(upcomingSkyEvents(Date.UTC(2027, 0, 1))[0]!.title).toContain('Quadrantids'); });
});
