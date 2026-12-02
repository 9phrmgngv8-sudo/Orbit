import { createFileRoute, Link } from '@tanstack/react-router';
export const Route = createFileRoute('/checkout/success')({
  head: () => ({ meta: [{ title: 'Orbit Plus — Payment confirmation' }, { name: 'description', content: 'Return to Orbit while your subscription payment is verified.' }, { property: 'og:title', content: 'Orbit Plus — Payment confirmation' }, { property: 'og:description', content: 'Return to Orbit while your subscription payment is verified.' }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary' }] }),
  component: () => <main className="plus-success"><h1>Thanks for choosing Orbit Plus</h1><p>Your payment is being confirmed. Plus usually unlocks on your dashboard within a minute; open My account to see your plan and renewal date.</p><Link to="/">Back to dashboard</Link></main>,
});
