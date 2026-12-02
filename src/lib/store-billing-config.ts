/**
 * RevenueCat PUBLIC app keys (safe to publish; they can only read offerings and start purchases).
 * Find them in RevenueCat → Project settings → API keys. iOS keys start with "appl_", Android keys with "goog_".
 * While a key is empty, the app shows "Plus purchases are coming soon" instead of the store paywall.
 */
export const REVENUECAT_PUBLIC_KEYS = {
  ios: '',
  android: '',
} as const;
