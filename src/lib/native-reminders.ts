import { nativePlugin } from '@/lib/native-app';
import type { Widget } from '@/lib/tracking';

/** iOS keeps at most 64 pending local notifications per app; stay under it. */
export const MAX_NATIVE_REMINDERS = 60;
const STORED_IDS_KEY = 'orbit-native-reminder-ids';

export type NativeReminder = { id: number; title: string; body: string; at: number };

/** Stable positive 31-bit id from a string key, as local notifications require integer ids. */
export function reminderId(key: string): number {
  let hash = 5381;
  for (let i = 0; i < key.length; i++) hash = ((hash * 33) ^ key.charCodeAt(i)) | 0;
  return (hash & 0x7fffffff) || 1;
}

/** Upcoming reminders the user switched on: countdown alerts, task reminders and bill/expiry reminders. */
export function upcomingReminders(widgets: Widget[], now: number): NativeReminder[] {
  const list: NativeReminder[] = [];
  const add = (key: string, title: string, body: string, when: string | undefined) => {
    const at = when ? Date.parse(when) : NaN;
    if (Number.isFinite(at) && at > now) list.push({ id: reminderId(key), title, body, at });
  };
  for (const w of widgets) {
    if (w.kind === 'countdown' && w.alert) add(`countdown:${w.id}`, w.subject || 'Countdown', `${w.subject || 'Your countdown'} has arrived.`, w.date);
    for (const task of w.tasks ?? []) {
      if (task.remind && !task.done) add(`task:${w.id}:${task.id}`, 'Task reminder', task.title, task.due);
    }
    for (const item of w.renewals ?? []) {
      if (item.remind && !item.done) add(`renewal:${w.id}:${item.id}`, item.type === 'expiry' ? 'Expiry reminder' : 'Bill reminder', `${item.title} is due.`, item.due);
    }
  }
  return list.sort((a, b) => a.at - b.at).slice(0, MAX_NATIVE_REMINDERS);
}

function storedIds(): number[] {
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(STORED_IDS_KEY) ?? '[]');
    return Array.isArray(parsed) ? parsed.filter((v): v is number => Number.isInteger(v)) : [];
  } catch { return []; }
}

let running: Promise<void> = Promise.resolve();

/** Replace this app's scheduled phone notifications with the current reminders. Does nothing on the website. */
export function syncNativeReminders(widgets: Widget[]): Promise<void> {
  running = running.catch(() => {}).then(async () => {
    const notifications = nativePlugin('LocalNotifications');
    if (!notifications) return;
    const reminders = upcomingReminders(widgets, Date.now());
    const previous = storedIds();
    if (previous.length) await notifications.cancel?.({ notifications: previous.map(id => ({ id })) }).catch(() => {});
    window.localStorage.setItem(STORED_IDS_KEY, '[]');
    if (!reminders.length) return;
    let permission = (await notifications.checkPermissions?.().catch(() => null))?.display;
    if (permission === 'prompt' || permission === 'prompt-with-rationale') permission = (await notifications.requestPermissions?.().catch(() => null))?.display;
    if (permission !== 'granted') return;
    await notifications.schedule?.({
      notifications: reminders.map(r => ({ id: r.id, title: r.title, body: r.body, schedule: { at: new Date(r.at), allowWhileIdle: true } })),
    });
    window.localStorage.setItem(STORED_IDS_KEY, JSON.stringify(reminders.map(r => r.id)));
  }).catch(() => { /* notifications are best-effort; in-app reminders still work */ });
  return running;
}
