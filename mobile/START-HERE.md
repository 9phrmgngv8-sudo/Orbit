# Orbit for iPhone and Android: step-by-step

This folder is the **app shell**: a small native app that opens my-world-time.com in a full-screen app view, adds phone notifications for reminders and Apple / Google in-app purchases for Orbit Plus, and uses Orbit's own icon and splash screen. Because the app loads your live website, **any change you publish in Lovable appears in the app immediately**. You only rebuild the app when this folder changes.

You need to do the steps in order. Steps 1–2 take about 30 minutes; the Android build takes about an hour the first time; the iPhone build needs a Mac.

---

## Step 1: Put the website changes live (required first)

The `orbit-website-changes` folder holds the changed website files. Inside the app they replace the website checkout with Apple / Google in-app purchases and hide pricing, install prompts and unfinished cards. For everyone, they fix the air quality, sun and rocket-launch cards, add daily limits to paid Plus look-ups, and update Terms and Privacy for app subscriptions. In a normal browser the website looks the same as before.

Easiest way, using the GitHub website (no Git or Copilot needed):

1. In Lovable, click the **GitHub** button (top right) → **View on GitHub**. This opens your project's repository.
2. On that GitHub page, click **Add file → Upload files**.
3. Drag the **contents** of `orbit-website-changes` (the `src` folder and `AGENTS.md`) into the upload box. GitHub replaces the matching files and adds the new ones.
4. At the bottom, write "Prepare website for the store apps" and click **Commit changes**.
5. Wait a minute, then check in Lovable that the changes appear, and press **Publish** (Update) in Lovable.
6. Open my-world-time.com in your normal browser and confirm it still looks and works the same.

If you can't get GitHub working, tell Claude and we'll do it another way.

## Step 2: Create the store accounts

- **Google Play Console**: https://play.google.com/console ($25 once). Identity verification can take a few days, so start now.
- **Apple Developer Program**: https://developer.apple.com/programs/ ($99 per year). Enroll with the same Apple ID you'll use on your Mac.
- Start collecting **12 testers** (friends and family with Android phones and Gmail addresses). New personal Play accounts must run a closed test with at least 12 testers for 14 days before going public.

## Step 3: Build the Android app (Windows or Mac)

Install, once:
- **Node.js 22 LTS** or newer: https://nodejs.org
- **Android Studio** (Otter 2025.2.1 or newer): https://developer.android.com/studio. Open it once and let it finish downloading its components.

Then, in a terminal opened inside this `orbit-mobile` folder:

```
npm install
npm run setup:android
npm run android
```

Android Studio opens the project. Plug in an Android phone (with USB debugging on) or start an emulator, and press the green ▶ Run button to try the app.

To make the file you upload to Google Play:
1. Android Studio menu **Build → Generate Signed App Bundle or APK → Android App Bundle → Next**.
2. Click **Create new…** to make a key store. Save the `.jks` file and both passwords somewhere safe and backed up. **If you lose this file you can never update the app.**
3. Choose **release** and finish. Android Studio shows where `app-release.aab` was saved.
4. In Play Console: **Create app** → fill in the listing using `store-listing.md` → **Testing → Closed testing** → upload `app-release.aab` → add your 12 testers → start the test. After 14 days, apply for production access.

## Step 4: Build the iPhone app (needs a Mac)

Install, once: **Xcode 26** or newer from the Mac App Store, plus Node.js 22 LTS.

In Terminal, inside this folder:

```
npm install
npm run setup:ios
npm run ios
```

Xcode opens. Then:
1. Click **App** in the left sidebar → **Signing & Capabilities** → choose your **Team** (your Apple Developer account). Then open the **General** tab → **Supported Destinations** and remove **iPad** (otherwise Apple also requires iPad screenshots and iPad testing).
2. Still in **Signing & Capabilities**, click **+ Capability** and add **In-App Purchase** (needed for Orbit Plus).
3. Pick your connected iPhone at the top and press ▶ to test it.
4. When it works: choose **Any iOS Device** at the top → menu **Product → Archive** → **Distribute App → App Store Connect → Upload**.
5. In App Store Connect (https://appstoreconnect.apple.com): **My Apps → + → New App**, bundle ID `com.myworldtime.orbit`, fill in the listing from `store-listing.md`, choose the uploaded build, add the two Plus subscriptions to the version (see `PLUS-SETUP.md`), and **Submit for Review**.

## Step 5: Set up Orbit Plus payments

Follow `PLUS-SETUP.md`. It creates the subscriptions in both stores, connects them to RevenueCat, and puts the keys in place. Until that's done, the app's "Get Plus" screen says purchases are coming soon, and everything else works.

## Step 6: Test before you submit

On a real phone, check that:
- The dashboard loads, weather and clocks show, and you can add and remove cards.
- You can create an account with email, confirm the email, and sign in inside the app.
- **Account → Delete account** works (Apple and Google both check this).
- A countdown with its reminder switched on, set 2 minutes ahead, shows a phone notification **with the app closed**.
- Turning on airplane mode and reopening the app shows the "You're offline" screen, and "Try again" works once you're back online.
- No "Pricing", "Install app" or "store preview" buttons appear inside the app, and **Get Plus** opens the Apple / Google payment screen, not the website checkout.
- With a sandbox (Apple) or license-tester (Google) account, buying Plus unlocks the Plus cards, **Restore purchases** works after reinstalling, and the Plus cards also unlock on my-world-time.com when you sign in with the same Orbit account.

## Later: updating the app

- **Website changes** (made in Lovable and published): appear in the app automatically. No store review needed.
- **App shell changes** (this folder): run `npm run sync`, rebuild, raise the version number in Android Studio/Xcode, and upload a new build.

## Things to keep safe

- The Android key store (`.jks`) file and its passwords.
- Your Apple and Google developer logins.
- The app ID `com.myworldtime.orbit` can't be changed after you publish.
