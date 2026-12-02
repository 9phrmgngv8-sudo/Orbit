import { useEffect, useState, useCallback, useRef } from 'react';
import { Lock, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { getPaddleEnvironment, openPlusCheckout } from '@/lib/paddle';
import type { User } from '@supabase/supabase-js';
import { PLUS_PRICES, type PlusPriceId } from '@/lib/billing';
import { getPlusStatus } from '@/lib/plus.functions';
import { NativePlusButton } from './store-paywall';

export function useIsPlus(user: User | null) {
  const [isPlus, setIsPlus] = useState(false);
  const current = useRef<string | null>(null);
  // App Store / Google Play Plus is checked on the server (RevenueCat), at most once a minute unless forced.
  const store = useRef<{ at: number; plus: boolean }>({ at: 0, plus: false });
  const check = useCallback(async (force = false) => {
    if (!user) { setIsPlus(false); return; }
    const id = user.id;
    const { data } = await supabase.rpc('has_active_subscription', { user_uuid: id, check_env: getPaddleEnvironment() });
    if (data) { if (current.current === id) setIsPlus(true); return; }
    if (force || Date.now() - store.current.at > 60000) {
      store.current.at = Date.now();
      try { store.current.plus = (await getPlusStatus({ data: { fresh: force } })).plus; } catch { /* keep the last known answer */ }
    }
    if (current.current === id) setIsPlus(store.current.plus);
  }, [user]);
  useEffect(() => { current.current = user?.id ?? null; store.current = { at: 0, plus: false }; setIsPlus(false); void check(); const t = setInterval(() => void check(), 15000); const r = () => { void check(true); setTimeout(() => void check(true), 4000); }; window.addEventListener('orbit-plus-refresh', r); return () => { clearInterval(t); window.removeEventListener('orbit-plus-refresh', r); }; }, [check, user]);
  return isPlus;
}

export function PaymentTestModeBanner() {
  if (getPaddleEnvironment() !== 'sandbox') return null;
  return <div className="test-mode-banner">All payments made in the preview are in test mode. <a href="https://docs.lovable.dev/features/payments#test-and-live-environments" target="_blank" rel="noopener noreferrer">Read more</a></div>;
}

export function PlusButton({ user, isPlus, native = false, onSignIn, onManage }: { user: User | null; isPlus: boolean; native?: boolean; onSignIn: () => void; onManage?: () => void }) {
  const [open, setOpen] = useState(false); const [busy, setBusy] = useState(false); const [err, setErr] = useState('');
  // Store apps: Plus is sold only through Apple / Google in-app purchase.
  if (native && !isPlus) return <NativePlusButton user={user} onSignIn={onSignIn} />;
  if (isPlus) return <button type="button" className="plan-badge plus-active" onClick={onManage} title="Manage subscription"><Sparkles size={13} /> Plus</button>;
  const buy = async (price: PlusPriceId) => {
    if (!user) { onSignIn(); return; }
    setBusy(true); setErr('');
    try { await openPlusCheckout(price, { id: user.id, email: user.email }); setOpen(false); } catch (e) { setErr(e instanceof Error ? e.message : 'Checkout could not open'); } finally { setBusy(false); }
  };
  return <div className="plus-menu">
    <Button className="plus-button" onClick={() => setOpen(o => !o)}><Sparkles size={14} /> Get Plus</Button>
    {open && <div className="plus-popover" role="dialog" aria-label="Orbit Plus plans">
      <b>Orbit Plus</b><p>Price tracker, traffic, investments, stocks, local prices and city comparison.</p>
      <Button disabled={busy} onClick={() => void buy('orbit_plus_monthly')}>{PLUS_PRICES.orbit_plus_monthly.label}</Button>
      <Button variant="outline" disabled={busy} onClick={() => void buy('orbit_plus_yearly')}>{PLUS_PRICES.orbit_plus_yearly.label}</Button>
      {!user && <small>Sign in first so Plus is saved to your account.</small>}
      {err && <small role="alert">{err}</small>}
    </div>}
  </div>;
}

export function LockedCard({ title, onUnlock }: { title: string; onUnlock: () => void }) {
  return <article className="widget widget-locked"><div className="widget-heading"><span className="widget-label"><Lock size={15} />{title}<span className="plan-badge">Plus</span></span></div>
    <div className="locked-body"><Lock size={28} /><p>This card is part of Orbit Plus.</p><Button onClick={onUnlock}>Unlock with Plus</Button></div></article>;
}
