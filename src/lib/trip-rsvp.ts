import { z } from 'zod';
import type { TripPlan } from './trip-planner';
export const rsvpResponses = ['going', 'maybe', 'no'] as const;
export type RsvpResponse = typeof rsvpResponses[number];
export const rsvpLabels: Record<RsvpResponse, { emoji: string; label: string; phrase: string }> = {
  going: { emoji: '✈️', label: "I'm in!", phrase: "✈️ I'm in!" },
  maybe: { emoji: '🤔', label: 'Thinking about it', phrase: '🤔 Thinking about it' },
  no: { emoji: '🙏', label: "Can't make it", phrase: "🙏 Can't make it this time" },
};
export const rsvpSchema = z.object({ code: z.string().regex(/^[A-Za-z0-9]{10,24}$/), name: z.string().trim().min(1).max(60), response: z.enum(rsvpResponses), note: z.string().trim().max(200).default('') });
export type Rsvp = { id: string; name: string; response: RsvpResponse; note: string; created_at: string };
export const inviteUrl = (code: string, origin = 'https://my-world-time.com') => `${origin}/trip/${code}`;
/** Public snapshot: only companions marked public, by first name, never their handles. */
export function inviteSnapshot(plan: TripPlan) {
  return { destination: plan.destination, start: plan.start, end: plan.end, notes: plan.notes, flights: plan.flights ?? [], stops: plan.stops.map(s => ({ title: s.title, date: s.date, time: s.time, location: s.location })), guide: plan.guide ?? null, packing: [...new Set([...(plan.packing ?? []).map(p => p.title), ...(plan.guide?.packing ?? [])])], crew: plan.people.filter(p => p.visibility === 'public').map(p => p.name) };
}
export type InviteSnapshot = ReturnType<typeof inviteSnapshot>;
export function tally(replies: Pick<Rsvp, 'response'>[]) { const t = { going: 0, maybe: 0, no: 0 }; replies.forEach(r => { t[r.response]++; }); return t; }
export function newInviteCode() { const a = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789'; const b = crypto.getRandomValues(new Uint8Array(14)); return Array.from(b, x => a[x % a.length]).join(''); }
