# Orbit store preparation and draft pricing

Prepared 31 October 2026. Nothing submitted or published; no payment processor, native billing or paid feed enabled.

## What can be reviewed now

Open **Orbit Plus · store preview** on the dashboard. Switch Apple/Google and monthly/yearly, preview the purchase disclosure, and try restore. These controls do not simulate a successful transaction or grant entitlements. They are web designs, not authentic store payment sheets or signed binaries.

Draft USD prices: **$9.99/month** and **$99.99/year**, saving $19.89 against twelve monthly payments. Actual localized prices, taxes and terms must come from configured store products. The price is provisional, not evidence of customer willingness to pay or guaranteed profitability.

## Conditional cost model

Assumptions: $500/month forex budget, $100 flights, $100 commercial weather/air, $50 base infrastructure. Total fixed budget $750/month. Add $0.30 AI per paying user (hypothetical 30 digests × $0.01) and $0.50 variable infrastructure per paying user. No usage measurement validates those AI/infrastructure figures. The preview does not enforce a digest limit.

At 30% commission, annual subscribers yield $5.83275 monthly-equivalent receipts each. After $0.80 variable cost, about 150 annual subscribers cover the modeled fixed budget. Monthly subscribers yield $6.993 each; about 122 cover that budget. Neither threshold includes free users, taxes, refunds, support, native development, developer-account fees, the existing Lovable subscription, overages or a licensing surcharge. It is not a profit guarantee.

Provider evidence:
- Twelve Data [business pricing](https://twelvedata.com/pricing-business) advertises $499/month Venture; [pricing.md](https://twelvedata.com/pricing.md) conflicts at $149. Public forex display, Saudi coverage and native rights require written approval. $500 is only a budget placeholder. The user's free-only forex restriction remains active.
- [aviationstack](https://aviationstack.com/pricing) advertises $49.99/month Basic with 10,000 requests and commercial use. The $100 budget does not establish sufficient quota for 500 or 1,000 users; evaluate cache permissions, actual flight usage and overages. Coverage and display terms remain unverified.
- [Open-Meteo](https://open-meteo.com/en/pricing) requires commercial licensing for subscription apps. The $100 weather budget is hypothetical, not a quoted plan price. Existing free access must not be treated as licensed for a paid launch.
- AI digests remain user-triggered. Actual gateway model/token costs must be measured before promising a monthly quota.
- Official [NWS alerts](https://www.weather.gov/documentation/services-web-alerts) cover the U.S.; refreshing once a minute does not certify minute-level measurement accuracy.

## Submission walkthrough

1. Finalize free and paid benefits; obtain licensed feed contracts without claiming unconnected features as available. Approve an exact operating budget before purchasing.
2. Enroll in Apple Developer Program and register Google Play Console. Typical enrollment costs previously verified are $99/year Apple and $25 once Google; confirm local checkout, tax and eligibility. Apple membership supports iOS/macOS distribution, but builds and review are separate.
3. Export source for separate native development. iOS needs Xcode and signing on a Mac; Android needs a signed Android App Bundle; macOS requires its own compatible target. Capacitor is a possible iOS/Android shell, not a ready-made macOS deliverable. TanStack server functions must remain securely hosted; this SSR project cannot simply be copied as a static native web asset bundle. Do not submit a basic website wrapper assuming approval.
4. Implement StoreKit/Play Billing in native targets. Configure real store product IDs. Build authenticated server transaction validation and durable entitlements. Handle cross-account ownership, renewal notifications, refunds, expiration, grace periods, restore and purchase management. Browser-local state is never authority for premium access.
5. Finish account deletion, real privacy/terms/support pages, store privacy forms, subscription disclosures, sign-in compliance, accessibility and permissions. Inspect actual SDK behavior before completing disclosures. The current preview does not provide final legal documents or account deletion.
6. Test on real devices through Apple sandbox/TestFlight and Google license testing/internal/closed tracks. New personal Google accounts may require 12 testers opted in for 14 continuous days before production access. Verify account-specific requirements. Include canceled, refunded and expired transactions.
7. Prepare accurate device screenshots, app icon, store descriptions, ratings, countries and review credentials. Do not use this browser preview as proof of native rendering, background features or home-screen widgets.
8. Submit the app and subscription products for review, resolve feedback and choose manual/staged release. No guaranteed approval. No publishing action has been taken here.

Official references: [Apple submission](https://developer.apple.com/app-store/submitting/), [Apple review rules](https://developer.apple.com/app-store/review/guidelines/), [Apple small-business fees](https://developer.apple.com/app-store/small-business-program/), [Google testing](https://support.google.com/googleplay/android-developer/answer/14151465), [Google service fees](https://support.google.com/googleplay/android-developer/answer/112622).