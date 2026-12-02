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
