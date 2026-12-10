<p align="center">
  <img src="art/appteka-tv-store-logo.webp" alt="Appteka TV Store" width="80%">
</p>

<p align="center">
  <strong>Appteka for Android TV — driven from the Appteka on your phone</strong>
</p>

<p align="center">
  <a href="https://github.com/MOD-PROD/ApptekaTv/releases/tag/v2382"><img src="https://img.shields.io/badge/Stable-2382-brightgreen.svg" alt="Stable 2382"></a>
  <a href="LICENSE.txt"><img src="https://img.shields.io/badge/License-GPL%20v3-blue.svg" alt="License: GPL v3"></a>
  <img src="https://img.shields.io/badge/API-23%2B-brightgreen.svg" alt="API 23+">
  <img src="https://img.shields.io/badge/Android%20TV-Leanback-orange.svg" alt="Android TV">
</p>

<p align="center">English | <a href="README.fr.md">Français</a></p>

---

**Stable 2382 available** (first official release). Development continues on `develop`, published automatically on the Test channel.

**Appteka TV** is a modified version of [Appteka](https://github.com/solkin/appteka-android), the free and open-source Android app store, built by **ModProd**. It brings Appteka to the big screen and links it to your phone.

One APK for phones, tablets and Android TV:

- **On the TV** — a lightweight interface designed for the remote control (D-pad), usable on its own: category rows, search, downloads, app details, installed apps, a multi-device file manager, local APK management, Android TV home screen channels and settings.
- **On the phone** — the original Appteka (native screens, no web view), with a target switcher **📱 Phone / 📺 TV**. In TV mode, the phone acts *as if it were the TV*: the catalog shows what suits the TV, **Install** installs the app **on the TV**, **My apps** lists the apps **installed on the TV** (launch, update, uninstall), and your Appteka account is shared with the TV.

The catalog, downloads and installation remain Appteka's own. Remote file management and account linking are also available, with validation ongoing.

> This is not the official Appteka repository. For the original app, see [solkin/appteka-android](https://github.com/solkin/appteka-android).

## How it works

1. Install Appteka TV on both your TV and your phone, on the same Wi-Fi network.
2. On the phone, tap the **📱 / 📺 icon** next to the *Store* title.
3. The first time, pair the phone with the TV: **scan the QR code** shown on the TV, or **type the code** displayed on the TV.
4. From then on, the icon switches between the phone and the TV. In TV mode, supported remote actions are carried out on the TV.

The connection between phone and TV is encrypted, each phone gets its own token, and paired phones can be revoked from the TV.

## Downloads

| Channel | Availability |
|---|---|
| Stable | [Download Stable 2382](https://github.com/MOD-PROD/ApptekaTv/releases/download/v2382/apptekatv-release.apk) — first official release ([notes](https://github.com/MOD-PROD/ApptekaTv/releases/tag/v2382)) |
| Test | [Development releases](https://github.com/MOD-PROD/ApptekaTv/releases/tag/test-latest) — built from `develop`, includes the new features below |
| Beta | [Public Beta 2324](https://github.com/MOD-PROD/ApptekaTv/releases/download/v2324-beta/apptekatv-release.apk) — older preliminary release |

Test builds may contain bugs. A newer Test build cannot always be replaced by an older release without uninstalling.

## Features

| Feature | Where |
|---|---|
| Phone ↔ TV pairing by QR code, on-screen code or "Nearby" search, confirmed on the TV, encrypted link (TLS) | phone, tablet, TV |
| Several paired devices, picked with a long press on the device icon | phone, tablet |
| "Install on TV" from Appteka's native screens | phone, tablet |
| Installed apps: fullscreen mosaic, filters, sort, system apps toggle, context menu (long press OK), launch, update, uninstall, "Send to…" another device | phone, TV |
| Multi-device file manager: device row (TV, paired phones, devices found on Wi-Fi via mDNS or a local network scan), remote-control navigation, create, rename, delete, copy, cut, paste, install APK, transfers between devices | TV, phone |
| Local APK management: mosaic with real icons and labels, install, long-press actions | TV |
| Android TV home screen channels: "New apps" and "Updates available", with diagnostics in "About" | TV |
| TV home: category rows, TV section as a 6-column mosaic (only the TV section by default), search, details, downloads | TV |
| Header shortcuts (files, APKs, installed apps), 2×4 settings grid, optional startup splash | TV |
| Built-in OTA updates on the Test, Beta or Stable channel, chosen in settings | TV, phone |
| Linking the TV to your Appteka account from the phone | phone, TV |
| 16-language TV interface (translations under review) | all |

### New since Stable 2382 (Test channel, `develop`)

| Feature | Where |
|---|---|
| TV home mosaic stays at **6 columns** whatever the theme (Neuro or Glass) | TV |
| App details split into **8 collapsible sections** (AI summary, screenshots, description, what's new, versions, reviews, information, similar apps): all open by default, open/closed state remembered | TV |
| **Translate / Original** button in the app details action bar | TV |
| **Settings › TV display**: one switch per details section to show or hide it | TV |
| Focus outline follows the theme's **accent color** (home, settings, management screens) | TV |
| New animated **Appteka TV Store** logo: TV header, "About" tile, update and download windows, this README | TV, phone |
| Smoother file manager navigation (no blur or zoom animation on tiles) | TV |
| Paired devices list: a device shows **green only when it actually responds** | phone, tablet |
| **Default category per device type**: only the TV section on a real TV or box, every category on phones and tablets | TV, phone, tablet |
| **Color per channel**: Test in yellow, Beta in green, Stable in blue (default accent color, logo, update windows) | TV, phone |
| **Launcher icon and Android TV banner in the channel color**, set at build time (Beta and Stable are rebuilt when promoted) | TV, phone |
| Android TV banner keeps its **original grey background**; only the new bubble logo takes the channel color | TV |
| **About** tile: logo and pills in the installed channel's color; pressing a pill **starts the update check right away**, and the pill turns into the install button when an update exists; automatic updates stay on the installed channel | TV |
| **Content filters** (funnel button): Open source, Exclusive and **5 language zones** (Europe, Russia and former USSR, Middle East and North Africa, Asia, Africa; English counts in every zone). Each filter: off, filters the display, or its own row. Search stays limited to the categories ticked in "+" | TV |
| App details **Versions** section: newest always on top, no sort buttons; the filter follows Settings › APK compatibility | TV |
| App details **Reviews** section: reviews shown directly under the ratings (stars, author, date), no buttons, no flicker while loading | TV |
| More natural up/down remote navigation across the whole details page | TV |
| **Stores**: **TV / Global** button on each store (TV by default, remembered per store), **Show / Remove from home** button, **one tile per app** (latest version) | TV |
| "Updates available" home channel **without system apps** | TV |
| Message bubbles and toasts **match the theme** (Glass, Neuro) | TV |
| No more accent-colored rectangle behind **round buttons** on focus | TV |
| Startup splash **off by default**, can be turned on in Settings › Display | TV |
| New **TV and TV box device icons** (TV with antenna and Android logo, box with remote) | phone, tablet |
| **Force TV display** on a phone or tablet: TV interface in a centered **16:9 frame** with black bars, and an **✕** button to return to normal mode | phone, tablet |
| **Translations completed**: missing strings added in the 14 phone languages, and TV interface strings that were still in French | all |
| Stable release: universal APK **plus one APK per architecture** (arm64-v8a, armeabi-v7a, x86_64), from the next Stable on | — |

These changes are compiled (Test builds) but not all of them have been checked on a real TV yet.

## Design and customization

The TV interface is designed for comfortable use on a large screen, with attention to visual quality, responsiveness and usability. Four themes (Neuro Dark, Neuro Light, Glass Dark and Glass Light) and customizable accent colors are available; the remote-control focus outline uses the accent color.

| Glass Dark | Glass Light |
|:---:|:---:|
| <img src="art/themes/glass-dark.jpg" alt="Glass Dark theme" width="100%"> | <img src="art/themes/glass-light.jpg" alt="Glass Light theme" width="100%"> |
| **Neuro Dark** | **Neuro Light** |
| <img src="art/themes/neuro-dark.jpg" alt="Neuro Dark theme" width="100%"> | <img src="art/themes/neuro-light.jpg" alt="Neuro Light theme" width="100%"> |

*Screenshots taken on a real TV (Android TV box, 1920 × 1080). The theme is chosen in TV Settings; the accent color is set separately.*

## Differences from Appteka

| | Appteka | Appteka TV |
|---|---|---|
| Android TV launcher | — | Yes (`LEANBACK_LAUNCHER`, TV banner) |
| TV home | — | Remote-control interface |
| Phone home | Native Material UI | The same, plus a 📱/📺 target switcher |
| Phone → TV | — | Install, launch and uninstall apps on the TV over Wi-Fi |
| Default content on TV | Whole catalog | **TV** section only, as a mosaic (customizable) |
| Package name | `com.tomclaw.appsend` | `app.modprod.apptekatv` (installs alongside the original) |

## Building

`main` holds the Stable release (currently 2382). Development takes place directly on `develop`: every push builds and publishes a Test release. Stable releases are promoted from `main` only.

Local build (JDK 17, Android SDK with API 37):

```bash
git clone -b develop https://github.com/MOD-PROD/ApptekaTv.git
cd ApptekaTv
./gradlew assembleStandardDebug
```

## Security

Like Appteka, the catalog is community-driven. Uploaded apps are scanned by Appteka's antivirus, but always check the source, reviews and ratings before installing. Appteka terms: [appteka.store/legal](https://appteka.store/legal).

## License and credits

Appteka TV is derived from **Appteka** © 2016-2026 the Appteka team, released under the **GNU GPL v3**. This repository is distributed under the same license; ModProd's changes (TV interface, TV launcher, phone ↔ TV link) are visible in the Git history.

See [LICENSE.txt](LICENSE.txt) for the full license text.
