// Planning values, not store products or permission to connect paid feeds.
export const orbitPlus = {
  monthlyCents: 999,
  yearlyCents: 9999,
  currency: 'USD',
  status: 'draft',
} as const;

export const planningCosts = {
  fixedMonthlyUsd: 750,
  aiPerSubscriberUsd: 0.30,
  infrastructurePerSubscriberUsd: 0.50,
  commission: 0.30,
} as const;

export function subscriptionEstimate(subscribers: number, period: 'monthly' | 'yearly') {
  if (!Number.isInteger(subscribers) || subscribers < 0) throw new Error('Invalid subscriber count');
  const grossPerMonth = period === 'monthly' ? orbitPlus.monthlyCents / 100 : orbitPlus.yearlyCents / 1200;
  const proceeds = subscribers * grossPerMonth * (1 - planningCosts.commission);
  const operatingCost = planningCosts.fixedMonthlyUsd + subscribers * (planningCosts.aiPerSubscriberUsd + planningCosts.infrastructurePerSubscriberUsd);
  return { proceeds, operatingCost, margin: proceeds - operatingCost };
}

export function yearlySavingCents() {
  return orbitPlus.monthlyCents * 12 - orbitPlus.yearlyCents;
}

export const storeSteps = [
  { title: '1. Confirm what Orbit sells', detail: 'Keep the core dashboard free. Finalize premium benefits, commercial feed rights, AI limits and support costs before selling. The draft prices are not live store products.' },
  { title: '2. Register developer accounts', detail: 'Apple Developer Program: typically US$99 per year. Google Play: US$25 one-time registration. Complete identity, business, banking and tax verification directly with each store; local terms and taxes can vary.' },
  { title: '3. Build the actual store apps', detail: 'Export the web source for a separate native build. iOS requires a signed Xcode build on a Mac; Android requires a signed Android App Bundle. macOS needs its own compatible app target and signing. A browser preview or home-screen installation is not a store binary, and a simple website wrapper may not pass review.' },
  { title: '4. Connect store billing securely', detail: 'Implement Apple StoreKit and Google Play Billing using the native store SDKs. Create monthly and yearly products in App Store Connect and Play Console. Verify transactions server-side; handle renewals, refunds, cancellation, grace periods, restore purchases and account ownership. Never unlock paid access from a browser simulation.' },
  { title: '5. Finish privacy and account controls', detail: 'Provide a real privacy policy, terms, subscription disclosures and support contact. Complete Apple privacy labels and Google Data safety from actual app behavior. Add working account deletion in-app and a web deletion-request path where Google requires it. Review sign-in rules, permissions and accessibility.' },
  { title: '6. Test purchases before launch', detail: 'Use Apple sandbox and TestFlight plus Google license testers and testing tracks. Test paid renewal, cancellation, refund and restore on real devices. New personal Google accounts may require 12 opted-in testers for 14 continuous days before requesting production access; check the requirement shown for your account.' },
  { title: '7. Prepare each store listing', detail: 'Upload accurate screenshots from each actual device app, app icon, description, age/content rating, support and privacy URLs. Choose countries, prices and subscription terms. Give reviewers a working account and clear review notes. Do not advertise unconnected live data or native widgets.' },
  { title: '8. Submit and release separately', detail: 'Submit the app and subscription products for review in each store. Resolve review feedback, then select manual release or a staged rollout. Store approval is not guaranteed. This preview does not submit, publish, charge or activate subscriptions.' },
] as const;