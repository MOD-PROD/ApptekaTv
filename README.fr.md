<p align="center">
  <img src="art/appteka-tv-store-logo.webp" alt="Appteka TV Store" width="80%">
</p>

<p align="center">
  <strong>Un magasin d’applications Android pour la TV, le téléphone et la tablette, pilotable depuis votre téléphone</strong>
</p>

<p align="center">
  <a href="https://github.com/MOD-PROD/ApptekaTv/releases/latest"><img src="https://img.shields.io/badge/Stable-2530-blue.svg" alt="Stable 2530"></a>
  <a href="LICENSE.txt"><img src="https://img.shields.io/badge/Licence-GPL%20v3-blue.svg" alt="Licence : GPL v3"></a>
  <img src="https://img.shields.io/badge/API-23%2B-brightgreen.svg" alt="API 23+">
  <img src="https://img.shields.io/badge/Android%20TV-Leanback-orange.svg" alt="Android TV">
</p>

<p align="center"><a href="README.md">English</a> | Français</p>

---

**Appteka TV** est une version modifiée d'[Appteka](https://github.com/solkin/appteka-android), le magasin d'applications Android libre, réalisée par **ModProd**. Il amène tout le catalogue d'Appteka sur grand écran et relie la TV à votre téléphone. Un seul APK s'installe partout :

- **Sur la TV ou la box Android**, une interface pensée pour la télécommande, utilisable seule : catalogue, recherche, fiches d'applis, téléchargements, applis installées, fichiers, réglages.
- **Sur le téléphone ou la tablette**, l'Appteka d'origine avec ses écrans natifs (aucune interface web), plus une icône **📱 / 📺** à côté du titre « Store ». En mode 📺, le téléphone agit **comme s'il était la TV** : installer, lancer, mettre à jour, désinstaller, parcourir ses fichiers, connecter son compte.

