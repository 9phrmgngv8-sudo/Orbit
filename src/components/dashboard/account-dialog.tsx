import { useEffect, useState } from 'react';
import { useServerFn } from '@tanstack/react-start';
import type { User } from '@supabase/supabase-js';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { getBilling, billingPortal, switchPlan, updateDisplayName, deleteAccount } from '@/lib/account.functions';
import { PLUS_PRICES, isPlusPriceId, plusEntitled, type PlusPriceId, type SubscriptionView } from '@/lib/billing';
import { supabase } from '@/integrations/supabase/client';
import { useNativeApp } from '@/lib/native-app';
import { StoreSubscriptionSection } from './store-paywall';

export function AccountDialog({ open, onOpenChange, user, isPlus = false, onSignOut }: { open: boolean; onOpenChange: (v: boolean) => void; user: User; isPlus?: boolean; onSignOut: () => void }) {
  // Store apps: subscriptions are bought and managed through Apple / Google, never the web checkout.
  const native = useNativeApp();
  const fetchBilling = useServerFn(getBilling); const portal = useServerFn(billingPortal); const swap = useServerFn(switchPlan); const rename = useServerFn(updateDisplayName); const remove = useServerFn(deleteAccount);
  const [sub, setSub] = useState<SubscriptionView | null>(null); const [loaded, setLoaded] = useState(false);
  const [name, setName] = useState(String(user.user_metadata['full_name'] ?? '')); const [msg, setMsg] = useState(''); const [busy, setBusy] = useState(false); const [confirm, setConfirm] = useState('');
  const load = async () => { try { setSub(await fetchBilling()); } catch { setMsg('Could not load your subscription.'); } finally { setLoaded(true); } };
  useEffect(() => { if (open) { setMsg(''); setConfirm(''); void load(); } }, [open]);
  const run = async (fn: () => Promise<void>) => { setBusy(true); setMsg(''); try { await fn(); } catch (e) { setMsg(e instanceof Error ? e.message : 'Something went wrong.'); } finally { setBusy(false); } };
  const active = plusEntitled(sub); const plan = sub && isPlusPriceId(sub.priceId) ? sub.priceId : null; const other: PlusPriceId = plan === 'orbit_plus_yearly' ? 'orbit_plus_monthly' : 'orbit_plus_yearly';
  const end = sub?.periodEnd ? new Date(sub.periodEnd).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' }) : null;
  const status = !sub ? 'Free plan' : sub.status === 'past_due' ? 'Payment failed — Plus is locked until the payment goes through' : !active ? 'Plus has ended' : sub.cancelAtPeriodEnd || sub.status === 'canceled' ? `Cancelled — Plus stays on until ${end}` : `Renews on ${end}`;
  return <Dialog open={open} onOpenChange={onOpenChange}><DialogContent className="account-dialog">
    <DialogTitle>My account</DialogTitle><DialogDescription>{user.email}</DialogDescription>
    <section className="space-y-2"><b>Display name</b><div className="flex gap-2"><Input value={name} maxLength={60} onChange={e => setName(e.target.value)} aria-label="Display name" /><Button disabled={busy || !name.trim()} onClick={() => void run(async () => { await rename({ data: { name } }); await supabase.auth.refreshSession(); setMsg('Name saved.'); })}>Save</Button></div></section>
    {native ? <StoreSubscriptionSection user={user} isPlus={isPlus} /> : <section className="space-y-2"><b>Subscription</b>{!loaded ? <p className="muted-small">Loading…</p> : <>
      <p>{sub && plan ? `Orbit Plus · ${PLUS_PRICES[plan].short} (${PLUS_PRICES[plan].label})` : 'Orbit Free'}</p><p className="muted-small">{status}</p>
      {sub && <div className="flex flex-wrap gap-2">
        <Button variant="outline" disabled={busy} onClick={() => void run(async () => { const { url } = await portal(); window.open(url, '_blank', 'noopener'); })}>Manage billing</Button>
        {active && !sub.cancelAtPeriodEnd && sub.status !== 'canceled' && plan && <Button variant="outline" disabled={busy} onClick={() => void run(async () => { await swap({ data: { priceId: other } }); setMsg(`Switched to ${PLUS_PRICES[other].short}. The difference is charged now.`); setTimeout(() => void load(), 4000); })}>Switch to {PLUS_PRICES[other].short} ({PLUS_PRICES[other].label})</Button>}
      </div>}
      {sub && <p className="muted-small">Manage billing lets you cancel, update your card and download invoices.</p>}</>}</section>}
    <section className="space-y-2"><b>Delete account</b><p className="muted-small">{native ? 'This permanently deletes your account, saved cards and settings. App Store and Google Play subscriptions must be cancelled in your phone settings.' : 'This permanently deletes your account, saved cards and settings, and ends any subscription immediately.'} Type DELETE to confirm.</p><div className="flex gap-2"><Input value={confirm} onChange={e => setConfirm(e.target.value)} aria-label="Type DELETE to confirm" /><Button variant="destructive" disabled={busy || confirm !== 'DELETE'} onClick={() => void run(async () => { await remove({ data: { confirm: 'DELETE' } }); onOpenChange(false); onSignOut(); })}>Delete</Button></div></section>
    <Button variant="ghost" onClick={() => { onOpenChange(false); onSignOut(); }}>Sign out</Button>
    {msg && <p role="status" className="muted-small">{msg}</p>}
  </DialogContent></Dialog>;
}
