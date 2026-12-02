import { useEffect, useState } from 'react';
import { Check, Sparkles } from 'lucide-react';
import type { User } from '@supabase/supabase-js';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { nativePlatform } from '@/lib/native-app';
import {
  buyStorePackage, PurchaseCancelled, restoreStorePurchases, storeBillingAvailable, storeManagementUrl, storePackages, type StorePackage,
} from '@/lib/store-billing';

const BENEFITS = ['Price tracker across shops', 'Live traffic for your commute', 'Investments, stocks & indices', 'Local prices and city cost comparison'];
const APPLE_EULA = 'https://www.apple.com/legal/internet-services/itunes/dev/stdeula/';

/** "Get Plus" inside the iOS / Android apps: Apple / Google in-app purchase only. */
export function NativePlusButton({ user, onSignIn }: { user: User | null; onSignIn: () => void }) {
  const [open, setOpen] = useState(false);
  return <>
    <Button className="plus-button" onClick={() => (user ? setOpen(true) : onSignIn())}><Sparkles size={14} /> Get Plus</Button>
    {user && <StorePaywall open={open} onOpenChange={setOpen} user={user} />}
  </>;
}

export function StorePaywall({ open, onOpenChange, user }: { open: boolean; onOpenChange: (v: boolean) => void; user: User }) {
  const [packages, setPackages] = useState<StorePackage[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const available = storeBillingAvailable();
  const store = nativePlatform() === 'ios' ? 'Apple ID' : 'Google Play account';

  useEffect(() => {
    if (!open || !available) return;
    setMsg(''); setPackages(null);
    storePackages(user.id).then(setPackages).catch(() => { setPackages([]); setMsg('Plans could not load. Check your connection and try again.'); });
  }, [open, available, user.id]);

  const run = async (fn: () => Promise<void>) => {
    setBusy(true); setMsg('');
    try { await fn(); } catch (e) { if (!(e instanceof PurchaseCancelled)) setMsg(e instanceof Error ? e.message : 'Something went wrong.'); } finally { setBusy(false); }
  };
  const buy = (pkg: StorePackage) => run(async () => {
    const active = await buyStorePackage(user.id, pkg);
    if (active) { setMsg('Welcome to Orbit Plus!'); setTimeout(() => onOpenChange(false), 1200); }
    else setMsg('Your purchase is being confirmed. Plus will unlock in a moment.');
  });
  const restore = () => run(async () => {
    setMsg((await restoreStorePurchases(user.id)) ? 'Plus restored.' : 'No active Plus subscription was found for this store account.');
  });

  return <Dialog open={open} onOpenChange={onOpenChange}><DialogContent className="store-paywall">
    <DialogTitle><Sparkles size={18} /> Orbit Plus</DialogTitle>
    <DialogDescription>More of your world, on every device you sign in to.</DialogDescription>
    <ul className="store-benefits">{BENEFITS.map(b => <li key={b}><Check size={16} />{b}</li>)}</ul>
    {!available ? <p className="muted-small">Plus purchases in the app are coming soon.</p>
      : packages === null ? <p className="muted-small">Loading plans…</p>
      : <div className="store-plans">{packages.map(p => <Button key={p.id} className="store-plan" variant={p.kind === 'yearly' ? 'default' : 'outline'} disabled={busy} onClick={() => void buy(p)}>
          <span>Orbit Plus · {p.title}</span><b>{p.price} {p.period}</b>
        </Button>)}
        {packages.length === 0 && !msg && <p className="muted-small">No plans are available right now.</p>}
      </div>}
    {msg && <p role="status" className="muted-small">{msg}</p>}
    {available && <Button variant="ghost" disabled={busy} onClick={() => void restore()}>Restore purchases</Button>}
    <p className="store-legal">
      Orbit Plus is an auto-renewing subscription. Payment is charged to your {store} when you confirm. It renews automatically at the same price
      for the same period unless you cancel at least 24 hours before the current period ends. Manage or cancel anytime in your {store} subscription settings.
      {' '}<a href={nativePlatform() === 'ios' ? APPLE_EULA : '/terms'} target="_blank" rel="noopener noreferrer">Terms of Use</a>
      {' · '}<a href="/terms" target="_blank" rel="noopener noreferrer">Orbit Terms</a>
      {' · '}<a href="/privacy" target="_blank" rel="noopener noreferrer">Privacy Policy</a>
    </p>
  </DialogContent></Dialog>;
}

/** Subscription section of the account dialog inside the apps. */
export function StoreSubscriptionSection({ user, isPlus }: { user: User; isPlus: boolean }) {
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [paywall, setPaywall] = useState(false);
  const available = storeBillingAvailable();
  const run = async (fn: () => Promise<void>) => { setBusy(true); setMsg(''); try { await fn(); } catch (e) { setMsg(e instanceof Error ? e.message : 'Something went wrong.'); } finally { setBusy(false); } };
  return <section className="space-y-2"><b>Subscription</b>
    <p>{isPlus ? 'Orbit Plus' : 'Orbit Free'}</p>
    <div className="flex flex-wrap gap-2">
      {!isPlus && available && <Button disabled={busy} onClick={() => setPaywall(true)}><Sparkles size={14} /> Get Plus</Button>}
      {available && <Button variant="outline" disabled={busy} onClick={() => void run(async () => { window.open(await storeManagementUrl(user.id), '_blank', 'noopener'); })}>Manage subscription</Button>}
      {available && <Button variant="outline" disabled={busy} onClick={() => void run(async () => { setMsg((await restoreStorePurchases(user.id)) ? 'Plus restored.' : 'No active Plus subscription was found for this store account.'); })}>Restore purchases</Button>}
    </div>
    <p className="muted-small">App Store and Google Play subscriptions are managed in your phone's subscription settings. Deleting your Orbit account does not cancel them.</p>
    {msg && <p role="status" className="muted-small">{msg}</p>}
    <StorePaywall open={paywall} onOpenChange={setPaywall} user={user} />
  </section>;
}
