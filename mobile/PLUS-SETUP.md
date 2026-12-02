# Orbit Plus in the apps: payment setup

The app code for Plus is done. This guide covers the setup only you can do in Apple's, Google's and RevenueCat's websites (they need your identity, bank details and logins). Do it once; it takes a few hours spread over a few days because of verification waits.

**How it works:** Apple or Google takes the payment → RevenueCat (free until you earn US$2,500 a month, then 1%) checks the receipt → Orbit asks RevenueCat whether the signed-in account has Plus. A purchase on the phone also unlocks Plus on my-world-time.com, and website (Paddle) subscribers keep Plus in the app.

Use these exact names. The code expects them.

| Thing | Value |
|---|---|
| App bundle / package ID | `com.myworldtime.orbit` |
| Apple monthly product ID | `orbit_plus_monthly` (1 month, US$2.99) |
| Apple yearly product ID | `orbit_plus_yearly` (1 year, US$24.99) |
| Google subscription ID | `orbit_plus` with base plans `monthly` (US$2.99) and `yearly` (US$24.99), both auto-renewing |
| RevenueCat entitlement ID | `plus` |
| RevenueCat offering | `default` (set as **Current**) with the **Monthly** and **Annual** packages |

---

## 1. Apple (App Store Connect)

1. **Business → Agreements**: accept the **Paid Apps** agreement, then add your **bank account** and **tax forms**. Purchases can't be tested until this shows **Active**.
2. Apply for the **App Store Small Business Program** (https://developer.apple.com/app-store/small-business-program/). Apple's fee drops from 30% to 15%.
3. Create the app (**Apps → + → New App**) with bundle ID `com.myworldtime.orbit` if you haven't yet.
4. In the app: **Monetization → Subscriptions → +** to create a subscription group named **Orbit Plus**. Inside it, add:
   - `orbit_plus_monthly`: duration 1 month, price US$2.99
   - `orbit_plus_yearly`: duration 1 year, price US$24.99

   For each one, add a display name ("Orbit Plus Monthly" / "Orbit Plus Yearly"), a one-line description ("Price tracker, traffic, investments, local prices and city comparison."), and a review screenshot of the app's Get Plus screen.
5. **Users and Access → Integrations → In-App Purchase**: generate a key, download the `.p8` file once and keep it safe. Note the **Key ID** and **Issuer ID**. RevenueCat needs these.
6. **Users and Access → Sandbox → Test Accounts**: create a sandbox tester (use a new email address) for buying Plus without paying.
7. When you submit the first version, add both subscriptions to it in the version's **In-App Purchases and Subscriptions** section. Apple reviews them together with the app.

## 2. Google (Play Console)

1. **Settings → Payments profile**: finish your merchant (payments) profile with your bank details. Google shows your address on the store page once you sell.
2. Upload a build to **Closed testing** first (from START-HERE). Google only lets you create subscriptions after an app bundle that contains billing has been uploaded.
3. **Monetize with Play → Products → Subscriptions → Create subscription**: ID `orbit_plus`, name "Orbit Plus". Add two **auto-renewing** base plans:
   - `monthly`: billing period 1 month, price US$2.99 (let Google fill in the other countries)
   - `yearly`: billing period 1 year, price US$24.99

   Then **Activate** both.
4. **Setup → License testing**: add your Gmail and your testers' Gmail addresses so they can buy without being charged.
5. Google's service fee is 15% on subscriptions.

## 3. RevenueCat (https://app.revenuecat.com)

1. Sign up and create a project named **Orbit**.
2. **Add an App Store app**: bundle ID `com.myworldtime.orbit`. Upload the `.p8` In-App Purchase key with its Key ID and Issuer ID.
3. **Add a Play Store app**: package `com.myworldtime.orbit`. Follow RevenueCat's on-screen steps to create a Google Cloud **service account** and upload its JSON credentials. Google can take up to 36 hours to activate them.
4. **Product catalog → Products**: import `orbit_plus_monthly`, `orbit_plus_yearly` and the two `orbit_plus` base plans.
5. **Entitlements → New**: identifier **`plus`**. Attach all four products to it.
6. **Offerings**: open (or create) the offering **`default`**, mark it **Current**, and add two packages: **Monthly** (attach `orbit_plus_monthly` and `orbit_plus:monthly`) and **Annual** (attach `orbit_plus_yearly` and `orbit_plus:yearly`).

## 4. Put the keys in place

You need three keys from RevenueCat → **Project settings → API keys**:

- **iOS public key** (starts with `appl_`) and **Android public key** (starts with `goog_`). These are safe to put in the website code.
  In Lovable, ask: *"In src/lib/store-billing-config.ts set ios to 'appl_…' and android to 'goog_…'"* (paste your real keys).
- **Secret key**: click **+ New secret API key**, name it "Orbit server", choose version **V1**, and generate it. It starts with `sk_`. **Never put this in the code or send it in a chat.**
  In Lovable, add it as a **secret** (Cloud → Secrets) named exactly **`REVENUECAT_SECRET_KEY`**. The website uses it to confirm purchases and to delete RevenueCat's record when someone deletes their account.

Publish in Lovable after adding the keys.

## 5. Test

- **iPhone**: install the app from Xcode or TestFlight, sign in to Orbit, tap **Get Plus**, and buy with your sandbox tester. The Plus cards unlock. Delete and reinstall, sign in, and tap **Restore purchases** to check it comes back.
- **Android**: install from your closed test as a license tester, then do the same.
- Sign in on my-world-time.com with the same Orbit account. The Plus cards unlock there too (it can take up to a minute).
- In RevenueCat → **Customers**, you'll see the test purchases under each Orbit account ID.

## Daily limits on Plus cards

Each Plus member gets a set number of fresh look-ups per card type per day; repeated questions reuse a saved answer and don't count. This keeps one heavy user from costing more than they pay. The numbers are in `src/lib/usage-limits.ts` (`PLUS_DAILY_LIMITS`). Ask Lovable to change them if your data costs change:

| Card | Fresh look-ups per day | Answer reused for |
|---|---|---|
| Price tracker | 15 | 6 hours |
| Stocks & indices | 40 | 15 minutes |
| Local prices | 15 | 24 hours |
| City comparison | 10 | 7 days |
| Traffic | 60 | 5 minutes |
