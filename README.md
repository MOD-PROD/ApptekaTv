<p align="center">
  <img src="art/appteka-tv-store-logo.webp" alt="Appteka TV Store" width="80%">
</p>

<p align="center">
  <strong>An Android app store for your TV, phone and tablet, controlled from your phone</strong>
</p>

<p align="center">
  <a href="https://github.com/MOD-PROD/ApptekaTv/releases/latest"><img src="https://img.shields.io/badge/Stable-2530-blue.svg" alt="Stable 2530"></a>
  <a href="LICENSE.txt"><img src="https://img.shields.io/badge/License-GPL%20v3-blue.svg" alt="License: GPL v3"></a>
  <img src="https://img.shields.io/badge/API-23%2B-brightgreen.svg" alt="API 23+">
  <img src="https://img.shields.io/badge/Android%20TV-Leanback-orange.svg" alt="Android TV">
</p>

<p align="center">English | <a href="README.fr.md">Français</a></p>

---

**Appteka TV** is a modified version of [Appteka](https://github.com/solkin/appteka-android), the free and open-source Android app store, built by **ModProd**. It brings the whole Appteka catalog to the big screen and links your TV to your phone. One APK installs everywhere:

- **On the TV or Android box** — an interface designed for the remote control, usable on its own: catalog, search, app details, downloads, installed apps, files, settings.
- **On the phone or tablet** — the original Appteka with its native screens (no web view), plus a **📱 / 📺** icon next to the "Store" title. In TV mode, the phone acts **as if it were the TV**: install, launch, update, uninstall, browse its files, sign in to your account.

> This is not the official Appteka repository. For the original app, see [solkin/appteka-android](https://github.com/solkin/appteka-android).

## Why Appteka TV

- **A real app store for Android TV.** The whole Appteka catalog, free and without a Google account, with a **TV** section put first on TVs and boxes.
- **No more typing with the remote.** Find an app on your phone, tap **Install**: it installs on the TV. Your Appteka account can be linked to the TV from the phone too.
- **One APK for all your devices.** It detects whether it runs on a TV, a box, a phone or a tablet and shows the right interface.
- **Works without a phone too.** The TV interface is complete on its own: pairing a phone is optional.
- **Your files move between devices.** A remote-control file manager sees the TV, paired phones and devices on your Wi-Fi, and copies from one to another.
- **Built for the big screen.** 6-column mosaic, clear focus outline, four polished themes, your choice of accent color, smooth navigation even on a modest box.
- **Always up to date.** Built-in updates (no other store needed) on the Stable, Beta or Test channel, plus "New apps" and "Updates available" channels on the Android TV home screen.
- **Safe by design.** Encrypted link (TLS) between phone and TV, pairing confirmed on the TV, one token per phone, revocable at any time. APK signed by ModProd.
- **In your language.** TV and phone interfaces in 16 languages, app details translated in one press.
- **Open source, lives alongside Appteka.** GPL v3 code; the `app.modprod.apptekatv` package name lets it install next to the original Appteka.

## Downloads

| Channel | For | Download |
|---|---|---|
| **Stable** | Everyone | [Universal APK (latest Stable)](https://github.com/MOD-PROD/ApptekaTv/releases/latest/download/apptekatv-stable-universal.apk) · [arm64-v8a](https://github.com/MOD-PROD/ApptekaTv/releases/latest/download/apptekatv-stable-arm64-v8a.apk) · [armeabi-v7a](https://github.com/MOD-PROD/ApptekaTv/releases/latest/download/apptekatv-stable-armeabi-v7a.apk) · [x86_64](https://github.com/MOD-PROD/ApptekaTv/releases/latest/download/apptekatv-stable-x86_64.apk) · [Notes](https://github.com/MOD-PROD/ApptekaTv/releases/latest) |
| **Beta** | Try before Stable | [Beta APK](https://github.com/MOD-PROD/ApptekaTv/releases/download/beta-latest/apptekatv-beta.apk) · [Notes](https://github.com/MOD-PROD/ApptekaTv/releases/tag/beta-latest) |
| **Test** | Development (`develop` branch, may contain bugs). Separate app `app.modprod.apptekatv.test`, installs **next to** Stable/Beta with its own data | [Test APK](https://github.com/MOD-PROD/ApptekaTv/releases/download/test-latest/apptekatv-test.apk) · [Notes](https://github.com/MOD-PROD/ApptekaTv/releases/tag/test-latest) |

If unsure, take the **universal APK**. Recent TV boxes are usually arm64-v8a, older ones armeabi-v7a. Beta and Stable share the package `app.modprod.apptekatv` (a newer Beta cannot always be replaced by an older Stable without uninstalling). Since 21/12/2026 the Test build is a separate app (`app.modprod.apptekatv.test`, yellow icon and banner): an older Test installed under the old package does not update to it, install the Test APK once by hand.

## How it works

1. Install Appteka TV on both your TV and your phone, on the same Wi-Fi network.
2. On the phone, tap the **📱 / 📺 icon** next to the *Store* title.
3. The first time, pair the phone with the TV: **scan the QR code** shown on the TV, **type the code** displayed, or pick the TV under **"Nearby"** and confirm with **OK** on the TV.
4. From then on, the icon switches between the phone and the TV. In TV mode, actions are carried out on the TV.

## TV interface themes

| Glass Dark | Glass Light |
|:---:|:---:|
| <img src="art/themes/glass-dark.jpg" alt="Glass Dark theme" width="100%"> | <img src="art/themes/glass-light.jpg" alt="Glass Light theme" width="100%"> |
| **Neuro Dark** | **Neuro Light** |
| <img src="art/themes/neuro-dark.jpg" alt="Neuro Dark theme" width="100%"> | <img src="art/themes/neuro-light.jpg" alt="Neuro Light theme" width="100%"> |

*Screenshots taken on a real TV (Android TV box, 1920 × 1080). The theme is chosen in TV Settings; the accent color is set separately.*

## All features

### Home and catalog (TV)

- Category rows and a **TV** section as a **6-column mosaic**, whatever the theme.
- **Default category per device type**: only the TV section on a real TV or box, every category on phones and tablets. The **+** button picks which rows are shown (categories, Favorites, Stores).
- **Search**, limited to the categories ticked in **+**.
- **Content filters** (funnel button): Open source, Exclusive and **5 language zones** (Europe, Russia and former USSR, Middle East and North Africa, Asia, Africa; English counts in every zone). Each filter can be off, filter the display, or get its own row.
- **Favorites**: added in one press from the app details, with their own home row.
- User **stores**: add a store, **TV / Global** button per store (TV by default, remembered), **Show / Remove from home** button, **one tile per app** (latest version).
- Header shortcuts to files, APKs and installed apps.

### App details (TV)

- **8 collapsible sections**: AI summary, screenshots, description, what's new, versions, reviews, information, similar apps. Open/closed state remembered; each section can be hidden in **Settings › TV display**.
- **Translate / Original** button to read the page in your language.
- **Versions** sorted newest first, filtered by **Settings › APK compatibility**.
- **Reviews** shown right under the ratings (stars, author, date).
- Download, install, open and update from the details page; natural up/down remote navigation.

### Phone and tablet

- The original Appteka, untouched, with its native screens: catalog, uploads, reviews, chats, profile, moderation.
- **📱 / 📺 device icon** after the "Store" title: a tap switches, a long press picks among **several paired devices** (TV, box, another tablet). A device shows green only when it actually responds.
- In TV mode: the catalog shows what suits the TV, **Install** installs on the TV, **My apps** lists the TV's apps (launch, update, uninstall).
- **Link the TV to your Appteka account** from the phone, without typing anything on the TV.
- **Force TV display** on a phone or tablet: the TV interface in a 16:9 frame, with an **✕** button to go back.

### Phone ↔ TV pairing and link

- Pairing by **QR code**, **on-screen code** or **"Nearby"** search, always confirmed on the TV.
- Automatic TV discovery on the local network (DNS-SD `_apptekatv._tcp`).
- **Encrypted link (TLS)**, **one token per phone**, paired devices **revocable** from the TV, no duplicates in the list.

### Installed apps (TV and phone)

- Fullscreen mosaic with filters, sort and a system apps toggle.
- Context menu (long press OK): launch, update, uninstall, **"Send to…"** another paired device.

### Files and APKs

- **Multi-device file manager**: device row (the TV, paired phones, devices found on Wi-Fi via mDNS or a local network scan).
- Remote-control navigation; create, rename, delete, copy, cut, paste; **transfers between devices**; install an APK in one press.
- **Local APKs**: mosaic with real icons and names, install, long-press actions.

### Android TV home screen

- Android TV launcher entry (`LEANBACK_LAUNCHER`) with a banner.
- **"New apps"** and **"Updates available"** channels (without system apps), diagnostics in **About**.

### Updates

- **Built-in OTA updates** on the **Stable**, **Beta** or **Test** channel, chosen in settings; automatic updates stay on the installed channel.
- **About** tile (press the logo): installed version, update check in one press, direct install when an update exists.
- **Color per channel**: Stable in blue, Beta in green, Test in yellow (icon, banner, logo, update windows), so you can tell at a glance which build is installed.

### Customization

- Four themes: **Glass Dark**, **Glass Light**, **Neuro Dark**, **Neuro Light**; optional animated background.
- **Accent color**: per channel, blue, green, yellow, purple, coral or theme color; the focus outline and message bubbles follow the theme.
- Adjustable **card size** and **screen margins** (useful on TVs that crop the picture).
- Animated startup splash, off by default, can be turned on.
- Settings grid: profile, language, appearance, APK compatibility, phone connection, updates, TV display; access to Appteka's original screens (upload an APK, my uploads, news feed, advanced settings…).

### Languages

- TV and phone interfaces in **16 languages**: French, English, Spanish, German, Italian, Portuguese, Russian, Turkish, Arabic, Persian, Hindi, Kurdish, Dutch, Uzbek, Vietnamese, Chinese; on the TV, automatic or chosen language.

Features are compiled and released; some have not yet been checked on every TV and box model. Report a problem in the [Issues](https://github.com/MOD-PROD/ApptekaTv/issues).

## Differences from Appteka

| | Appteka | Appteka TV |
|---|---|---|
| Android TV launcher | — | Yes (`LEANBACK_LAUNCHER`, TV banner) |
| TV home | — | Remote-control interface |
| Phone home | Native Material UI | The same, plus the 📱 / 📺 icon |
| Phone → TV | — | Install, launch, uninstall, files, account, over Wi-Fi |
| File manager | — | Multi-device, transfers between devices |
| Android TV home channels | — | New apps, Updates |
| Default content on TV | Whole catalog | **TV** section as a mosaic (customizable) |
| Package name | `com.tomclaw.appsend` | `app.modprod.apptekatv` (installs alongside the original) |

## Install

1. Download the APK of the channel you want above.
2. Install it on the phone and on the TV (USB stick, file manager, `adb install`, or from the phone once paired).
3. On the TV the app is called **Appteka TV**; on the phone, **Appteka**.
4. On the phone, tap the device icon and pair the TV.

## Repository layout

- **`main`** holds the Stable release (currently 2499). Stable releases are published from `main` only.
- **`develop`** is where development happens; every push publishes a Test release.
- Old branches are archived as `archive-branche/<name>` tags.

| Path | Role |
|---|---|
| `app/src/main/assets/tv/` | TV interface (HTML, remote control) |
| `app/src/main/java/com/tomclaw/appsend/screen/tv/` | TV activity and bridge to native code |
| `app/src/main/java/com/tomclaw/appsend/tvlink/` | Encrypted phone ↔ TV network link |
| `app/src/main/java/com/tomclaw/appsend/target/` | Target device, remote install and files |
| `design/archive/` | Old images (never overwritten, archived) |

## Building

The **Build TV APK** workflow (`.github/workflows/build-tv-apk.yml`) runs on every push to `main` and `develop`. It produces an APK signed with the ModProd key (repository secrets). On `develop`, a successful push publishes Test; Beta promotion rebuilds the same commit with the Beta channel (same version code, same certificate). Stable is reserved to `main` and promotes an existing Beta, rebuilt at the same commit with the Stable channel: a universal APK plus one APK per architecture.

Local build (JDK 17, Android SDK with API 37):

```bash
git clone -b develop https://github.com/MOD-PROD/ApptekaTv.git
cd ApptekaTv
./gradlew assembleStandardDebug
```

Never add a key file to the repository: `*.keystore` and `*.jks` are ignored by `.gitignore`.

## Security

Like Appteka, the catalog is community-driven. Uploaded apps are scanned by Appteka's antivirus, but always check the source, reviews and ratings before installing. Appteka terms: [appteka.store/legal](https://appteka.store/legal).

## License and credits

Appteka TV is derived from **Appteka** © 2016-2026 the Appteka team, released under the **GNU GPL v3**. This repository is distributed under the same license; ModProd's changes (TV interface, TV launcher, phone ↔ TV link) are visible in the Git history.

See [LICENSE.txt](LICENSE.txt) for the full license text.
