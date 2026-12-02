<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

## Application rules
- Business metrics require a protected business_owner role checked server-side before privileged reads; signup counts are aggregated without exposing account emails.
- Outage checks accept only the shared fixed hostname catalog and never follow redirects, preventing arbitrary outbound destinations.
- Normalize identical commute copies with a browser-safe helper during dashboard hydration and persistence; preserve routes with different configurations.
- Disconnected-card refresh controls report connection status without fake requests; active weather/news controls reuse their existing fetchers.
- Keep dashboard UI in focused dashboard modules and data validation/helpers in lib; this separates widget presentation from account persistence.
- Save widget configuration in owner-scoped dashboard_preferences through authenticated server functions; guest edits are intentionally temporary and never presented as saved.
- Profiles use the auth user UUID as their primary key with an idempotent signup trigger; this enforces one profile per account.
- Label disconnected market and transport feeds as samples until a real provider is configured; no sample price or position may be represented as live.
- Root owns the single auth identity-transition listener and broadcasts presentation updates; server handlers independently enforce access.
- Store appearance separately from widget configuration in dashboard_preferences; an application context provides localized labels and document direction without translating user content.
- Tasks and manual city budgets are typed widget data with validated server persistence; city figures remain user-entered until a licensed source is connected.
- Native OS widgets are a separate platform deliverable; the website must never claim its cards can be placed directly on an OS home screen.
- Keep clock synchronization in dedicated clock modules using permitted HTTPS sources and monotonic elapsed time; show measured delay separately from precision and never claim certified atomic accuracy without a traceable source.
- Web installation uses manifest-only metadata and a dedicated browser-aware installation dialog; do not register an app-shell service worker unless offline support is requested.
- News digests are authenticated, user-triggered server functions using the Lovable AI Responses SDK; use selected publisher feeds only, consume streaming server-side and never automatically regenerate or retry paid work.
- Keep online trackers in focused dashboard modules with validated DTOs and preferences in lib; source cadence, geographic coverage and licensing must be explicit, and recurring charges use calendar-month/year arithmetic rather than fixed day counts.
- Share validated publisher RSS fetching through a server-only helper for both headlines and digests, with balanced selected-source inclusion and publisher reference links; never nest headline RPCs inside the digest handler.
- Validate official travel alert payloads and normalize country aliases in shared browser-safe helpers; preserve provider issue/expiry times and distinguish failed requests from no active alerts.
- Keep the tracker-status overview in a dedicated content route backed by browser-safe status metadata; distinguish configured polling, upstream publication cadence and accuracy limitations without inferring guarantees.
- Keep store subscription designs and planning arithmetic separate from account entitlements; Plus access comes only from signature-verified payment webhooks (web) or verified native store transactions, checked server-side in paid handlers; client locks are presentation only.
- Space and outage cards use free keyless sources through server functions with in-memory upstream caches; moon phase and sky calendar are computed in browser-safe helpers, and station passes are predicted server-side from CelesTrak orbit data.

- Follower cards use official public APIs through validated server functions, fixed upstream hosts and bounded caches; YouTube uses a server-held key and handle/channel-ID lookup, marking rounded or hidden counts honestly to preserve quota and privacy. Never substitute scraped or invented counts for restricted sources.
- Weather presentation lives in its own dashboard module with validated forecast data and city-timezone sun times; the card shares its weather query with the refresh control.

- Trip plans use validated widget preferences and browser-safe itinerary/share helpers; social tags are profile references, never invitations or automatic notifications.
- Google Calendar and Gmail use authenticated server functions and encrypted per-user handles in a service-role-only table; callbacks forward single-use codes, cards poll while open, Gmail headers use bounded MIME batches, and identity transitions clear private query results to preserve privacy and quotas.
- Policy content uses distinct content routes and a shared legal layout so checkout and dashboard links expose the same policies.
- City estimates use browser-safe evidence normalization: dated one-adult source prices, annual-to-monthly normalization, source-per-target rate division and independent-source medians; missing categories block total comparisons and city changes clear obsolete figures.
- The public signup route reuses the existing account dialog and email-confirmation flow so visitor accounts and dashboard sign-in share one implementation.
- Fixed English card sentences are translated by an exact-match phrase dictionary applied to the rendered dashboard (page-translator); user-entered content is never a dictionary key, so it stays untranslated.
- Subscription webhooks are ordered by event time and fail with 5xx on database errors so the provider retries; entitlement rules live in a browser-safe billing helper mirrored by has_active_subscription, and account billing actions run in authenticated server functions.
- Timer/stopwatch card keeps time math in browser-safe lib/timer and uses monotonic performance.now(); state is per-device and never persisted.
- The iOS/Android store apps are Capacitor shells that load this website (user agent contains "OrbitNativeApp", window.Capacitor is present). Keep native detection in lib/native-app.ts and phone notifications in lib/native-reminders.ts without importing Capacitor packages. Inside the apps, Plus is sold only through Apple/Google in-app purchases (lib/store-billing.ts, components/dashboard/store-paywall.tsx, verified server-side via RevenueCat in lib/plus.server.ts); never show Paddle checkout, pricing, refund or store-preview pages, install prompts, Google/Lovable/Apple social sign-in or cards in nativeHiddenKinds there. The website itself keeps Paddle.
