# Orbit: store listing text and form answers

Copy and paste these into App Store Connect and Google Play Console. Anything in **[brackets]** is something only you can fill in.

> **Check first:** make sure support@ and privacy@my-world-time.app actually deliver to an inbox you read. Reviewers and customers use them.

---

## Both stores

| Field | Text |
|---|---|
| App name (Apple, max 30) / Title (Google, max 30) | `Orbit: Clock, Weather & More` (28 characters) |
| Support URL | `https://my-world-time.com/terms` (has the support email) |
| Privacy policy URL | `https://my-world-time.com/privacy` |
| Marketing / website | `https://my-world-time.com` |
| Price | Free, with an optional Orbit Plus subscription (US$2.99/month or US$24.99/year) |
| Category | Apple: **Utilities** (secondary: **Weather**). Google: **Productivity** |
| Age rating | Answer "No" to every question; it comes out as **4+** (Apple) and **Everyone** (Google). News headlines open in the phone's browser, so this is **not** "unrestricted web access". |

**Apple subtitle (max 30):** `Weather, clocks & reminders`

**Apple promotional text (max 170):**
Your world at a glance: world clocks, weather, air quality, prayer times, space events and reminders on one calm, customizable dashboard.

**Apple keywords (max 100, no spaces after commas):**
`world clock,time zone,weather,prayer times,countdown,reminder,dashboard,UV,air quality,moon,ISS,trip`

**Google short description (max 80):**
Weather, clocks, trips and more: everything you care about, on one dashboard.

**Full description (both stores):**

Orbit is your personal command center, on the web and on your phone. It brings the things you care about most into one beautiful, customizable dashboard: live weather and forecasts, world clocks, a timer and stopwatch, countdowns, a trip planner and much more.

Every card draws on trusted public sources, so you get clear, up-to-date information at a glance. Track air quality, prayer times, currency rates, gold prices, the space station and the night sky, all in one place.

Choose the cards you want, arrange them your way and pick a style that feels like you: retro, classic, modern, minimal, editorial or terminal, in light or dark mode. Orbit keeps you connected, informed and one step ahead, wherever you are.

TIME
• World clocks for the cities that matter to you
• Precise UTC time, synced online
• Timer and stopwatch with laps
• Countdowns to trips, birthdays and deadlines
• Moon phase, sunrise, sunset and golden hour

WEATHER & SKY
• Weather and forecasts for any city
• Air quality and UV index
• Northern lights outlook
• Space station passes, rocket launches and sky events

TRAVEL & EVERYDAY
• Trip planner with itineraries you can share
• Official travel advisories
• Prayer times with your preferred calculation method
• Currency exchange rates and gold and silver prices
• Today's headlines from the publishers you choose
• Tasks and bill or renewal reminders

REMINDERS THAT REACH YOU
Turn on a reminder for a countdown, task or bill and Orbit sends a notification to your phone, even when the app is closed.

ORBIT PLUS (OPTIONAL SUBSCRIPTION)
• Price tracker across shops
• Live traffic for your commute
• Investments, stocks and indices
• Local prices and city cost comparison
Orbit Plus is US$2.99 per month or US$24.99 per year (prices vary by country). Payment is charged to your Apple ID / Google Play account. It renews automatically unless cancelled at least 24 hours before the end of the current period; manage it in your account's subscription settings.
Terms: https://my-world-time.com/terms · Privacy: https://my-world-time.com/privacy

YOURS ON EVERY DEVICE
Use Orbit without an account, or sign in with email to keep your dashboard and Plus in sync between your phone and the web at my-world-time.com.

Available in English, Arabic, Urdu and more.

---

## Apple: App Privacy ("nutrition label")

Tracking: **No, we do not use data for tracking.**

| Data type | Collected? | Linked to user? | Purpose |
|---|---|---|---|
| Contact Info → Email Address | Yes | Yes | App Functionality (account) |
| Contact Info → Name | Yes | Yes | App Functionality (display name) |
| User Content → Other User Content (dashboard, tasks, trips, cities) | Yes | Yes | App Functionality |
| Identifiers → User ID | Yes | Yes | App Functionality |
| Purchases → Purchase History | Yes | Yes | App Functionality (confirming Orbit Plus) |
| Diagnostics → Crash Data, Other Diagnostic Data | Yes | No | App Functionality |
| Location | **No** (cities are typed in; the app never reads GPS) | | |
| Everything else | No | | |

## Google Play: Data safety

- Does your app collect or share user data? **Yes, collects. Does not share.**
- Encrypted in transit? **Yes**
- Can users request deletion? **Yes**, in the app (Account → Delete account) and on the website.
- Account deletion URL: `https://my-world-time.com/delete-account`
- Data collected:
  - Personal info → **Name**, **Email address**: App functionality, Account management. Optional (the app works without an account).
  - App activity → **Other user-generated content**: App functionality.
  - Financial info → **Purchase history**: App functionality (confirming Orbit Plus). Card details are handled by Google, not Orbit.
  - App info and performance → **Crash logs**, **Diagnostics**: App functionality.
- Ads: **No ads**.
- In-app purchases: **Yes** (Orbit Plus subscription).
- Government, financial, health, news app declarations: **No** to all. (Orbit shows headlines with links to publishers but isn't a news publisher.)

## Apple: notes for the reviewer (App Review Information)

Sign-in required: **No** (Orbit works as a guest). Provide a demo account anyway so the reviewer can test saving and account deletion:

- Username: **[create an account on my-world-time.com, e.g. review@your-email, and confirm it]**
- Password: **[its password]**

Notes:
> Orbit is a personal dashboard of world clocks, weather, air quality, prayer times, space events, trips, tasks and reminders. Guests can use every card; signing in with email syncs the dashboard across devices.
>
> Native features: reminders for countdowns, tasks and bills are delivered as local notifications even when the app is closed (add a Countdown card, set a time a few minutes ahead, switch on its reminder). The app shows a native offline screen without a connection, and opens publisher links in the phone's browser.
>
> Account deletion: Account (top-right ✓ button) → Delete account → type DELETE.
>
> Orbit Plus is an optional auto-renewing subscription (monthly or yearly) sold through In-App Purchase: tap Get Plus (top bar) after signing in. It unlocks the Price tracker, Traffic, Investments, Stocks & indices, Local prices and City comparison cards. Restore purchases is in the paywall and in Account. Members who subscribed on our website keep Plus in the app (same account); the app contains no links to outside purchasing.

## Screenshots you need

Take these on your phone or simulator **after step 1 of START-HERE** (so the app shows the app version, not the website version):

- **Apple:** iPhone 6.9" screenshots (1320 × 2868), 3 to 10. Use the iPhone 17 Pro Max simulator in Xcode (File → Save Screenshot, or ⌘S). Before archiving, make the app **iPhone-only** (Xcode → App target → General → Supported Destinations → remove iPad) so you don't also need iPad screenshots.
- **Google:** 2 to 8 phone screenshots, plus the files in `store-graphics/`: `google-play-feature-graphic.png` (1024 × 500) and `google-play-icon-512.png`.

Good screens to capture: the dashboard with weather and clocks, the widget picker, a style (retro or dark), prayer times, a countdown with its reminder switched on, and a Plus card such as Stocks & indices.

Apple also needs **one screenshot of the Get Plus screen** for each subscription (App Store Connect → the subscription → Review Information).
