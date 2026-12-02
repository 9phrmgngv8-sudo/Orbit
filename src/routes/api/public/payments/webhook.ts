import { createFileRoute } from '@tanstack/react-router';
import { createClient } from '@supabase/supabase-js';
import { verifyWebhook, EventName, type PaddleEnv } from '@/lib/paddle.server';
import { isNewerEvent } from '@/lib/billing';
function db() { return createClient(process.env['SUPABASE_URL']!, process.env['SUPABASE_SERVICE_ROLE_KEY']!); }
/** Throws on database errors so the payment provider retries delivery. */
async function sync(d: any, env: PaddleEnv, occurredAt: string, forceStatus?: string) {
  const sb = db();
  const { data: row, error: readErr } = await sb.from('subscriptions').select('user_id,last_event_at,environment').eq('paddle_subscription_id', d.id).maybeSingle();
  if (readErr) throw readErr;
  if (row && row.environment !== env) throw new Error('Subscription environment mismatch');
  if (row && !isNewerEvent(occurredAt, row.last_event_at)) return;
  const item = d.items?.[0]; const priceId = item?.price?.importMeta?.externalId; const productId = item?.product?.importMeta?.externalId;
  const fields = { status: forceStatus ?? d.status, current_period_start: d.currentBillingPeriod?.startsAt ?? null, current_period_end: d.currentBillingPeriod?.endsAt ?? null, cancel_at_period_end: d.scheduledChange?.action === 'cancel', last_event_at: occurredAt, updated_at: new Date().toISOString(), ...(priceId && productId ? { price_id: priceId, product_id: productId } : {}) };
  if (row) { const { error } = await sb.from('subscriptions').update(fields).eq('paddle_subscription_id', d.id).eq('environment', env); if (error) throw error; return; }
  const userId = d.customData?.userId;
  if (!userId || !priceId || !productId) throw new Error('Subscription event missing userId or catalog IDs');
  const { error } = await sb.from('subscriptions').insert({ ...fields, user_id: userId, paddle_subscription_id: d.id, paddle_customer_id: d.customerId, product_id: productId, price_id: priceId, environment: env });
  if (error) throw error;
}
export const Route = createFileRoute('/api/public/payments/webhook')({
  server: { handlers: { POST: async ({ request }) => {
    const env = (new URL(request.url).searchParams.get('env') === 'live' ? 'live' : 'sandbox') as PaddleEnv;
    let event;
    try { event = await verifyWebhook(request, env); } catch (e) { console.error('Webhook signature error:', e); return new Response('Invalid signature', { status: 400 }); }
    try {
      const at = event.occurredAt;
      if (event.eventType === EventName.SubscriptionCreated || event.eventType === EventName.SubscriptionUpdated || event.eventType === EventName.SubscriptionActivated || event.eventType === EventName.SubscriptionPastDue || event.eventType === EventName.SubscriptionResumed || event.eventType === EventName.SubscriptionPaused) await sync(event.data, env, at);
      else if (event.eventType === EventName.SubscriptionCanceled) await sync(event.data, env, at, 'canceled');
      else console.log('Unhandled event:', event.eventType);
      return Response.json({ received: true });
    } catch (e) { console.error('Webhook processing error:', e); return new Response('Processing error', { status: 500 }); }
  } } },
});
