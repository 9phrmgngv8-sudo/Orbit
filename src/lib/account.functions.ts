import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { PLUS_PRICES, type SubscriptionView } from '@/lib/billing';
import { paymentsEnv } from '@/lib/plus.server';
type Row = { paddle_subscription_id: string; paddle_customer_id: string; status: string; product_id: string; price_id: string; current_period_end: string | null; cancel_at_period_end: boolean | null };
async function latest(supabase: any, userId: string): Promise<Row | null> {
  const { data, error } = await supabase.from('subscriptions').select('paddle_subscription_id,paddle_customer_id,status,product_id,price_id,current_period_end,cancel_at_period_end').eq('user_id', userId).eq('environment', paymentsEnv()).order('created_at', { ascending: false }).limit(1).maybeSingle();
  if (error) throw new Error('Could not load your subscription.');
  return data as Row | null;
}
async function providerError(res: Response) { const body = await res.text(); console.error(`Payments request failed [${res.status}]: ${body}`); return new Error(`Payments request failed (${res.status}).`); }
export const getBilling = createServerFn({ method: 'GET' }).middleware([requireSupabaseAuth]).handler(async ({ context }): Promise<SubscriptionView | null> => {
  const r = await latest(context.supabase, context.userId);
  return r ? { status: r.status, productId: r.product_id, priceId: r.price_id, periodEnd: r.current_period_end, cancelAtPeriodEnd: !!r.cancel_at_period_end } : null;
});
export const billingPortal = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const r = await latest(context.supabase, context.userId);
  if (!r) throw new Error('No subscription found for this account.');
  const { getPaddleClient } = await import('@/lib/paddle.server');
  const s = await getPaddleClient(paymentsEnv()).customerPortalSessions.create(r.paddle_customer_id, [r.paddle_subscription_id]);
  return { url: s.urls.general.overview };
});
export const switchPlan = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ priceId: z.enum(Object.keys(PLUS_PRICES) as ['orbit_plus_monthly', 'orbit_plus_yearly']) }).parse(d))
  .handler(async ({ context, data }) => {
    const r = await latest(context.supabase, context.userId);
    if (!r || !['active', 'trialing'].includes(r.status)) throw new Error('You need an active Plus subscription to switch plans.');
    if (r.price_id === data.priceId) return { switched: false };
    const env = paymentsEnv(); const { gatewayFetch } = await import('@/lib/paddle.server');
    const p = await gatewayFetch(env, `/prices?external_id=${encodeURIComponent(data.priceId)}`); if (!p.ok) throw await providerError(p);
    const id = ((await p.json()) as { data?: { id: string }[] }).data?.[0]?.id; if (!id) throw new Error('Plan not found.');
    const res = await gatewayFetch(env, `/subscriptions/${r.paddle_subscription_id}`, { method: 'PATCH', body: JSON.stringify({ items: [{ price_id: id, quantity: 1 }], proration_billing_mode: 'prorated_immediately' }) });
    if (!res.ok) throw await providerError(res);
    return { switched: true };
  });
export const updateDisplayName = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ name: z.string().trim().min(1).max(60) }).parse(d))
  .handler(async ({ context, data }) => {
    const { error } = await context.supabase.from('profiles').update({ display_name: data.name }).eq('id', context.userId); if (error) throw new Error('Could not save your name.');
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    const { error: e2 } = await supabaseAdmin.auth.admin.updateUserById(context.userId, { user_metadata: { full_name: data.name } }); if (e2) throw new Error('Could not save your name.');
    return { name: data.name };
  });
export const deleteAccount = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ confirm: z.literal('DELETE') }).parse(d))
  .handler(async ({ context }) => {
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    const { gatewayFetch } = await import('@/lib/paddle.server');
    const { data: subs, error } = await supabaseAdmin.from('subscriptions').select('paddle_subscription_id,status,environment').eq('user_id', context.userId);
    if (error) throw new Error('Could not check your subscription.');
    for (const s of subs ?? []) if (['active', 'trialing', 'past_due', 'paused'].includes(s.status)) {
      const res = await gatewayFetch(s.environment as 'sandbox' | 'live', `/subscriptions/${s.paddle_subscription_id}/cancel`, { method: 'POST', body: JSON.stringify({ effective_from: 'immediately' }) });
      if (!res.ok && res.status !== 404) throw await providerError(res);
    }
    // Remove this account's App Store / Google Play purchase record from RevenueCat (the store subscription itself is cancelled by the user in the store).
    const rcKey = process.env['REVENUECAT_SECRET_KEY'];
    if (rcKey) { const rc = await fetch(`https://api.revenuecat.com/v1/subscribers/${encodeURIComponent(context.userId)}`, { method: 'DELETE', headers: { Authorization: `Bearer ${rcKey}` }, signal: AbortSignal.timeout(8000) }).catch(() => null); if (rc && !rc.ok && rc.status !== 404) console.error(`RevenueCat delete failed [${rc.status}]`); }
    for (const t of ['dashboard_preferences', 'subscriptions', 'app_user_connections'] as const) { const { error: e } = await supabaseAdmin.from(t).delete().eq('user_id', context.userId); if (e) throw new Error('Could not delete your data.'); }
    const { error: de } = await supabaseAdmin.auth.admin.deleteUser(context.userId); if (de) throw new Error('Could not delete your account.');
    return { deleted: true };
  });
