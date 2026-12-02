# Orbit live-feed evaluation

Checked 31 October 2026. No services purchased or connected. Advertised prices are not a complete Orbit quote; confirm taxes, overages, public display/redistribution and web/native rights before approval.

Rechecked 31 October: the rendered commercial pricing page lists Venture at $499/month, while the official machine-readable https://twelvedata.com/pricing.md lists $149/month. These conflict; neither is a verified all-in quote for Orbit. Obtain written pricing and forex display approval before purchase or connection. Do not replace the existing estimate with the lower figure as a confirmed price.

## Shortlist

| Feature | Provider | Public price / cadence | Decision needed |
|---|---|---|---|
| Faster currency quotes | [Massive Business Currencies](https://massive.com/business-currencies) | Commercial quote required; WebSocket FX bid/ask quote streams advertised, no universal per-second accuracy guarantee verified. | Confirm SAR/AED pairs, public multi-user display, timestamps, permitted caching and total price. |
| Currency midpoint | [Twelve Data Business](https://twelvedata.com/pricing-business) | Venture listed at $499/month; [Forex v2](https://support.twelvedata.com/en/articles/12520817-forex-api-v2) documents minute-level midpoint updates. The earlier $149 Business estimate is not current. | Deferred plan stays unpurchased; does not meet second-level quote requirement. Confirm commercial region approval and display rights. |
| Individual flight delays | [FlightAware AeroAPI](https://www.flightaware.com/commercial/aeroapi/) / [Cirium Sky](https://developer.cirium.com/apis/cirium-sky-api/subscriptions) | Usage/contract quote required; Cirium documents a 14-day trial, 1,000 queries per API. | Test Saudi and international flights; confirm status latency, event alerts, redisplay rights. Airport boards are a separate product. |
| Budget flight pilot | [aviationstack](https://aviationstack.com/pricing) | Basic $49.99/month, 10,000 requests; vendor states 30–60-second delays, not an SLA. Free plan is non-commercial. | Confirm public display license and Saudi coverage before buying; not second-level accurate. |
| Wider government weather alerts | [WeatherAPI](https://www.weatherapi.com/pricing) | Paid plans advertised at $7/$25/$65 monthly; alert entitlement varies. [Docs](https://www.weatherapi.com/docs/alerts-api/) describe government-issued warnings when available. | Validate Saudi official source, country coverage, full-alert tier, commercial rights, update lag and quota. No worldwide-completeness guarantee established. |
| Wider government weather alerts | [AccuWeather](https://developer.accuweather.com/pricing) | Standard $25, Prime $250, Elite $500 monthly; government-alert features appear on higher tiers. | Obtain exact tier and Saudi coverage confirmation. Proprietary AccuWeather Alerts are distinct from official warnings. |
| Official U.S. severe weather | [NWS](https://www.weather.gov/documentation/services-web-alerts) | Existing public feed; redistribution permitted, U.S. coverage only. | Keep existing connection. Refreshing each second does not create newer warnings. |

## Existing real data

Frankfurter already returns actual daily reference rates, including USD/EUR, USD/SAR and USD/AED in the verification request. Those are not streaming trading quotes. NWS already returns actual U.S. alert responses; no returned alert does not guarantee safety. No individual-flight provider is connected.

## Before connection

Current user choice: free forex options only. No reviewed provider has verified both free commercial multi-user display rights and genuine one-minute freshness. biquote permits commercial product display but its reviewed terms do not establish minute cadence; do not connect or advertise it as a minute feed without that evidence. Retain Frankfurter daily labels meanwhile.

Obtain written approval for public multi-user display, caching, redistribution and web/native use. Require Saudi Arabia in the coverage test, real source timestamps and measured delivery lag. Agree quotas and overage costs. Then use a bounded trial, compare actual responses, and ask the user to approve the exact production plan before purchase. All accuracy claims follow the source; no provider here has a verified universal one-second accuracy commitment.