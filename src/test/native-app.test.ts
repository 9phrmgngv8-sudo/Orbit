import { describe, it, expect, afterEach } from 'vitest';
import { upcomingReminders, reminderId, MAX_NATIVE_REMINDERS, syncNativeReminders } from '@/lib/native-reminders';
import { blockedInNativeApp, hiddenInNativeApp, isNativeApp } from '@/lib/native-app';
import type { Widget } from '@/lib/tracking';

const now = Date.parse('2026-12-01T12:00:00Z');
const base = { detail: '', alert: false } as const;
const widgets = [
  { ...base, id: 'c1', kind: 'countdown', subject: 'Trip', alert: true, date: '2026-12-05T08:00:00Z' },
  { ...base, id: 'c2', kind: 'countdown', subject: 'Off', alert: false, date: '2026-12-05T08:00:00Z' },
  { ...base, id: 'c3', kind: 'countdown', subject: 'Past', alert: true, date: '2026-11-01T08:00:00Z' },
  { ...base, id: 't1', kind: 'tasks', subject: 'Tasks', tasks: [
    { id: 'a', title: 'Call bank', due: '2026-12-02T09:00:00Z', priority: 'normal', done: false, remind: true, notified: false },
    { id: 'b', title: 'Done task', due: '2026-12-02T09:00:00Z', priority: 'normal', done: true, remind: true, notified: false },
    { id: 'c', title: 'No reminder', due: '2026-12-02T09:00:00Z', priority: 'normal', done: false, remind: false, notified: false },
  ] },
  { ...base, id: 'r1', kind: 'renewals', subject: 'Bills', renewals: [
    { id: 'x', title: 'Rent', due: '2026-12-01T13:00:00Z', amount: 1, currency: 'SAR', repeat: 'monthly', type: 'bill', done: false, remind: true, notified: false },
  ] },
] as unknown as Widget[];

describe('native reminders', () => {
  it('keeps only future reminders the user switched on, soonest first', () => {
    const list = upcomingReminders(widgets, now);
    expect(list.map(r => r.body)).toEqual(['Rent is due.', 'Call bank', 'Trip has arrived.']);
    expect(list[0]?.title).toBe('Bill reminder');
  });
  it('uses stable positive integer ids', () => {
    expect(reminderId('task:t1:a')).toBe(reminderId('task:t1:a'));
    expect(reminderId('task:t1:a')).not.toBe(reminderId('task:t1:b'));
    expect(reminderId('anything')).toBeGreaterThan(0);
    expect(Number.isInteger(reminderId('anything'))).toBe(true);
  });
  it('caps the number of scheduled reminders', () => {
    const many = Array.from({ length: 100 }, (_, i) => ({ ...base, id: `c${i}`, kind: 'countdown', subject: `C${i}`, alert: true, date: new Date(now + (i + 1) * 60000).toISOString() })) as unknown as Widget[];
    expect(upcomingReminders(many, now)).toHaveLength(MAX_NATIVE_REMINDERS);
  });
  it('does nothing on the website', async () => {
    await expect(syncNativeReminders(widgets)).resolves.toBeUndefined();
  });
});

describe('native app detection', () => {
  afterEach(() => { delete (window as unknown as { Capacitor?: unknown }).Capacitor; });
  it('is false in a normal browser', () => expect(isNativeApp()).toBe(false));
  it('is true inside the Capacitor shell', () => {
    (window as unknown as { Capacitor: unknown }).Capacitor = { isNativePlatform: () => true };
    expect(isNativeApp()).toBe(true);
  });
  it('hides web checkout pages and unfinished cards only in the app', () => {
    expect(blockedInNativeApp('/pricing')).toBe(true);
    expect(blockedInNativeApp('/checkout/success')).toBe(true);
    expect(blockedInNativeApp('/privacy')).toBe(false);
    expect(hiddenInNativeApp('flights', true)).toBe(true);
    expect(hiddenInNativeApp('flights', false)).toBe(false);
    expect(hiddenInNativeApp('price', true)).toBe(false);
    expect(hiddenInNativeApp('weather', true)).toBe(false);
  });
});
