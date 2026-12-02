# Orbit: personalized tracking across devices

## Goal
Build a multilingual personal command center for the website, iOS, Android, Windows, and macOS. Each account has one profile, and every widget displays its owner's chosen subjects and settings.

## Current foundation
The reviewed project has an English dashboard, account-backed widget preferences, weather requests, BBC/Guardian headline feeds, clocks, countdowns, and calendar-file imports. Financial and transport widgets still use labeled sample data. Calendar imports are snapshots, not synchronized accounts. Native home-screen widgets, task planning, city-cost comparisons, and usable theme/language selectors still need implementation.

## 1. Personalization and languages
- Add Arabic, English, French, Urdu, Simplified and Traditional Chinese, and Japanese first, plus Spanish, Portuguese, Hindi, Bengali, Russian, German, Indonesian, Korean, Turkish, Italian, and Vietnamese.
- Translate navigation, forms, alerts, errors, and widget labels; localize dates, numbers, currencies, and time zones.
- Support right-to-left layouts for Arabic and Urdu. Keep original publisher headlines, with optional translated headlines clearly identified.
- Add light, dark, and system modes; per-widget themes, size and density; and user-selected workspace backgrounds.
- Save language, appearance, layouts, tracking subjects, and notification settings per account. Retain one profile per account.

## 2. Accurate live tracking, with costs approved first
- Produce a provider shortlist and a current cost proposal before purchasing services or connecting paid subscriptions.
- Quote commercial display rights, exchange fees, request/stream limits, coverage, expected delay, and estimated costs at different active-user counts. Include Cloud, alerts, and store-account costs separately. Do not assume personal-use API plans permit redistribution to app users.
- Replace sample market, metals, flight, vessel, traffic, and holiday values with verified provider data. Never silently substitute examples when a feed fails.
- Show source, provider timestamp, last received time, and live/delayed/stale/unavailable status on each tracking widget.
- Use streaming updates where supported. Target second-level updates for eligible foreground market feeds; update clocks and countdowns every second locally.
- Refresh other sources at their actual publication cadence and licensed limits. Weather, calendars, news, vessel positions, and holidays cannot truthfully become new data every second merely by reloading them.
- Stop unnecessary requests for hidden widgets and share public-feed requests safely where licenses allow it.

**Important limit:** second-by-second updates cannot be guaranteed for all data sources, or for phone home-screen widgets. iOS, Android, and desktop operating systems control background refresh and may delay it to preserve battery. Display freshness honestly instead of promising unrestricted continuous updates.

## 3. News, calendars, and alerts
- Expand news sources and categories through supported, licensed feeds; let users select publishers, language, region, and topics. Keep source attribution and links to original articles.
- Add per-user Google Calendar and Outlook connections after their account-connection setup is completed. Support Apple/iCloud and other calendars through supported calendar feeds or imports, with each connection's limitations stated clearly.
- Provide multiple calendars, agenda/month views, event filtering, time-zone handling, recurring-event support, holidays by country, and exchange trading calendars.
- Label imported calendar snapshots separately from synchronized calendars. “All calendars” means extensible coverage through supported integrations and interoperable formats, not a promise that every proprietary service exposes access.
- Add countdown, task-time, price-threshold, flight-status, and selected tracking alerts where the provider supports them.
- Add in-app notification history, channel preferences, quiet hours, and time-zone-aware scheduling. Background phone notifications require native/push setup; email alerts require an owned, verified sender domain.

## 4. Personal planning and city comparisons
### To-do widget
- Create, edit, complete, and delete personal tasks and activities.
- Set a date/time, time zone, recurrence, priority, and reminder; show Today, Upcoming, and Completed views.
- Synchronize tasks across signed-in devices and allow compact home-screen task views in the native phase.

### City living-cost widget
- Compare chosen cities side by side with a monthly budget for rent, utilities, groceries, transport, healthcare, and other selected categories.
- Configure household size, housing type, lifestyle, and reporting currency. Show exchange-rate dates, source dates, assumptions, and confidence/coverage.
- Use sourced city-cost information and explicit calculations, not AI-invented prices. Allow users to override assumptions and show ranges where appropriate.
- Make clear that living-cost figures are estimates, not second-by-second live prices; offer optional explanations of the comparison.

## 5. Real phone and desktop widgets
- Keep the existing TanStack website as the shared online service and primary dashboard.
- Plan iOS and Android app packaging separately, including store-ready accounts, notification permissions, signing, privacy disclosures, account deletion, and review requirements.
- Build actual iOS WidgetKit and Android AppWidget extensions for selected clocks, countdowns, tasks, weather, and watchlists. A website or Capacitor wrapper alone does not create these widgets.
- Prepare Windows and macOS desktop app/widget implementations using supported platform mechanisms, with authenticated shared settings and appropriately cached data.
- Let users choose which widgets to place outside Orbit. Home-screen/desktop placement, sizes, interactivity, wallpaper visibility, and lock-screen availability depend on each OS. Do not promise arbitrary live wallpaper overlays on every device.
- Native extensions, desktop signing, and store submissions require separate platform development/build environments and developer accounts; they are not completed merely by publishing the website from Lovable.

## Suggested additions
Include a global search, named collections, and a connection-health view so users can find their trackers and see stale or disconnected sources. Keep further additions out of scope until requested.

## Delivery order
1. Complete the provider coverage/cost proposal and native-widget feasibility matrix; obtain approval for paid services.
2. Implement and verify language support, right-to-left layouts, themes, saved personalization, and the to-do widget in the website.
3. Connect approved live feeds, calendar accounts, sourced city comparisons, and alerts.
4. Build and test the separate mobile/desktop clients and home-screen widgets; prepare store submissions.

## Technical details and verification
- Preserve TanStack Start routing, Cloud accounts, owner-scoped access, and authenticated server functions. Add focused modules for translations, appearance, feed adapters, tasks, calendars, and cost calculations.
- Store private provider/calendar credentials only server-side. Keep per-user calendar connections separate from shared public data subscriptions.
- Add tests for profile uniqueness, ownership, widget-specific filters, task scheduling, all-day calendar boundaries, cost calculations, and stale-data detection.
- Verify sign-in, saving and reopening customized widgets, calendar synchronization, task reminders, and city comparisons using real account data—not only guest/example states.
- Check Arabic/Urdu and long translations, light/dark themes, desktop and phone layouts, provider outages, and background-widget behavior on the target devices.
- Update the project roadmap and persistent requirements after approval; no source changes are made during this planning step.

## Prerequisites
- Approval of provider costs and any required provider credentials/licenses.
- Calendar connection setup and an owned email sender domain for email alerts.
- Apple/Google developer accounts and Windows/macOS signing/build arrangements for native distribution.
- A signed-in app account for account-based end-to-end verification.