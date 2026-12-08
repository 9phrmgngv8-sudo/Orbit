// Small native tweaks that `cap add` does not do. Safe to run more than once.
import { cpSync, existsSync, readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

// Android: white status-bar icon for reminder notifications (otherwise Android shows a blank square).
const androidRes = 'android/app/src/main/res';
if (existsSync(androidRes)) {
  for (const dir of readdirSync('notification-icon')) {
    cpSync(join('notification-icon', dir), join(androidRes, dir), { recursive: true });
  }
  console.log('Android: notification icon added.');
}

// Android: RevenueCat needs the main screen to use launchMode singleTop, so a purchase confirmed in a
// banking app returns to Orbit instead of being cancelled.
const manifest = 'android/app/src/main/AndroidManifest.xml';
if (existsSync(manifest)) {
  const text = readFileSync(manifest, 'utf8');
  const next = text.replace(/android:launchMode="singleTask"/, 'android:launchMode="singleTop"');
  if (next !== text) writeFileSync(manifest, next);
  console.log('Android: launch mode set for in-app purchases.');
}

// iOS: Orbit only uses standard HTTPS, so declare that up front instead of answering
// the export-compliance question on every upload.
const plist = 'ios/App/App/Info.plist';
if (existsSync(plist)) {
  let text = readFileSync(plist, 'utf8');
  if (!text.includes('ITSAppUsesNonExemptEncryption')) {
    const end = text.lastIndexOf('</dict>');
    text = `${text.slice(0, end)}\t<key>ITSAppUsesNonExemptEncryption</key>\n\t<false/>\n${text.slice(end)}`;
    writeFileSync(plist, text);
  }
  console.log('iOS: export-compliance setting added.');
}
