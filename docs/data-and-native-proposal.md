# Orbit data and native-app proposal

No paid services have been purchased or connected. Prices below are indicative public references, not quotes or guarantees; commercial redistribution rights and exchange fees must be confirmed in writing for this public product.

| Category | Provider shortlist | Budget / approval requirement |
|---|---|---|
| Stocks and indices | Twelve Data Business / Finnhub Enterprise / Massive Business | Checked 31 October 2026: Twelve Data Business Venture is listed at $499/month for external display; Enterprise $1,099/month for external distribution. The earlier $149/month figure must not be used as a business quote. Exact coverage, exchange fees, caching and web/native rights require written confirmation. No purchase approved. |
| Gold and silver | Licensed metals feed / enterprise market provider | Separate asset coverage and commercial quote required. |
| Weather | Open-Meteo commercial / OpenWeather | Existing Open-Meteo free API is for non-commercial evaluation only; public commercial launch requires a subscription and attribution. Verify current checkout price before purchase. |
| Flights | FlightAware AeroAPI / Firehose | Advertised as low as $0.002/query; actual query and display licensing must be quoted. Firehose is contract-based. |
| Ships | NavAPI / commercial AIS provider | Public reference from €600/year; fleet reference €8/vessel/year. Confirm quota, coverage and redistribution; not an Orbit launch quote. |
| Traffic | Mapbox Directions/Navigation | Usage/MAU/trip-dependent; select product and obtain rights/usage estimate. |
| News | Direct publisher permission / commercial syndication | Quote required for headlines, snippets and images. RSS availability is not blanket commercial permission. |
| Holidays and exchange calendars | Authorized calendars / timeanddate agreement | Public app use needs terms review and potentially a separate agreement. |
| City living costs | Numbeo or licensed living-cost dataset | Commercial quote required. Current Orbit comparison uses manual entries, not verified city prices. |

## Transparent usage scenarios
For one watched item per active user and eight hours/day, 30 days/month:
- Every minute: 14,400 requests/user/month; 100 users = 1,440,000; 1,000 users = 14,400,000.
- Every second: 864,000 requests/user/month; 100 users = 86,400,000; 1,000 users = 864,000,000.
- Ten-minute refresh: 1,440 requests/user/month; 100 users = 144,000; 1,000 users = 1,440,000.
These are request counts BEFORE deduplication, allowances, and source limits, not provider quotes. Shared compliant caching can reduce requests substantially. User count does not determine streaming-license or exchange fees.
At $0.0015/request, the ten-minute scenario would be $216 / $2,160 before allowances. At $0.002/query, the one-minute scenario would be $2,880 / $28,800 if every query qualified for that rate. Do not use these examples as a predicted bill.
Cloud hosting, email delivery, push, data rights and signing are separate. No full monthly total is defensible until providers quote actual coverage and expected active usage.

## Native feasibility
- iOS: native WidgetKit extension and signed app. System-managed timelines/background updates, not continuous per-second tickers. Apple Developer membership price must be verified for enrollment/region.
- Android: native AppWidget/Glance implementation. OS-managed refresh; Google Play registration reference $25 one-time, with testing/review requirements.
- macOS: native WidgetKit/app integration; signing/notarization and a macOS build environment.
- Windows: dedicated Windows widget/app implementation, with target Windows version, widget host placement and signing established before promising desktop overlays.
The website cannot place its cards outside the browser on phone wallpaper. App packaging alone does not generate native widgets. Foreground streams can be fast; home-screen updates remain OS-controlled.

## Sources to confirm before spending
- https://twelvedata.com/pricing.md
- https://twelvedata.com/contact
- https://open-meteo.com/en/terms
- https://open-meteo.com/en/pricing
- https://www.finnhub.io/pricing-startups-and-enterprise
- https://massive.com/business-stocks
- https://massive.com/knowledge-base/article/how-can-i-redistribute-massives-market-data
- https://old.openweathermap.org/full-price
- https://www.flightaware.com/commercial/data/
- https://navapi.com/pricing/
- https://www.mapbox.com/pricing
- https://dev.timeanddate.com/faq
- https://developer.apple.com/programs/
- https://support.google.com/googleplay/android-developer/answer/6112435
- https://developer.apple.com/documentation/widgetkit/keeping-a-widget-up-to-date
- https://developer.android.com/develop/ui/views/appwidgets

## Decisions needed before the next integration phase
Approve a provider budget after exact commercial quotes, configure per-user calendar clients, verify an owned email domain, and arrange native development accounts/environments. No unsupported real-time promise or silent sample substitution is permitted.
