import { resolvePaddlePrice } from '@/utils/payments.functions';
const clientToken = import.meta.env['VITE_PAYMENTS_CLIENT_TOKEN'] as string | undefined;
declare global { interface Window { Paddle: any } }
export function getPaddleEnvironment(): 'sandbox' | 'live' { return clientToken?.startsWith('test_') ? 'sandbox' : 'live'; }
let ready = false; let loading: Promise<void> | null = null;
export async function initializePaddle() {
  if (ready) return;
  if (loading) return loading;
  if (!clientToken) throw new Error('Payments are not configured');
  loading = new Promise<void>((resolve, reject) => {
    const s = document.createElement('script'); s.src = 'https://cdn.paddle.com/paddle/v2/paddle.js';
    s.onload = () => { window.Paddle.Environment.set(getPaddleEnvironment() === 'sandbox' ? 'sandbox' : 'production'); window.Paddle.Initialize({ token: clientToken, eventCallback: (e: { name?: string }) => { if (e?.name === 'checkout.completed') window.dispatchEvent(new Event('orbit-plus-refresh')); } }); ready = true; resolve(); };
    s.onerror = (e) => { loading = null; reject(e); }; document.head.appendChild(s);
  });
  return loading;
}
export async function openPlusCheckout(priceId: 'orbit_plus_monthly' | 'orbit_plus_yearly', user: { id: string; email?: string | undefined }) {
  await initializePaddle();
  const paddlePriceId = await resolvePaddlePrice({ data: { priceId, environment: getPaddleEnvironment() } });
  window.Paddle.Checkout.open({ items: [{ priceId: paddlePriceId, quantity: 1 }], customer: user.email ? { email: user.email } : undefined, customData: { userId: user.id }, settings: { displayMode: 'overlay', successUrl: `${window.location.origin}/checkout/success`, allowLogout: false, variant: 'one-page' } });
}
