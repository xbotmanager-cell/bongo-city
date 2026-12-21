# BONGO CITY 🇹🇿

**An original open-world Tanzania, as a real Android app.** Baraka arrives in Kariakoo with one bag; where he ends up — turf, garage, houses, businesses, a tanzanite ring and Neema, a dog named Simba — takes 55 story missions across nine regions, from the Dar coast through Mikumi safari to Mwanza on Lake Victoria. 270 enterable buildings, daladala and bajaj traffic, boats, a ferry, a plane, gang wars, weddings. All of it procedural Three.js, all of it offline, and every shilling is TZS.

This repository is the standalone app: the complete game (Stages 1–10 plus the 1.1 *Uhalisia* realism and speed update) built with Vite and wrapped in [Capacitor](https://capacitorjs.com/) for Android. It grew up inside Muse as a web space; nothing about the gameplay changed on the way out — the server's only job was saves, and those now live on the device.

| | |
|---|---|
| App name | BONGO CITY |
| App ID | `com.bongocity.game` |
| Version | 1.1 (`versionCode 2`) |
| Minimum Android | 8.0 (API 26), landscape, touch-first |
| Network | **None.** No accounts, no ads, no analytics, no calls home |
| Languages | English voices where the device allows, Swahili subtitles throughout |

---

**What's new in 1.1 — *Uhalisia*.** The 1.0 app ran too slowly on a real low-end phone, so 1.1 rebuilt performance first: every graphics mode is tuned to stay smooth, quality settings genuinely change resolution, draw distance and traffic density, and an auto-governor steps settings down by itself if the frame rate drops. Inside that speed budget the world got more real — painted faces and hands, textured buildings and roads, detailed vehicles with interiors, solid collision physics, car damage, fire and explosions, hit-by-car consequences, proper cutscenes, and eating you can watch. The map is now clickable with destinations and place icons, aim toggles instead of needing a hold, tutorials and subtitles clear themselves away, mission tags minimise until you tap them, and each gun class — pistol, SMG, shotgun, assault, sniper — behaves like itself. Saves from 1.0 load unchanged; the save schema didn't move at all.

## Get the APK (the easy way)

You don't need Android Studio. GitHub builds it:

1. Open the **Actions** tab of this repository.
2. Pick the newest **Android APK** run (or press **Run workflow** to start one).
3. When it's green, download the **`bongo-city-debug-apk`** artifact at the bottom and unzip it — inside is `bongo-city-1.1-debug.apk`.
4. Send the APK to the phone however you like (USB, WhatsApp to yourself, Drive), tap it, and allow "install unknown apps" for your file manager when Android asks. That prompt is normal for any APK that didn't come from the Play Store.
5. Turn the phone sideways. Karibu mjini.

The same run also produces `bongo-city-release-aab-unsigned`. That one is the Play Store bundle shape, but it's **unsigned**, so phones won't install it — that's expected, not a bug. See [Signing](#signing-and-the-play-store-later) when that day comes.

**Bringing your web save with you:** in the web version, open Save Slots and export your slot to a JSON file. In the app, Save Slots → *Ingiza* reads exactly that file. Baraka keeps everything.

---

## Build it yourself

### Just the web game

Requires Node 24+.

```bash
npm ci
npm run dev      # play in a browser, saves go to localStorage
npm run build    # typecheck + production bundle in dist/
```

`dist/` uses relative paths everywhere, so any static folder (or even opening it from disk behind a tiny server) works. Archivo ships inside the bundle — first launch needs no network.

### The Android app

Requires Node 24+, Java 21 (Temurin is a good pick), and the Android SDK with platform 37.2 (`platforms;android-37.2` — Google renamed it; there is no plain `android-37`) and build-tools 37.0.0. Android Studio installs all of the Android side for you; the command line works too:

```bash
npm ci
npm run build
npx cap sync android
cd android
./gradlew assembleDebug
# → android/app/build/outputs/apk/debug/app-debug.apk
```

Or open the `android/` folder in Android Studio and press Run with a phone plugged in. `npm run android:debug` chains the whole thing, and `npm run android:release` builds the unsigned AAB.

Versions are pinned exactly in `package.json` (Capacitor 9.2, Vite 7.3.8, React 19.2.5, Three.js 0.170.0 — the same React/Three/Tailwind the game was tuned on), and `package-lock.json` keeps installs identical everywhere. SDK levels live in `android/variables.gradle`.

---

## How the port works

The game didn't get rewritten; it got a shell and a save layer.

**Saves (`src/api.ts`).** The five functions the server used to provide — `loadSave`, `listSaves`, `writeSave`, `restoreBackup`, `clearSave` — now run locally with the same names, shapes and behaviour, and the Zod schema came across verbatim. Because every stage added its fields with defaults, even a Stage 1 save still loads. On Android each slot is a JSON file in the app's private storage (`saves/slot-1.json` plus `slot-1.backup.json`); in a browser the same code uses localStorage. Writes go to a temp file and get renamed over the old save, manual saves and imports back the outgoing game up first, and a damaged main file quietly falls back to its backup. Autosave runs every 25 seconds, on mission completion, and the moment Android backgrounds the app.

**The native shell (`src/native.ts`, `MainActivity.java`).** Landscape is locked in the manifest (`sensorLandscape`, so either side works) and again through the orientation plugin. The activity runs immersive edge-to-edge — system bars hide, an edge swipe peeks at them — and keeps the screen awake on the road. The splash is the loading painting, the launcher icon is Baraka and the red Simba GT cropped from that same original art, and there's no white flash between them.

**Back button.** Back closes things in the order you'd expect: photo mode, a settings/slots/help screen, the map, the phone, whatever panel the city has open, the tutorial, a pause submenu. Then it pauses. Only from the pause menu or the main menu does it ask *"Unaondoka mjini?"* — and it saves before it leaves. Back never kills a mission silently, and it never skips a cutscene.

**Photos and exports.** Photo mode's share button opens the real Android share sheet; *Hifadhi picha* writes to `Documents/BongoCity/` where the gallery can find it. Save export shares the JSON file the same way. In a plain browser all three fall back to downloads, so `npm run dev` stays one codebase.

**Permissions.** Almost none, on purpose. No location, contacts, camera or storage permission — files leave through the share sheet. The one `INTERNET` permission is Capacitor's default for its local `https://localhost` WebView server; the game itself makes zero network calls, and you can verify that by searching `src/` for a URL — the only hit is the SVG namespace inside an inline film-grain data URI, which fetches nothing.

### Project map

```
src/
  game.ts         the engine: country, people, traffic, combat, weather
  realism.ts      1.1 Uhalisia: faces, textures, vehicles, physics, fire
  interiors.ts    every enterable building, lifts, families, furniture
  story*.ts       55 missions, cast, races, heists, epilogue
  App.tsx, ui*.tsx menus, HUD, phone, photo mode, save slots, settings
  api.ts          local saves (the old server, now on-device)
  native.ts       Android shell: back, lifecycle, share sheet
  assets/         three loading paintings + Archivo (SIL OFL)
android/          the Capacitor Android project (committed, hand-tuned)
resources/        icon and splash sources, including a 512px Play icon
.github/workflows/android.yml   APK + AAB on every push
```

---

## Honest notes before the first phone test

- **Voices.** Android's WebView generally doesn't provide the Web Speech API, so the English voices that speak in a desktop browser will likely stay silent in the app. The game already handles this gracefully — subtitles carry every line, and voices can be switched off in Settings. If voices matter on the phone, the real fix is a native text-to-speech plugin (or recorded lines), and that's a deliberate next step, not a patch. The decision from Stage 3 still stands: no robot pretending to speak Swahili.
- **Performance.** Honestly: 1.0 was too slow on the target phone (an Infinix SMART 20), even on Low, and 1.1 is the answer to that test — a performance rebuild with real quality tiers and an auto-governor, measured smooth in testing here but not yet re-tested as an installed APK on that phone. Settings → Picha has an FPS meter that tells the truth. Judge it on long sessions — a full Barabara Kuu drive, a turf war at night in the rain — because heat, not the first minute, decides how a phone game feels.
- **Cutouts and gestures.** The HUD uses safe-area padding, but camera cutouts vary. Worth a look at the minimap and photo-mode shutter on the target phone, with gesture navigation on.
- **Debug APK.** The installable build is a debug build: perfectly playable, slightly larger and slower to start than a signed release, and Android may warn you about it in the way it warns about all sideloaded apps.

## Signing and the Play Store, later

Nothing here is published, and no store account exists. When Lupin says go, the order is:

1. Generate a release keystore, back it up somewhere safe (losing it means losing the ability to update the app), and keep it out of git — `.gitignore` already refuses `*.jks` and friends. Wire it into Gradle through `android/key.properties` locally, or GitHub Actions secrets for CI.
2. Build a **signed** AAB, bump `versionCode` in `android/app/build.gradle` for every upload, and check Play's current target-API and closed-testing rules at submission time — they change, and the closed test in particular is a schedule constraint.
3. Answer the data-safety form easily and honestly (no collection, no sharing, saves stay on device), and the content-rating questionnaire honestly too: this is a crime story with guns and gang wars, alongside farming and a wedding. Expect a mature-leaning rating.
4. The listing leads with Tanzania, uses original art (`resources/play-icon-512.png` is ready; photo mode happily shoots the screenshots), and doesn't borrow anyone else's name or trade dress.

---

## Credits and rights

BONGO CITY is original work: original characters, original paintings, synthesized radio and engine notes, procedural everything else. Real Tanzanian place names appear descriptively, the way they'd appear on a road sign. Archivo is bundled under the SIL Open Font License (see `src/assets/fonts/`), and Three.js, React, Vite, Tailwind and Capacitor are each under their own open-source licenses.

Built by Lupin and Musye, stage by stage, mostly overnight. *Kariakoo hadi Mwanza, kila mlango unafunguka.*
