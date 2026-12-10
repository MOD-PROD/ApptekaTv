<p align="center">
  <img src="art/appteka-tv-store-logo.webp" alt="Appteka TV Store" width="80%">
</p>

<p align="center">
  <strong>Un magasin d’applications Android adapté au smartphone, à la tablette et à la TV</strong>
</p>

<p align="center">
  <a href="LICENSE.txt"><img src="https://img.shields.io/badge/Licence-GPL%20v3-blue.svg" alt="Licence : GPL v3"></a>
  <img src="https://img.shields.io/badge/API-23%2B-brightgreen.svg" alt="API 23+">
  <img src="https://img.shields.io/badge/Android%20TV-Leanback-orange.svg" alt="Android TV">
  <a href="https://github.com/MOD-PROD/ApptekaTv/releases/tag/v2382"><img src="https://img.shields.io/badge/Stable-2382-brightgreen.svg" alt="Stable 2382"></a>
</p>

<p align="center"><a href="README.md">English</a> | Français</p>

---

**Appteka TV** est une version modifiée d'[Appteka](https://github.com/solkin/appteka-android), le magasin d'applications Android libre. Un seul APK s'installe sur le téléphone, la tablette et la TV :

- **Sur le téléphone ou la tablette**, c'est l'Appteka d'origine, avec ses écrans natifs (aucune interface HTML). Une icône d'appareil en haut à gauche permet de choisir l'appareil piloté. En mode 📺, le téléphone agit sur la TV : installer, lancer, désinstaller, parcourir ses fichiers, connecter son compte.
- **Sur la TV**, une interface simple à la télécommande, utilisable seule : catalogue, recherche, applis installées, téléchargements, réglages et QR code d'association.