> Ce dépôt n'est pas le dépôt officiel d'Appteka. Pour l'application d'origine, voir [solkin/appteka-android](https://github.com/solkin/appteka-android).

## Pourquoi Appteka TV

- **Un vrai magasin d'applis pour Android TV.** Tout le catalogue d'Appteka, gratuit et sans compte Google, avec une rubrique **TV** mise en avant sur les téléviseurs et les box.
- **Fini de taper à la télécommande.** Cherchez une appli sur votre téléphone, appuyez sur **Installer** : elle s'installe sur la TV. Votre compte Appteka se connecte aussi depuis le téléphone.
- **Un seul APK pour tous vos appareils.** Il détecte tout seul s'il tourne sur une TV, une box, un téléphone ou une tablette et affiche l'interface adaptée.
- **Fonctionne aussi sans téléphone.** L'interface TV est complète à elle seule : rien n'oblige à associer un téléphone.
- **Vos fichiers circulent entre appareils.** Un gestionnaire de fichiers à la télécommande voit la TV, les téléphones associés et les appareils du réseau Wi-Fi, et copie de l'un à l'autre.
- **Pensé pour le grand écran.** Mosaïque 6 colonnes, focus bien visible, quatre thèmes soignés, couleur d'accent au choix, navigation fluide même sur une box modeste.
- **Toujours à jour.** Mise à jour intégrée (sans passer par un autre store) sur le canal Stable, Beta ou Test, avec des chaînes « Nouvelles applications » et « Mises à jour disponibles » sur l'écran d'accueil Android TV.
- **Sûr et respectueux.** Liaison chiffrée (TLS) entre téléphone et TV, association confirmée sur la TV, un jeton par téléphone, révocable à tout moment. APK signé par ModProd.
- **Dans votre langue.** Interface TV et téléphone en 16 langues, traduction des fiches d'applis en un appui.
- **Libre et cohabite avec Appteka.** Code ouvert sous GPL v3 ; l'identifiant `app.modprod.apptekatv` permet de l'installer à côté de l'Appteka d'origine.

## Télécharger

| Canal | Pour qui | Téléchargement |
|---|---|---|
| **Stable** | Tout le monde | [APK universel (dernière Stable)](https://github.com/MOD-PROD/ApptekaTv/releases/latest/download/apptekatv-stable-universal.apk) · [arm64-v8a](https://github.com/MOD-PROD/ApptekaTv/releases/latest/download/apptekatv-stable-arm64-v8a.apk) · [armeabi-v7a](https://github.com/MOD-PROD/ApptekaTv/releases/latest/download/apptekatv-stable-armeabi-v7a.apk) · [x86_64](https://github.com/MOD-PROD/ApptekaTv/releases/latest/download/apptekatv-stable-x86_64.apk) · [Notes](https://github.com/MOD-PROD/ApptekaTv/releases/latest) |
| **Beta** | Essayer avant la Stable | [APK Beta](https://github.com/MOD-PROD/ApptekaTv/releases/download/beta-latest/apptekatv-beta.apk) · [Notes](https://github.com/MOD-PROD/ApptekaTv/releases/tag/beta-latest) |
| **Test** | Développement (branche `develop`, peut contenir des bugs). Appli séparée `app.modprod.apptekatv.test`, s'installe **à côté** de Stable/Beta avec ses propres données | [APK Test](https://github.com/MOD-PROD/ApptekaTv/releases/download/test-latest/apptekatv-test.apk) · [Notes](https://github.com/MOD-PROD/ApptekaTv/releases/tag/test-latest) |

En cas de doute, prenez l'**APK universel**. Les box TV récentes sont en général en arm64-v8a, les plus anciennes en armeabi-v7a. Beta et Stable partagent l'identifiant `app.modprod.apptekatv` (une Beta plus récente ne peut pas toujours être remplacée par une Stable plus ancienne sans désinstaller). Depuis le 21/12/2026, la Test est une appli à part (`app.modprod.apptekatv.test`, icône et bannière jaunes) : une ancienne Test installée avec l'ancien identifiant ne se met pas à jour vers elle, installez l'APK Test une fois à la main.

## Comment ça marche

1. Installez Appteka TV sur la TV et sur le téléphone, reliés au même Wi-Fi.
2. Sur le téléphone, appuyez sur l'icône **📱 / 📺** à côté du titre *Store*.
3. La première fois, associez le téléphone à la TV : **scannez le QR code** affiché sur la TV, **tapez le code** affiché, ou choisissez la TV dans **« À proximité »** puis validez par **OK** sur la TV.
4. Ensuite, l'icône bascule entre le téléphone et la TV. En mode 📺, les actions se font sur la TV.

## Les thèmes de l’interface TV

| Glass sombre | Glass clair |
|:---:|:---:|
| <img src="art/themes/glass-dark.jpg" alt="Thème Glass sombre" width="100%"> | <img src="art/themes/glass-light.jpg" alt="Thème Glass clair" width="100%"> |
| **Neuro sombre** | **Neuro clair** |
| <img src="art/themes/neuro-dark.jpg" alt="Thème Neuro sombre" width="100%"> | <img src="art/themes/neuro-light.jpg" alt="Thème Neuro clair" width="100%"> |

*Captures prises sur une vraie TV (box Android TV, 1920 × 1080). Le thème se choisit dans Paramètres TV ; la couleur d’accent est réglable séparément.*

## Toutes les fonctions

### Accueil et catalogue (TV)

- Rangées par catégorie et rubrique **TV** en **mosaïque 6 colonnes**, quel que soit le thème.
- **Catégorie par défaut selon l'appareil** : rubrique TV seule sur une vraie TV ou box, toutes les catégories sur téléphone et tablette. Le bouton **+** choisit les rangées affichées (catégories, Favoris, Stores).
- **Recherche**, limitée aux catégories cochées dans **+**.
- **Filtres de contenu** (bouton entonnoir) : Open source, Exclusive et **5 zones de langue** (Europe, Russie et ex-URSS, Moyen-Orient et Afrique du Nord, Asie, Afrique ; l'anglais compte dans toutes les zones). Chaque filtre peut être désactivé, filtrer l'affichage ou former sa propre rangée.
- **Favoris** : ajout en un appui depuis une fiche, rangée dédiée sur l'accueil.
- **Stores** d'utilisateurs : ajout d'un store, bouton **TV / Global** par store (TV par défaut, mémorisé), bouton **Afficher / Supprimer de l'accueil**, **une seule tuile par appli** (version la plus récente).
- Raccourcis d'en-tête vers les fichiers, les APK et les applis installées.

### Fiche d'application (TV)

- **8 rubriques repliables** : Résumé IA, Captures d'écran, Description, Nouveautés, Versions, Avis, Informations, Apps similaires. État ouvert/fermé mémorisé, chaque rubrique peut être masquée dans **Paramètres › Affichage TV**.
- Bouton **Traduire / Original** pour lire la fiche dans votre langue.
- **Versions** triées des plus récentes aux plus anciennes, filtrées selon **Paramètres › Compatibilité APK**.
- **Avis** affichés directement sous les notes (étoiles, auteur, date).
- Téléchargement, installation, ouverture et mise à jour depuis la fiche ; navigation haut/bas naturelle à la télécommande.

### Téléphone et tablette

- L'Appteka d'origine, intacte, avec ses écrans natifs : catalogue, publications, avis, discussions, profil, modération.
- **Icône d'appareil 📱 / 📺** après le titre « Store » : un appui bascule, un appui long choisit parmi **plusieurs appareils associés** (TV, box, autre tablette). Un appareil n'apparaît en vert que s'il répond vraiment.
- En mode 📺 : le catalogue montre ce qui convient à la TV, **Installer** installe sur la TV, **Mes applis** liste les applis de la TV (lancer, mettre à jour, désinstaller).
- **Connexion de la TV au compte Appteka** depuis le téléphone, sans rien taper sur la TV.
- **Forcer l'affichage TV** sur un téléphone ou une tablette : l'interface TV dans un cadre 16/9, avec un bouton **✕** pour revenir.

### Association et liaison téléphone ↔ TV

- Association par **QR code**, **code à l'écran** ou recherche **« À proximité »**, toujours confirmée sur la TV.
- Découverte automatique de la TV sur le réseau local (DNS-SD `_apptekatv._tcp`).
- Liaison **chiffrée (TLS)**, un **jeton par téléphone**, appareils associés **révocables** depuis la TV, sans doublons dans la liste.

### Applis installées (TV et téléphone)

- Mosaïque plein écran avec filtres, tri et option applis système.
- Menu contextuel (appui long sur OK) : lancer, mettre à jour, désinstaller, **« Envoyer vers… »** un autre appareil associé.

### Fichiers et APK

- **Gestionnaire de fichiers multi-appareils** : ligne des appareils (la TV, les téléphones associés, les appareils trouvés sur le Wi-Fi par mDNS ou sondage du réseau local).
- Navigation à la télécommande ; créer, renommer, supprimer, copier, couper, coller ; **transferts entre appareils** ; installation d'un APK en un appui.
- **APK locaux** : mosaïque avec les vraies icônes et noms, installation, actions à l'appui long.

### Écran d'accueil Android TV

- Lanceur Android TV (`LEANBACK_LAUNCHER`) avec bannière.
- Chaînes **« Nouvelles applications »** et **« Mises à jour disponibles »** (sans les applis système), diagnostic dans **À propos**.

### Mises à jour

- **Mise à jour intégrée (OTA)** sur le canal **Stable**, **Beta** ou **Test**, choisi dans les réglages ; la mise à jour automatique reste sur le canal installé.
- Tuile **À propos** (appui sur le logo) : version installée, recherche de mise à jour en un appui, installation directe quand une mise à jour existe.
- **Couleur par canal** : Stable en bleu, Beta en vert, Test en jaune (icône, bannière, logo, fenêtres de mise à jour), pour savoir d'un coup d'œil quelle version est installée.

### Personnalisation

- Quatre thèmes : **Glass sombre**, **Glass clair**, **Neuro sombre**, **Neuro clair** ; arrière-plan animé en option.
- **Couleur d'accent** : selon le canal, bleu, vert, jaune, violet, corail ou couleur du thème ; le contour de focus et les bulles de message suivent le thème.
- **Taille des cartes** et **marges de l'écran** réglables (utile sur les TV qui rognent l'image).
- Écran de démarrage animé, désactivé par défaut et réactivable.
- Réglages en grille : profil, langue, apparence, compatibilité APK, connexion smartphone, mise à jour, affichage TV ; accès aux écrans d'origine d'Appteka (publier un APK, mes publications, fil d'actualité, réglages avancés…).

### Langues

- Interface TV et téléphone en **16 langues** : français, anglais, espagnol, allemand, italien, portugais, russe, turc, arabe, persan, hindi, kurde, néerlandais, ouzbek, vietnamien, chinois ; sur la TV, langue automatique ou au choix.

Les fonctions sont compilées et publiées ; certaines n'ont pas encore été vérifiées sur tous les modèles de TV et de box. Signalez un problème dans les [Issues](https://github.com/MOD-PROD/ApptekaTv/issues).

## Différences avec Appteka

| | Appteka | Appteka TV |
|---|---|---|
| Lanceur Android TV | — | Oui (`LEANBACK_LAUNCHER`, bannière TV) |
| Accueil sur TV | — | Interface à la télécommande |
| Accueil sur téléphone | Interface native Material | La même, plus l'icône 📱 / 📺 |
| Téléphone → TV | — | Installer, lancer, désinstaller, fichiers, compte, en Wi-Fi |
| Gestionnaire de fichiers | — | Multi-appareils, transferts entre appareils |
| Chaînes de l'accueil Android TV | — | Nouvelles applications, Mises à jour |
| Contenu par défaut sur TV | Tout le catalogue | Rubrique **TV** en mosaïque (personnalisable) |
| Identifiant | `com.tomclaw.appsend` | `app.modprod.apptekatv` (s'installe à côté de l'original) |

## Installer

1. Téléchargez l’APK du canal souhaité ci-dessus.
2. Installez-le sur le téléphone et sur la TV (clé USB, gestionnaire de fichiers, `adb install`, ou depuis le téléphone une fois associé).
3. Sur la TV, l'appli s'appelle **Appteka TV** ; sur le téléphone, **Appteka**.
4. Sur le téléphone, appuyez sur l'icône d'appareil et associez la TV.

## Organisation du dépôt

- **`main`** : la version Stable (actuellement 2499). Toute publication stable part de `main`.
- **`develop`** : le développement se fait ici ; chaque push publie automatiquement une version Test.
- Les anciennes branches sont archivées sous des tags `archive-branche/<nom>`.

| Emplacement | Rôle |
|---|---|
| `app/src/main/assets/tv/` | Interface de la TV (HTML, télécommande) |
| `app/src/main/java/com/tomclaw/appsend/screen/tv/` | Activité TV et pont vers le code natif |
| `app/src/main/java/com/tomclaw/appsend/tvlink/` | Liaison réseau chiffrée téléphone ↔ TV |
| `app/src/main/java/com/tomclaw/appsend/target/` | Appareil piloté, installation et fichiers à distance |
| `design/archive/` | Anciennes images (jamais écrasées, archivées) |

## Compilation

Le workflow **Build TV APK** (`.github/workflows/build-tv-apk.yml`) se lance à chaque push sur `main` et `develop`. Il produit un APK signé avec la clé ModProd (secrets du dépôt). Sur `develop`, un push réussi publie Test ; la promotion Beta recompile le même commit avec le canal Beta (même numéro de version, même certificat). Stable est réservé à `main` et promeut une Beta existante, recompilée au même commit avec le canal Stable : APK universel et un APK par architecture.

En local (JDK 17, SDK Android plateforme 37) :

```bash
git clone -b develop https://github.com/MOD-PROD/ApptekaTv.git
cd ApptekaTv
./gradlew assembleStandardDebug
```

Ne jamais ajouter de fichier de clés au dépôt : `*.keystore` et `*.jks` sont ignorés par `.gitignore`.

## Sécurité

Comme Appteka, le catalogue est alimenté par les utilisateurs. Les applis publiées sont analysées par l'antivirus d'Appteka, mais vérifiez la source, les avis et les notes avant d'installer. Conditions d'Appteka : [appteka.store/legal](https://appteka.store/legal).

## Licence et origine

Appteka TV est dérivé d'**Appteka** © 2016-2026 l'équipe Appteka, publié sous licence **GNU GPL v3**. Ce dépôt est distribué sous la même licence ; les modifications de ModProd (interface TV, lanceur TV, liaison téléphone ↔ TV) sont visibles dans l'historique Git.

Voir [LICENSE.txt](LICENSE.txt) pour le texte complet.
