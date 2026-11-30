<p align="center">
  <img src="art/appteka-tv-banner.webp" alt="Appteka TV" width="100%">
</p>

<p align="center">
  <strong>Un magasin d’applications Android adapté au smartphone, à la tablette et à la TV</strong>
</p>

<p align="center">
  <a href="LICENSE.txt"><img src="https://img.shields.io/badge/Licence-GPL%20v3-blue.svg" alt="Licence : GPL v3"></a>
  <img src="https://img.shields.io/badge/API-23%2B-brightgreen.svg" alt="API 23+">
  <img src="https://img.shields.io/badge/Android%20TV-Leanback-orange.svg" alt="Android TV">
  <a href="https://github.com/MOD-PROD/ApptekaTv/releases/tag/v2324-beta"><img src="https://img.shields.io/badge/Beta-2324-orange.svg" alt="Beta 2324"></a>
</p>

---

**Appteka TV** est une version modifiée d'[Appteka](https://github.com/solkin/appteka-android), le magasin d'applications Android libre. Un seul APK s'installe sur le téléphone, la tablette et la TV :

- **Sur le téléphone ou la tablette**, c'est l'Appteka d'origine, avec ses écrans natifs (aucune interface HTML). Une icône d'appareil en haut à gauche permet de choisir l'appareil piloté. En mode 📺, le téléphone agit sur la TV : installer, lancer, désinstaller, parcourir ses fichiers, connecter son compte.
- **Sur la TV**, une interface simple à la télécommande, utilisable seule : catalogue, recherche, applis installées, téléchargements, réglages et QR code d'association.

> Ce dépôt n'est pas le dépôt officiel d'Appteka. Pour l'application d'origine, voir [solkin/appteka-android](https://github.com/solkin/appteka-android).

## Télécharger Appteka TV

| Canal | Public | Téléchargement |
|---|---|---|
| Stable | Version officielle | [Releases stables](https://github.com/MOD-PROD/ApptekaTv/releases/latest) |
| Beta | Versions candidates | [Beta 2324 — APK](https://github.com/MOD-PROD/ApptekaTv/releases/download/v2324-beta/apptekatv-release.apk) · [Canal Beta](https://github.com/MOD-PROD/ApptekaTv/releases/tag/beta-latest) |
| Test | Développement et essais | [Canal Test](https://github.com/MOD-PROD/ApptekaTv/releases/tag/test-latest) |

**Beta 2324 :** première Beta de référence, promue depuis Test sans recompilation. Les trois raccourcis, les huit tuiles de paramètres, le focus cyan, le retour et les quatre thèmes ont été validés sur TV. L’accès aux autorisations de fichiers et le copier/couper/coller restent à valider.

Les versions peuvent différer selon le canal. Une version Test plus récente ne peut pas nécessairement être remplacée par une Beta plus ancienne sans désinstallation.

## Fonctions

| Fonction | Où |
|---|---|
| Association téléphone ↔ TV par QR code ou code affiché, confirmée sur la TV, liaison chiffrée (TLS) | téléphone, tablette, TV |
| Plusieurs appareils associés, choisis par un appui long sur l'icône d'appareil | téléphone, tablette |
| « Installer sur la TV » depuis les écrans natifs d'Appteka | téléphone, tablette |
| Applis installées de la TV : liste, lancement, mise à jour, désinstallation | téléphone, TV |
| Gestionnaire de fichiers à distance (téléphone ↔ TV) | téléphone, tablette |
| Connexion de la TV au compte Appteka depuis le téléphone | téléphone, TV |
| Mises à jour intégrées, canaux Stable, Bêta et Test | tous |
| Thèmes Neuro sombre/clair et Glass sombre/clair, couleur d’accent (Beta 2324) | TV |
| Interface TV multilingue (16 langues dans le dictionnaire de développement ; traductions à vérifier) | tous |

Le téléphone trouve la TV sur le réseau local par DNS-SD (`_apptekatv._tcp`, port 8336 par défaut). Code de la liaison : `app/src/main/java/com/tomclaw/appsend/tvlink/` et `.../target/`.

## Installer

1. Télécharger l’APK du canal souhaité dans les liens ci-dessus.
2. L'installer sur le téléphone et sur la TV (clé USB, gestionnaire de fichiers, `adb install`, ou depuis le téléphone une fois associé).
3. Sur la TV, l'appli apparaît sous le nom **Appteka TV** ; sur le téléphone, sous le nom **Appteka**.
4. Sur le téléphone, appuyer sur l'icône d'appareil puis scanner le QR code affiché par la TV.

L'identifiant `app.modprod.apptekatv` permet de l'installer à côté de l'Appteka d'origine.

## Organisation du dépôt

- **`main`** : la version de référence. Toute publication stable part de `main`.
- **`atv/<sujet>`** : une branche courte par sujet, issue de `develop`, avec une pull request. Nettoyage après validation.
- **`develop`** : intégration, OTA Test automatique et promotion Beta manuelle.
- Les branches historiques sont conservées jusqu’à vérification de leur contenu.

| Emplacement | Rôle |
|---|---|
| `app/src/main/assets/tv/` | Interface de la TV (HTML, télécommande) |
| `app/src/main/java/com/tomclaw/appsend/screen/tv/` | Activité TV et pont vers le code natif |
| `app/src/main/java/com/tomclaw/appsend/tvlink/` | Liaison réseau chiffrée téléphone ↔ TV |
| `app/src/main/java/com/tomclaw/appsend/target/` | Appareil piloté, installation et fichiers à distance |
| `design/archive/` | Anciennes images (jamais écrasées, archivées) |

## Évolutions en cours

Les trois écrans de gestion TV (explorateur, APK, applications installées) seront adaptés en HTML avec un pont Kotlin vers les fonctions Android. L’association par découverte Wi-Fi et acceptation sur l’appareil distant est également en développement. Ces évolutions ne font pas partie de la Beta 2324.

## Compilation

Le workflow **Build TV APK** (`.github/workflows/build-tv-apk.yml`) se lance à chaque push sur `main`, `develop` et les branches `atv/...` (workflow actuel de développement). Il produit un APK de débogage et un APK de production signé avec la clé ModProd (secrets du dépôt). Sur `develop`, un push réussi publie Test ; la promotion Beta manuelle réutilise le même APK signé et vérifie son SHA-256. Stable est réservé à `main` ; le mécanisme de promotion Beta vers Stable devra y être intégré et validé avant utilisation. Les branches temporaires ne doivent pas publier d’OTA.

En local (JDK 17, SDK Android plateforme 37) :

```bash
git clone https://github.com/MOD-PROD/ApptekaTv.git
cd ApptekaTv
./gradlew assembleStandardDebug
```

Ne jamais ajouter de fichier de clés au dépôt : `*.keystore` et `*.jks` sont ignorés par `.gitignore`.

## Sécurité

Comme Appteka, le catalogue est alimenté par les utilisateurs. Les applis publiées sont analysées par l'antivirus d'Appteka, mais vérifiez la source, les avis et les notes avant d'installer. Conditions d'Appteka : [appteka.store/legal](https://appteka.store/legal).

## Licence et origine

Appteka TV est dérivé d'**Appteka** © 2016-2026 l'équipe Appteka, publié sous licence **GNU GPL v3**. Ce dépôt est distribué sous la même licence ; les modifications sont signalées dans l'historique Git.

Voir [LICENSE.txt](LICENSE.txt) pour le texte complet.
