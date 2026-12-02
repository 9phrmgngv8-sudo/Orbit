/** Browser-safe rules for App Store / Google Play Plus, as reported by RevenueCat. */
export const STORE_ENTITLEMENT = 'plus';

export type RevenueCatSubscriber = {
  entitlements?: Record<string, { expires_date?: string | null; grace_period_expires_date?: string | null } | undefined>;
};

/**
 * Active while the paid period (or the store's billing grace period) has not ended.
 * Cancelled subscriptions keep Plus until the period they paid for ends; refunds end it at once,
 * because RevenueCat moves the expiry date to the refund time.
 */
export function storeEntitlementActive(subscriber: RevenueCatSubscriber | undefined, now = new Date()): boolean {
  const e = subscriber?.entitlements?.[STORE_ENTITLEMENT];
  if (!e) return false;
  if (e.expires_date === null || e.expires_date === undefined) return true; // lifetime
  const ends = [e.expires_date, e.grace_period_expires_date].filter((d): d is string => !!d).map(d => Date.parse(d)).filter(Number.isFinite);
  return ends.some(t => t > now.getTime());
}