> Ce dépôt n'est pas le dépôt officiel d'Appteka. Pour l'application d'origine, voir [solkin/appteka-android](https://github.com/solkin/appteka-android).

## Télécharger Appteka TV

| Canal | Public | Téléchargement |
|---|---|---|
| Stable | Première version officielle | [Stable 2382 — APK](https://github.com/MOD-PROD/ApptekaTv/releases/download/v2382/apptekatv-release.apk) · [Notes](https://github.com/MOD-PROD/ApptekaTv/releases/tag/v2382) |
| Test | Développement et essais (branche `develop`, avec les nouveautés ci-dessous) | [Canal Test](https://github.com/MOD-PROD/ApptekaTv/releases/tag/test-latest) |
| Beta | Ancienne version préliminaire | [Beta 2324 — APK](https://github.com/MOD-PROD/ApptekaTv/releases/download/v2324-beta/apptekatv-release.apk) · [Canal Beta](https://github.com/MOD-PROD/ApptekaTv/releases/tag/beta-latest) |

**Stable 2382 :** première version officielle, publiée le 1er décembre 2026. Les versions Test peuvent contenir des bugs.

L’interface TV privilégie la qualité graphique, la fluidité et le confort d’utilisation, avec quatre thèmes et des couleurs d’accent personnalisables ; le contour de focus de la télécommande prend la couleur d’accent.

### Les thèmes de l’interface TV

| Glass sombre | Glass clair |
|:---:|:---:|
| <img src="art/themes/glass-dark.jpg" alt="Thème Glass sombre" width="100%"> | <img src="art/themes/glass-light.jpg" alt="Thème Glass clair" width="100%"> |
| **Neuro sombre** | **Neuro clair** |
| <img src="art/themes/neuro-dark.jpg" alt="Thème Neuro sombre" width="100%"> | <img src="art/themes/neuro-light.jpg" alt="Thème Neuro clair" width="100%"> |

*Captures prises sur une vraie TV (box Android TV, 1920 × 1080). Le thème se choisit dans Paramètres TV ; la couleur d’accent est réglable séparément.*

Les versions peuvent différer selon le canal. Une version Test plus récente ne peut pas nécessairement être remplacée par une Beta plus ancienne sans désinstallation.

## Fonctions

| Fonction | Où |
|---|---|
| Association téléphone ↔ TV par QR code, code affiché ou recherche « À proximité », confirmée sur la TV, liaison chiffrée (TLS) | téléphone, tablette, TV |
| Plusieurs appareils associés, choisis par un appui long sur l'icône d'appareil | téléphone, tablette |
| « Installer sur la TV » depuis les écrans natifs d'Appteka | téléphone, tablette |
| Applis installées : mosaïque plein écran, filtres, tri, applis système, menu contextuel (appui long sur OK), lancement, mise à jour, désinstallation, « Envoyer vers… » un autre appareil | téléphone, TV |
| Gestionnaire de fichiers multi-appareils : ligne des appareils (TV, téléphones associés, appareils trouvés en Wi-Fi par mDNS ou sondage du réseau local), navigation à la télécommande, créer, renommer, supprimer, copier, couper, coller, installer un APK, transferts entre appareils | TV, téléphone |
| Gestion des APK locaux : mosaïque avec icônes et noms réels, installation, actions à l'appui long | TV |
| Chaînes de l'écran d'accueil Android TV : « Nouvelles applications » et « Mises à jour disponibles », avec diagnostic dans « À propos » | TV |
| Accueil TV : rangées de catégories, rubrique TV en mosaïque 6 colonnes (rubrique TV seule par défaut), recherche, détails, téléchargements | TV |
| Raccourcis d'en-tête (fichiers, APK, applis installées), réglages en grille 2×4, écran de démarrage désactivable | TV |
| Mise à jour intégrée (OTA) par canal Test, Beta ou Stable, choisi dans les réglages | TV, téléphone |
| Connexion de la TV au compte Appteka depuis le téléphone | téléphone, TV |
| Thèmes Neuro sombre/clair et Glass sombre/clair, couleur d’accent | TV |
| Interface TV multilingue (16 langues ; traductions à vérifier) | tous |

### Nouveautés depuis la Stable 2382 (canal Test, `develop`)

| Nouveauté | Où |
|---|---|
| Mosaïque de l'accueil TV conservée en **6 colonnes** avec tous les thèmes (Neuro ou Glass) | TV |
| Fiche d'appli découpée en **8 rubriques repliables** (Résumé IA, Captures, Description, Nouveautés, Versions, Avis, Informations, Apps similaires) : toutes ouvertes par défaut, état ouvert/fermé mémorisé | TV |
| Bouton **Traduire / Original** dans la barre d'actions de la fiche | TV |
| **Paramètres › Affichage TV** : un interrupteur par rubrique de fiche pour l'afficher ou la masquer | TV |
| Le contour de focus suit la **couleur d'accent** du thème (accueil, paramètres, écrans de gestion) | TV |
| Nouveau logo animé **Appteka TV Store** : en-tête TV, tuile « À propos », fenêtres de mise à jour et de téléchargement, ce README | TV, téléphone |
| Navigation plus fluide dans le gestionnaire de fichiers (sans flou ni zoom animé sur les tuiles) | TV |
| Liste des appareils associés : un appareil n'apparaît **en vert que s'il répond** réellement | téléphone, tablette |
| **Catégorie par défaut selon l'appareil** : rubrique TV seule sur une vraie TV ou box, toutes les catégories sur téléphone et tablette | TV, téléphone, tablette |
| **Couleur par canal** : Test en jaune, Beta en vert, Stable en bleu (couleur d'accent par défaut, logo, fenêtres de mise à jour) | TV, téléphone |
| **Icône de lancement et bannière Android TV à la couleur du canal**, fixées à la compilation (Beta et Stable sont recompilés lors de la promotion) | TV, téléphone |
| Bannière Android TV : **fond gris d'origine** conservé, seul le nouveau logo à bulles prend la couleur du canal | TV |
| Tuile **À propos** : logo et gélules aux couleurs du canal installé ; un appui sur une gélule lance **directement la recherche de mise à jour**, la gélule devient le bouton d'installation quand une MAJ existe ; mise à jour automatique limitée au canal installé | TV |
| **Filtres de contenu** (bouton entonnoir) : Open source, Exclusive et **5 zones de langue** (Europe, Russie et ex-URSS, Moyen-Orient et Afrique du Nord, Asie, Afrique ; l'anglais compte dans toutes les zones). Chaque filtre : désactivé, filtre l'affichage ou rangée dédiée. La recherche reste limitée aux catégories cochées dans « + » | TV |
| Rubrique **Versions** de la fiche : les plus récentes toujours en haut, sans bouton de tri ; le filtre suit Paramètres › Compatibilité APK | TV |
| Rubrique **Avis** de la fiche : avis affichés directement sous les notes (étoiles, auteur, date), sans boutons, sans clignotement au chargement | TV |
| Navigation haut/bas plus naturelle dans toute la fiche à la télécommande | TV |
| **Stores** : bouton **TV / Global** sur chaque store (TV par défaut, mémorisé par store), bouton **Afficher / Supprimer de l'accueil**, **une seule tuile par appli** (version la plus récente) | TV |
| Chaîne d'accueil « Mises à jour disponibles » **sans les applis système** | TV |
| Bulles de message et toasts **accordés au thème** (Glass, Neuro) | TV |
| Plus de rectangle de couleur d'accent derrière les **boutons ronds** au focus | TV |
| Écran de démarrage (splash) **désactivé par défaut**, réactivable dans Paramètres › Affichage | TV |
| Nouvelles **icônes d'appareil TV et TV box** (TV à antenne avec logo Android, box avec télécommande) | téléphone, tablette |
| **Forcer l'affichage TV** sur téléphone ou tablette : interface TV dans un **cadre 16/9** centré avec bandes noires, et bouton **✕** pour revenir au mode normal | téléphone, tablette |
| **Traductions complétées** : textes manquants ajoutés dans les 14 langues du téléphone et textes de l'interface TV qui restaient en français | tous |
| Release Stable : APK universel **et un APK par architecture** (arm64-v8a, armeabi-v7a, x86_64), à partir de la prochaine Stable | — |

Ces nouveautés sont compilées (versions Test) mais pas encore toutes vérifiées sur une vraie TV.

Le téléphone trouve la TV sur le réseau local par DNS-SD (`_apptekatv._tcp`, port 8336 par défaut). Code de la liaison : `app/src/main/java/com/tomclaw/appsend/tvlink/` et `.../target/`.

## Installer

1. Télécharger l’APK du canal souhaité dans les liens ci-dessus.
2. L'installer sur le téléphone et sur la TV (clé USB, gestionnaire de fichiers, `adb install`, ou depuis le téléphone une fois associé).
3. Sur la TV, l'appli apparaît sous le nom **Appteka TV** ; sur le téléphone, sous le nom **Appteka**.
4. Sur le téléphone, appuyer sur l'icône d'appareil puis scanner le QR code affiché par la TV.

L'identifiant `app.modprod.apptekatv` permet de l'installer à côté de l'Appteka d'origine.

## Organisation du dépôt

- **`main`** : la version Stable (actuellement 2382). Toute publication stable part de `main`.
- **`develop`** : le développement se fait directement ici ; chaque push publie automatiquement une version Test.
- Les anciennes branches sont archivées sous des tags `archive-branche/<nom>`.

| Emplacement | Rôle |
|---|---|
| `app/src/main/assets/tv/` | Interface de la TV (HTML, télécommande) |
| `app/src/main/java/com/tomclaw/appsend/screen/tv/` | Activité TV et pont vers le code natif |
| `app/src/main/java/com/tomclaw/appsend/tvlink/` | Liaison réseau chiffrée téléphone ↔ TV |
| `app/src/main/java/com/tomclaw/appsend/target/` | Appareil piloté, installation et fichiers à distance |
| `design/archive/` | Anciennes images (jamais écrasées, archivées) |

## Compilation

Le workflow **Build TV APK** (`.github/workflows/build-tv-apk.yml`) se lance à chaque push sur `main`, `develop` et les branches `atv/...` (workflow actuel de développement). Il produit un APK de débogage et un APK de production signé avec la clé ModProd (secrets du dépôt). Sur `develop`, un push réussi publie Test ; la promotion Beta manuelle recompile le même commit avec le canal Beta (icône et bannière vertes, même numéro de version, même certificat vérifié). Stable est réservé à `main` : un lancement manuel du workflow sur `main` promeut une Beta existante en la recompilant au même commit avec le canal Stable, après avoir vérifié que le code de l'application est identique. Les branches temporaires ne doivent pas publier d’OTA.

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
