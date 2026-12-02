import { useEffect, useState } from 'react';
import type { WidgetKind } from '@/lib/tracking';

/**
 * The Orbit iOS/Android apps are Capacitor shells that load this website.
 * Capacitor injects `window.Capacitor` into the page, and the shell also appends
 * "OrbitNativeApp" to the user agent. Nothing here imports Capacitor packages,
 * so the website build never depends on native code.
 */
export const NATIVE_USER_AGENT_MARK = 'OrbitNativeApp';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type PluginProxy = Record<string, (...args: any[]) => Promise<any>>;
export type CapacitorBridge = {
  isNativePlatform?: () => boolean;
  getPlatform?: () => string;
  isPluginAvailable?: (name: string) => boolean;
  Plugins?: Record<string, PluginProxy | undefined>;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  nativePromise?: (plugin: string, method: string, options?: unknown) => Promise<any>;
  PluginHeaders?: { name: string }[];
};

export function nativeBridge(): CapacitorBridge | null {
  if (typeof window === 'undefined') return null;
  const bridge = (window as unknown as { Capacitor?: CapacitorBridge }).Capacitor;
  if (!bridge) return null;
  const native = bridge.isNativePlatform?.() ?? navigator.userAgent.includes(NATIVE_USER_AGENT_MARK);
  return native ? bridge : null;
}

/** 'ios' | 'android' inside the store apps, otherwise 'web'. */
export function nativePlatform(): 'ios' | 'android' | 'web' {
  const p = nativeBridge()?.getPlatform?.();
  if (p === 'ios' || p === 'android') return p;
  if (typeof navigator !== 'undefined' && navigator.userAgent.includes(NATIVE_USER_AGENT_MARK)) return /iPhone|iPad|iPod/.test(navigator.userAgent) ? 'ios' : 'android';
  return 'web';
}

/**
 * A native plugin of the app shell. Uses the bridge's plugin object when present, otherwise calls
 * the plugin directly through Capacitor's native bridge (the website does not bundle @capacitor/core).
 */
export function nativePlugin(name: string): PluginProxy | null {
  const bridge = nativeBridge();
  if (!bridge) return null;
  const ready = bridge.Plugins?.[name];
  if (ready) return ready;
  const call = bridge.nativePromise;
  if (!call) return null;
  const listed = bridge.PluginHeaders ? bridge.PluginHeaders.some(h => h.name === name) : bridge.isPluginAvailable?.(name) ?? true;
  if (!listed) return null;
  return new Proxy({} as PluginProxy, { get: (_t, method) => typeof method === 'string' && method !== 'then' ? (options?: unknown) => call.call(bridge, name, method, options ?? {}) : undefined });
}

export function isNativeApp(): boolean {
  if (typeof window === 'undefined') return false;
  return nativeBridge() !== null || navigator.userAgent.includes(NATIVE_USER_AGENT_MARK);
}

/** False during server rendering and the first client render, so hydration stays consistent. */
export function useNativeApp(): boolean {
  const [native, setNative] = useState(false);
  useEffect(() => {
    const value = isNativeApp();
    setNative(value);
    document.documentElement.classList.toggle('orbit-native', value);
  }, []);
  return native;
}

/**
 * Cards hidden inside the store apps:
 * - Flights, ships, holidays: no data source is connected yet, and reviewers reject cards that cannot load.
 * - Gmail and Calendar: Google's sign-in cannot run inside an app web view.
 */
export const nativeHiddenKinds: readonly WidgetKind[] = ['flights', 'ships', 'holidays', 'gmail', 'calendar'];
export const hiddenInNativeApp = (kind: WidgetKind, native: boolean) => native && nativeHiddenKinds.includes(kind);

/** Website-only pages (web checkout, pricing, owner tools) that the apps redirect to the dashboard. */
export const nativeBlockedPaths = ['/pricing', '/store-preview', '/checkout/success', '/business', '/refund'] as const;
export const blockedInNativeApp = (pathname: string) =>
  nativeBlockedPaths.some(path => pathname === path || pathname.startsWith(`${path}/`));
