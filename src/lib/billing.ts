/** Browser-safe Orbit Plus catalog and entitlement rules (mirrors has_active_subscription). */
export const PLUS_PRODUCT_ID = 'orbit_plus';
export const PLUS_PRICES = {
  orbit_plus_monthly: { label: '$2.99 / month', short: 'Monthly', amount: 2.99, interval: 'month' },
  orbit_plus_yearly: { label: '$24.99 / year', short: 'Yearly', amount: 24.99, interval: 'year' },
} as const;
export type PlusPriceId = keyof typeof PLUS_PRICES;
export const isPlusPriceId = (v: string): v is PlusPriceId => v in PLUS_PRICES;
export type SubscriptionView = { status: string; productId: string; priceId: string; periodEnd: string | null; cancelAtPeriodEnd: boolean };
/** Cancelled subscriptions keep Plus until the paid period ends; failed renewals (past_due) lock Plus right away. */
export function plusEntitled(s: SubscriptionView | null, now = new Date()): boolean {
  if (!s || s.productId !== PLUS_PRODUCT_ID) return false;
  const end = s.periodEnd ? new Date(s.periodEnd) : null;
  if (s.status === 'active' || s.status === 'trialing') return !end || end > now;
  if (s.status === 'canceled') return !!end && end > now;
  return false;
}
/** A later webhook event never overwrites state from a newer one. */
export function isNewerEvent(incoming: string, stored: string | null | undefined): boolean {
  return !stored || new Date(incoming).getTime() >= new Date(stored).getTime();
}
