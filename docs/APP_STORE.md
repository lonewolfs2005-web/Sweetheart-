# App Store Publication

CommissionPrep is a PWA. The paths below go from cheapest and fastest to most effort.

## 1. Installable web app (day 1, free)

Once deployed on HTTPS, Android Chrome shows **Install app**, and iOS Safari supports **Share → Add to Home Screen**. The manifest, maskable icon and service worker are already in place. Share the link in aspirant groups for the MVP test, before paying for store listings.

## 2. Google Play (Trusted Web Activity)

Play Store listing of the same PWA, with no code duplication.

1. Create a Play Console developer account (one-time US$25 fee).
2. Generate the Android wrapper with Bubblewrap:
   ```bash
   npm i -g @bubblewrap/cli
   bubblewrap init --manifest https://<domain>/manifest.webmanifest
   bubblewrap build          # produces app-release-bundle.aab + signing key
   ```
   Keep the signing keystore safe (back it up offline). Enrol in Play App Signing.
3. Prove domain ownership: Bubblewrap prints a SHA-256 fingerprint. Publish it at `https://<domain>/.well-known/assetlinks.json`:
   ```json
   [{ "relation": ["delegate_permission/common.handle_all_urls"],
      "target": { "namespace": "android_app", "package_name": "in.commissionprep.app",
                  "sha256_cert_fingerprints": ["<FINGERPRINT>"] } }]
   ```
   (Put the file in `public/.well-known/assetlinks.json`; the server already serves it.)
4. Fill in the store listing:
   - **Name:** CommissionPrep: CDS, AFCAT & SSB Prep
   - **Short description:** CDS & AFCAT practice, SSB/AFSB tests and a fitness tracker. Works offline.
   - **Category:** Education. **Content rating:** Everyone (complete the IARC questionnaire).
   - **Screenshots:** run `npm run test:e2e` with `SCREENSHOT_DIR=store-shots`. It produces phone screenshots of the dashboard, quiz, SSB, WAT, coach and fitness screens.
   - **Privacy policy URL:** `https://<domain>/privacy.html`
5. **Data safety form** (must match `privacy.html`):
   - Data collected: *App activity / other user-generated content* (only if cloud backup or AI coach is used). Optional, not shared for advertising, encrypted in transit, deletable by the user.
   - No location, contacts, identifiers or financial data. No ads.
6. **Policy cautions:**
   - Do not use the Indian Army, Navy or Air Force crests, UPSC logos or "official" wording. The app states it is independent (Settings footer and the privacy policy).
   - Do not claim guaranteed selection.
   - The AI feature needs a note in the listing that responses are AI-generated.
7. Go through internal testing → closed testing (Play requires 12+ testers for 14 days for new personal accounts) → production.

## 3. Apple App Store

Apple rejects thin website wrappers (Guideline 4.2). Ship iOS as a home-screen PWA first. If iOS demand is proven, build a native shell (for example Capacitor) with native value-adds such as local notifications for streaks and timers, plus haptics. Apple Developer Program: US$99/year.

## 4. Pre-submission checklist

- [ ] HTTPS domain live, `HSTS=true`
- [ ] `assetlinks.json` deployed and verified (the TWA opens without a URL bar)
- [ ] Lighthouse PWA/performance/accessibility ≥ 90 on a mid-range phone
- [ ] Privacy policy URL reachable, effective date current
- [ ] Support email in the listing
- [ ] Screenshots, feature graphic (1024×500), 512×512 icon (`public/icons/icon-512.png`)
- [ ] Closed test completed, crash-free sessions > 99%

## Direct APK (sideload)

`.github/workflows/android.yml` wraps `public/` in a Capacitor Android app (`android/`, `capacitor.config.json`) and builds an APK on every push. The APK is published as the GitHub release **`app-latest`**. Open `https://github.com/lonewolfs2005-web/Sweetheart-/releases/tag/app-latest` on the phone, download `CommissionPrep.apk` and install it. Android asks once to allow installs from the browser.

- The APK is signed with a fixed debug key (`android/app/debug.keystore`), so every new build installs as an update and keeps the user's data. **Never use that key for Play Store builds.** Create a private upload key, store it in GitHub secrets and build `bundleRelease` (AAB) for Play.
- Local build: `npm run android:build` (needs JDK 21 and the Android SDK).
- Icons and splash screens: replace the files in `assets/`, then run `npx @capacitor/assets generate --android`.
- Permissions (v1.2): microphone (speak-aloud), fine/coarse location (GPS run, not required to install), notifications (reminders). Each is requested only when the user starts that feature. Declare them in the Play data-safety form: no data is collected or shared.
- In the app, the AI coach and cloud backup need a hosted server. Everything else works offline.
