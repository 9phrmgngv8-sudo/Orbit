import { nativePlatform, nativePlugin } from './native-app';
import { REVENUECAT_PUBLIC_KEYS } from './store-billing-config';
import { STORE_ENTITLEMENT } from './store-entitlement';

/**
 * Orbit Plus through Apple / Google in-app purchase, using the RevenueCat plugin in the app shell
 * (@revenuecat/purchases-capacitor). Buyers are identified by their Orbit account id, so the server
 * can confirm Plus with RevenueCat and unlock it everywhere.
 */
export type StorePackage = {
  id: string;
  kind: 'monthly' | 'yearly' | 'other';
  title: string;
  price: string;
  period: string;
  raw: unknown;
};

type CustomerInfo = { entitlements?: { active?: Record<string, unknown> }; managementURL?: string | null };
type RawPackage = { identifier: string; packageType?: string; product?: { title?: string; priceString?: string; subscriptionPeriod?: string | null } };

function purchases() {
  return nativePlugin('Purchases');
}

function publicKey(): string {
  const platform = nativePlatform();
  return platform === 'ios' ? REVENUECAT_PUBLIC_KEYS.ios : platform === 'android' ? REVENUECAT_PUBLIC_KEYS.android : '';
}

/** True inside the store apps once the RevenueCat plugin and key are in place. */
export function storeBillingAvailable(): boolean {
  return purchases() !== null && publicKey() !== '';
}

let configuredFor: string | null = null;

/** Configure RevenueCat for this Orbit account (switching accounts logs the store customer in again). */
export async function connectStoreAccount(userId: string): Promise<void> {
  const rc = purchases();
  if (!rc) throw new Error('In-app purchases are not available in this version of the app.');
  if (configuredFor === userId) return;
  const already = (await rc.isConfigured?.().catch(() => null))?.isConfigured === true;
  if (!already) await rc.configure?.({ apiKey: publicKey(), appUserID: userId });
  else await rc.logIn?.({ appUserID: userId });
  configuredFor = userId;
}

const periodLabel = (iso: string | null | undefined, type?: string) => {
  if (type === 'ANNUAL' || iso === 'P1Y') return 'per year';
  if (type === 'MONTHLY' || iso === 'P1M') return 'per month';
  if (iso === 'P1W') return 'per week';
  return '';
};

export async function storePackages(userId: string): Promise<StorePackage[]> {
  await connectStoreAccount(userId);
  const offerings = (await purchases()?.getOfferings?.()) as { current?: { availablePackages?: RawPackage[] } | null } | undefined;
  const list = offerings?.current?.availablePackages ?? [];
  return list.map(p => ({
    id: p.identifier,
    kind: p.packageType === 'ANNUAL' ? 'yearly' : p.packageType === 'MONTHLY' ? 'monthly' : 'other',
    title: p.packageType === 'ANNUAL' ? 'Yearly' : p.packageType === 'MONTHLY' ? 'Monthly' : (p.product?.title ?? 'Orbit Plus'),
    price: p.product?.priceString ?? '',
    period: periodLabel(p.product?.subscriptionPeriod, p.packageType),
    raw: p,
  } satisfies StorePackage)).sort((a, b) => (a.kind === 'yearly' ? 0 : 1) - (b.kind === 'yearly' ? 0 : 1));
}

const hasPlus = (info: CustomerInfo | undefined) => Boolean(info?.entitlements?.active?.[STORE_ENTITLEMENT]);

function tellAppPlusChanged() {
  window.dispatchEvent(new Event('orbit-plus-refresh'));
}

export class PurchaseCancelled extends Error {}

/** Opens Apple's / Google's purchase sheet. Resolves true when Plus is active afterwards. */
export async function buyStorePackage(userId: string, pkg: StorePackage): Promise<boolean> {
  await connectStoreAccount(userId);
  try {
    const result = (await purchases()?.purchasePackage?.({ aPackage: pkg.raw })) as { customerInfo?: CustomerInfo } | undefined;
    tellAppPlusChanged();
    return hasPlus(result?.customerInfo);
  } catch (e) {
    const err = e as { code?: string | number; userCancelled?: boolean; message?: string };
    if (err?.userCancelled || String(err?.code) === '1') throw new PurchaseCancelled('Purchase cancelled.');
    throw new Error(err?.message || 'The purchase could not be completed.');
  }
}

/** Re-links earlier App Store / Google Play purchases to this Orbit account. */
export async function restoreStorePurchases(userId: string): Promise<boolean> {
  await connectStoreAccount(userId);
  const result = (await purchases()?.restorePurchases?.()) as { customerInfo?: CustomerInfo } | undefined;
  tellAppPlusChanged();
  return hasPlus(result?.customerInfo);
}

/** Apple's / Google's own page for cancelling or changing the subscription. */
export async function storeManagementUrl(userId: string): Promise<string> {
  await connectStoreAccount(userId).catch(() => {});
  const info = ((await purchases()?.getCustomerInfo?.().catch(() => null)) as { customerInfo?: CustomerInfo } | null)?.customerInfo;
  if (info?.managementURL) return info.managementURL;
  return nativePlatform() === 'ios' ? 'https://apps.apple.com/account/subscriptions' : 'https://play.google.com/store/account/subscriptions';
}
