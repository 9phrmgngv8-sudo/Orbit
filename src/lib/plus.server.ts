/** Server-side Plus entitlement check; the client lock is presentation only. */
import { storeEntitlementActive, type RevenueCatSubscriber } from './store-entitlement';
import { PLUS_CACHE_MS, PLUS_DAILY_LIMITS, TtlCache, plusLimitMessage, usageAllowed, type PlusFeature } from './usage-limits';

type Ctx = { supabase: { rpc: (fn: 'has_active_subscription', args: { user_uuid: string; check_env: string }) => PromiseLike<{ data: boolean | null; error: unknown }> }; userId: string };
export function paymentsEnv(): 'sandbox' | 'live' {
  return String(import.meta.env?.['VITE_PAYMENTS_CLIENT_TOKEN'] ?? '').startsWith('test_') ? 'sandbox' : 'live';
}

/** Website subscription bought through Paddle. */
async function webPlus(context: Ctx): Promise<boolean> {
  const { data, error } = await context.supabase.rpc('has_active_subscription', { user_uuid: context.userId, check_env: paymentsEnv() });
  return !error && Boolean(data);
}

// Short per-instance cache so Plus cards don't call RevenueCat on every refresh.
const storeCache = new Map<string, { at: number; active: boolean }>();
const STORE_CACHE_MS = 60_000;

/**
 * App Store / Google Play subscription, verified by RevenueCat. The apps identify buyers by
 * their Orbit account id, so a purchase on the phone unlocks Plus on the website too.
 * Needs the REVENUECAT_SECRET_KEY secret; without it, store purchases are simply not counted.
 */
export async function storePlus(userId: string, fresh = false): Promise<boolean> {
  const key = process.env['REVENUECAT_SECRET_KEY'];
  if (!key) return false;
  const hit = storeCache.get(userId);
  if (!fresh && hit && Date.now() - hit.at < STORE_CACHE_MS) return hit.active;
  try {
    const res = await fetch(`https://api.revenuecat.com/v1/subscribers/${encodeURIComponent(userId)}`, {
      headers: { Authorization: `Bearer ${key}`, accept: 'application/json' },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) { console.error(`RevenueCat check failed [${res.status}]`); return hit?.active ?? false; }
    const body = (await res.json()) as { subscriber?: RevenueCatSubscriber };
    const active = storeEntitlementActive(body.subscriber);
    storeCache.set(userId, { at: Date.now(), active });
    return active;
  } catch (e) {
    console.error('RevenueCat check error', e);
    return hit?.active ?? false;
  }
}

export async function plusSource(context: Ctx, fresh = false): Promise<'web' | 'store' | null> {
  if (await webPlus(context)) return 'web';
  if (await storePlus(context.userId, fresh)) return 'store';
  return null;
}

export async function requirePlus(context: Ctx): Promise<void> {
  if (!(await plusSource(context))) throw new Error('Orbit Plus is required for this card.');
}

/** Counts one paid look-up; returns a message when today's limit is used up, otherwise null. */
export async function claimPlusUsage(context: unknown, feature: PlusFeature): Promise<string | null> {
  const { data, error } = await (context as UsageCtx).supabase.rpc('claim_ai_usage', { _feature: `plus_${feature}`, _limit: PLUS_DAILY_LIMITS[feature] });
  if (error) { console.error('Plus usage check failed', error); return 'This card is busy right now. Try again in a minute.'; }
  return usageAllowed(Number(data)) ? null : plusLimitMessage(feature);
}

type UsageCtx = { supabase: { rpc: (fn: 'claim_ai_usage', args: { _feature: string; _limit: number }) => PromiseLike<{ data: number | null; error: unknown }> } };
const paidCaches = new Map<PlusFeature, TtlCache<unknown>>();
const hasError = (v: unknown) => !!v && typeof v === 'object' && 'error' in v && Boolean((v as { error: unknown }).error);

/**
 * Runs a paid Plus look-up at most PLUS_DAILY_LIMITS[feature] times per member per day.
 * Identical questions reuse a cached answer (shared, not counted) for PLUS_CACHE_MS[feature].
 * Failed answers are not cached, so a retry can still succeed.
 */
export async function paidPlusCall<T>(context: unknown, feature: PlusFeature, key: string, load: () => Promise<T>, limited: (message: string) => T): Promise<T> {
  let cache = paidCaches.get(feature);
  if (!cache) { cache = new TtlCache<unknown>(PLUS_CACHE_MS[feature]); paidCaches.set(feature, cache); }
  const hit = cache.get(key);
  if (hit !== undefined) return hit as T;
  const blocked = await claimPlusUsage(context, feature);
  if (blocked) return limited(blocked);
  const value = await load();
  if (!hasError(value)) cache.set(key, value);
  return value;
}
