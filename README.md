<p align="center">
  <img src="art/appteka-tv-store-logo.webp" alt="Appteka TV Store" width="80%">
</p>

<p align="center">
  <strong>Appteka for Android TV — driven from the Appteka on your phone</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Status-Public%20Beta-orange.svg" alt="In development — Public Beta available">
  <a href="LICENSE.txt"><img src="https://img.shields.io/badge/License-GPL%20v3-blue.svg" alt="License: GPL v3"></a>
  <img src="https://img.shields.io/badge/API-23%2B-brightgreen.svg" alt="API 23+">
  <img src="https://img.shields.io/badge/Android%20TV-Leanback-orange.svg" alt="Android TV">
</p>

<p align="center">English | <a href="README.fr.md">Français</a></p>

---

**In development — Public Beta available.** No final stable release has been published yet.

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
| Beta | [Download public Beta 2324](https://github.com/MOD-PROD/ApptekaTv/releases/download/v2324-beta/apptekatv-release.apk) — preliminary evaluation release |
| Test | [Development releases](https://github.com/MOD-PROD/ApptekaTv/releases/tag/test-latest) — experimental builds |
| Stable | Coming soon — no final release yet |

The Beta may contain bugs. File access permissions and copy, cut and paste still require validation.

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
| TV home: category rows, TV section as a mosaic, search, details, downloads | TV |
| Header shortcuts (files, APKs, installed apps), 2×4 settings grid, optional startup splash | TV |
| Built-in OTA updates on the Test, Beta or Stable channel, chosen in settings | TV, phone |
| Linking the TV to your Appteka account from the phone | phone, TV |
| 16-language TV interface (translations under review) | all |

## Design and customization

The TV interface is designed for comfortable use on a large screen, with attention to visual quality, responsiveness and usability. Four themes (Neuro Dark, Neuro Light, Glass Dark and Glass Light) and customizable accent colors are available in the Beta.

## Differences from Appteka

| | Appteka | Appteka TV |
|---|---|---|
| Android TV launcher | — | Yes (`LEANBACK_LAUNCHER`, TV banner) |
| TV home | — | Remote-control interface |
| Phone home | Native Material UI | The same, plus a 📱/📺 target switcher |
| Phone → TV | — | Install, launch and uninstall apps on the TV over Wi-Fi |
| Default content on TV | Whole catalog | **TV** and **Entertainment** categories (customizable) |
| Package name | `com.tomclaw.appsend` | `app.modprod.apptekatv` (installs alongside the original) |

## Building

Development takes place on `develop`, with automatic Test builds and manual promotion to Beta. `main` is reserved for future stable releases. Temporary feature branches start from `develop`.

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
