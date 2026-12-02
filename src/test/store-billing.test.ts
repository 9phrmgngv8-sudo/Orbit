import { describe, it, expect, afterEach, vi } from 'vitest';
import { storeEntitlementActive } from '@/lib/store-entitlement';

vi.mock('@/lib/store-billing-config', () => ({ REVENUECAT_PUBLIC_KEYS: { ios: 'appl_test', android: 'goog_test' } }));
import { buyStorePackage, PurchaseCancelled, restoreStorePurchases, storeBillingAvailable, storePackages } from '@/lib/store-billing';

const now = new Date('2026-12-02T00:00:00Z');

describe('store entitlement', () => {
  it('is active until the paid period ends', () => {
    expect(storeEntitlementActive({ entitlements: { plus: { expires_date: '2026-12-30T00:00:00Z' } } }, now)).toBe(true);
    expect(storeEntitlementActive({ entitlements: { plus: { expires_date: '2026-11-30T00:00:00Z' } } }, now)).toBe(false);
  });
  it('honours the store billing grace period', () => {
    expect(storeEntitlementActive({ entitlements: { plus: { expires_date: '2026-11-30T00:00:00Z', grace_period_expires_date: '2026-12-05T00:00:00Z' } } }, now)).toBe(true);
  });
  it('treats a missing entitlement as free and a null expiry as lifetime', () => {
    expect(storeEntitlementActive(undefined, now)).toBe(false);
    expect(storeEntitlementActive({ entitlements: {} }, now)).toBe(false);
    expect(storeEntitlementActive({ entitlements: { plus: { expires_date: null } } }, now)).toBe(true);
  });
});

describe('store billing in the app', () => {
  afterEach(() => { delete (window as unknown as { Capacitor?: unknown }).Capacitor; });
  const install = (overrides: Record<string, unknown> = {}) => {
    const calls: [string, unknown][] = [];
    const Purchases = {
      isConfigured: async () => ({ isConfigured: false }),
      configure: async (o: unknown) => { calls.push(['configure', o]); },
      logIn: async (o: unknown) => { calls.push(['logIn', o]); return {}; },
      getOfferings: async () => ({ current: { availablePackages: [
        { identifier: '$rc_monthly', packageType: 'MONTHLY', product: { priceString: '$2.99', subscriptionPeriod: 'P1M' } },
        { identifier: '$rc_annual', packageType: 'ANNUAL', product: { priceString: '$24.99', subscriptionPeriod: 'P1Y' } },
      ] } }),
      purchasePackage: async (o: unknown) => { calls.push(['purchase', o]); return { customerInfo: { entitlements: { active: { plus: {} } } } }; },
      restorePurchases: async () => ({ customerInfo: { entitlements: { active: {} } } }),
      ...overrides,
    };
    (window as unknown as { Capacitor: unknown }).Capacitor = { isNativePlatform: () => true, getPlatform: () => 'ios', Plugins: { Purchases } };
    return calls;
  };

  it('is unavailable on the website', () => expect(storeBillingAvailable()).toBe(false));

  it('lists yearly first and buys with the Orbit account id', async () => {
    const calls = install();
    expect(storeBillingAvailable()).toBe(true);
    const plans = await storePackages('user-1');
    expect(plans.map(p => `${p.title} ${p.price} ${p.period}`)).toEqual(['Yearly $24.99 per year', 'Monthly $2.99 per month']);
    expect(calls[0]).toEqual(['configure', { apiKey: 'appl_test', appUserID: 'user-1' }]);
    expect(await buyStorePackage('user-1', plans[0]!)).toBe(true);
    expect((calls.at(-1)?.[1] as { aPackage: { identifier: string } }).aPackage.identifier).toBe('$rc_annual');
    expect(await restoreStorePurchases('user-1')).toBe(false);
  });

  it('reports a cancelled purchase separately from a failure', async () => {
    install({ purchasePackage: async () => { throw { code: '1', message: 'cancelled' }; } });
    const plans = await storePackages('user-2');
    await expect(buyStorePackage('user-2', plans[0]!)).rejects.toBeInstanceOf(PurchaseCancelled);
  });
});
