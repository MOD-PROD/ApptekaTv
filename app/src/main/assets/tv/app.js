// Appteka TV — page d'accueil
// Rangées configurables et réordonnables, damier 5×9 des catégories, recherche
// filtrée par catégories, réglages (taille des cartes, architectures, compte),
// favoris locaux, navigation télécommande.

const STATUS = document.getElementById('status');
const ROWS = document.getElementById('rows');
const SEARCH_BOX = document.getElementById('search-box');
const SEARCH_INPUT = document.getElementById('search-input');
const BTN_SCOPE = document.getElementById('btn-scope');
const BTN_ADD = document.getElementById('btn-add');
const BTN_SETTINGS = document.getElementById('btn-settings');
const BTN_EXIT = document.getElementById('btn-exit');
const BTN_PAIR = document.getElementById('btn-pair');
if (BTN_PAIR) BTN_PAIR.remove();
const BTN_FILES = document.getElementById('btn-files');
const BTN_DISTRO = document.getElementById('btn-distro');
const BTN_INSTALLED = document.getElementById('btn-installed');
// Le logo : clic = gravité puis tuile « À propos » (version + mise à jour), voir about.js
const BTN_FUN = document.getElementById('btn-fun');
// Le bouton d'association n'existe que sur la TV (le portable n'affiche pas de QR)
const HEADER_ITEMS = [BTN_FUN].concat(document.documentElement.classList.contains('mobile') ? [] : [BTN_FILES, BTN_DISTRO, BTN_INSTALLED])
    .concat([BTN_SCOPE, SEARCH_BOX, BTN_ADD, BTN_SETTINGS, BTN_EXIT]).filter(Boolean);
const PICKER = document.getElementById('picker');
const PICKER_GRID = document.getElementById('picker-grid');
const PICKER_TITLE = document.getElementById('picker-title');
const PICKER_HINT = document.getElementById('picker-hint');
const STORE_EDITOR = document.getElementById('store-editor');
const STORE_INPUT = document.getElementById('store-input');
const STORE_SAVE = document.getElementById('store-save');
const SETTINGS = document.getElementById('settings');
const SETTINGS_PANEL = document.getElementById('settings-panel');

const GRID_COLS = 9;
const IS_MOBILE = document.documentElement.classList.contains('mobile');
// Tactile : pas d'anneau de sélection « télécommande » qui reste après un appui
if (IS_MOBILE) {
    document.addEventListener('click', () => setTimeout(() => {
        const a = document.activeElement;
        if (a && a !== document.body && a.tagName !== 'INPUT' && a.tagName !== 'TEXTAREA') a.blur();
    }, 0), true);
}
const PAIR_MODAL = document.getElementById('pair-modal');
// Gonzo 02/12 : seule une vraie TV ou box Android TV affiche la rubrique TV seule par défaut.
// Téléphone ou tablette (interface ouverte par un appareil associé, ou affichage TV forcé) :
// toutes les catégories par défaut.
const IS_REAL_TV = (function () {
    if (IS_MOBILE) return false;
    try { return !(window.Android && typeof window.Android.isTvDisplayForced === 'function' && window.Android.isTvDisplayForced()); }
    catch (e) { return true; }
})();
const DEFAULT_SOURCES = IS_REAL_TV ? ['cat:37'] : ['all']; // TV : une seule rubrique = affichage mosaïque
const LONG_PRESS_MS = 600;
const ALL_ABIS = [
    ['arm64-v8a', 'ARM 64 bits'],
    ['armeabi-v7a', 'ARM 32 bits'],
    ['armeabi', 'ARM (ancien)'],
    ['x86_64', 'x86 64 bits'],
    ['x86', 'x86'],
    ['universal', 'Universelle'],
];

// Icônes maison (traits dorés)
const ICONS = {
    all: '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/></svg>',
    fav: '<svg viewBox="0 0 24 24"><path d="M12 3.5l2.6 5.3 5.9.9-4.25 4.1 1 5.85L12 16.9l-5.25 2.75 1-5.85L3.5 9.7l5.9-.9z"/></svg>',
    store: '<svg viewBox="0 0 24 24"><path d="M4 9l1.5-5h13L20 9"/><path d="M4 9h16v2a3 3 0 0 1-5.33 1.9A3 3 0 0 1 12 14a3 3 0 0 1-2.67-1.1A3 3 0 0 1 4 11z"/><path d="M5.5 13.5V20h13v-6.5"/><path d="M10 20v-4h4v4"/></svg>',
    search: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>',
    cat: '<svg viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="4"/></svg>',
    code: '<svg viewBox="0 0 24 24"><path d="M8 7l-5 5 5 5M16 7l5 5-5 5M13.5 4l-3 16"/></svg>',
    globe: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z"/></svg>',
};

// Gonzo 02/12 : filtre par zone plutôt que par langue. Une appli passe une zone si elle est
// disponible dans au moins une de ses langues, ou en anglais (inclus par défaut dans toutes les zones).
const LANG_ZONES = {
    eu: { name: 'Europe', short: 'EU', codes: ['fr', 'de', 'es', 'it', 'pt', 'nl', 'pl', 'cs', 'sk', 'hu', 'ro', 'bg', 'el', 'hr', 'sr', 'sl', 'bs', 'mk', 'sq', 'sv', 'da', 'no', 'nb', 'nn', 'fi', 'is', 'et', 'lv', 'lt', 'ga', 'cy', 'ca', 'eu', 'gl', 'mt', 'lb', 'rm', 'fy', 'br', 'oc', 'co', 'gd'] },
    cis: { name: 'Russie et ex-URSS', short: 'RU', codes: ['ru', 'uk', 'be', 'kk', 'uz', 'ky', 'tg', 'tk', 'ka', 'hy', 'az', 'mo', 'tt', 'ba', 'cv', 'sah'] },
    mena: { name: 'Moyen-Orient et Afrique du Nord', short: 'MO', codes: ['ar', 'fa', 'tr', 'he', 'iw', 'ku', 'ckb', 'ur', 'ps', 'ber', 'kab'] },
    asia: { name: 'Asie', short: 'AS', codes: ['zh', 'ja', 'ko', 'vi', 'th', 'id', 'in', 'ms', 'fil', 'tl', 'km', 'lo', 'my', 'mn', 'hi', 'bn', 'ta', 'te', 'mr', 'gu', 'kn', 'ml', 'pa', 'or', 'si', 'ne', 'as', 'jv', 'su'] },
    afr: { name: 'Afrique', short: 'AF', codes: ['sw', 'am', 'ha', 'yo', 'ig', 'zu', 'xh', 'af', 'so', 'rw', 'mg', 'sn', 'ny', 'st', 'tn', 'om', 'ti', 'wo', 'ln', 'lg'] },
};
function zoneHas(zone, codes) { const z = LANG_ZONES[zone]; return !!z && !!codes && codes.some(c => c === 'en' || z.codes.includes(c)); }

// ------------------------------------------------------------ préférences

function getPref(key) {
    try {
        if (window.Android && typeof window.Android.getPref === 'function') return window.Android.getPref(key);
        return window.localStorage.getItem('tv_' + key);
    } catch (e) { return null; }
}
function setPref(key, value) {
    try {
        if (window.Android && typeof window.Android.setPref === 'function') window.Android.setPref(key, value);
        else window.localStorage.setItem('tv_' + key, value);
    } catch (e) { /* stockage indisponible */ }
}
function loadJson(key, def) {
    try { const v = getPref(key); return v ? JSON.parse(v) : def; } catch (e) { return def; }
}

// Canal de mise à jour mémorisé côté Android (stable, beta, test)
function updateChannel() {
    const c = call('getUpdateChannel');
    return ['stable', 'beta', 'test'].includes(c) ? c : 'stable';
}
// Gonzo 02/12 : canal de la version installée (vide tant qu'inconnu) et canaux proposés
// (Test réservé aux versions Test ; Bêta et Stable ne proposent que Bêta et Stable).
function installedChannel() {
    const c = call('installedChannel');
    return ['stable', 'beta', 'test'].includes(c) ? c : '';
}
function allowedChannels() {
    const list = String(call('allowedChannels') || 'stable,beta,test').split(',').filter(c => ['stable', 'beta', 'test'].includes(c));
    return list.length ? list : ['stable', 'beta', 'test'];
}

// Identifiant de l'appli elle-même (Gonzo 21/12 : app.modprod.apptekatv.test pour la Test).
function selfPackage() {
    return String(call('selfPackage') || 'app.modprod.apptekatv');
}

function call(fn, ...args) {
    if (window.Android && typeof window.Android[fn] === 'function') return window.Android[fn](...args.map(String));
    return undefined;
}

// ------------------------------------------------------------------ état

let categories = [];          // [{id, name, icon}]
const settings = Object.assign(
    { sources: DEFAULT_SOURCES.slice(), profile: '', filters: { os: false, excl: false, langs: [], langRows: [] }, cardScale: 1, skin: 'green', accent: 'channel', archs: null, margin: 20, bgAnim: 'medium', splashEnabled: false },
    loadJson('settings', {}) || {}
);
// Première installation : thème sombre ; ne pas écraser les choix existants.
// Gonzo 01/12 : l'accueil n'affiche que la rubrique TV par défaut. Une seule fois, on remplace
// l'ancien réglage par défaut (TV + Entertainment) ; un choix personnalisé n'est pas touché.
if (settings.homeV !== 1) {
    const old = settings.sources;
    if (Array.isArray(old) && old.length === 2 && old[0] === 'cat:37' && old[1] === 'cat:27') settings.sources = ['cat:37'];
    settings.homeV = 1; saveSettings();
}
// Gonzo 02/12 : sur téléphone ou tablette, l'ancien défaut « TV seule » repasse une fois sur
// toutes les catégories (accueil et recherche). Une vraie TV/box garde la rubrique TV seule.
if (settings.homeV < 2) {
    const onlyTv = l => Array.isArray(l) && l.length === 1 && l[0] === 'cat:37';
    if (!IS_REAL_TV) {
        if (onlyTv(settings.sources)) settings.sources = ['all'];
    }
    settings.homeV = 2; saveSettings();
}
// Gonzo 02/12 : le splash de démarrage est désactivé par défaut. Une seule fois, l'ancien
// « activé » enregistré par défaut repasse à désactivé ; ensuite le choix fait dans
// Paramètres › Affichage est respecté (splashV = 1 marque un choix réel).
if (settings.splashV !== 1) { settings.splashEnabled = false; settings.splashV = 1; saveSettings(); }
// Gonzo 02/12 : la recherche suit les catégories affichées (« + ») ; le bouton entonnoir devient
// le panneau des filtres de contenu (Open source, Exclusive, Langues). Une seule fois, les anciens
// filtres de la recherche (flag:os, flag:excl) passent dans les nouveaux filtres.
if (!settings.filters || typeof settings.filters !== 'object') settings.filters = { os: false, excl: false, langs: [] };
if (!Array.isArray(settings.filters.langs)) settings.filters.langs = [];
// Chaque filtre a deux modes : 'filter' (masque dans les rangées) ou 'row' (rangée dédiée).
// Langues : chaque langue cochée est soit un filtre (langs), soit une rangée à part entière (langRows).
if (!settings.filters.modes || typeof settings.filters.modes !== 'object') settings.filters.modes = { os: 'filter', excl: 'filter' };
if (!Array.isArray(settings.filters.langRows)) settings.filters.langRows = [];
if (settings.filters.modes.lang === 'row') { settings.filters.langRows = settings.filters.langs; settings.filters.langs = []; }
// Gonzo 02/12 : les langues sont regroupées en zones ; langs / langRows contiennent des ids de zone.
settings.filters.langs = settings.filters.langs.filter(z => LANG_ZONES[z]);
settings.filters.langRows = settings.filters.langRows.filter(z => LANG_ZONES[z]);
delete settings.filters.modes.lang;
if (Array.isArray(settings.searchCats)) {
    if (settings.searchCats.includes('flag:os')) settings.filters.os = true;
    if (settings.searchCats.includes('flag:excl')) settings.filters.excl = true;
    delete settings.searchCats;
    saveSettings();
}
if (settings.skinV !== 3) { if (settings.skinV == null) { settings.skin = 'green'; settings.accent = 'channel'; } settings.skinV = 3; saveSettings(); }
// Gonzo 02/12 : par défaut l'accent suit le canal de mise à jour (Stable bleu, Beta vert,
// Test jaune). Une seule fois, les anciens défauts (vert, puis bleu) passent sur « Selon le canal » ;
// les autres couleurs restent au choix dans Paramètres > Apparence.
if (settings.accentV !== 2) { if (settings.accent === 'green' || settings.accent === 'blue') settings.accent = 'channel'; settings.accentV = 2; saveSettings(); }
let favorites = loadJson('favorites', []);
const rowData = {};           // key -> [apps] | null (erreur) | undefined (en cours)
const rowLoading = {};
// ATV (Gonzo 25/11) : cause du dernier échec d'une rangée et nombre de nouveaux essais.
const rowError = {};
const rowRetries = {};
const ROW_MAX_RETRIES = 3;
let searchQuery = '';
let searchRaw = undefined;    // résultats bruts (avant filtre des catégories affichées)
let movingKey = null;         // rangée en cours de déplacement
let pressTimer = null;        // appui long sur une icône de rangée
let pickerMode = 'rows';      // 'rows' (catégories affichées) ou 'filters' (filtres de contenu)

function saveSettings() { setPref('settings', JSON.stringify(settings)); }
function saveFavorites() { setPref('favorites', JSON.stringify(favorites)); }

// ------------------------------------------------------------ architectures

const deviceAbis = (function () {
    try {
        if (window.Android && typeof window.Android.getDeviceAbis === 'function') {
            return JSON.parse(window.Android.getDeviceAbis());
        }
    } catch (e) { /* valeur par défaut */ }
    return ['arm64-v8a', 'armeabi-v7a', 'armeabi'];
})();

const TvArch = {
    deviceAbis,
    all: ALL_ABIS.map(x => x[0]),
    allowed() { return settings.archs || deviceAbis.concat(['universal']); },
    // Une app sans architecture déclarée (anciennes fiches) reste visible
    isAllowed(abis) {
        if (!abis || !abis.length) return true;
        const allowed = this.allowed();
        return abis.some(a => allowed.includes(a));
    },
    label(abi) { const f = ALL_ABIS.find(x => x[0] === abi); return f ? f[1] : abi; },
};
window.TvArch = TvArch;

// ------------------------------------------------------------ utilitaires

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text == null ? '' : String(text);
    return div.innerHTML;
}

// SVG venant de l'API : on retire scripts et gestionnaires d'événements
function safeSvg(svg) {
    if (!svg || svg.trim().indexOf('<svg') !== 0) return null;
    return svg
        .replace(/<script[\s\S]*?<\/script>/gi, '')
        .replace(/\son\w+\s*=\s*(".*?"|'.*?'|[^\s>]+)/gi, '')
        .replace(/javascript:/gi, '');
}

function categoryById(id) { return categories.find(c => String(c.id) === String(id)); }

function iconFor(source) {
    if (source === 'all') return { html: ICONS.all, cls: 'line', name: 'Toutes les catégories' };
    if (source === 'fav') return { html: ICONS.fav, cls: 'line', name: 'Favoris' };
    if (source === 'store') return { html: ICONS.store, cls: 'line', name: settings.profileName ? 'Store de ' + settings.profileName : 'Store · profil ' + settings.profile };
    if (source === 'flag:os') return { html: ICONS.code, cls: 'line', name: 'Open source' };
    if (source === 'flag:excl') return { html: ICONS.fav, cls: 'line', name: 'Exclusive' };
    if (source === 'filt:os') return { html: ICONS.code, cls: 'line', name: 'Open source' };
    if (source === 'filt:excl') return { html: ICONS.fav, cls: 'line', name: 'Exclusive' };
    if (source.indexOf('filt:lang:') === 0) return iconFor('lang:' + source.slice(10));
    if (source === 'lang:all') return { html: ICONS.globe, cls: 'line', name: 'Toutes les zones' };
    if (source.indexOf('lang:') === 0) {
        const code = source.slice(5);
        const z = LANG_ZONES[code] || { short: code.toUpperCase(), name: code };
        return { html: `<span class="lang-code" data-no-i18n>${escapeHtml(z.short)}</span>`, cls: 'line lang', name: z.name };
    }
    if (source === 'search') return { html: ICONS.search, cls: 'line', name: 'Résultats : ' + searchQuery };
    const c = categoryById(source.slice(4));
    const svg = c && safeSvg(c.icon);
    return svg ? { html: svg, cls: 'api', name: c.name } : { html: ICONS.cat, cls: 'line', name: c ? c.name : 'Catégorie' };
}

function applyCardScale() {
    const root = document.documentElement.style;
    root.setProperty('--cs', String(settings.cardScale || 1));
    // Marges d'écran : 0 pour une TV récente, jusqu'à 60 si la TV rogne les bords
    const m = settings.margin == null ? 20 : settings.margin;
    root.setProperty('--sx', m + 'px');
    root.setProperty('--sy', Math.max(8, Math.round(m * 0.7)) + 'px');
}

// ------------------------------------------------------------ favoris

const TvFavorites = {
    has(id) { return favorites.some(f => String(f.id) === String(id)); },
    toggle(app) {
        if (this.has(app.id)) {
            favorites = favorites.filter(f => String(f.id) !== String(app.id));
            STATUS.textContent = `Retiré des favoris : ${app.name}`;
        } else {
            favorites.unshift({
                id: app.id, name: app.name, icon: app.icon || '', downloads: app.downloads || '',
                size: app.size || '', package: app.package || '', abi: app.abi || [], category: app.category,
            });
            STATUS.textContent = settings.sources.includes('fav')
                ? `Ajouté aux favoris : ${app.name}`
                : `Ajouté aux favoris : ${app.name} — active « Favoris » avec + pour afficher la rangée`;
        }
        saveFavorites();
        rowData.fav = favorites.slice();
        refreshRow('fav');
        document.querySelectorAll('.app-card').forEach(c => updateFavBadge(c));
        return this.has(app.id);
    },
};
window.TvFavorites = TvFavorites;

// ------------------------------------------------------------ cartes

function createAppCard(app) {
    const card = document.createElement('div');
    card.className = 'app-card';
    card.tabIndex = 0;
    card.dataset.id = app.id;
    card._app = app;

    const fallback = '<div class="app-icon app-icon-fallback">📺</div>';
    const icon = app.icon ? `<img class="app-icon" src="${escapeHtml(app.icon)}" alt="" loading="lazy">` : fallback;
    card.innerHTML = `
        ${icon}
        <div class="app-name">${escapeHtml(app.name || 'App')}</div>
        <div class="app-meta">${escapeHtml(app.downloads || '')}${app.size ? ' · ' + escapeHtml(app.size) : ''}</div>`;
    const img = card.querySelector('img.app-icon');
    if (img) img.addEventListener('error', () => { img.outerHTML = fallback; });
    updateFavBadge(card);

    card.addEventListener('click', () => onAppSelected(app));
    card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') { e.preventDefault(); onAppSelected(app); }
        else if (isInstallKey(e)) { e.preventDefault(); onDownload(app); }
        else if (isFavKey(e)) { e.preventDefault(); TvFavorites.toggle(app); }
    });
    return card;
}

function updateFavBadge(card) {
    const has = card.dataset.id && TvFavorites.has(card.dataset.id);
    let badge = card.querySelector('.fav-badge');
    if (has && !badge) {
        badge = document.createElement('div');
        badge.className = 'fav-badge';
        badge.textContent = '★';
        card.appendChild(badge);
    } else if (!has && badge) {
        badge.remove();
    }
}

function isInstallKey(e) { return e.key === 'd' || e.key === 'D' || e.key === 'MediaPlay' || e.key === 'MediaPlayPause'; }
function isFavKey(e) { return e.key === 'f' || e.key === 'F' || e.key === 'ColorF2Yellow' || e.key === 'Yellow'; }

function onAppSelected(app) { window.TvDetails.open(app.id, app); }

function onDownload(app) {
    STATUS.textContent = `Téléchargement : ${app.name}…`;
    call('install', app.id);
}

function focusCard(card) {
    if (!card) return;
    card.focus({ preventScroll: true });
    card.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
}

// ------------------------------------------------------------ rangées

/** Rangées choisies avec « + » (Store seulement avec un profil). */
function baseSources() {
    return settings.sources.filter(s => s !== 'store' || settings.profile);
}

function visibleSources() {
    const list = [];
    if (searchQuery) list.push('search');
    return list.concat(filterRowKeys(), baseSources());
}

function rowEl(key) { return ROWS.querySelector(`.row[data-key="${CSS.escape(key)}"]`); }

/** Reconstruit la liste des rangées selon les sources cochées. */
function buildRows() {
    const keys = visibleSources();
    const a = document.activeElement;
    const focusedId = a && a.classList.contains('app-card') ? a.dataset.id : null;
    const focusedRow = a && a.closest && a.closest('.row') ? a.closest('.row').dataset.key : null;
    const iconFocused = a && a.classList.contains('row-icon');

    ROWS.innerHTML = '';
    // Une seule rubrique : mosaïque verticale (6 tuiles par ligne), sans icône de catégorie.
    ROWS.classList.toggle('single', keys.length === 1);
    if (!keys.length) {
        ROWS.innerHTML = '<div class="empty-hint">Aucune catégorie affichée. Sélectionne + en haut à droite pour en choisir.</div>';
    }
    keys.forEach(key => {
        const ic = iconFor(key);
        const row = document.createElement('section');
        row.className = 'row' + (key === movingKey ? ' moving' : '');
        row.dataset.key = key;
        row.innerHTML = `
            <div class="row-icon glass" tabindex="0" title="${escapeHtml(ic.name)}">
                <span class="row-arrow up">▲</span>
                <div class="icon-svg ${ic.cls}">${ic.html}</div>
                <span class="row-count"></span>
                <span class="row-arrow down">▼</span>
            </div>
            <span class="row-label">${escapeHtml(ic.name)}</span>
            <div class="apps-row"></div>`;
        ROWS.appendChild(row);
        fillRow(key);
        ensureLoaded(key);
    });

    if (focusedRow) {
        const row = rowEl(focusedRow);
        if (row && iconFocused) row.querySelector('.row-icon').focus({ preventScroll: true });
        else if (row && focusedId) {
            const card = row.querySelector(`.app-card[data-id="${CSS.escape(focusedId)}"]`);
            if (card) card.focus({ preventScroll: true });
        }
    }
    updateScopeBadge();
    updateStatus();
}

function filteredApps(key) {
    const apps = rowData[key];
    if (!apps || key === 'fav') return apps;
    return apps.filter(a => TvArch.isAllowed(a.abi) && passesContentFilters(a) && (key !== 'store' || storeCategoryOk(settings.profile)(a)));
}

function fillRow(key) {
    const row = rowEl(key);
    if (!row) return;
    const box = row.querySelector('.apps-row');
    const raw = rowData[key];
    const apps = filteredApps(key);
    const scroll = box.scrollLeft;
    const focused = document.activeElement;
    const focusedId = focused && box.contains(focused) ? focused.dataset.id : null;

    box.innerHTML = '';
    if (apps === undefined) {
        box.innerHTML = '<div class="loading">Chargement…</div>';
    } else if (apps === null) {
        box.innerHTML = '<div class="loading">Erreur réseau</div>' +
            (rowError[key] ? `<div class="set-sub" data-no-i18n>(${escapeHtml(rowError[key])}${rowRetries[key] < ROW_MAX_RETRIES ? ' · nouvel essai…' : ''})</div>` : '');
    } else if (!apps.length) {
        let msg = 'Aucune application';
        if (key === 'fav') msg = 'Aucun favori. Dans une fiche, choisis « Favori » (ou touche jaune sur une carte).';
        else if (key === 'search' && searchRaw && searchRaw.length && !rowData.search.length) msg = `Aucun résultat dans les catégories affichées (${searchRaw.length} ailleurs : ajoute des catégories avec +).`;
        else if (key.indexOf('filt:lang:') === 0 && langPendingIn(baseApps())) msg = `Vérification des langues… (${langPendingIn(baseApps())} applis restantes)`;
        else if (key.indexOf('filt:') === 0) msg = 'Aucune app de ce filtre dans les catégories affichées.';
        else if (key === 'store' && raw && raw.length && !storeApps().length) msg = `Aucune app TV dans ce store (${raw.length} autres : bouton « Global » sur la page du store).`;
        else if (raw && raw.length && langPendingIn(raw)) msg = `Vérification des langues… (${langPendingIn(raw)} applis restantes)`;
        else if (raw && raw.length && contentFiltersOn()) msg = `Aucune app ne correspond aux filtres (${raw.length} masquées : bouton entonnoir à gauche de la recherche).`;
        else if (raw && raw.length) msg = `Aucune app compatible avec les architectures choisies (${raw.length} masquées).`;
        box.innerHTML = `<div class="empty-hint">${escapeHtml(msg)}</div>`;
    } else {
        apps.forEach(app => box.appendChild(createAppCard(app)));
    }
    box.scrollLeft = scroll;
    const hidden = raw && apps ? raw.length - apps.length : 0;
    row.querySelector('.row-count').textContent = apps && apps.length ? apps.length : '';
    const lbl = row.querySelector('.row-label'); if (lbl) lbl.textContent = iconFor(key).name;
    row.querySelector('.row-icon').title = iconFor(key).name + (hidden > 0 ? ` · ${hidden} masquées (architecture ou filtres)` : '');

    if (focusedId) {
        const again = box.querySelector(`.app-card[data-id="${CSS.escape(focusedId)}"]`);
        (again || box.querySelector('.app-card') || row.querySelector('.row-icon')).focus({ preventScroll: true });
    } else if (!IS_MOBILE && !overlayOpen() && !isMainFocused()) {
        // TV : la télécommande a besoin d'une sélection de départ (inutile au toucher)
        const first = firstCard();
        if (first) focusCard(first);
    }
}

function refreshRow(key) { if (rowEl(key)) fillRow(key); }
function refreshAllRows() { filterRowKeys().forEach(k => computeFilterRow(k.slice(5))); ROWS.querySelectorAll('.row').forEach(r => fillRow(r.dataset.key)); updateStatus(); }

function ensureLoaded(key) {
    if (key === 'fav') { rowData.fav = favorites.slice(); fillRow('fav'); return; }
    if (key === 'search') return;
    if (key.indexOf('filt:') === 0) { ensureFilterRow(key.slice(5)); return; }
    if (rowData[key] !== undefined || rowLoading[key]) return;
    rowLoading[key] = true;
    if (key.indexOf('sub:') === 0) {
        // sub:os|cat:37 = la catégorie 37 demandée au serveur avec le filtre open source
        const k = key.slice(4, key.indexOf('|')), src = key.slice(key.indexOf('|') + 1);
        const flags = [serverFlags(), k].filter(Boolean).join(',');
        if (src === 'all') call('loadSourceFiltered', key, 'all', '', flags);
        else call('loadSourceFiltered', key, 'category', src.slice(4), flags);
        return;
    }
    if (key === 'all') loadSourceCall(key, 'all', '');
    else if (key === 'store') call('loadSource', key, 'profile', settings.profile);
    else if (key.indexOf('cat:') === 0) loadSourceCall(key, 'category', key.slice(4));
}

// Open source / Exclusive sont aussi demandés au serveur : la rangée contient alors toutes les
// applis qui correspondent, pas seulement celles des premières pages.
function serverFlags() { return [filterOn('os', 'filter') ? 'os' : '', filterOn('excl', 'filter') ? 'excl' : ''].filter(Boolean).join(','); }
let loadedFlags = serverFlags();
function loadSourceCall(key, type, param) {
    const flags = serverFlags();
    if (flags && window.Android && typeof window.Android.loadSourceFiltered === 'function') call('loadSourceFiltered', key, type, param, flags);
    else call('loadSource', key, type, param);
}

function firstCard() {
    for (const row of ROWS.querySelectorAll('.row')) {
        const c = row.querySelector('.app-card');
        if (c) return c;
    }
    return null;
}

function isMainFocused() {
    const a = document.activeElement;
    return a && (a.classList.contains('app-card') || a.classList.contains('row-icon') ||
        HEADER_ITEMS.includes(a) || a === SEARCH_INPUT);
}

function overlayOpen() {
    return !PICKER.classList.contains('hidden') || !STORE_EDITOR.classList.contains('hidden') ||
        !SETTINGS.classList.contains('hidden') ||
        (window.TvAuthor && window.TvAuthor.isOpen()) ||
        (window.TvDetails && window.TvDetails.isOpen());
}

// Plus de barre d'aide permanente : la ligne du bas n'apparaît que pour un message,
// quelques secondes (bulle), ou pendant le déplacement d'une rangée.
function updateStatus() {
    STATUS.classList.toggle('sticky', !!movingKey);
    if (movingKey) STATUS.textContent = '▲ ▼ : déplacer la rangée · OK ou Retour : terminer';
    else if (STATUS.classList.contains('sticky-was')) STATUS.textContent = '';
    STATUS.classList.toggle('sticky-was', !!movingKey);
}

let statusTimer = null;
new MutationObserver(() => {
    const has = STATUS.textContent.trim().length > 0;
    STATUS.classList.toggle('show', has);
    clearTimeout(statusTimer);
    if (!has || movingKey) STATUS.classList.remove('long');
    if (has && !movingKey) statusTimer = setTimeout(() => STATUS.classList.remove('show'), STATUS.classList.contains('long') ? 5200 : 3200);
}).observe(STATUS, { childList: true, characterData: true, subtree: true });

// Toasts natifs (TvWebActivity, mises à jour…) affichés dans la bulle du thème plutôt qu'en toast
// Android gris. Renvoie false si la bulle sert déjà d'aide (déplacement d'une rangée) : le natif
// affiche alors son toast habituel, pour qu'aucun message (association, compte) ne se perde.
window.TvToast = function (text, long) {
    const msg = String(text == null ? '' : text).trim();
    if (!msg || movingKey) return false;
    STATUS.classList.toggle('long', !!long || msg.length > 60);
    STATUS.textContent = '';
    STATUS.textContent = msg;
    return true;
};

// ------------------------------------------------------------ déplacement des rangées

function startMove(key) {
    if (key === 'search') { STATUS.textContent = 'La rangée de recherche reste en haut'; return; }
    if (key.indexOf('filt:') === 0) { STATUS.textContent = 'Les rangées de filtre restent en haut'; return; }
    movingKey = key;
    const row = rowEl(key);
    if (row) row.classList.add('moving');
    updateStatus();
}

function endMove() {
    if (!movingKey) return false;
    const row = rowEl(movingKey);
    if (row) row.classList.remove('moving');
    movingKey = null;
    updateStatus();
    return true;
}

function moveRow(step) {
    const i = settings.sources.indexOf(movingKey);
    if (i < 0) return;
    // saute les sources masquées (Store sans profil)
    let j = i + step;
    while (j >= 0 && j < settings.sources.length && settings.sources[j] === 'store' && !settings.profile) j += step;
    if (j < 0 || j >= settings.sources.length) return;
    const tmp = settings.sources[i];
    settings.sources[i] = settings.sources[j];
    settings.sources[j] = tmp;
    saveSettings();
    buildRows();
    const row = rowEl(movingKey);
    if (row) {
        row.querySelector('.row-icon').focus({ preventScroll: true });
        row.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
}

// ------------------------------------------------------------ recherche

function focusSearchBox() {
    SEARCH_BOX.classList.remove('editing');
    SEARCH_INPUT.blur();
    SEARCH_BOX.focus();
    ROWS.scrollTop = 0;
}

function startEditing() {
    SEARCH_BOX.classList.add('editing');
    SEARCH_INPUT.focus();
    const v = SEARCH_INPUT.value; SEARCH_INPUT.value = ''; SEARCH_INPUT.value = v;
}

// Gonzo 02/12 : la recherche porte sur les catégories affichées à l'écran (choisies avec « + »).
// « Toutes les catégories », ou aucune catégorie affichée (Favoris / Store seuls) = tout le store.
function searchCatKeys() { return settings.sources.filter(s => s.indexOf('cat:') === 0); }
function searchScopeAll() { return settings.sources.includes('all') || !searchCatKeys().length; }

// Gonzo 02/12 : chaque store a son bouton « TV / Global » (à côté de Ajouter/Supprimer de
// l'accueil). TV (défaut) = seulement la catégorie TV ; Global = tout le store. Le choix est
// gardé par store et vaut pour sa page ET sa rangée sur l'accueil. Appli sans catégorie connue : gardée.
const TV_CATEGORY = 37;
function storeScope(profile) {
    const m = settings.storeScopes || {};
    return m[String(profile)] === 'global' ? 'global' : 'tv';
}
function setStoreScope(profile, scope) {
    if (!settings.storeScopes || typeof settings.storeScopes !== 'object') settings.storeScopes = {};
    if (scope === 'global') settings.storeScopes[String(profile)] = 'global';
    else delete settings.storeScopes[String(profile)];
    saveSettings();
}
function storeCategoryOk(profile) {
    const tv = storeScope(profile) === 'tv';
    return a => !tv || a.category == null || Number(a.category) === TV_CATEGORY;
}
function storeApps() { return rowData.store == null ? rowData.store : rowData.store.filter(storeCategoryOk(settings.profile)); }

function applySearchFilter() {
    if (searchRaw === undefined || searchRaw === null) { rowData.search = searchRaw; return; }
    rowData.search = searchScopeAll()
        ? searchRaw.slice()
        : searchRaw.filter(a => a.category != null && settings.sources.includes('cat:' + a.category));
}

function submitSearch() {
    const q = SEARCH_INPUT.value.trim();
    SEARCH_INPUT.blur();
    SEARCH_BOX.classList.remove('editing');
    if (!q) { closeSearch(); focusSearchBox(); return; }
    searchQuery = q;
    searchRaw = undefined;
    delete rowData.search;
    SEARCH_BOX.focus();
    buildRows();
    STATUS.textContent = `Recherche : ${q}…`;
    call('search', q);
}

function closeSearch() {
    if (!searchQuery) return false;
    searchQuery = '';
    searchRaw = undefined;
    SEARCH_INPUT.value = '';
    delete rowData.search;
    buildRows();
    return true;
}

// ------------------------------------------------------------ filtres de contenu
// Gonzo 02/12 : Open source, Exclusive et Langues s'appliquent à toutes les rangées affichées
// (sauf Favoris) et à la recherche ; ils se cumulent (ex. open source ET français).

function filterActive(k) { const f = settings.filters; return k === 'lang' ? f.langs.length > 0 : !!f[k]; }
function filterMode(k) { return k !== 'lang' && settings.filters.modes[k] === 'row' ? 'row' : 'filter'; }
function filterOn(k, mode) { return filterActive(k) && filterMode(k) === mode; }
function contentFiltersOn() { return ['os', 'excl', 'lang'].some(k => filterOn(k, 'filter')); }

// Mode « rangée dédiée » : une rangée par filtre, en haut, avec les applis des catégories
// affichées qui passent ce filtre (ex. TV cochée dans + → rangée Open source = applis TV open source).
function filterRowKeys() {
    return ['os', 'excl'].filter(k => filterOn(k, 'row')).map(k => 'filt:' + k)
        .concat(settings.filters.langRows.map(c => 'filt:lang:' + c));
}
function langsWanted() { return settings.filters.langs.length > 0 || settings.filters.langRows.length > 0; }
function subKeys(k) { return baseSources().filter(s => s === 'all' || s.indexOf('cat:') === 0).map(s => 'sub:' + k + '|' + s); }
function baseApps() {
    const out = [];
    baseSources().forEach(s => { if (s !== 'fav' && Array.isArray(rowData[s])) out.push(...(s === 'store' ? storeApps() : rowData[s])); });
    return out;
}
function ensureFilterRow(k) {
    if (k === 'os' || k === 'excl') subKeys(k).forEach(ensureLoaded);
    computeFilterRow(k);
    fillRow('filt:' + k);
}
function computeFilterRow(k) {
    const prop = k === 'os' ? 'openSource' : 'exclusive';
    let parts;
    if (k.indexOf('lang:') === 0) {
        const c = k.slice(5);
        parts = baseSources().filter(s => s !== 'fav').map(s => rowData[s] === undefined ? undefined
            : ((s === 'store' ? storeApps() : rowData[s]) || []).filter(a => zoneHas(c, appLangs[a.id])));
    }
    else parts = subKeys(k).map(sk => rowData[sk])
        .concat(baseSources().includes('store') ? [rowData.store === undefined ? undefined : (storeApps() || []).filter(a => a[prop])] : []);
    if (parts.length && parts.every(x => x === undefined)) { rowData['filt:' + k] = undefined; return; }
    const seen = new Set(), list = [];
    parts.forEach(x => (x || []).forEach(a => { if (!seen.has(a.id)) { seen.add(a.id); list.push(a); } }));
    rowData['filt:' + k] = list;
}
function updateFilterRows() { filterRowKeys().forEach(key => { computeFilterRow(key.slice(5)); fillRow(key); }); }

// Langues : les listes de l'API ne les donnent pas, seule la fiche de chaque appli. On les
// demande appli par appli (seulement quand un filtre de langue est actif) et on les garde.
const LANG_CACHE_MAX = 4000;
let appLangs = loadJson('appLangs', {}) || {};      // id -> ['fr', 'en']
let langNames = loadJson('langNames', {}) || {};    // code -> nom (donné par le serveur)
const langPending = new Set();
const langFailed = new Set();
let langSaveTimer = null, langRefreshTimer = null;

function baseLang(code) { return String(code || '').toLowerCase().split(/[-_]/)[0]; }
function langName(code) {
    if (langNames[code]) return langNames[code];
    try {
        const i = window.TvI18n, ui = (i && (typeof i.lang === 'function' ? i.lang() : i.lang)) || 'fr';
        const n = new Intl.DisplayNames([ui, 'fr'], { type: 'language' }).of(code);
        if (n && n !== code) return n.charAt(0).toUpperCase() + n.slice(1);
    } catch (e) { /* Intl.DisplayNames absent */ }
    return code.toUpperCase();
}

function langOk(a) {
    const want = settings.filters.langs;   // zones
    if (!want.length) return true;
    const have = appLangs[a.id];
    return !!have && want.some(z => zoneHas(z, have));
}

function passesContentFilters(a) {
    if (filterOn('os', 'filter') && !a.openSource) return false;
    if (filterOn('excl', 'filter') && !a.exclusive) return false;
    return !filterOn('lang', 'filter') || langOk(a);
}

/** Nombre d'applis (compatibles, open source / exclusive OK) dont la langue n'est pas encore connue. */
function langPendingIn(apps) {
    if (!langsWanted() || !apps) return 0;
    return apps.filter(a => !appLangs[a.id] && !langFailed.has(a.id) && TvArch.isAllowed(a.abi)
        && (!filterOn('os', 'filter') || a.openSource) && (!filterOn('excl', 'filter') || a.exclusive)).length;
}

function requestLanguages() {
    if (!langsWanted()) return;
    const ids = [];
    // Rangées affichées (+ celles cachées des rangées Open source / Exclusive), pas la rangée Langues elle-même.
    const keys = visibleSources().filter(k => k !== 'fav' && k.indexOf('filt:') !== 0)
        .concat(filterRowKeys().filter(k => k === 'filt:os' || k === 'filt:excl').map(k => k.slice(5)).reduce((acc, k) => acc.concat(subKeys(k)), []));
    keys.forEach(key => {
        ((key === 'store' ? storeApps() : rowData[key]) || []).forEach(a => {
            if (appLangs[a.id] || langPending.has(a.id) || langFailed.has(a.id)) return;
            if (!TvArch.isAllowed(a.abi) || (filterOn('os', 'filter') && !a.openSource) || (filterOn('excl', 'filter') && !a.exclusive)) return;
            langPending.add(a.id);
            ids.push(a.id);
        });
    });
    if (ids.length) {
        STATUS.textContent = `Vérification des langues de ${ids.length} applis…`;
        call('loadAppLanguages', JSON.stringify(ids));
    }
}

window.onAppLanguages = function (json) {
    let list;
    try { list = typeof json === 'string' ? JSON.parse(json) : json; } catch (e) { return; }
    (Array.isArray(list) ? list : [list]).forEach(o => {
        if (!o || !o.id) return;
        langPending.delete(o.id);
        if (o.error) { langFailed.add(o.id); return; }
        const codes = [];
        (o.langs || []).forEach(l => {
            const c = baseLang(l.code);
            if (!c) return;
            if (!codes.includes(c)) codes.push(c);
            if (l.name && !langNames[c]) langNames[c] = l.name;
        });
        appLangs[o.id] = codes;
    });
    clearTimeout(langSaveTimer);
    langSaveTimer = setTimeout(() => {
        const ids = Object.keys(appLangs);
        if (ids.length > LANG_CACHE_MAX) ids.slice(0, ids.length - LANG_CACHE_MAX).forEach(id => delete appLangs[id]);
        setPref('appLangs', JSON.stringify(appLangs));
        setPref('langNames', JSON.stringify(langNames));
    }, 2000);
    if (!langRefreshTimer) langRefreshTimer = setTimeout(() => {
        langRefreshTimer = null;
        if (PICKER.classList.contains('hidden')) refreshAllRows();
        if (window.TvAuthor && window.TvAuthor.isOpen()) window.TvAuthor.refresh();
    }, 1200);
};

const COMMON_LANGS = ['fr', 'en', 'es', 'de', 'it', 'pt', 'ru', 'uk', 'pl', 'nl', 'tr', 'ar', 'fa', 'hi', 'zh', 'ja', 'ko', 'vi', 'id', 'uz'];
function availableLangs() { return Object.keys(LANG_ZONES); }   // Gonzo 02/12 : zones au lieu des langues

function updateScopeBadge() {
    const badge = document.getElementById('scope-count');
    const f = settings.filters;
    const n = (f.os ? 1 : 0) + (f.excl ? 1 : 0) + f.langs.length + f.langRows.length;
    badge.textContent = n ? String(n) : '';
    BTN_SCOPE.classList.toggle('active', n > 0);
    const parts = [];
    const tag = k => filterMode(k) === 'row' ? ' (rangée)' : '';
    if (f.os) parts.push('Open source' + tag('os'));
    if (f.excl) parts.push('Exclusive' + tag('excl'));
    const zn = z => (LANG_ZONES[z] || {}).name || z;
    if (f.langs.length) parts.push(f.langs.map(zn).join(', '));
    if (f.langRows.length) parts.push(f.langRows.map(zn).join(', ') + ' (rangées)');
    BTN_SCOPE.title = n ? 'Filtres : ' + parts.join(' + ') : 'Filtres de contenu';
}

// ------------------------------------------------------------ damier des catégories

let pickerItems = [];
let pickerCells = [];

// Gonzo 25/11 : catégories utiles sur une TV en premier (TV, divertissement, lecteurs vidéo, famille…).
const CATEGORY_FIRST = [/\btv\b|télé/i, /entertain|divertis/i, /vid[eé]o/i, /famil/i];
function categoryRank(c) {
    const i = CATEGORY_FIRST.findIndex(re => re.test(c.name || ''));
    return i < 0 ? CATEGORY_FIRST.length : i;
}

function pickerSourceList() {
    const cats = categories.slice().sort((a, b) => categoryRank(a) - categoryRank(b) || a.id - b.id)
        .map(c => ({ source: 'cat:' + c.id, name: c.name, icon: iconFor('cat:' + c.id) }));
    if (pickerMode === 'filters') {
        // Open source et Exclusive (autre couleur), « Toutes les zones », puis les zones de langues.
        // OK sur Open source / Exclusive : désactivé → filtre l'affichage → rangée dédiée → désactivé.
        const modeSub = k => !filterActive(k) ? '' : (filterMode(k) === 'row' ? 'Rangée dédiée' : "Filtre l'affichage");
        return [
            { source: 'flag:os', name: 'Open source', icon: iconFor('flag:os'), special: true, flag: true, sub: modeSub('os') },
            { source: 'flag:excl', name: 'Exclusive', icon: iconFor('flag:excl'), special: true, flag: true, sub: modeSub('excl') },
            { source: 'lang:all', name: 'Toutes les zones', icon: iconFor('lang:all'), special: true },
        ].concat(availableLangs().map(c => ({ source: 'lang:' + c, name: LANG_ZONES[c].name, icon: iconFor('lang:' + c),
            sub: settings.filters.langRows.includes(c) ? 'Rangée dédiée' : settings.filters.langs.includes(c) ? "Filtre l'affichage" : '' })));
    }
    return cats.concat([
        { source: 'all', name: 'Toutes les catégories', icon: iconFor('all'), special: true },
        { source: 'fav', name: 'Favoris', icon: iconFor('fav'), special: true, sub: favorites.length ? favorites.length + ' app(s)' : '' },
        { source: 'store', name: 'Store', icon: iconFor('store'), special: true, sub: settings.profile ? 'profil ' + settings.profile : 'OK : saisir un profil' },
    ]);
}

function isChecked(item) {
    if (pickerMode === 'filters') {
        const f = settings.filters;
        if (item.source === 'flag:os') return f.os;
        if (item.source === 'flag:excl') return f.excl;
        if (item.source === 'lang:all') return !f.langs.length && !f.langRows.length;
        const c = item.source.slice(5);
        return f.langs.includes(c) || f.langRows.includes(c);
    }
    return settings.sources.includes(item.source) && (item.source !== 'store' || settings.profile);
}

function renderPicker(focusIndex) {
    pickerItems = pickerSourceList();
    const fragment = document.createDocumentFragment();
    if (!categories.length) {
        const wait = document.createElement('div');
        wait.className = 'loading';
        wait.style.gridColumn = '1 / -1';
        wait.textContent = 'Chargement des catégories…';
        fragment.appendChild(wait);
    }
    pickerCells = pickerItems.map((item, i) => {
        const cell = document.createElement('div');
        cell.className = 'cell glass' + (isChecked(item) ? ' checked' : '') + (item.special ? ' special' : '')
            + (item.flag ? ' flag' : '');
        cell.tabIndex = 0;
        cell.dataset.index = i;
        cell.title = item.name;
        cell.innerHTML = `
            <span class="cell-check">✓</span>
            <div class="icon-svg ${item.icon.cls}">${item.icon.html}</div>
            <div class="cell-name">${escapeHtml(item.name)}</div>
            ${item.sub ? `<div class="cell-sub">${escapeHtml(item.sub)}</div>` : ''}`;
        cell.addEventListener('click', () => toggleCell(i));
        fragment.appendChild(cell);
        return cell;
    });
    PICKER_GRID.textContent = '';
    PICKER_GRID.appendChild(fragment);
    const target = pickerCells[focusIndex] || pickerCells[0];
    if (target) target.focus({ preventScroll: true });
}

// Gonzo 02/12 : mise à jour sur place (coche + mode) sans recréer les cases, sinon la case
// sélectionnée est retirée de la page et la télécommande perd le focus.
function refreshPickerCells() {
    const focused = document.activeElement;
    pickerItems = pickerSourceList();
    pickerCells.forEach((cell, j) => {
        const item = pickerItems[j];
        if (!item) return;
        cell.classList.toggle('checked', !!isChecked(item));
        let sub = cell.querySelector('.cell-sub');
        if (item.sub) {
            if (!sub) { sub = document.createElement('div'); sub.className = 'cell-sub'; cell.appendChild(sub); }
            sub.textContent = item.sub;
        } else if (sub) sub.remove();
    });
    if (focused && pickerCells.includes(focused) && document.activeElement !== focused) focused.focus({ preventScroll: true });
}

function openPicker(mode) {
    pickerMode = mode || 'rows';
    PICKER_TITLE.textContent = pickerMode === 'filters' ? 'Filtres de contenu' : 'Catégories';
    PICKER_HINT.textContent = pickerMode === 'filters'
        ? 'OK : désactivé → filtre l\'affichage → rangée dédiée · Retour : valider'
        : 'OK : afficher / masquer · Retour : valider';
    PICKER.classList.remove('hidden');
    renderPicker(0);
    if (!categories.length && pickerMode === 'rows') call('loadCategories');
}

function closePicker() {
    PICKER.classList.add('hidden');
    if (pickerMode === 'filters') {
        // Open source / Exclusive changés : les rangées sont redemandées au serveur avec ces filtres.
        if (serverFlags() !== loadedFlags) {
            loadedFlags = serverFlags();
            Object.keys(rowData).forEach(k => { if (k === 'all' || k.indexOf('cat:') === 0 || k.indexOf('sub:') === 0) { delete rowData[k]; rowLoading[k] = false; } });
        }
        buildRows();
        requestLanguages();
        BTN_SCOPE.focus();
    } else {
        applySearchFilter();
        buildRows();
        BTN_ADD.focus();
    }
}

function toggleCell(i) {
    const item = pickerItems[i];
    if (!item) return;
    if (pickerMode === 'rows' && item.source === 'store') { openStoreEditor(); return; }
    if (pickerMode === 'filters') {
        const f = settings.filters;
        const cycle = k => {
            if (!f[k]) { f[k] = true; f.modes[k] = 'filter'; }
            else if (f.modes[k] !== 'row') f.modes[k] = 'row';
            else { f[k] = false; f.modes[k] = 'filter'; }
        };
        if (item.source === 'flag:os') cycle('os');
        else if (item.source === 'flag:excl') cycle('excl');
        else if (item.source === 'lang:all') { f.langs = []; f.langRows = []; }
        else {
            // Chaque langue : désactivée → filtre l'affichage → rangée à part entière → désactivée.
            const c = item.source.slice(5), k = f.langs.indexOf(c), r = f.langRows.indexOf(c);
            if (k >= 0) { f.langs.splice(k, 1); f.langRows.push(c); }
            else if (r >= 0) f.langRows.splice(r, 1);
            else f.langs.push(c);
        }
        saveSettings();
        refreshPickerCells();
        return;
    }
    const list = settings.sources;
    const idx = list.indexOf(item.source);
    if (idx >= 0) list.splice(idx, 1);
    else list.push(item.source);
    saveSettings();
    pickerCells[i].classList.toggle('checked', isChecked(item));
}

function pickerMove(key) {
    const cur = document.activeElement;
    const i = cur && cur.classList.contains('cell') ? Number(cur.dataset.index) : 0;
    const n = pickerItems.length;
    let j = i;
    if (key === 'ArrowRight') j = Math.min(n - 1, i + 1);
    else if (key === 'ArrowLeft') j = Math.max(0, i - 1);
    else if (key === 'ArrowDown') j = i + GRID_COLS < n ? i + GRID_COLS : i;
    else if (key === 'ArrowUp') j = i - GRID_COLS >= 0 ? i - GRID_COLS : i;
    const cell = pickerCells[j];
    if (cell && cell !== cur) cell.focus({ preventScroll: true });
}

// ------------------------------------------------------------ profil Store

function openStoreEditor() {
    STORE_EDITOR.classList.remove('hidden');
    STORE_INPUT.value = settings.profile || '';
    STORE_INPUT.focus();
}

function closeStoreEditor() {
    STORE_EDITOR.classList.add('hidden');
    STORE_INPUT.blur();
    const idx = pickerItems.findIndex(it => it.source === 'store');
    renderPicker(idx);
}

function setStoreProfile(profile) {
    const changed = profile !== settings.profile;
    settings.profile = profile;
    const idx = settings.sources.indexOf('store');
    if (profile && idx < 0) settings.sources.push('store');
    if (!profile && idx >= 0) settings.sources.splice(idx, 1);
    if (changed) { delete rowData.store; rowLoading.store = false; }
    saveSettings();
}

function saveStore() {
    // Accepte « 325988 » ou un lien appteka.store/profile/325988
    const raw = STORE_INPUT.value.trim();
    const m = raw.match(/profile\/(\d+)/) || raw.match(/^(\d{1,10})$/);
    if (raw && !m) { STATUS.textContent = 'Numéro de profil invalide'; STORE_INPUT.focus(); return; }
    const profile = m ? m[1] : '';
    setStoreProfile(profile);
    STATUS.textContent = profile ? `Profil Store enregistré : ${profile}` : 'Profil Store retiré';
    closeStoreEditor();
}

document.getElementById('store-form').addEventListener('submit', (e) => { e.preventDefault(); saveStore(); });
// Gonzo 02/12 : le store d'un profil s'ajoute ET se retire de l'accueil depuis sa page.
window.TvStore = {
    getProfile: () => String(settings.profile || ''),
    setProfile: (p, name) => {
        if (name) settings.profileName = String(name);
        setStoreProfile(String(p));
        buildRows();
    },
    clear: () => { settings.profileName = ''; setStoreProfile(''); buildRows(); },
    // Gonzo 02/12 : un store affiché passe par son bouton TV / Global, puis par les filtres de
    // contenu de l'accueil (Open source, Exclusive, Langues en mode « filtre l'affichage »).
    scope: storeScope,
    setScope(profile, scope) {
        setStoreScope(profile, scope);
        if (String(profile) === String(settings.profile)) { updateFilterRows(); refreshRow('store'); }
    },
    filter(apps, profile) {
        if (!Array.isArray(apps)) return { apps, hidden: 0, pending: 0, catHidden: 0 };
        const total = apps.length;
        apps = apps.filter(storeCategoryOk(profile));
        const catHidden = total - apps.length;
        let pending = 0;
        if (filterOn('lang', 'filter')) {
            const ids = [];
            apps.forEach(a => {
                if (appLangs[a.id] || langFailed.has(a.id)) return;
                if ((filterOn('os', 'filter') && !a.openSource) || (filterOn('excl', 'filter') && !a.exclusive)) return;
                pending++;
                if (!langPending.has(a.id)) { langPending.add(a.id); ids.push(a.id); }
            });
            if (ids.length) call('loadAppLanguages', JSON.stringify(ids));
        }
        const ok = apps.filter(passesContentFilters);
        return { apps: ok, hidden: Math.max(0, apps.length - ok.length - pending), pending, catHidden };
    },
};

// Gonzo 02/12 : appui court sur l'icône de la rangée Store → page du store, bouton
// « Supprimer de l'accueil » déjà sélectionné.
function openStoreRow() {
    if (!settings.profile || !window.TvAuthor) return false;
    window.TvAuthor.open(settings.profile, settings.profileName || '', { focusHome: true });
    return true;
}

// ------------------------------------------------------------ réglages

let account = { state: 'loading' };   // loading | ok | error
let auth = { step: 'email' };          // email | code | sending
let settingsMsg = { text: '', err: false };

let expandedSettings = null;
// Filtre de contenu (Paramètres TV) : rubrique déverrouillée par le code parental, état du filtre du compte.
let parentalUnlocked = false;
const cf = { state: 'idle', flags: [], hidden: [], registered: false };
const ACCENTS = {
    default: { label: 'Couleur du skin' },
    channel: { label: 'Selon le canal' },
    green: { label: 'Vert', rgb: [121, 230, 58] },
    gold: { label: 'Or', rgb: [238, 193, 68] },
    // rot : rotation de teinte du logo imposée (la rotation calculée donnerait de l'orange).
    yellow: { label: 'Jaune', rgb: [246, 214, 52], rot: -50 },
    blue: { label: 'Bleu', rgb: [81, 172, 255] },
    purple: { label: 'Violet', rgb: [192, 145, 255] },
    coral: { label: 'Corail', rgb: [255, 132, 120] },
};
// Couleur de chaque canal de mise à jour (même teinte que la bannière et les fenêtres MAJ).
// Gonzo 02/12 : la couleur suit la VERSION INSTALLÉE (canal choisi tant qu'elle est inconnue).
const CHANNEL_ACCENT = { stable: 'blue', beta: 'green', test: 'yellow' };
function accentOf(id) {
    return ACCENTS[id === 'channel' ? CHANNEL_ACCENT[installedChannel() || updateChannel()] : id];
}
function accentRgb(id) { return accentOf(id)?.rgb; }

// Glass clair : variante foncée de l'accent pour les textes et icônes, assez contrastée
// (rapport ≥ 4,5:1) sur les surfaces gris perle (#c9ced1). Les fonds d'accent gardent l'accent pur.
function accentInk(rgb) {
    const lum = c => {
        const [r, g, b] = c.map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
        return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    const surface = lum([201, 206, 209]);
    let k = 1, c = rgb;
    while (k > 0.2 && (surface + 0.05) / (lum(c) + 0.05) < 4.5) {
        k -= 0.04;
        c = rgb.map(v => Math.round(v * k));
    }
    return `rgb(${c.join(', ')})`;
}

const BG_ANIMS = [['medium', 'Moyenne'], ['low', 'Faible'], ['off', 'Désactivée']];

function applySkin() {
    // « neu » (néumorphisme clair) se pose par-dessus les feuilles du skin néumorphique
    // les deux néumorphismes partagent neu.css ; le vert ajoute la palette sombre (neu-dark)
    const green = settings.skin === 'green' || settings.skin === 'neu';
    const neu = green;
    const root = document.documentElement;
    root.classList.toggle('glass-light', settings.skin === 'glass-light');
    root.classList.toggle('green-skin', green);
    root.classList.toggle('neu-skin', neu);
    root.classList.toggle('neu-dark', settings.skin === 'green');
    // Arrière-plan animé des thèmes Glass : moyen (défaut), faible ou désactivé.
    const anim = BG_ANIMS.some(([id]) => id === settings.bgAnim) ? settings.bgAnim : 'medium';
    root.classList.toggle('bg-anim-low', anim === 'low');
    root.classList.toggle('bg-anim-off', anim === 'off');
    const rgb = accentRgb(settings.accent);
    root.classList.toggle('custom-accent', Boolean(rgb));
    for (const property of ['--accent-rgb', '--accent-light-rgb', '--accent-dark']) {
        root.style.removeProperty(property);
    }
    if (rgb) {
        root.style.setProperty('--accent-rgb', rgb.join(', '));
        root.style.setProperty('--accent-light-rgb', rgb.map(channel => Math.round(channel * 0.6 + 255 * 0.4)).join(', '));
        root.style.setProperty('--accent-dark', `rgb(${rgb.map(channel => Math.round(channel * 0.82)).join(', ')})`);
    }
    // La gélule originale conserve ses reflets chromés : on ne teinte que sa teinte verte
    // via une rotation de teinte (les gris neutres restent inchangés).
    // Source de référence : liquide vert (~120°), couleur de destination : accent actif.
    const activeAccent = rgb || getComputedStyle(root).getPropertyValue('--accent-rgb').trim().split(',').map(Number);
    if (activeAccent.length === 3 && activeAccent.every(Number.isFinite)) {
        const [r, g, b] = activeAccent.map(v => v / 255);
        const max = Math.max(r, g, b), min = Math.min(r, g, b), delta = max - min;
        let hue = 120;
        if (delta > 0) {
            if (max === r) hue = 60 * (((g - b) / delta) % 6);
            else if (max === g) hue = 60 * ((b - r) / delta + 2);
            else hue = 60 * ((r - g) / delta + 4);
        }
        const rot = rgb ? accentOf(settings.accent)?.rot : undefined;
        root.style.setProperty('--capsule-hue-rotation', (rot ?? (((hue + 360) % 360) - 120)).toFixed(1) + 'deg');
        root.style.setProperty('--accent-ink', accentInk(activeAccent));
    }
    document.querySelectorAll('link.skin-classic').forEach(link => { link.media = green ? 'not all' : 'all'; });
    document.querySelectorAll('link.skin-green').forEach(link => { link.media = green ? 'all' : 'not all'; });
    document.querySelectorAll('link.skin-neu').forEach(link => { link.media = neu ? 'all' : 'not all'; });
}

function settingsSection(key, label, content) {
    const open = expandedSettings === key;
    return `<div class="set-section">
        <button class="btn focusable set-disclosure" type="button" data-k="section-${key}"
                data-section="${key}" aria-expanded="${open}" aria-controls="set-${key}">
            ${label}<span aria-hidden="true">⌄</span>
        </button>
        <div class="set-section-body" id="set-${key}" ${open ? '' : 'hidden'}>${content}</div>
    </div>`;
}

function openSettings() {
    expandedSettings = null;
    SETTINGS_PANEL.scrollTop = 0;
    SETTINGS.classList.remove('hidden');
    settingsMsg = { text: '', err: false };
    renderSettings();
    call('loadAccount');
}

function closeSettings() {
    expandedSettings = null;
    parentalUnlocked = false;
    SETTINGS.classList.add('hidden');
    BTN_SETTINGS.focus();
}

function backFromSettings() {
    if (!IS_MOBILE && expandedSettings !== null) {
        const previous = expandedSettings;
        expandedSettings = null;
        renderSettings('section-' + previous);
    } else closeSettings();
}

function renderSettings(focusKey) {
    if (expandedSettings !== 'parental') parentalUnlocked = false;
    const a = document.activeElement;
    const keep = focusKey || (a && SETTINGS_PANEL.contains(a) ? a.dataset.k : null);
    const values = {};
    SETTINGS_PANEL.querySelectorAll('input[data-k]').forEach(i => { values[i.dataset.k] = i.value; });

    const abis = TvArch.allowed();
    const chips = ALL_ABIS.map(([abi, label]) => `
        <button class="chip-toggle focusable ${abis.includes(abi) ? 'on' : ''}" data-k="abi-${abi}" data-abi="${abi}">
            <span class="dot"></span>${escapeHtml(label)}
            ${deviceAbis.includes(abi) ? '<span class="tag">cette TV</span>' : ''}
        </button>`).join('');

    SETTINGS_PANEL.innerHTML = `
        <div class="set-title">Paramètres</div>
        <div class="set-hint">${IS_MOBILE ? '' : 'Retour pour fermer'}</div>
        <button class="close-btn mobile-only" type="button" data-act="close-settings" aria-label="Fermer">✕</button>
        <button class="btn focusable set-donate" type="button" data-k="donate" data-act="donate" title="Faire un don"><span aria-hidden="true">❤</span> Soutenir</button>

        ${settingsSection('account', accountRegistered() ? 'Profil' : 'Connexion au compte Appteka', `
            ${accountHtml()}`)}
        ${settingsMsg.text ? `<div class="set-msg ${settingsMsg.err ? 'err' : ''}">${escapeHtml(settingsMsg.text)}</div>` : ''}
        ${settingsSection('language', 'Langue', `
            <div class="set-row" role="group" aria-label="Langue">
                ${[['auto', 'Automatique (langue de la TV)']].concat(window.TvI18n ? window.TvI18n.langs : []).map(([code, label]) => {
                    const cur = (window.TvI18n && window.TvI18n.choice) || 'auto';
                    return `<button type="button" class="chip-toggle focusable ${cur === code ? 'on' : ''}"
                            data-k="lang-${code}" data-lang="${code}" aria-pressed="${cur === code}">
                        <span class="dot" aria-hidden="true"></span><span ${code === 'auto' ? '' : 'data-no-i18n'}>${label}</span>
                    </button>`;
                }).join('')}
            </div>
            <div class="set-sub">L'interface et le contenu Appteka (catégories, descriptions) suivent la langue choisie.</div>`)}
        ${settingsSection('appearance', 'Apparence', `
            <div class="set-row set-inline" role="group" aria-label="Skins">
                <div class="set-label set-inline-label">Thèmes :</div>
                ${[['classic', 'Glass sombre'], ['glass-light', 'Glass clair'], ['green', 'Neuro sombre'], ['neu', 'Neuro clair']].map(([id, label]) => `
                    <button type="button" class="chip-toggle focusable ${settings.skin === id ? 'on' : ''}"
                            data-k="skin-${id}" data-skin="${id}" aria-pressed="${settings.skin === id}">
                        <span class="dot" aria-hidden="true"></span>${label}
                    </button>`).join('')}
            </div>
            ${settings.skin === 'classic' || settings.skin === 'glass-light' ? `
            <div class="set-row set-inline set-spacing" role="group" aria-label="Animer l'arrière-plan">
                <div class="set-label set-inline-label">Animer l'arrière-plan :</div>
                ${BG_ANIMS.map(([id, label]) => `
                    <button type="button" class="chip-toggle focusable ${(settings.bgAnim || 'medium') === id ? 'on' : ''}"
                            data-k="bganim-${id}" data-bganim="${id}" aria-pressed="${(settings.bgAnim || 'medium') === id}">
                        <span class="dot" aria-hidden="true"></span>${label}
                    </button>`).join('')}
            </div>` : ''}
            <div class="set-row set-inline set-spacing" role="group" aria-label="Accent Color">
                <div class="set-label set-inline-label" data-no-i18n>Accent Color:</div>
                ${Object.entries(ACCENTS).filter(([id]) => id !== 'default').map(([id, { label }]) => [id, label, accentRgb(id)]).map(([id, label, rgb]) => `
                    <button type="button" class="chip-toggle focusable ${settings.accent === id ? 'on' : ''}"
                            data-k="accent-${id}" data-accent="${id}" aria-pressed="${settings.accent === id}">
                        ${rgb ? `<span class="accent-swatch" style="background:rgb(${rgb.join(', ')})" aria-hidden="true"></span>` : ''}
                        ${label}
                    </button>`).join('')}
            </div>
            <div class="set-pair set-spacing">
                <div>
                    <div class="set-label">Taille des cartes</div>
                    <div class="set-row">
                        <button class="btn focusable" data-k="set-minus" data-act="minus">−</button>
                        <div class="set-value">${Math.round((settings.cardScale || 1) * 100)} %</div>
                        <button class="btn focusable" data-k="set-plus" data-act="plus">+</button>
                    </div>
                </div>
                <div>
                    <div class="set-label">Marges de l'écran</div>
                    <div class="set-row">
                        <button class="btn focusable" data-k="mar-minus" data-act="mar-minus">−</button>
                        <div class="set-value">${settings.margin == null ? 20 : settings.margin} px</div>
                        <button class="btn focusable" data-k="mar-plus" data-act="mar-plus">+</button>
                    </div>
                </div>
            </div>
            <div class="set-sub">Marges : baisse jusqu'à 0 si l'image paraît trop étroite ; monte si les bords sont coupés par ta TV.</div>`)}
        ${settingsSection('compatibility', 'Compatibilité APK', `
            <div class="set-row">${chips}
                <button class="chip-toggle focusable" data-k="abi-reset" data-act="abi-reset">↺ Cette TV</button>
            </div>
            <div class="set-sub">Les apps sans architecture compatible sont masquées dans les rangées et dans les versions
                d'une fiche. Cette TV : ${escapeHtml(deviceAbis.join(', '))}.</div>
        `)}
        ${settingsSection('parental', 'Code parental', contentFilterHtml())}
        ${IS_MOBILE ? '' : settingsSection('tvlink', 'Connexion smartphone', tvLinkHtml())}
        ${call('isTvDisplayForced') ? settingsSection('forcetv', 'Affichage TV forcé', `
            <div class="set-sub">Ce téléphone affiche l'interface TV. Réglage du téléphone : Forcer l'affichage TV.</div>
            <div class="set-row">
                <button class="btn focusable" type="button" data-k="exit-tv-display" data-act="exit-tv-display">Revenir à l'affichage téléphone</button>
            </div>`) : ''}
        ${settingsSection('classic', 'Plus de fonctions', classicHtml())}
        <div class="set-section">
            <button class="btn focusable" type="button" data-k="export-config" data-act="export-config">
                Télécharger la configuration
            </button>
        </div>`;


    // Téléphone (simulation TV) : mêmes interrupteurs, sous Apparence.
    if (IS_MOBILE) {
        const appearance = SETTINGS_PANEL.querySelector('#set-appearance');
        if (appearance) appearance.insertAdjacentHTML('beforeend', detailSectionsHtml());
    }

    // TV : huit tuiles racines, puis une seule rubrique détaillée.
    // Les formulaires et commandes existants restent inchangés.
    if (!IS_MOBILE) {
        const compatibility = SETTINGS_PANEL.querySelector('[data-section="compatibility"]')?.closest('.set-section');
        if (compatibility) compatibility.insertAdjacentHTML('beforebegin',
            settingsSection('display', 'Affichage TV', '<div class="set-sub">Taille des cartes et marges d’écran.</div>'));
        const appearanceBody = SETTINGS_PANEL.querySelector('#set-appearance');
        const displayBody = SETTINGS_PANEL.querySelector('#set-display');
        if (displayBody) displayBody.insertAdjacentHTML('beforeend', `<div class="set-row set-spacing"><button type="button" class="chip-toggle focusable ${settings.splashEnabled === true ? 'on' : ''}" data-k="splash-toggle" data-act="splash-toggle" role="switch" aria-checked="${settings.splashEnabled === true}"><span class="dot" aria-hidden="true"></span>Splashscreen au démarrage</button></div>`);
        if (displayBody) displayBody.insertAdjacentHTML('beforeend', detailSectionsHtml());
        if (appearanceBody && displayBody) {
            const sizing = appearanceBody.querySelector('.set-pair');
            if (sizing) displayBody.appendChild(sizing);
            const hint = [...appearanceBody.querySelectorAll('.set-sub')].find(x => x.textContent.includes('Marges :'));
            if (hint) displayBody.appendChild(hint);
        }
        // L'export est disponible sous « Affichage TV » plutôt que perdu en mode grille.
        const exportButton = SETTINGS_PANEL.querySelector('[data-act="export-config"]');
        if (exportButton && displayBody) {
            const exportSection = exportButton.closest('.set-section');
            if (exportSection) displayBody.appendChild(exportSection);
        }
        const sections = [...SETTINGS_PANEL.children].filter(x =>
            x.classList.contains('set-section') && x.querySelector(':scope > [data-section]'));
        if (expandedSettings === null) {
            const grid = document.createElement('div');
            grid.className = 'set-grid';
            for (const section of sections) {
                const button = section.querySelector(':scope > [data-section]');
                const label = button.textContent.replace('⌄', '').trim();
                button.classList.remove('set-disclosure');
                button.classList.add('set-grid-tile');
                button.innerHTML = '<span class="tile-title">' + escapeHtml(label) + '</span>';
                grid.appendChild(button);
                section.remove();
            }
            SETTINGS_PANEL.querySelector('.set-hint').after(grid);
        } else {
            const selected = sections.find(x => x.querySelector(':scope > [data-section]')?.dataset.section === expandedSettings);
            sections.forEach(x => { if (x !== selected) x.remove(); });
            if (selected) {
                const heading = selected.querySelector(':scope > [data-section]');
                if (heading) { heading.classList.add('set-detail-title'); heading.disabled = true; }
                // Gonzo 21/12 : « Code parental » : pas de titre, le bouton du code est en haut.
                if (heading && expandedSettings === 'parental') heading.style.display = 'none';
            }
        }
    }

    SETTINGS_PANEL.querySelectorAll('input[data-k]').forEach(i => { if (values[i.dataset.k] != null) i.value = values[i.dataset.k]; });
    SETTINGS_PANEL.querySelectorAll('[data-act], [data-abi], [data-section], [data-skin], [data-accent], [data-bganim], [data-lang], [data-classic]').forEach(b => b.addEventListener('click', () => onSettingsAction(b)));
    SETTINGS_PANEL.querySelectorAll('form').forEach(f => f.addEventListener('submit', (e) => { e.preventDefault(); onSettingsSubmit(f.dataset.form); }));

    const previousTarget = keep && SETTINGS_PANEL.querySelector(`[data-k="${keep}"]`);
    const target = (previousTarget && !previousTarget.disabled ? previousTarget : null)
        || SETTINGS_PANEL.querySelector('.focusable:not(:disabled):not(.set-donate)')
        || SETTINGS_PANEL.querySelector('.focusable:not(:disabled)');
    if (target) target.focus({ preventScroll: true });
}

function accountRegistered() {
    return account.state === 'ok' && Boolean(account.profile && account.profile.registered);
}

function accountHtml() {
    if (account.state === 'loading') return '<div class="set-sub">Chargement du profil…</div>';
    const p = account.profile || {};
    let html = '';
    if (account.state === 'ok') {
        const initial = (p.name || '?').trim().charAt(0).toUpperCase() || '?';
        html += `
            <div class="account-card">
                <div class="account-avatar">${escapeHtml(initial)}</div>
                <div>
                    <div class="account-name">${escapeHtml(p.name || 'Invité')} <span style="color:var(--muted);font-size:13px">#${p.userId}</span></div>
                    <div class="account-meta">${p.registered ? escapeHtml(p.email || 'Compte enregistré') : 'Compte invité (non connecté)'}${p.verified ? ' · vérifié' : ''}</div>
                    <div class="account-stats">
                        <div><b>${p.files || 0}</b><span>apps publiées</span></div>
                        <div><b>${p.favorites || 0}</b><span>favoris</span></div>
                        <div><b>${p.downloads || 0}</b><span>téléchargements</span></div>
                        <div><b>${p.reviews || 0}</b><span>avis</span></div>
                    </div>
                </div>
            </div>
            <div class="set-row" style="margin-top:14px">
                <button class="btn focusable" data-k="acc-store" data-act="my-store">Mon Store</button>
                <button class="btn focusable" data-k="acc-use" data-act="use-store">Afficher mon Store sur l'accueil</button>
            </div>`;
    } else {
        html += '<div class="set-sub">Profil indisponible (réseau ?).</div>';
    }
    if (!p.registered || auth.open) html += loginHtml();
    else html += '<div class="set-row" style="margin-top:10px"><button class="btn focusable" data-k="acc-switch" data-act="switch">Se connecter à un autre compte</button></div>';
    return html;
}

function loginHtml() {
    if (auth.step === 'code') {
        return `
            <div class="set-sub" style="margin:14px 0 8px">Code envoyé à ${escapeHtml(auth.email)}. Saisis-le ci-dessous.</div>
            <form class="set-row" data-form="code" autocomplete="off">
                <input class="set-input focusable" data-k="auth-code" inputmode="numeric" enterkeyhint="done" placeholder="Code reçu par e-mail">
                ${auth.registered ? '' : '<input class="set-input focusable" data-k="auth-name" enterkeyhint="done" placeholder="Ton pseudo (nouveau compte)">'}
                <button class="btn primary focusable" data-k="auth-verify" type="submit">Valider</button>
                <button class="btn focusable" data-k="auth-cancel" type="button" data-act="auth-cancel">Annuler</button>
            </form>`;
    }
    return `
        <div class="set-sub" style="margin:14px 0 8px">Connexion par e-mail : un code de connexion t'est envoyé.</div>
        <form class="set-row" data-form="email" autocomplete="off">
            <input class="set-input focusable" data-k="auth-email" type="email" enterkeyhint="send" placeholder="Adresse e-mail">
            <button class="btn primary focusable" data-k="auth-send" type="submit">${auth.step === 'sending' ? 'Envoi…' : 'Recevoir le code'}</button>
        </form>`;
}

// Liaison portable -> TV (affiché sur la TV)
function tvLinkHtml() {
    let info = {};
    try { info = JSON.parse((window.Android && window.Android.tvLinkInfo && window.Android.tvLinkInfo()) || '{}'); } catch (e) { /* */ }
    const devices = info.devices || [];
    return `
        <div class="set-row"><button class="btn focusable" type="button" data-k="tvlink-pair" data-act="tvlink-pair">Afficher le QR code et le code de connexion</button></div>
        <div class="set-row" style="margin-top:10px">
            <div class="set-value" data-no-i18n style="min-width:0">${escapeHtml(info.name || '')}</div>
            <div class="set-sub" data-no-i18n style="margin:0">${info.ip ? escapeHtml(info.ip + (info.port && info.port !== 8336 ? ':' + info.port : '')) : ''}</div>
        </div>
        <div class="set-label set-spacing">Appareils associés</div>
        ${devices.length ? devices.map(device => `
            <div class="set-row">
                <span data-no-i18n>${escapeHtml(device.name)}${pairedSince(device.added)}${device.files === 'true' ? ' · 📁' : ''}</span>
                ${device.files === 'true' ? `<button class="btn focusable" type="button" data-k="files-${escapeHtml(device.id)}"
                        data-act="tvlink-revoke-files" data-device="${escapeHtml(device.id)}">Retirer l'accès fichiers</button>` : ''}
                <button class="btn focusable" type="button" data-k="forget-${escapeHtml(device.id)}"
                        data-act="tvlink-forget" data-device="${escapeHtml(device.id)}">Oublier</button>
            </div>`).join('') + `
            <button class="btn focusable" type="button" data-k="tvlink-forget-all" data-act="tvlink-forget-all">Tout oublier</button>` : '—'}
        ${filesLogHtml(info.filesLog || [])}`;
}

// ATV-09 : dernières opérations faites par les téléphones sur les fichiers de la TV
function filesLogHtml(log) {
    if (!log.length) return '';
    const ops = { mkdir: '📁+', rename: '✏️', delete: '🗑️', push: '⬇️', pull: '⬆️', install: '📦' };
    return `
        <div class="set-label set-spacing">Fichiers : dernières opérations</div>
        ${log.slice(0, 15).map(item => {
            let when = '';
            try { when = new Date(Number(item.at)).toLocaleString(); } catch (e) { /* */ }
            return `<div class="set-sub" data-no-i18n style="margin:2px 0;word-break:break-all">${ops[item.op] || '•'} ${escapeHtml(item.path || '')} · ${escapeHtml(item.device || '')} · ${escapeHtml(when)}</div>`;
        }).join('')}`;
}

// Date d'association affichée à côté du téléphone (ATV-01 durcissement)
function pairedSince(added) {
    const ms = Number(added);
    if (!ms) return '';
    try { return ' · ' + escapeHtml(new Date(ms).toLocaleDateString()); } catch (e) { return ''; }
}

// Connecteurs vers l'interface classique (fonctions pas encore refaites en HTML)
const CLASSIC = [
    ['upload', 'Publier un APK', false],
    ['uploads', 'Mes publications', true],
    ['downloads', 'Mes téléchargements', true],
    ['installed', 'Apps installées', false],
    ['favorites', 'Favoris du compte', true],
    ['reviews', 'Mes avis', true],
    ['feed', 'Fil d\u2019actualité', true],
    ['profile', 'Mon profil', true],
    ['home', 'Discussions et accueil classique', false],
    ['moderation', 'Modération', false],
    ['settings', 'Réglages avancés', false],
    ['about', 'À propos', false],
];
// ------------------------------------------------------------ filtre de contenu + code parental
// ATV (Gonzo 21/12) : le filtre de contenu du compte Appteka (Adult, Gambling, Violence…) s'affiche
// dans les Paramètres TV HTML. Un code parental à 4 chiffres (le même que sur l'écran du téléphone,
// gardé côté Android) est demandé avant d'ouvrir la rubrique ; il se reverrouille dès qu'on la quitte.

function pinIsSet() { const v = call('parentalPinIsSet'); return v === true || v === 'true'; }

function contentFilterHtml() {
    const pinSet = pinIsSet();
    let body;
    if (cf.state === 'loading' || cf.state === 'idle') body = '<div class="set-sub">Chargement du filtre de contenu…</div>';
    else if (cf.state !== 'ok') body = `
        <div class="set-sub">Connecte-toi au compte Appteka pour choisir ce que tu vois. Le filtre est enregistré dans le compte.</div>
        <div class="set-row set-spacing">
            <button class="btn focusable" type="button" data-k="cf-login" data-act="cf-login">Se connecter</button>
            <button class="btn focusable" type="button" data-k="cf-retry" data-act="cf-retry">Réessayer</button>
        </div>`;
    else {
        body = `
        <div class="set-label">Ce que tu vois</div>
        ${cf.flags.map(f => {
            const hidden = cf.hidden.includes(f.code);
            return `<div class="set-row cf-row">
                <button type="button" class="chip-toggle focusable ${hidden ? 'on' : ''}" data-k="cf-${escapeHtml(f.code)}" data-act="cf-flag" data-code="${escapeHtml(f.code)}" role="switch" aria-checked="${hidden}">
                    <span class="dot" aria-hidden="true"></span><span data-no-i18n>${escapeHtml(f.name)}</span><span class="cf-state">${hidden ? 'Masqué' : 'Affiché'}</span></button>
                ${f.description ? `<span class="set-sub cf-desc" data-no-i18n>${escapeHtml(f.description)}</span>` : ''}
            </div>`;
        }).join('')}`;
    }
    // Gonzo 21/12 : le bouton du code parental remplace le titre de la rubrique, puis le verrou
    // de toute l'appli, au-dessus de « Adapté aux familles ».
    const locked = appLockOn();
    const all = cf.state === 'ok' && cf.flags.length > 0 && cf.flags.every(f => cf.hidden.includes(f.code));
    return `
        <div class="set-row">${pinSet ? `
            <button class="btn focusable" type="button" data-k="pin-change" data-act="pin-change">Modifier le code</button>
            <button class="btn focusable" type="button" data-k="pin-disable" data-act="pin-disable">Désactiver le code</button>` : `
            <button class="btn focusable" type="button" data-k="pin-create" data-act="pin-create">Créer un code parental</button>`}
        </div>
        <div class="set-sub">${pinSet ? 'Activé : le code est demandé pour ouvrir ce réglage.' : 'Désactivé : tout le monde peut changer ces réglages.'}</div>
        <div class="set-row set-spacing">
            <button type="button" class="chip-toggle focusable ${locked ? 'on' : ''}" data-k="app-lock" data-act="app-lock" role="switch" aria-checked="${locked}">
                <span class="dot" aria-hidden="true"></span>Verrouiller toute l'appli</button>${cf.state === 'ok' ? `
            <button type="button" class="chip-toggle focusable ${all ? 'on' : ''}" data-k="cf-family" data-act="cf-family" role="switch" aria-checked="${all}">
                <span class="dot" aria-hidden="true"></span>Adapté aux familles : tout masquer</button>` : ''}
        </div>
        <div class="set-spacing"></div>` + body;
}

function appLockOn() { const v = call('parentalAppLocked'); return v === true || v === 'true'; }

/** Gonzo 21/12 : « Verrouiller toute l'appli » : écran de code à l'ouverture d'Appteka TV. */
let appLockHiddenAt = 0;
function showAppLock() {
    if (!appLockOn() || PinPad.isOpen()) return;
    PinPad.open('Appteka TV est verrouillé. Entre le code parental', (pin, pad) => {
        const r = String(call('parentalPinCheck', pin));
        if (r === 'ok') {
            pad.close();
            // Déverrouillé : retour à l'accueil du Store (1re carte), jamais sur une fiche.
            if (window.TvDetails && window.TvDetails.closeAll) window.TvDetails.closeAll();
            const c = firstCard();
            c ? focusCard(c) : focusSearchBox();
        }
        else pad.reset(pinError(r));
    }, () => { call('exit'); setTimeout(showAppLock, 300); }, { lock: true });
}
// Revenue au premier plan après plus d'une minute : le code est redemandé.
document.addEventListener('visibilitychange', () => {
    if (document.hidden) appLockHiddenAt = Date.now();
    else if (appLockHiddenAt && Date.now() - appLockHiddenAt > 60000) showAppLock();
});

function openContentFilterSection() {
    expandedSettings = 'parental';
    cf.state = 'loading';
    renderSettings();
    call('loadContentFilter');
}

window.onContentFilter = function (json) {
    let d;
    try { d = typeof json === 'string' ? JSON.parse(json) : json; } catch (e) { return; }
    const first = cf.state !== 'ok';
    cf.state = d && d.ok && d.registered ? 'ok' : 'unavailable';
    cf.flags = (d && d.flags) || [];
    cf.hidden = (d && d.hidden) || [];
    // Premier affichage : le focus va sur la première ligne du filtre, pas sur le code parental.
    if (!SETTINGS.classList.contains('hidden') && expandedSettings === 'parental')
        renderSettings(first ? (pinIsSet() ? 'pin-change' : 'pin-create') : undefined);
};

let cfPrevious = null;
function saveContentFilter(list, focusKey) {
    if (cfPrevious === null) cfPrevious = cf.hidden.slice();
    cf.hidden = list;
    renderSettings(focusKey);
    call('saveContentFilter', JSON.stringify(list));
}
window.onContentFilterSaved = function (json) {
    let d;
    try { d = typeof json === 'string' ? JSON.parse(json) : json; } catch (e) { return; }
    if (d && d.ok) cf.hidden = d.hidden || [];
    else {
        if (cfPrevious) cf.hidden = cfPrevious;
        if (window.TvToast) window.TvToast("Impossible d'enregistrer le filtre de contenu", false);
    }
    cfPrevious = null;
    if (!SETTINGS.classList.contains('hidden') && expandedSettings === 'parental') renderSettings();
};

/** Actions de la rubrique ; true si l'action a été traitée. */
function onContentFilterAction(b) {
    const act = b.dataset.act;
    if (act === 'cf-login') { expandedSettings = 'account'; renderSettings(); return true; }
    if (act === 'cf-retry') { openContentFilterSection(); return true; }
    if (act === 'cf-family') {
        const all = cf.flags.every(f => cf.hidden.includes(f.code));
        saveContentFilter(all ? [] : cf.flags.map(f => f.code), 'cf-family');
        return true;
    }
    if (act === 'cf-flag') {
        const code = b.dataset.code;
        const list = cf.hidden.includes(code) ? cf.hidden.filter(c => c !== code) : cf.hidden.concat([code]);
        saveContentFilter(list, 'cf-' + code);
        return true;
    }
    if (act === 'pin-create') { pinCreate(); return true; }
    if (act === 'app-lock') {
        if (appLockOn()) { call('setParentalAppLocked', 'false'); renderSettings('app-lock'); }
        else if (pinIsSet()) { call('setParentalAppLocked', 'true'); renderSettings('app-lock'); }
        // Pas encore de code : on le crée d'abord, puis le verrou s'active.
        else pinCreate(() => { call('setParentalAppLocked', 'true'); renderSettings('app-lock'); });
        return true;
    }
    if (act === 'pin-change') {
        PinPad.open('Entre le code parental actuel', (pin, pad) => {
            const r = String(call('parentalPinCheck', pin));
            if (r === 'ok') { pad.close(); pinCreate(); }
            else pad.reset(pinError(r));
        }, () => renderSettings('pin-change'));
        return true;
    }
    if (act === 'pin-disable') {
        PinPad.open('Entre le code parental actuel', (pin, pad) => {
            const ok = call('parentalPinClear', pin);
            if (ok === true || ok === 'true') {
                pad.close();
                if (window.TvToast) window.TvToast('Code parental désactivé', false);
                renderSettings('pin-create');
            } else pad.reset(pinError(String(call('parentalPinCheck', '----'))));
        }, () => renderSettings('pin-disable'));
        return true;
    }
    return false;
}

function pinError(r) {
    if (r.indexOf('locked:') === 0) return `Trop d'essais. Attends ${r.slice(7)} s`;
    return 'Code incorrect';
}

function pinCreate(after) {
    let first = null;
    PinPad.open('Choisis un code à 4 chiffres', (pin, pad) => {
        if (first === null) { first = pin; pad.reset('', 'Retape le code'); }
        else if (first === pin) {
            call('parentalPinSet', pin);
            pad.close();
            if (window.TvToast) window.TvToast('Code parental activé', false);
            if (after) after(); else renderSettings('pin-change');
        } else { first = null; pad.reset('Les deux codes ne sont pas identiques', 'Choisis un code à 4 chiffres'); }
    }, () => renderSettings('pin-create'));
}

/** Pavé numérique à la télécommande : flèches + OK, ou touches chiffres. Validé au 4e chiffre. */
const PinPad = (function () {
    const modal = document.getElementById('pin-modal');
    const title = document.getElementById('pin-title');
    const dots = document.getElementById('pin-dots');
    const msg = document.getElementById('pin-msg');
    const grid = document.getElementById('pin-grid');
    const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '⌫', '0', '✕'];
    let closedAt = 0;
    let digits = '', onPin = null, onCancel = null, returnFocus = null, idx = 0;
    const buttons = KEYS.map((k, i) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'btn pin-key';
        b.textContent = k;
        b.dataset.index = i;
        b.setAttribute('data-no-i18n', '');
        if (k === '⌫') b.setAttribute('aria-label', 'Effacer');
        if (k === '✕') b.setAttribute('aria-label', 'Annuler');
        b.addEventListener('click', () => press(k));
        b.addEventListener('focus', () => { idx = i; });
        grid.appendChild(b);
        return b;
    });
    function paint() { dots.textContent = [0, 1, 2, 3].map(i => i < digits.length ? '●' : '○').join(' '); }
    const pad = {
        reset(text, newTitle) { digits = ''; msg.textContent = text || ''; if (newTitle) title.textContent = newTitle; paint(); },
        close() { closedAt = Date.now(); modal.classList.add('hidden'); modal.classList.remove('pin-lock'); onPin = null; onCancel = null; },
    };
    function press(k) {
        if (k === '✕') { cancel(); return; }
        if (k === '⌫') { digits = digits.slice(0, -1); paint(); return; }
        if (digits.length >= 4) return;
        digits += k; msg.textContent = ''; paint();
        if (digits.length === 4 && onPin) onPin(digits, pad);
    }
    function cancel() {
        const cb = onCancel;
        pad.close();
        if (cb) cb();
    }
    function open(text, pinCb, cancelCb, opts) {
        onPin = pinCb; onCancel = cancelCb || null;
        modal.classList.toggle('pin-lock', !!(opts && opts.lock));
        returnFocus = document.activeElement;
        pad.reset('', text);
        modal.classList.remove('hidden');
        idx = 0;
        buttons[0].focus({ preventScroll: true });
    }
    function isOpen() { return !modal.classList.contains('hidden'); }
    function handleKey(e) {
        if (!isOpen()) return false;
        e.preventDefault();
        const cur = buttons.indexOf(document.activeElement);
        const i = cur < 0 ? idx : cur;
        let j = i;
        if (e.key === 'ArrowRight') j = i % 3 < 2 ? i + 1 : i;
        else if (e.key === 'ArrowLeft') j = i % 3 > 0 ? i - 1 : i;
        else if (e.key === 'ArrowDown') j = i + 3 < 12 ? i + 3 : i;
        else if (e.key === 'ArrowUp') j = i - 3 >= 0 ? i - 3 : i;
        else if (e.key === 'Enter') { if (!e.repeat) press(KEYS[i]); return true; }
        else if (e.key === 'Escape') { cancel(); return true; }
        else if (e.key === 'Backspace') { press('⌫'); return true; }
        else if (/^[0-9]$/.test(e.key)) { press(e.key); return true; }
        buttons[j].focus({ preventScroll: true });
        return true;
    }
    // Gonzo 21/12 : au démarrage, l'accueil se charge derrière le pavé et donnait le focus à la
    // 1re carte : OK ouvrait alors la fiche de la dernière appli publiée. Le pavé lit donc les
    // touches avant tout le monde (phase de capture) et garde le focus tant qu'il est ouvert.
    window.addEventListener('keydown', (e) => { if (handleKey(e)) e.stopImmediatePropagation(); }, true);
    window.addEventListener('keyup', (e) => { if (isOpen() || Date.now() - closedAt < 400) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
    document.addEventListener('focusin', (e) => {
        if (isOpen() && !modal.contains(e.target)) buttons[idx].focus({ preventScroll: true });
    }, true);
    return { open, isOpen, handleKey, cancel };
})();

// Appli mise de côté : la rubrique se reverrouille.
document.addEventListener('visibilitychange', () => {
    if (document.hidden && parentalUnlocked) {
        parentalUnlocked = false;
        if (expandedSettings === 'parental' && !SETTINGS.classList.contains('hidden')) {
            expandedSettings = null;
            renderSettings('section-parental');
        }
    }
});

function classicHtml() {
    const uid = account.profile && account.profile.userId;
    return `
        <div class="set-sub">Ces écrans s'ouvrent encore dans l'interface d'origine, en attendant leur version HTML.</div>
        <div class="set-row" style="margin-top:10px">${CLASSIC.map(([id, label, needsUser]) => `
            <button class="btn focusable" type="button" data-k="classic-${id}" data-classic="${id}"
                    ${needsUser && !uid ? 'disabled' : ''}>${label}</button>`).join('')}
        </div>`;
}

// Gonzo 02/12 : rubriques affichées sur les fiches d'application (réglage global).
// Une rubrique désactivée disparaît entièrement de la fiche (bouton compris).
const DETAIL_SECTIONS = [
    ['ai', 'Résumé IA'], ['shots', 'Captures d\'écran'], ['desc', 'Description'], ['whatsnew', 'Nouveautés'],
    ['versions', 'Versions'], ['reviews', 'Avis'], ['info', 'Informations'], ['similar', 'Apps similaires'],
];
function detailSectionsHtml() {
    const hidden = Array.isArray(settings.hiddenSections) ? settings.hiddenSections : [];
    return `<div class="set-sub set-spacing">Rubriques affichées sur les fiches d'application</div>
        <div class="set-row set-chips">${DETAIL_SECTIONS.map(([id, label]) => {
            const on = !hidden.includes(id);
            return `<button type="button" class="chip-toggle focusable ${on ? 'on' : ''}" data-k="dsec-${id}" data-act="detail-section" data-dsec="${id}" role="switch" aria-checked="${on}"><span class="dot" aria-hidden="true"></span>${label}</button>`;
        }).join('')}</div>`;
}

function onSettingsAction(b) {
    if (onContentFilterAction(b)) return;
    if (b.dataset.act === 'detail-section') {
        const id = b.dataset.dsec;
        const hidden = Array.isArray(settings.hiddenSections) ? settings.hiddenSections.slice() : [];
        const i = hidden.indexOf(id);
        if (i >= 0) hidden.splice(i, 1); else hidden.push(id);
        settings.hiddenSections = hidden;
        saveSettings();
        renderSettings('dsec-' + id);
        return;
    }
    if (b.dataset.act === 'splash-toggle') {
        settings.splashEnabled = settings.splashEnabled !== true; settings.splashV = 1;
        saveSettings();
        renderSettings('splash-toggle');
        return;
    }
    if (b.dataset.act === 'exit-tv-display') {
        call('exitTvDisplay');
        return;
    }
    const { section, skin, accent } = b.dataset;
    if (b.dataset.classic) {
        const uid = account.profile && account.profile.userId;
        call('openClassic', b.dataset.classic, uid || '');
        return;
    }
    if (b.dataset.lang) {
        if (window.TvI18n && b.dataset.lang !== window.TvI18n.choice) window.TvI18n.setLang(b.dataset.lang);
        return;
    }
    if (section === 'parental' && expandedSettings !== 'parental') {
        // Code parental demandé avant d'afficher le filtre de contenu.
        if (pinIsSet() && !parentalUnlocked) {
            PinPad.open('Entre le code parental', (pin, pad) => {
                const r = String(call('parentalPinCheck', pin));
                if (r === 'ok') { pad.close(); parentalUnlocked = true; openContentFilterSection(); }
                else pad.reset(pinError(r));
            }, () => renderSettings('section-parental'));
            return;
        }
        parentalUnlocked = true;
        openContentFilterSection();
        return;
    }
    if (section) {
        expandedSettings = IS_MOBILE && expandedSettings === section ? null : section;
        renderSettings();
        return;
    }
    const bgAnim = b.dataset.bganim;
    if (skin || accent || bgAnim) {
        if (skin) settings.skin = skin;
        if (accent) settings.accent = accent;
        if (bgAnim) settings.bgAnim = bgAnim;
        applySkin();
        saveSettings();
        renderSettings();
        return;
    }
    const act = b.dataset.act;
    if (act === 'settings-back') {
        const previous = expandedSettings;
        expandedSettings = null;
        renderSettings('section-' + previous);
        return;
    }
    if (b.dataset.abi) {
        const list = TvArch.allowed().slice();
        const i = list.indexOf(b.dataset.abi);
        if (i >= 0) list.splice(i, 1); else list.push(b.dataset.abi);
        settings.archs = list;
        saveSettings();
        refreshAllRows();
        renderSettings();
        return;
    }
    switch (act) {
        case 'close-settings':
            closeSettings();
            return;
        case 'donate':
            openDonation();
            return;
        case 'tvlink-pair':
            call('tvLinkShowQr');
            return;
        case 'tvlink-forget':
            call('tvLinkForget', b.dataset.device);
            setTimeout(() => { updatePairButton(); renderSettings('section-tvlink'); }, 200);
            return;
        case 'tvlink-revoke-files':
            call('tvLinkRevokeFiles', b.dataset.device);
            setTimeout(() => renderSettings('section-tvlink'), 200);
            return;
        case 'tvlink-forget-all':
            call('tvLinkForgetAll');
            setTimeout(() => { updatePairButton(); renderSettings('section-tvlink'); }, 200);
            return;
        case 'export-config': {
            const { skin, accent, bgAnim, cardScale, margin, archs, sources, filters, profile, hiddenSections } = settings;
            const json = JSON.stringify({
                version: 1,
                settings: { skin, accent, bgAnim, cardScale, margin, archs, sources, filters, profile, hiddenSections },
            }, null, 2);
            if (window.Android && typeof window.Android.exportConfig === 'function') {
                call('exportConfig', json);
            } else {
                const url = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
                const link = document.createElement('a');
                link.href = url;
                link.download = 'appteka-tv-config.json';
                link.click();
                setTimeout(() => URL.revokeObjectURL(url), 1000);
            }
            break;
        }
        case 'minus':
        case 'plus':
            settings.cardScale = Math.round(Math.min(1.5, Math.max(0.7, (settings.cardScale || 1) + (act === 'plus' ? 0.1 : -0.1))) * 10) / 10;
            saveSettings();
            applyCardScale();
            renderSettings();
            break;
        case 'mar-minus':
        case 'mar-plus': {
            const cur = settings.margin == null ? 20 : settings.margin;
            settings.margin = Math.min(60, Math.max(0, cur + (act === 'mar-plus' ? 10 : -10)));
            saveSettings();
            applyCardScale();
            renderSettings();
            break;
        }
        case 'abi-reset':
            settings.archs = null;
            saveSettings();
            refreshAllRows();
            renderSettings();
            break;
        case 'my-store':
            if (account.profile) window.TvAuthor.open(account.profile.userId, account.profile.name || 'Mon Store');
            break;
        case 'use-store':
            if (account.profile) {
                window.TvStore.setProfile(account.profile.userId, account.profile.name || '');
                settingsMsg = { text: 'Ton Store est ajouté à l\'accueil.', err: false };
                renderSettings();
            }
            break;
        case 'switch':
            auth = { step: 'email', open: true };
            renderSettings('auth-email');
            break;
        case 'auth-cancel':
            auth = { step: 'email', open: auth.open };
            settingsMsg = { text: '', err: false };
            renderSettings('auth-email');
            break;
    }
}

function onSettingsSubmit(form) {
    if (form === 'email') {
        const email = (SETTINGS_PANEL.querySelector('[data-k="auth-email"]').value || '').trim();
        if (!/^\S+@\S+\.\S+$/.test(email)) { settingsMsg = { text: 'Adresse e-mail invalide', err: true }; renderSettings('auth-email'); return; }
        auth = Object.assign({}, auth, { step: 'sending', email });
        settingsMsg = { text: '', err: false };
        renderSettings('auth-send');
        call('requestLoginCode', email);
    } else if (form === 'code') {
        const code = (SETTINGS_PANEL.querySelector('[data-k="auth-code"]').value || '').trim();
        const nameEl = SETTINGS_PANEL.querySelector('[data-k="auth-name"]');
        const name = nameEl ? nameEl.value.trim() : '';
        if (!code) { settingsMsg = { text: 'Saisis le code reçu', err: true }; renderSettings('auth-code'); return; }
        if (!auth.registered && !name) { settingsMsg = { text: 'Choisis un pseudo', err: true }; renderSettings('auth-name'); return; }
        settingsMsg = { text: 'Vérification…', err: false };
        renderSettings('auth-verify');
        call('verifyLoginCode', auth.requestId, code, name);
    }
}

window.onAccount = function (json) {
    const p = typeof json === 'string' ? JSON.parse(json) : json;
    account = { state: 'ok', profile: p };
    if (!SETTINGS.classList.contains('hidden')) renderSettings();
};
window.onAccountError = function () {
    account = { state: 'error' };
    if (!SETTINGS.classList.contains('hidden')) renderSettings();
};
window.onAuthCode = function (json) {
    const r = typeof json === 'string' ? JSON.parse(json) : json;
    auth = Object.assign({}, auth, { step: 'code', requestId: r.requestId, registered: r.registered });
    settingsMsg = { text: r.registered ? 'Compte trouvé, code envoyé.' : 'Nouveau compte : choisis aussi un pseudo.', err: false };
    if (!SETTINGS.classList.contains('hidden')) renderSettings('auth-code');
};
window.onAuthDone = function () {
    auth = { step: 'email' };
    settingsMsg = { text: 'Connecté ✔', err: false };
    account = { state: 'loading' };
    if (!SETTINGS.classList.contains('hidden')) renderSettings('acc-store');
};
window.onAuthError = function (json) {
    const r = typeof json === 'string' ? JSON.parse(json) : json;
    if (auth.step === 'sending') auth.step = 'email';
    settingsMsg = { text: r.message || 'Erreur', err: true };
    if (!SETTINGS.classList.contains('hidden')) renderSettings();
};

// ------------------------------------------------------------ navigation

function headerMove(focused, dir) {
    // Les boutons masqués (ex. mode portable) sont sautés
    const items = HEADER_ITEMS.filter(el => el.getClientRects().length > 0);
    const i = items.indexOf(focused);
    const j = i + (dir === 'right' ? 1 : -1);
    if (j >= 0 && j < items.length) items[j].focus();
}

// Bouton QR de l'accueil : toujours visible, même après une association, pour pouvoir
// associer d'autres appareils (la TV accepte plusieurs portables ; chaque appui crée une
// nouvelle invitation). Annule le choix de la 2164 (bouton masqué tant qu'un portable était associé).
function updatePairButton() {
    if (!BTN_PAIR) return;
    BTN_PAIR.classList.remove('hidden-paired');
}

function onHeaderEnter(el) {
    if (el === SEARCH_BOX) startEditing();
    else if (el === BTN_FUN) { if (window.TvAbout) window.TvAbout.open(); else if (window.playGravitySplash) window.playGravitySplash(true); }
    else if (el === BTN_FILES) openHtmlFiles();
    else if (el === BTN_DISTRO) openHtmlManagement('apks');
    else if (el === BTN_INSTALLED) openHtmlManagement('apps');
    else if (el === BTN_PAIR) call('tvLinkShowQr');
    else if (el === BTN_SCOPE) openPicker('filters');
    else if (el === BTN_ADD) openPicker('rows');
    else if (el === BTN_SETTINGS) openSettings();
    else if (el === BTN_EXIT) exitApp();
}

function exitApp() {
    if (window.Android && typeof window.Android.exit === 'function') window.Android.exit();
}

function onRowIconKey(e, icon) {
    const row = icon.closest('.row');
    const key = row.dataset.key;

    if (movingKey === key) {
        if (e.key === 'ArrowUp') { e.preventDefault(); moveRow(-1); }
        else if (e.key === 'ArrowDown') { e.preventDefault(); moveRow(1); }
        else if (e.key === 'Enter' || e.key === 'Escape') { e.preventDefault(); if (!e.repeat) endMove(); }
        else if (e.key.startsWith('Arrow')) e.preventDefault();
        return;
    }

    if (e.key === 'Enter') {
        e.preventDefault();
        // Appui long : touche maintenue (répétitions) ou relâchée après le délai
        if (e.repeat) { clearTimeout(pressTimer); pressTimer = null; startMove(key); return; }
        clearTimeout(pressTimer);
        pressTimer = setTimeout(() => { pressTimer = null; startMove(key); }, LONG_PRESS_MS);
        return;
    }
    if (e.key === 'ArrowRight') { e.preventDefault(); const c = row.querySelector('.app-card'); if (c) focusCard(c); }
    else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
        e.preventDefault();
        const rows = Array.from(ROWS.querySelectorAll('.row'));
        const r = rows.indexOf(row) + (e.key === 'ArrowDown' ? 1 : -1);
        if (r >= 0 && r < rows.length) {
            rows[r].querySelector('.row-icon').focus({ preventScroll: true });
            rows[r].scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        } else if (r < 0) focusSearchBox();
    } else if (e.key === 'ArrowLeft') e.preventDefault();
}

// Portable : appui long = favori (carte) ou déplacement (icône de rangée), flèches cliquables
function setupTouch() {
    document.addEventListener('contextmenu', (e) => {
        const card = e.target.closest && e.target.closest('.app-card');
        const icon = e.target.closest && e.target.closest('.row-icon');
        if (card && card._app) { e.preventDefault(); TvFavorites.toggle(card._app); }
        else if (icon && !movingKey) { e.preventDefault(); startMove(icon.closest('.row').dataset.key); }
    });
    ROWS.addEventListener('click', (e) => {
        const arrow = e.target.closest('.row-arrow');
        if (arrow && movingKey) { e.stopPropagation(); moveRow(arrow.classList.contains('up') ? -1 : 1); return; }
        const icon = e.target.closest('.row-icon');
        if (icon && movingKey) endMove();
        else if (icon && icon.closest('.row').dataset.key === 'store') openStoreRow();
    });
    SEARCH_BOX.addEventListener('click', () => { if (document.activeElement !== SEARCH_INPUT) startEditing(); });
    document.getElementById('picker-close').addEventListener('click', closePicker);
}

function setupFocusManagement() {
    setupTouch();
    SEARCH_BOX.addEventListener('submit', (e) => { e.preventDefault(); submitSearch(); });
    HEADER_ITEMS.forEach(el => { if (el !== SEARCH_BOX) el.addEventListener('click', () => onHeaderEnter(el)); });
    updatePairButton();

    // Fin d'un appui court sur une icône de rangée : va à la 1re carte
    document.addEventListener('keyup', (e) => {
        if (e.key !== 'Enter' || !pressTimer) return;
        clearTimeout(pressTimer);
        pressTimer = null;
        const a = document.activeElement;
        if (a && a.classList.contains('row-icon')) {
            if (a.closest('.row').dataset.key === 'store' && openStoreRow()) return;
            const c = a.closest('.row').querySelector('.app-card');
            if (c) focusCard(c);
        }
    });

    document.addEventListener('keydown', (e) => {
        // Fiche app, store d'un auteur, visionneuse
        if (window.TvDetails && window.TvDetails.handleKey(e)) return;
        if (window.TvDetails && window.TvDetails.isOpen()) return;

        // Réglages
        if (!SETTINGS.classList.contains('hidden')) {
            const dir = TvNav.DIRS[e.key];
            if (dir) {
                if (TvNav.inputKeepsKey(e)) return;
                e.preventDefault();
                TvNav.move(SETTINGS_PANEL, dir);
            } else if (e.key === 'Escape') { e.preventDefault(); backFromSettings(); }
            else if (e.key === 'Enter') {
                const a = document.activeElement;
                if (a && a.tagName === 'INPUT') {
                    e.preventDefault();
                    const f = a.closest('form');
                    if (f) onSettingsSubmit(f.dataset.form);
                }
            }
            return;
        }

        // Fenêtre profil Store : champ ↔ bouton
        if (!STORE_EDITOR.classList.contains('hidden')) {
            const a = document.activeElement;
            if (e.key === 'Escape') { e.preventDefault(); closeStoreEditor(); }
            else if ((e.key === 'ArrowRight' || e.key === 'ArrowDown') && a === STORE_INPUT && !TvNav.inputKeepsKey(e)) { e.preventDefault(); STORE_SAVE.focus(); }
            else if ((e.key === 'ArrowLeft' || e.key === 'ArrowUp') && a === STORE_SAVE) { e.preventDefault(); STORE_INPUT.focus(); }
            else if (e.key === 'Enter' && a === STORE_SAVE) { e.preventDefault(); saveStore(); }
            else if (a !== STORE_INPUT && a !== STORE_SAVE) { STORE_INPUT.focus(); }
            return;
        }

        // Damier
        if (!PICKER.classList.contains('hidden')) {
            if (e.key.startsWith('Arrow')) { e.preventDefault(); pickerMove(e.key); }
            else if (e.key === 'Enter') {
                e.preventDefault();
                const a = document.activeElement;
                if (a && a.classList.contains('cell') && !e.repeat) toggleCell(Number(a.dataset.index));
            } else if (e.key === 'Escape') { e.preventDefault(); closePicker(); }
            return;
        }

        const focused = document.activeElement;

        // Icône de rangée (focus, appui long = déplacement)
        if (focused && focused.classList.contains('row-icon')) { onRowIconKey(e, focused); return; }

        // Saisie de recherche
        if (focused === SEARCH_INPUT) {
            if (e.key === 'Enter') { e.preventDefault(); submitSearch(); }
            else if (e.key === 'Escape') { e.preventDefault(); focusSearchBox(); }
            else if (e.key === 'ArrowDown') {
                e.preventDefault();
                SEARCH_INPUT.blur(); SEARCH_BOX.classList.remove('editing');
                focusCard(firstCard());
            }
            return;
        }

        // En-tête
        if (HEADER_ITEMS.includes(focused)) {
            if (e.key === 'Enter') { e.preventDefault(); onHeaderEnter(focused); }
            else if (e.key === 'ArrowRight') { e.preventDefault(); headerMove(focused, 'right'); }
            else if (e.key === 'ArrowLeft') { e.preventDefault(); headerMove(focused, 'left'); }
            else if (e.key === 'ArrowDown') { e.preventDefault(); const c = firstCard(); c ? focusCard(c) : (ROWS.querySelector('.row-icon') || BTN_ADD).focus(); }
            else if (e.key.startsWith('Arrow')) e.preventDefault();
            return;
        }

        // Rien de sélectionné : une flèche reprend le focus
        if (!focused || !focused.classList.contains('app-card')) {
            if (e.key.startsWith('Arrow')) {
                e.preventDefault();
                const c = firstCard();
                c ? focusCard(c) : BTN_ADD.focus();
            }
            return;
        }

        // Cartes
        const box = focused.parentElement;
        const cards = Array.from(box.querySelectorAll('.app-card'));
        const idx = cards.indexOf(focused);

        // Mosaïque (une seule rubrique) : flèches haut/bas = ligne précédente/suivante, même colonne.
        if (ROWS.classList.contains('single') && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
            e.preventDefault();
            const r = focused.getBoundingClientRect();
            const down = e.key === 'ArrowDown';
            let best = null, bestD = Infinity;
            cards.forEach(c => {
                if (c === focused) return;
                const b = c.getBoundingClientRect();
                if (down ? b.top <= r.top + 8 : b.top >= r.top - 8) return;
                const d = Math.abs(b.top - r.top) * 1000 + Math.abs(b.left - r.left);
                if (d < bestD) { bestD = d; best = c; }
            });
            if (best) { focusCard(best); best.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }
            else if (!down) focusSearchBox();
            return;
        }
        if (ROWS.classList.contains('single') && e.key === 'ArrowLeft' && idx === 0) { e.preventDefault(); return; }

        if (e.key === 'ArrowRight') { e.preventDefault(); focusCard(cards[idx + 1]); }
        else if (e.key === 'ArrowLeft') {
            e.preventDefault();
            if (idx > 0) focusCard(cards[idx - 1]);
            else focused.closest('.row').querySelector('.row-icon').focus({ preventScroll: true });
        } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            e.preventDefault();
            const rows = Array.from(ROWS.querySelectorAll('.row'));
            const r = rows.indexOf(focused.closest('.row'));
            const step = e.key === 'ArrowDown' ? 1 : -1;
            for (let i = r + step; i >= 0 && i < rows.length; i += step) {
                const target = Array.from(rows[i].querySelectorAll('.app-card'));
                if (target.length) {
                    // garde la même position horizontale à l'écran
                    const x = focused.getBoundingClientRect().left;
                    let best = target[0], bestD = Infinity;
                    target.forEach(t => { const d = Math.abs(t.getBoundingClientRect().left - x); if (d < bestD) { bestD = d; best = t; } });
                    focusCard(best);
                    best.closest('.row').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                    return;
                }
            }
            if (step < 0) focusSearchBox();
        }
    });
}

// Appui long sur OK (détecté côté Android) : déplacer une rangée ou mettre une app en favori.
window.onTvLongPress = function () {
    const a = document.activeElement;
    if (!a) return;
    if (a.classList.contains('row-icon') && !movingKey) {
        startMove(a.closest('.row').dataset.key);
    } else if (a.classList.contains('app-card') && a._app) {
        const row = a.closest('.row');
        TvFavorites.toggle(a._app);
        // la sélection reste sur la même carte (ou sa remplaçante dans la même rangée)
        const same = document.body.contains(a) ? a
            : row && row.querySelector(`.app-card[data-id="${CSS.escape(String(a._app.id))}"]`);
        const target = same || (row && row.querySelector('.app-card')) || firstCard();
        if (target) target.focus({ preventScroll: true });
    }
};

// Touche Retour (appelée par Android). Renvoie true si géré ici.
let pairTimer = null;
window.onPaired = function (json) {
    const o = typeof json === 'string' ? JSON.parse(json) : json;
    PAIR_MODAL.classList.add('hidden');
    STATUS.textContent = `Portable associé : ${o.device}`;
    // ATV (vraie TV, 24/11) : la liste « Appareils associés » restait sur « — » tant que les
    // réglages n'étaient pas rouverts ; on la redessine dès que l'association est acceptée.
    if (!SETTINGS.classList.contains('hidden')) renderSettings();
    updatePairButton();
};
// Un portable associé envoie une app : la fiche s'ouvre (et l'installation démarre si demandé)
window.onRemoteOpen = function (json) {
    const o = typeof json === 'string' ? JSON.parse(json) : json;
    PAIR_MODAL.classList.add('hidden');
    if (!PICKER.classList.contains('hidden')) closePicker();
    if (!SETTINGS.classList.contains('hidden')) closeSettings();
    if (!STORE_EDITOR.classList.contains('hidden')) closeStoreEditor();
    window.TvDetails.open(o.id, null);
    STATUS.textContent = o.install ? `Installation demandée par ${o.device}` : `Envoyé par ${o.device}`;
};

// Tuile d'une chaîne de l'écran d'accueil Android TV : ouvre directement la fiche de l'appli.
window.onChannelOpen = function (json) {
    const o = typeof json === 'string' ? JSON.parse(json) : json;
    PAIR_MODAL.classList.add('hidden');
    if (!PICKER.classList.contains('hidden')) closePicker();
    if (!SETTINGS.classList.contains('hidden')) closeSettings();
    if (!STORE_EDITOR.classList.contains('hidden')) closeStoreEditor();
    window.TvDetails.open(o.id, null);
};

// Retour (Gonzo 24/11) : depuis n'importe quel écran, retour direct à l'accueil.
// Déjà sur l'accueil : renvoie false et Android gère le double appui pour quitter.
window.onTvBack = function () {
    if (PinPad.isOpen()) { PinPad.cancel(); return true; }
    if (window.TvAbout && window.TvAbout.close()) return true;
    let moved = false;
    if (!PAIR_MODAL.classList.contains('hidden')) { PAIR_MODAL.classList.add('hidden'); moved = true; }
    if (window.TvDetails && window.TvDetails.closeAll && window.TvDetails.closeAll()) moved = true;
    if (endMove()) moved = true;
    if (!SETTINGS.classList.contains('hidden')) { backFromSettings(); return true; }
    if (!STORE_EDITOR.classList.contains('hidden')) { closeStoreEditor(); moved = true; }
    if (!PICKER.classList.contains('hidden')) { closePicker(); moved = true; }
    if (closeSearch()) moved = true;
    const focused = document.activeElement;
    if (focused === SEARCH_INPUT) { SEARCH_INPUT.blur(); moved = true; }
    const c = firstCard();
    const atHome = !focused || focused === document.body || focused === c || HEADER_ITEMS.includes(focused);
    if (!moved && atHome) return false;
    ROWS.scrollTop = 0;
    c ? focusCard(c) : focusSearchBox();
    return true;
};

// ------------------------------------------------------------ appels Android

window.onCategories = function (json) {
    try {
        const list = typeof json === 'string' ? JSON.parse(json) : json;
        categories = (list || []).map(c => ({ id: Number(c.id), name: c.name, icon: c.icon }));
    } catch (e) { categories = []; }
    ROWS.querySelectorAll('.row').forEach(row => {
        const ic = iconFor(row.dataset.key);
        const holder = row.querySelector('.row-icon');
        holder.title = ic.name;
        const svg = holder.querySelector('.icon-svg');
        svg.className = 'icon-svg ' + ic.cls;
        svg.innerHTML = ic.html;
    });
    updateScopeBadge();
    if (!PICKER.classList.contains('hidden') && STORE_EDITOR.classList.contains('hidden')) {
        const a = document.activeElement;
        renderPicker(a && a.dataset.index ? Number(a.dataset.index) : 0);
    }
};

window.loadTvAppsJson = function (json) {
    try {
        const o = typeof json === 'string' ? JSON.parse(json) : json;
        if (o.key.indexOf('author:') === 0) { if (window.TvAuthor) window.TvAuthor.onApps(o.key, o.apps || []); return; }
        rowData[o.key] = o.apps || [];
        rowLoading[o.key] = false;
        fillRow(o.key);
        updateFilterRows();
        updateStatus();
        requestLanguages();
    } catch (e) {
        console.error('Failed to parse apps', e);
    }
};

// ATV (Gonzo 25/11) : cause de l'échec affichée dans la rangée + nouvel essai automatique.
window.onCategoryError = function (key, reason) {
    if (key.indexOf('author:') === 0) { if (window.TvAuthor) window.TvAuthor.onError(key); return; }
    rowLoading[key] = false;
    rowError[key] = String(reason || '').replace(/[^A-Za-z0-9_]/g, '').slice(0, 40);
    rowRetries[key] = rowRetries[key] || 0;
    if (rowData[key] === undefined) rowData[key] = null;
    fillRow(key);
    updateFilterRows();
    if (rowRetries[key] < ROW_MAX_RETRIES) {
        const attempt = ++rowRetries[key];
        setTimeout(() => {
            if (rowData[key] !== null) return;
            rowData[key] = undefined;
            fillRow(key);
            ensureLoaded(key);
        }, 4000 * attempt);
    }
};

window.onSearchResults = function (json) {
    try {
        const apps = typeof json === 'string' ? JSON.parse(json) : json;
        const first = searchRaw === undefined;
        searchRaw = apps || [];
        applySearchFilter();
        fillRow('search');
        requestLanguages();
        const row = rowEl('search');
        const card = row && row.querySelector('.app-card');
        if (first && card && !overlayOpen()) focusCard(card);
        updateStatus();
    } catch (e) {
        searchRaw = null;
        rowData.search = null;
        fillRow('search');
    }
};

window.onSearchError = function () {
    searchRaw = null;
    rowData.search = null;
    fillRow('search');
};

window.onDownloadStarted = function (json) {
    let name = json;
    try { const o = JSON.parse(json); name = o.name || o.id; } catch (e) { /* texte brut */ }
    STATUS.textContent = `Téléchargement lancé : ${name} — installation automatique à la fin`;
};

// Les cartes sont réutilisées dans la fiche et le store d'un auteur
window.TvCards = { create: createAppCard };

function start() {
    applySkin();
    // Gonzo 02/12 : canal de la version installée encore inconnu (1er lancement, mémoire vidée) :
    // on le demande à GitHub tout de suite ; window.onInstalledChannel réapplique les couleurs.
    if (!installedChannel()) call('aboutResolveInstalled');
    applyCardScale();
    setupFocusManagement();
    buildRows();
    call('loadCategories');
    showAppLock();
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
else start();

// ------------------------------------------------------------ clavier à l'écran
// ATV (Gonzo 25/11) : un clavier personnalisé occupe la moitié basse de l'écran sans
// redimensionner la page. Dès qu'un champ de saisie prend le focus, le champ ET son bouton
// (son formulaire / sa ligne) sont amenés dans la moitié haute : défilement du panneau
// (avec une marge basse ajoutée pour pouvoir défiler assez), sinon translation de la boîte.
(function keyboardLift() {
    const TOP = 0.08;     // haut visé : 8 % de la hauteur de l'écran
    const LIMIT = 0.48;   // le bas du bloc doit rester au-dessus de 48 %
    let lifted = null;    // {scroller, box}
    let dropTimer = null;

    function isField(el) {
        return el && (el.tagName === 'TEXTAREA' ||
            (el.tagName === 'INPUT' && !['button', 'submit', 'checkbox', 'radio', 'range'].includes(el.type)));
    }
    function scrollerOf(el) {
        for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
            const oy = getComputedStyle(p).overflowY;
            if (oy === 'auto' || oy === 'scroll') return p;
        }
        return null;
    }
    function boxOf(el) {
        return el.closest('.settings-panel, .modal-box') || null;
    }
    function drop() {
        if (!lifted) return;
        if (lifted.scroller) lifted.scroller.classList.remove('kb-lift');
        if (lifted.box) lifted.box.style.transform = '';
        lifted = null;
    }
    function lift(el) {
        clearTimeout(dropTimer);
        const block = el.closest('form, .set-row, .modal-row') || el;
        const h = window.innerHeight || document.documentElement.clientHeight;
        const scroller = scrollerOf(el);
        const box = boxOf(el);
        if (lifted && (lifted.scroller !== scroller || lifted.box !== box)) drop();
        lifted = { scroller, box };
        if (scroller) {
            scroller.classList.add('kb-lift');
            const r = block.getBoundingClientRect();
            scroller.scrollTop += r.top - h * TOP;
        }
        // Panneau trop court ou sans défilement : on remonte la boîte elle-même.
        const r2 = block.getBoundingClientRect();
        if (box && r2.bottom > h * LIMIT) {
            const cur = new DOMMatrixReadOnly(getComputedStyle(box).transform).m42 || 0;
            box.style.transform = `translateY(${Math.round(cur - (r2.top - h * TOP))}px)`;
        }
    }
    document.addEventListener('focusin', e => {
        const el = e.target;
        if (!isField(el)) {
            // Focus sur le bouton du même bloc (« Recevoir le code ») : garder la position.
            if (lifted && el && el.closest && el.closest('form, .set-row, .modal-row') &&
                el.closest('form, .set-row, .modal-row').querySelector('input, textarea')) return;
            dropTimer = setTimeout(drop, 150);
            return;
        }
        if (el.id === 'search-input') return; // déjà tout en haut
        lift(el);
        // Le clavier et le re-rendu des Paramètres arrivent après le focus : on recale.
        setTimeout(() => { if (document.activeElement === el) lift(el); }, 350);
    });
    document.addEventListener('focusout', () => {
        dropTimer = setTimeout(() => { if (!isField(document.activeElement)) drop(); }, 250);
    });
})();

/* Gonzo 30/11 : appareils du réseau domestique, partagés par le gestionnaire de fichiers
   et « Envoyer vers… ». '' = cette TV (ou box) ; les autres sont les appareils associés. */
const TV_DEVICE_ICONS = { tv: '📺', box: '🎛️', phone: '📱', tablet: '📲' };
function tvDeviceIcon(kind) { return TV_DEVICE_ICONS[kind] || '📺'; }
function tvDeviceList() {
    let d = {}; try { d = JSON.parse(call('filesDevices') || '{}'); } catch (e) { d = {}; }
    const local = Object.assign({ id: '', name: 'TV', kind: 'tv' }, d.local || {}, { id: '' });
    return [local].concat(Array.isArray(d.devices) ? d.devices.filter(x => x && x.id) : []);
}
// Don via Stripe : lien de paiement Stripe (Payment Link). Gonzo fournira l'adresse définitive.
const DONATE_URL = 'https://donate.stripe.com/6oUdR98vv7wy35egKNao800';

// Fenêtre « Soutenir » : QR code à scanner avec le téléphone (page Stripe) + adresse en clair.
// Le QR est dessiné par ZXing côté Android (déjà embarqué, aucun appel réseau).
function openDonation() {
    const ov = tvOverlay('Soutenir Appteka TV');
    ov.box.classList.add('donate-box');
    ov.note('Scanne ce QR code avec ton téléphone pour faire un don sécurisé par Stripe.');
    const svg = call('qrSvg', DONATE_URL);
    const qr = document.createElement('div');
    qr.className = 'donate-qr';
    if (svg && svg.indexOf('<svg') === 0) qr.innerHTML = svg;   // SVG produit par notre code natif
    else { qr.classList.add('donate-qr-none'); qr.textContent = window.TvI18n ? window.TvI18n.t('QR code indisponible sur cet appareil.') : 'QR code indisponible sur cet appareil.'; }
    ov.box.appendChild(qr);
    ov.note('Ou tape cette adresse :');
    const url = document.createElement('div');
    url.className = 'donate-url';
    url.setAttribute('data-no-i18n', '');
    url.textContent = DONATE_URL;
    ov.box.appendChild(url);
    const close = ov.button('Fermer', () => ov.close());
    close.style.textAlign = 'center';
    ov.focus(close);
}

const tvOverlays = [];
// Fenêtre modale à la télécommande, au-dessus de tout panneau (touches captées sur window).
function tvOverlay(title, onclose) {
    const tr = x => typeof window.TvI18n?.t === 'function' ? window.TvI18n.t(x) : x;
    const ov = document.createElement('div');
    ov.className = 'tv-ov';
    ov.style.cssText = 'position:fixed;inset:0;z-index:10050;background:#000a;display:grid;place-items:center;';
    const box = document.createElement('div');
    box.className = 'glass';
    box.style.cssText = 'background:var(--bg,#202328);padding:20px;display:grid;gap:8px;min-width:380px;max-width:80vw;max-height:80vh;overflow:auto;box-sizing:border-box;';
    ov.appendChild(box); document.body.appendChild(ov);
    const before = document.activeElement, oldBack = window.onTvBack, oldLong = window.onTvLongPress;
    const api = {
        closed: false,
        box,
        clear() { box.textContent = ''; const h = document.createElement('h3'); h.textContent = tr(title); h.style.margin = '0 0 8px'; box.appendChild(h); },
        note(text) { const p = document.createElement('p'); p.textContent = tr(text); p.style.margin = '4px 0'; box.appendChild(p); return p; },
        button(label, fn, disabled = false) { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn focusable'; b.textContent = label; b.disabled = disabled; b.style.textAlign = 'left'; b.onclick = fn; box.appendChild(b); return b; },
        buttons() { return Array.from(box.querySelectorAll('button:not(:disabled)')); },
        focus(b) { (b || api.buttons()[0])?.focus(); },
        close() {
            if (api.closed) return; api.closed = true;
            ov.remove(); window.removeEventListener('keydown', keys, true);
            const i = tvOverlays.indexOf(api); if (i >= 0) tvOverlays.splice(i, 1);
            window.onTvBack = oldBack; window.onTvLongPress = oldLong;
            if (before && document.contains(before)) before.focus();
            if (onclose) onclose();
        },
    };
    function keys(e) {
        if (tvOverlays[tvOverlays.length - 1] !== api) return;
        if (!['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Enter', 'Escape', 'Backspace'].includes(e.key)) return;
        e.preventDefault(); e.stopImmediatePropagation();
        if (e.key === 'Escape' || e.key === 'Backspace') { api.close(); return; }
        const bs = api.buttons(), i = bs.indexOf(document.activeElement);
        if (e.key === 'Enter') { if (i >= 0) bs[i].click(); return; }
        if (i < 0) { bs[0]?.focus(); return; }
        if (e.key === 'ArrowUp' && i > 0) bs[i - 1].focus();
        if (e.key === 'ArrowDown' && i < bs.length - 1) bs[i + 1].focus();
    }
    tvOverlays.push(api);
    window.addEventListener('keydown', keys, true);
    window.onTvBack = () => { if (tvOverlays[tvOverlays.length - 1] === api) api.close(); return true; };
    window.onTvLongPress = () => {};
    api.clear();
    return api;
}
// « Rechercher des appareils » : scan du Wi-Fi, un appui = associer (OK ou code sur l'autre appareil).
// On peut en associer plusieurs à la suite ; onAdded(appareil) à chaque réussite.
function openDeviceScan(onAdded, onclose) {
    const ov = tvOverlay('Rechercher des appareils', () => { window.onFilesScanResult = null; window.onFilesDeviceAdded = () => { if (typeof window.tvDevicesChanged === 'function') window.tvDevicesChanged(); }; if (onclose) onclose(); });
    let waiting = null;
    function scan() {
        ov.clear(); ov.note('Recherche sur le Wi-Fi…');
        ov.button('Annuler', () => ov.close()); ov.focus();
        call('filesScan');
    }
    window.onFilesScanResult = raw => {
        if (ov.closed) return;
        let data; try { data = JSON.parse(raw); } catch (e) { data = { ok: false }; }
        ov.clear();
        const found = data.ok ? (data.found || []) : [];
        if (!found.length) ov.note(data.ok ? 'Aucun appareil trouvé. Appteka doit être ouvert sur l’autre appareil, avec « Piloter cet appareil à distance » activé.' : 'Recherche impossible');
        else ov.note('Choisis un ou plusieurs appareils à connecter :');
        // Gonzo 01/12 : aide au diagnostic (l'autre appareil doit être sur le même réseau).
        if (!found.length && data.self) { const ip = ov.note(''); ip.textContent = 'IP TV : ' + data.self; ip.setAttribute('data-no-i18n', ''); ip.style.opacity = '0.7'; }
        found.forEach(d => {
            const b = ov.button((d.id ? '✓ ' : '＋ ') + d.name, () => {
                waiting = b; b.textContent = '⏳ ' + d.name; b.dataset.name = d.name;
                call('filesConnect', d.host, String(d.port));
            });
            b.setAttribute('data-no-i18n', '');
        });
        ov.button('Rechercher à nouveau', scan);
        ov.button('Terminé', () => ov.close());
        ov.focus();
    };
    window.onFilesDeviceAdded = raw => {
        let d; try { d = JSON.parse(raw); } catch (e) { return; }
        if (!d || !d.ok) return;
        if (waiting && !ov.closed) { waiting.textContent = '✓ ' + (d.name || waiting.dataset.name || ''); waiting.focus(); }
        waiting = null;
        if (onAdded) onAdded(d);
    };
    scan();
    return ov;
}
// « Envoyer vers… » : choisir l'appareil destinataire, ou en chercher d'autres sur le Wi-Fi.
function openDevicePicker(exclude, onPick, onclose) {
    let picked = null;
    const ov = tvOverlay('Envoyer vers…', () => { if (picked) onPick(picked); else if (onclose) onclose(); });
    function fill() {
        ov.clear();
        const list = tvDeviceList().filter(d => d.id !== exclude);
        if (!list.length) ov.note('Aucun appareil associé');
        list.forEach(d => { const b = ov.button(tvDeviceIcon(d.kind) + ' ' + d.name, () => { picked = d; ov.close(); }); b.setAttribute('data-no-i18n', ''); });
        ov.button('🔍 ' + (window.TvI18n?.t ? window.TvI18n.t('Rechercher des appareils') : 'Rechercher des appareils'), () => openDeviceScan(null, () => { if (!ov.closed) { fill(); } }));
        ov.button('Annuler', () => ov.close());
        ov.focus();
    }
    fill();
    return ov;
}

/* Local TV file manager. Native backend validates all paths. */
function openHtmlFiles() {
    if(document.getElementById('html-files'))return;
    const panel=document.createElement('section');panel.id='html-files';panel.className='glass';
    panel.style.cssText='position:fixed;inset:0;z-index:9999;overflow:auto;padding:24px;box-sizing:border-box;background:var(--bg,#17191c);';
    document.body.appendChild(panel);
    const oldBack=window.onTvBack,oldLong=window.onTvLongPress;
    let path='',parent=null,roots=[],entries=[],clipboard=[],mode='copy',busy=false,pending='',writable=false,error='',focusKey='',menu=null;
    // Gonzo 30/11 : appareil exploré ('' = cette TV) et appareil d'où vient le presse-papiers.
    let device='',devices=tvDeviceList(),clipDevice='',clipSizes=[],access='';
    const tr=x=>typeof window.TvI18n?.t==='function'?window.TvI18n.t(x):x;
    function close(){panel.remove();window.onTvBack=oldBack;window.onTvLongPress=oldLong;window.onLocalFilesResult=null;window.tvDevicesChanged=null;document.removeEventListener('keydown',keys,true);window.removeEventListener('focus',refresh);BTN_FILES.focus();}
    function hideMenu(){if(menu){menu.remove();menu=null;const b=tiles().find(b=>b.dataset.key===focusKey);if(b)b.focus();}}
    function back(){if(menu){hideMenu();return;}if(busy)return;if(path){focusKey=path;if(parent&&!roots.some(r=>r.path===path))request('list',{path:parent});else{path='';entries=[];draw();}}else close();}
    window.onTvBack=()=>{back();return true;};
    // Cette TV : ordres identiques à avant ; autre appareil : champ `device` en plus.
    function request(op,args={}){if(busy)return;hideMenu();busy=true;pending=op;error='';draw();call('localFilesRequest',JSON.stringify(Object.assign({op},device?{device}:{},args)));}
    function refresh(){if(!busy&&!roots.length)request('access');}
    window.addEventListener('focus',refresh);
    function deviceName(id){return (devices.find(d=>d.id===id)||{}).name||'';}
    function selectDevice(id){if(busy)return;if(id===device&&roots.length){focusKey='';const b=tiles()[0];if(b)b.focus();return;}device=id;path='';parent=null;roots=[];entries=[];writable=false;access='';focusKey='dev:'+id;request('access');}
    window.tvDevicesChanged=()=>{devices=tvDeviceList();if(!busy&&!menu)draw();};
    function scanDevices(){if(busy||menu)return;focusKey='dev:scan';openDeviceScan(()=>window.tvDevicesChanged&&window.tvDevicesChanged(),()=>{devices=tvDeviceList();if(!busy)draw();});}
    function paste(dest){
        if(clipDevice===device)request(mode,{paths:clipboard,path:dest});
        else request('transfer',{from:clipDevice,to:device,paths:clipboard,sizes:clipSizes,path:dest,move:mode==='move'});
    }
    function sendTo(full,file){
        if(busy||menu)return;
        openDevicePicker(device,d=>request('send',{path:full,to:d.id,size:file.size||0}),()=>{const b=tiles().find(b=>b.dataset.key===focusKey);if(b)b.focus();});
    }
    function button(label,fn,host,disabled=false){const b=document.createElement('button');b.type='button';b.className='btn focusable';b.textContent=tr(label);b.disabled=disabled;b.onclick=fn;host.appendChild(b);return b;}
    function tiles(){return Array.from(panel.querySelectorAll('.file-tile:not(:disabled)'));}
    function chips(){return Array.from(panel.querySelectorAll('.dev-chip:not(:disabled)'));}
    function context(item){
        if(busy||menu)return;
        focusKey=item.key;menu=document.createElement('div');menu.style.cssText='position:fixed;inset:0;z-index:2;background:#0009;display:grid;place-items:center;';
        const list=document.createElement('div');list.className='glass';list.style.cssText='background:var(--bg,#202328);padding:20px;display:grid;gap:8px;min-width:300px;';menu.appendChild(list);panel.appendChild(menu);
        const action=(label,fn,disabled=false)=>button(label,()=>{hideMenu();fn();},list,disabled);
        const file=item.entry,full=item.key;
        action('Copier',()=>{clipboard=[full];clipDevice=device;clipSizes=[file.size||0];mode='copy';draw();},!file);
        action('Couper',()=>{clipboard=[full];clipDevice=device;clipSizes=[file.size||0];mode='move';draw();},!file||!writable);
        action('Coller',()=>paste(file?.dir?full:path),!clipboard.length||!writable);
        action('Renommer',()=>{const name=prompt(tr('Nouveau nom'),file.name);if(name?.trim())request('rename',{path:full,name:name.trim()});},!file||!writable);
        action('Supprimer',()=>{if(confirm(tr('Supprimer définitivement cet élément ?')))request('delete',{paths:[full]});},!file||!writable);
        action('Envoyer vers…',()=>sendTo(full,file),!file||file.dir);
        action('Nouveau dossier',()=>{const name=prompt(tr('Nom du dossier'));if(name?.trim())request('mkdir',{path,name:name.trim()});},!path||!writable);
        if(file&&!file.dir&&full.toLowerCase().endsWith('.apk'))action('Installer APK',()=>request('install',{path:full}));
        list.querySelector('button:not(:disabled)')?.focus();
    }
    function draw(){
        panel.textContent='';
        const h=document.createElement('h2');h.textContent=tr('Fichiers');panel.appendChild(h);
        // Première ligne : cette TV (par défaut), les appareils associés, puis la recherche Wi-Fi.
        const row=document.createElement('div');row.className='dev-row';row.style.cssText='display:flex;flex-wrap:wrap;gap:12px;margin:0 0 12px;';panel.appendChild(row);
        devices.forEach(d=>{const b=button('',()=>selectDevice(d.id),row,busy);b.classList.add('dev-chip');b.dataset.key='dev:'+d.id;b.setAttribute('data-no-i18n','');
            b.textContent=(d.id===device?'✓ ':'')+tvDeviceIcon(d.kind)+' '+d.name;if(d.id===device){b.classList.add('on');b.setAttribute('aria-current','true');}b.onfocus=()=>{focusKey='dev:'+d.id;};});
        const sb=button('🔍 '+tr('Rechercher des appareils'),scanDevices,row,busy);sb.classList.add('dev-chip');sb.dataset.key='dev:scan';sb.onfocus=()=>{focusKey='dev:scan';};
        const p=document.createElement('p');p.textContent=path||tr('Stockages');panel.appendChild(p);
        if(clipboard.length){const c=document.createElement('p');c.textContent=tr(mode==='move'?'Couper':'Copier')+' : '+clipboard[0].split('/').pop()+(clipDevice!==device?' ('+deviceName(clipDevice)+')':'');panel.appendChild(c);}
        if(error){const e=document.createElement('p');e.textContent=error;panel.appendChild(e);}
        if(busy){p.textContent=tr(pending==='transfer'||pending==='send'?'Transfert…':'Chargement…');return;}
        const grid=document.createElement('div');grid.style.cssText='display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:16px;';panel.appendChild(grid);
        function tile(label,key,icon,fn,item){const b=button('',fn,grid);b.classList.add('file-tile');b.dataset.key=key;b.style.cssText='min-width:0;height:110px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;';const symbol=document.createElement('span');symbol.textContent=icon;symbol.style.fontSize='32px';const name=document.createElement('span');name.textContent=label;name.style.cssText='max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;';b.append(symbol,name);b.onfocus=()=>{focusKey=key;};b.oncontextmenu=e=>{e.preventDefault();context(item);};b.fileItem=item;}
        if(!roots.length){
            if(device){tile(tr('Réessayer'),'refresh','↻',()=>request('access'),{key:'refresh'});}
            else{tile(tr('Autoriser'),'permission','🔐',()=>call('localFilesPermission'),{key:'permission'});tile(tr('Actualiser'),'refresh','↻',()=>request('access'),{key:'refresh'});}
        }
        else if(!path){roots.forEach(root=>tile(root.label,root.path,'💾',()=>{focusKey='';request('list',{path:root.path});},{key:root.path}));}
        else {
            const sorted=entries.slice().sort((a,b)=>Number(b.dir)-Number(a.dir)||a.name.localeCompare(b.name));
            sorted.forEach(e=>{const full=path.replace(/\/$/,'')+'/'+e.name;const item={key:full,entry:e};tile(e.name,full,e.dir?'📁':'📄',()=>{if(e.dir){focusKey='';request('list',{path:full});}else if(full.toLowerCase().endsWith('.apk'))request('install',{path:full});else context(item);},item);});
            if(!sorted.length)tile(tr('Dossier vide'),path,'📁',()=>context({key:path}),{key:path});
        }
        if(focusKey.startsWith('dev:')){const c=chips().find(b=>b.dataset.key===focusKey);if(c){c.focus();return;}}
        const bs=tiles();(bs.find(b=>b.dataset.key===focusKey)||bs[0]||chips()[0])?.focus();
    }
    window.onTvLongPress=()=>{const b=document.activeElement;if(panel.contains(b)&&b.fileItem)context(b.fileItem);};
    function keys(e){
        if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Enter','Escape','Backspace'].includes(e.key))return;
        e.preventDefault();e.stopImmediatePropagation();
        if(e.key==='Escape'||e.key==='Backspace'){back();return;}
        if(!menu){
            const cs=chips(),c=cs.indexOf(document.activeElement);
            if(c>=0){
                if(e.key==='Enter'){cs[c].click();return;}
                if(e.key==='ArrowLeft'&&c>0)cs[c-1].focus();
                if(e.key==='ArrowRight'&&c<cs.length-1)cs[c+1].focus();
                if(e.key==='ArrowDown'){const t=tiles()[0];if(t){t.focus();panel.scrollTop=0;}}
                return;
            }
        }
        const bs=menu?Array.from(menu.querySelectorAll('button:not(:disabled)')):tiles(),i=bs.indexOf(document.activeElement);
        if(e.key==='Enter'){if(i>=0)bs[i].click();return;}
        if(i<0){(bs[0]||(!menu&&chips()[0]))?.focus();return;}
        let n=i;
        if(menu){if(e.key==='ArrowUp')n=i-1;if(e.key==='ArrowDown')n=i+1;}
        else{
            if(e.key==='ArrowLeft'&&i%5>0)n=i-1;if(e.key==='ArrowRight'&&i%5<4)n=i+1;if(e.key==='ArrowDown')n=i+5;
            if(e.key==='ArrowUp'){if(i<5){const cs=chips();(cs.find(b=>b.dataset.key==='dev:'+device)||cs[0])?.focus();panel.scrollTop=0;return;}n=i-5;}
        }
        if(n>=0&&n<bs.length)bs[n].focus();
    }
    document.addEventListener('keydown',keys,true);
    const FILE_ERRORS={no_associated_device:'Aucun appareil associé',remote_storage:'Stockage distant indisponible',unreachable:'Appareil injoignable : Appteka doit être ouvert dessus, sur le même Wi-Fi',
        fs_refused:'Accès aux fichiers refusé sur l’appareil',fs_forbidden:'Accès aux fichiers refusé sur l’appareil',fs_storage:'Autorise l’accès au stockage sur l’appareil puis réessaie',
        unauthorized:'Cet appareil a oublié la TV : reconnecte-le avec « Rechercher des appareils »',dir_transfer:'Les dossiers ne passent pas d’un appareil à l’autre : copie les fichiers',
        storage:'Espace insuffisant',read_only:'Dossier en lecture seule',too_big:'Fichier trop volumineux'};
    window.onLocalFilesResult=raw=>{let data;try{data=JSON.parse(raw);}catch(e){data={ok:false,error:'files_error'};}busy=false;
        if(pending==='access'){access=data.access||'';roots=data.access==='full'?(data.roots||[]):[];const primary=roots.find(r=>String(r.path).replace(/\/$/,'')==='/storage/emulated/0');if(primary&&!path){if(!focusKey.startsWith('dev:'))focusKey='';request('list',{path:primary.path});return;}}
        else if(pending==='list'&&data.ok){path=data.path;parent=data.parent||null;entries=data.entries||[];writable=!!data.writable;}
        else if(pending==='copy'||pending==='move'||pending==='transfer'){if(data.ok)clipboard=[];else if(Array.isArray(data.failedPaths)){const keep=data.failedPaths;clipSizes=clipboard.map((c,i)=>keep.includes(c)?clipSizes[i]:null).filter(x=>x!==null);clipboard=clipboard.filter(c=>keep.includes(c));}if(data.ok){request('list',{path});return;}}
        if(['mkdir','rename','delete'].includes(pending)&&data.ok){request('list',{path});return;}
        if(pending==='send'&&data.ok)error=tr('Fichier envoyé')+' : '+data.sentTo;
        if(pending==='access'&&data.ok!==false&&device&&!roots.length)error=tr(FILE_ERRORS.fs_storage);
        if(data.ok===false)error=FILE_ERRORS[data.error]?tr(FILE_ERRORS[data.error]):String(data.error||'files_error');
        // Transfert partiel : relister la destination pour voir ce qui est arrivé.
        if(pending==='transfer'&&data.ok===false&&data.count>0&&path){const msg=error;request('list',{path});error=msg;return;}
        draw();
    };
    request('access');
}

function openHtmlManagement(kind) {
    if(kind==='apps'){openInstalledApps();return;}
    if(kind==='apks'){openApkMosaic(kind);return;}
    if(document.getElementById('html-management'))return;
    const panel=document.createElement('section');
    panel.id='html-management';panel.className='settings-panel glass';
    panel.style.cssText='position:fixed;inset:5%;z-index:9999;overflow:auto;padding:24px;';
    document.body.appendChild(panel);
    const oldBack=window.onTvBack, origin=kind==='apps'?BTN_INSTALLED:BTN_DISTRO;
    let items=[],selected=null,busy=false,error='',pending='';
    const tr=x=>window.TvI18n&&typeof window.TvI18n.t==='function'?window.TvI18n.t(x):x;
    function close(){panel.remove();window.onTvBack=oldBack;window.onLocalManagementResult=null;document.removeEventListener('keydown',keys,true);window.removeEventListener('focus',refresh);origin.focus();}
    window.onTvBack=function(){close();return true;};
    function request(op,id=''){if(busy)return;busy=true;pending=op;error='';draw();call('localManagementRequest',JSON.stringify({op,id}));}
    function refresh(){request(kind);}
    function button(label,fn,disabled=false){const b=document.createElement('button');b.type='button';b.className='btn focusable';b.textContent=tr(label);b.disabled=disabled;b.onclick=fn;b.style.margin='4px';panel.appendChild(b);return b;}
    function draw(){
        panel.textContent='';
        const h=document.createElement('h2');h.textContent=tr(kind==='apps'?'Applications installées':'Gestion des APK');panel.appendChild(h);
        button('Actualiser',refresh,busy);
        if(busy){const p=document.createElement('p');p.textContent=tr('Chargement…');panel.appendChild(p);return;}
        if(error){const p=document.createElement('p');p.textContent=tr(error);panel.appendChild(p);}
        if(kind==='apps'){
            button('Ouvrir',()=>request('launch',selected.id),!selected);
            button('Informations',()=>request('details',selected.id),!selected);
            button('Désinstaller',()=>{if(confirm(tr('Désinstaller cette application ?')))request('uninstall',selected.id);},!selected);
        }else{
            button('Installer',()=>request('install',selected.id),!selected);
            button('Supprimer',()=>{if(confirm(tr('Supprimer cet APK ?')))request('deleteApk',selected.id);},!selected);
        }
        items.forEach(item=>{const b=button((selected&&selected.id===item.id?'✓ ':'')+item.name+' — '+item.detail,()=>{selected=item;draw();});b.style.cssText='display:block;width:100%;text-align:start;margin:5px 0;';});
        if(!items.length){const p=document.createElement('p');p.textContent=tr('Aucun élément');panel.appendChild(p);}
        const first=panel.querySelector('button:not(:disabled)');if(first)first.focus();
    }
    function keys(e){if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Enter','Escape','Backspace'].includes(e.key))return;e.stopImmediatePropagation();e.preventDefault();if(e.key==='Escape'||e.key==='Backspace'){close();return;}const bs=Array.from(panel.querySelectorAll('button:not(:disabled)'));const i=bs.indexOf(document.activeElement);if(e.key==='Enter'){if(i>=0)bs[i].click();return;}const d=e.key==='ArrowUp'||e.key==='ArrowLeft'?-1:1;if(bs.length)bs[Math.max(0,Math.min(bs.length-1,i+d))].focus();}
    document.addEventListener('keydown',keys,true);window.addEventListener('focus',refresh);
    window.onLocalManagementResult=raw=>{let data;try{data=JSON.parse(raw);}catch(e){data={ok:false};}busy=false;if(!data.ok){error='Opération impossible';draw();return;}if(pending===kind){items=(data.items||[]).sort((a,b)=>a.name.localeCompare(b.name));selected=null;}else if(pending==='deleteApk'){refresh();return;}draw();};
    refresh();
}
// ------------------------------------------------------------ TV : applications installées
// Barre unique : ☑ Utilisateur ☐ Système [Tri ▼] [Affichage ▼] ; OK sur une application = menu
// contextuel (jamais de lancement direct) ; Retour = niveau précédent avec retour du focus.
const INSTALLED_UPDATE_BADGE = `<svg viewBox="0 0 100 100" width="26" height="26" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="M51.2 41.1L54 43.5V59L59.7 53.8L63.1 56.1L62.7 57.9L51.5 68.2L39.6 57L42.4 53.7L48.7 59V43.2Z M30.7 38.1V68.1Q31 72 38.6 72.3V82Q39 86 43 86Q47.5 86 47.5 82V72.3H53.8V82Q54 86 58 86Q63 86 63 82V72.3Q71 72 71 68V38.1Z M76.9 37.4Q72.5 37.4 72.5 42V61Q72.5 65 76.9 65Q81.3 65 81.3 61V42Q81.3 37.4 76.9 37.4Z M24.5 37.4Q20.1 37.4 20.1 42V61Q20.1 65 24.5 65Q29 65 29 61V42Q29 37.4 24.5 37.4Z M60 26A1.8 1.8 0 1 0 60 29.6A1.8 1.8 0 1 0 60 26Z M41.6 26A1.8 1.8 0 1 0 41.6 29.6A1.8 1.8 0 1 0 41.6 26Z M30.7 36.4H70.8Q70 26 60.7 20.5L63.8 14.9L62.6 14.4L59.4 19.9Q50 16 42 19.9L38.8 14.3L37.7 15.1L40.8 20.4Q32 26 30.7 36.4Z M97 15.8L80.6 13.8Q77 14 77.7 18L78.5 32.3Q81 36 85.1 31.5V27.6A42 42 0 0 1 34 88.6Q28 90 32 95A49 49 0 0 0 90.9 22.3H95.8Q101 20 97 15.8Z M68.1 4.2A49 49 0 0 0 9.4 77H4.5Q-1 80 4 84L19.8 85.6Q23 85 22.5 81L22 67.3Q18 62 15.4 67.2L15.2 71.5A42 42 0 0 1 67 10.6Q72 8 68.1 4.2Z"/></svg>`;
const INSTALLED_SORTS = [['az', 'Nom A–Z'], ['za', 'Nom Z–A'], ['install', 'Date d’installation'], ['update', 'Date de mise à jour'], ['size', 'Taille']];
const INSTALLED_VIEWS = [['mosaic', 'Mosaïque', 4], ['compact', 'Compact', 6], ['list', 'Liste', 1], ['details', 'Détails', 1]];
function openInstalledApps() {
    if (document.getElementById('html-management')) return;
    const tr = x => window.TvI18n && typeof window.TvI18n.t === 'function' ? window.TvI18n.t(x) : x;
    let showUser = getPref('installedUser') !== 'false';
    let showSystem = getPref('showSystemApps') === 'true';
    if (!showUser && !showSystem) showUser = true;
    let sort = INSTALLED_SORTS.some(s => s[0] === getPref('installedSort')) ? getPref('installedSort') : 'az';
    let view = INSTALLED_VIEWS.some(v => v[0] === getPref('installedView')) ? getPref('installedView') : 'mosaic';
    let items = [], target = '', busy = false, pending = '', error = '', notice = '', focusId = '', menu = null, menuOrigin = '';
    const panel = document.createElement('section');
    panel.id = 'html-management';
    panel.className = 'glass installed-panel';
    document.body.appendChild(panel);
    const oldBack = window.onTvBack, oldLong = window.onTvLongPress;
    const cols = () => INSTALLED_VIEWS.find(v => v[0] === view)[2];
    const barButtons = () => [...panel.querySelectorAll('.inst-bar button')];
    const gridButtons = () => [...panel.querySelectorAll('.inst-grid button')];
    const menuButtons = () => menu ? [...menu.querySelectorAll('button')] : [];
    const focusById = id => { const b = panel.querySelector(`[data-id="${CSS.escape(id)}"]`); if (b) { b.focus({ preventScroll: true }); b.scrollIntoView({ block: 'nearest' }); return true; } return false; };
    function hideMenu() { if (!menu) return; menu.remove(); menu = null; focusById(menuOrigin); }
    function close() {
        if (menu) { hideMenu(); return; }
        panel.remove(); window.onTvBack = oldBack; window.onTvLongPress = oldLong; window.onLocalManagementResult = null;
        document.removeEventListener('keydown', keys, true); window.removeEventListener('focus', onWindowFocus);
        BTN_INSTALLED.focus();
    }
    window.onTvBack = () => { close(); return true; };
    function request(op, id = '', to) { if (busy) return; hideMenu(); busy = true; pending = op; error = ''; notice = ''; if (op === 'apps') draw(); call('localManagementRequest', JSON.stringify(to === undefined ? { op, id } : { op, id, to })); }
    function refresh() { request('apps'); }
    let lastFocusRefresh = 0;
    function onWindowFocus() { if (!busy && Date.now() - lastFocusRefresh > 2000) { lastFocusRefresh = Date.now(); refresh(); } }
    function btn(host, label, fn, cls = '') { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn focusable ' + cls; b.textContent = label; b.onclick = fn; host.appendChild(b); return b; }
    const lang = (window.TvI18n && window.TvI18n.lang) || 'fr';
    const units = lang === 'fr' ? ['o', 'Ko', 'Mo', 'Go'] : ['B', 'KB', 'MB', 'GB'];
    function fmtSize(n) { n = Number(n) || 0; if (n < 1024) return n + ' ' + units[0]; if (n < 1048576) return (n / 1024).toFixed(0) + ' ' + units[1]; if (n < 1073741824) return (n / 1048576).toFixed(1) + ' ' + units[2]; return (n / 1073741824).toFixed(2) + ' ' + units[3]; }
    function fmtDate(ms) { ms = Number(ms); if (!ms) return '—'; try { return new Date(ms).toLocaleDateString(lang); } catch (e) { return new Date(ms).toLocaleDateString(); } }
    function visible() {
        const list = items.filter(it => it.system ? showSystem : showUser);
        const byName = (a, b) => String(a.name).localeCompare(String(b.name));
        const cmp = { az: byName, za: (a, b) => byName(b, a), install: (a, b) => (b.installed || 0) - (a.installed || 0) || byName(a, b),
            update: (a, b) => (b.updated || 0) - (a.updated || 0) || byName(a, b), size: (a, b) => (b.size || 0) - (a.size || 0) || byName(a, b) }[sort];
        return list.sort(cmp);
    }
    function openMenu(kind, originId) {
        if (menu || busy) return;
        menuOrigin = originId;
        menu = document.createElement('div');
        menu.className = 'inst-menu';
        const list = document.createElement('div');
        list.className = 'inst-menu-list glass';
        menu.appendChild(list);
        panel.appendChild(menu);
        if (kind === 'sort' || kind === 'view') {
            const opts = kind === 'sort' ? INSTALLED_SORTS : INSTALLED_VIEWS;
            const cur = kind === 'sort' ? sort : view;
            const h = document.createElement('div'); h.className = 'inst-menu-title'; h.textContent = kind === 'sort' ? 'Tri' : 'Affichage'; list.appendChild(h);
            opts.forEach(([id, label]) => {
                const b = btn(list, (id === cur ? '✓ ' : ' ') + label, () => {
                    if (kind === 'sort') { sort = id; setPref('installedSort', id); } else { view = id; setPref('installedView', id); }
                    menu.remove(); menu = null; draw(); focusById(menuOrigin);
                });
                if (id === cur) setTimeout(() => b.focus(), 0);
            });
        } else {
            const item = kind;
            const h = document.createElement('div'); h.className = 'inst-menu-title'; h.textContent = item.name; h.setAttribute('data-no-i18n', ''); list.appendChild(h);
            btn(list, 'Ouvrir', () => request('launch', item.id));
            if (item.updateId) btn(list, 'Mettre à jour', () => { const id = item.updateId; menu.remove(); menu = null; close(); window.TvDetails.open(id); });
            btn(list, 'Partager', () => request('share', item.id));
            btn(list, 'Extraire l’APK', () => request('extract', item.id));
            // Gonzo 30/11 : choisir l'appareil (associés + recherche sur le Wi-Fi) au lieu du dernier associé.
            if (item.id !== selfPackage()) btn(list, 'Envoyer vers…', () => { const id = item.id; hideMenu(); openDevicePicker('', d => { target = d.name; request('send', id, d.id); }, () => focusById(id)); });
            btn(list, 'Informations', () => request('details', item.id));
            btn(list, 'Permissions', () => request('permissions', item.id));
            if (!item.system && item.id !== selfPackage()) btn(list, 'Désinstaller', () => { const id = item.id; hideMenu(); request('uninstall', id); });
            menuButtons()[0]?.focus();
        }
    }
    function toggle(which) {
        if (which === 'user') { if (showUser && !showSystem) { notice = 'Au moins une catégorie doit rester cochée'; draw(); return; } showUser = !showUser; setPref('installedUser', String(showUser)); }
        else { if (showSystem && !showUser) { notice = 'Au moins une catégorie doit rester cochée'; draw(); return; } showSystem = !showSystem; setPref('showSystemApps', String(showSystem)); }
        notice = ''; draw();
    }
    function draw() {
        const active = document.activeElement && panel.contains(document.activeElement) ? document.activeElement.dataset.id : '';
        panel.textContent = '';
        panel.dataset.view = view;
        const top = document.createElement('div'); top.className = 'inst-top'; panel.appendChild(top);
        const h = document.createElement('h2'); h.textContent = 'Applications installées'; top.appendChild(h);
        const bar = document.createElement('div'); bar.className = 'inst-bar'; bar.setAttribute('role', 'toolbar'); top.appendChild(bar);
        const check = (id, label, on, fn) => { const b = btn(bar, '', fn, 'chip-toggle inst-check'); b.dataset.id = id; b.setAttribute('role', 'checkbox'); b.setAttribute('aria-checked', String(on)); b.classList.toggle('on', on);
            const box = document.createElement('span'); box.className = 'inst-box'; box.textContent = on ? '☑' : '☐'; box.setAttribute('aria-hidden', 'true'); const t = document.createElement('span'); t.textContent = label; b.append(box, t); };
        check('f-user', 'Utilisateur', showUser, () => toggle('user'));
        check('f-system', 'Système', showSystem, () => toggle('system'));
        const drop = (id, label, kind) => { const b = btn(bar, '', () => openMenu(kind, id), 'inst-drop'); b.dataset.id = id; const t = document.createElement('span'); t.textContent = label; const a = document.createElement('span'); a.textContent = ' ▼'; a.setAttribute('aria-hidden', 'true'); b.append(t, a); };
        drop('d-sort', 'Tri', 'sort');
        drop('d-view', 'Affichage', 'view');
        if (notice || error) { const p = document.createElement('p'); p.className = 'inst-msg' + (error ? ' err' : ''); p.textContent = error || notice; panel.appendChild(p); }
        if (busy && pending === 'apps') { const p = document.createElement('p'); p.textContent = 'Chargement…'; panel.appendChild(p); }
        const list = busy && pending === 'apps' ? [] : visible();
        if (!busy && !list.length && !error) { const p = document.createElement('p'); p.textContent = 'Aucune application'; panel.appendChild(p); }
        const grid = document.createElement('div'); grid.className = 'inst-grid inst-' + view;
        grid.style.gridTemplateColumns = `repeat(${cols()}, minmax(0, 1fr))`;
        panel.appendChild(grid);
        list.forEach(item => {
            const b = btn(grid, '', () => openMenu(item, item.id), 'inst-item');
            b.dataset.id = item.id; b.apkItem = item;
            const icon = document.createElement(item.icon ? 'img' : 'span'); icon.className = 'inst-icon';
            if (item.icon) { icon.src = item.icon; icon.alt = ''; } else icon.textContent = '📦';
            const text = document.createElement('span'); text.className = 'inst-text'; text.setAttribute('data-no-i18n', '');
            const name = document.createElement('span'); name.className = 'inst-name'; name.textContent = item.name; text.appendChild(name);
            if (view === 'details') {
                const sub = document.createElement('span'); sub.className = 'inst-sub'; sub.textContent = (item.version || item.detail || '') + (item.system ? ' · ' + tr('Système') : ''); text.appendChild(sub);
            }
            b.append(icon, text);
            if (view === 'details') {
                [['Taille', fmtSize(item.size)], ['Installée', fmtDate(item.installed)], ['Mise à jour', fmtDate(item.updated)]].forEach(([k, v]) => {
                    const c = document.createElement('span'); c.className = 'inst-col'; const kk = document.createElement('span'); kk.className = 'inst-k'; kk.textContent = k; const vv = document.createElement('span'); vv.textContent = v; vv.setAttribute('data-no-i18n', ''); c.append(kk, vv); b.appendChild(c);
                });
            }
            if (item.update) { const badge = document.createElement('span'); badge.className = 'inst-badge'; badge.innerHTML = INSTALLED_UPDATE_BADGE; badge.setAttribute('aria-label', 'Mise à jour disponible'); b.appendChild(badge); }
            b.onfocus = () => { focusId = item.id; };
            b.oncontextmenu = e => { e.preventDefault(); openMenu(item, item.id); };
        });
        if (!menu) {
            const want = active || focusId;
            if (!(want && focusById(want))) (gridButtons()[0] || barButtons()[0])?.focus({ preventScroll: true });
        }
    }
    window.onTvLongPress = () => { const item = document.activeElement?.apkItem; if (item && panel.contains(document.activeElement)) openMenu(item, item.id); };
    let lastBar = 'f-user', firstLoad = true;
    function keys(e) {
        if (!['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Enter', 'Escape', 'Backspace'].includes(e.key)) return;
        e.preventDefault(); e.stopImmediatePropagation();
        if (e.key === 'Escape' || e.key === 'Backspace') { close(); return; }
        const a = document.activeElement;
        if (e.key === 'Enter') { if (a && panel.contains(a) && a.tagName === 'BUTTON') a.click(); return; }
        if (menu) {
            const bs = menuButtons(), i = bs.indexOf(a);
            if (e.key === 'ArrowUp') bs[Math.max(0, i - 1)]?.focus();
            if (e.key === 'ArrowDown') bs[Math.min(bs.length - 1, i + 1)]?.focus();
            return;
        }
        const bar = barButtons(), grid = gridButtons();
        let i = bar.indexOf(a);
        if (i >= 0) {
            lastBar = a.dataset.id;
            if (e.key === 'ArrowLeft' && i > 0) bar[i - 1].focus();
            if (e.key === 'ArrowRight' && i < bar.length - 1) bar[i + 1].focus();
            if (e.key === 'ArrowDown' && grid.length) { const g = grid.find(b => b.dataset.id === focusId) || grid[0]; g.focus({ preventScroll: true }); g.scrollIntoView({ block: 'nearest' }); }
            return;
        }
        i = grid.indexOf(a);
        if (i < 0) { (grid[0] || bar[0])?.focus(); return; }
        const c = cols(); let n = i;
        if (e.key === 'ArrowLeft' && i % c > 0) n = i - 1;
        if (e.key === 'ArrowRight' && i % c < c - 1 && i + 1 < grid.length) n = i + 1;
        if (e.key === 'ArrowDown') { if (i + c < grid.length) n = i + c; else if (Math.floor(i / c) < Math.floor((grid.length - 1) / c)) n = grid.length - 1; }
        if (e.key === 'ArrowUp') { if (i - c >= 0) n = i - c; else { (bar.find(b => b.dataset.id === lastBar) || bar[0])?.focus(); panel.scrollTop = 0; return; } }
        if (n !== i) { grid[n].focus({ preventScroll: true }); grid[n].scrollIntoView({ block: 'nearest' }); }
    }
    document.addEventListener('keydown', keys, true); window.addEventListener('focus', onWindowFocus);
    const ERRORS = { no_associated_device: 'Aucun appareil associé', storage_permission: 'Autorise l’accès au stockage puis réessaie', not_launchable: 'Cette application ne peut pas être ouverte' };
    window.onLocalManagementResult = raw => {
        let data; try { data = JSON.parse(raw); } catch (e) { data = { ok: false }; }
        busy = false;
        const op = pending;
        if (!data.ok) { error = ERRORS[data.error] || (String(data.error || '').startsWith('remote_') ? 'Appareil associé injoignable' : 'Opération impossible'); draw(); return; }
        if (op === 'apps') { items = data.items || []; target = data.target || ''; if (firstLoad) { firstLoad = false; focusId = ''; draw(); (gridButtons()[0] || barButtons()[0])?.focus(); return; } }
        else if (op === 'extract') notice = 'APK extrait : ' + (data.savedAs || '');
        else if (op === 'send') notice = 'Envoyé à ' + (data.sentTo || target);
        draw();
    };
    refresh();
}

function openApkMosaic(kind='apks'){
    const installed=kind==='apps';
    let showSystem=getPref('showSystemApps')==='true';
    if(document.getElementById('html-management'))return;
    const panel=document.createElement('section');panel.id='html-management';panel.className='glass';
    panel.style.cssText='position:fixed;inset:0;z-index:9999;overflow:auto;padding:24px;box-sizing:border-box;background:var(--bg,#17191c)';
    document.body.appendChild(panel);
    const oldBack=window.onTvBack,oldLong=window.onTvLongPress;
    let items=[],busy=false,pending='',focusId='',menu=null,error='';
    function buttons(){return [...(menu||panel).querySelectorAll('button:not(:disabled)')];}
    function hide(){if(menu){menu.remove();menu=null;buttons().find(b=>b.dataset.id===focusId)?.focus();}}
    function close(){if(menu){hide();return;}panel.remove();window.onTvBack=oldBack;window.onTvLongPress=oldLong;window.onLocalManagementResult=null;document.removeEventListener('keydown',keys,true);window.removeEventListener('focus',refresh);(installed?BTN_INSTALLED:BTN_DISTRO).focus();}
    window.onTvBack=()=>{close();return true;};
    function request(op,id=''){if(busy)return;hide();busy=true;pending=op;error='';draw();call('localManagementRequest',JSON.stringify({op,id}));}
    function refresh(){request(kind);}
    function button(host,label,fn){const b=document.createElement('button');b.type='button';b.className='btn focusable';b.textContent=label;b.onclick=fn;host.appendChild(b);return b;}
    function context(item){if(menu||busy)return;focusId=item.id;menu=document.createElement('div');menu.style.cssText='position:fixed;inset:0;z-index:2;background:#0009;display:grid;place-items:center';const list=document.createElement('div');list.className='glass';list.style.cssText='background:var(--bg,#202328);padding:20px;display:grid;gap:8px;min-width:300px';menu.appendChild(list);panel.appendChild(menu);if(installed){button(list,'Ouvrir',()=>request('launch',item.id));if(item.updateId)button(list,'Mettre à jour',()=>{hide();close();window.TvDetails.open(item.updateId);});button(list,'Informations',()=>request('details',item.id));if(!item.system)button(list,'Désinstaller',()=>{hide();if(confirm('Désinstaller cette application ?'))request('uninstall',item.id);});}else{button(list,'Installer',()=>request('install',item.id));button(list,'Supprimer',()=>{hide();if(confirm('Supprimer cet APK ?'))request('deleteApk',item.id);});}buttons()[0]?.focus();}
    function draw(){panel.textContent='';const h=document.createElement('h2');h.textContent=installed?'Applications installées':'Gestion des APK';panel.appendChild(h);if(installed&&!busy){const toggle=button(panel,'Applications système',()=>{showSystem=!showSystem;setPref('showSystemApps',String(showSystem));focusId='system-toggle';draw();});toggle.dataset.id='system-toggle';toggle.classList.add('chip-toggle');toggle.classList.toggle('on',showSystem);toggle.setAttribute('role','switch');toggle.setAttribute('aria-checked',String(showSystem));toggle.prepend(Object.assign(document.createElement('span'),{className:'dot'}));toggle.style.marginBottom='16px';}if(busy||error||!items.length){const p=document.createElement('p');p.textContent=busy?'Chargement…':error||'Aucun APK';panel.appendChild(p);if(busy)return;}
        const grid=document.createElement('div');grid.style.cssText='display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:16px';panel.appendChild(grid);
        items.filter(item=>!installed||showSystem||!item.system).forEach(item=>{const b=button(grid,'',()=>request(installed?'launch':'install',item.id));b.dataset.id=item.id;b.apkItem=item;b.style.cssText='min-width:0;height:130px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px';const icon=document.createElement(item.icon?'img':'span');if(item.icon){icon.src=item.icon;icon.alt='';icon.style.cssText='width:64px;height:64px;object-fit:contain';}else{icon.textContent='📦';icon.style.fontSize='40px';}const label=document.createElement('span');label.textContent=item.name;label.style.cssText='max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap';b.append(icon,label);if(installed&&item.update){b.style.position='relative';const badge=document.createElement('span');badge.style.cssText='position:absolute;top:0;right:0;background:var(--accent);color:#111;padding:4px 12px;border-radius:0 8px 0 12px;display:flex';badge.setAttribute('aria-label','Mise à jour disponible');badge.innerHTML=`<svg viewBox="0 0 100 100" width="26" height="26" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="M51.2 41.1L54 43.5V59L59.7 53.8L63.1 56.1L62.7 57.9L51.5 68.2L39.6 57L42.4 53.7L48.7 59V43.2Z M30.7 38.1V68.1Q31 72 38.6 72.3V82Q39 86 43 86Q47.5 86 47.5 82V72.3H53.8V82Q54 86 58 86Q63 86 63 82V72.3Q71 72 71 68V38.1Z M76.9 37.4Q72.5 37.4 72.5 42V61Q72.5 65 76.9 65Q81.3 65 81.3 61V42Q81.3 37.4 76.9 37.4Z M24.5 37.4Q20.1 37.4 20.1 42V61Q20.1 65 24.5 65Q29 65 29 61V42Q29 37.4 24.5 37.4Z M60 26A1.8 1.8 0 1 0 60 29.6A1.8 1.8 0 1 0 60 26Z M41.6 26A1.8 1.8 0 1 0 41.6 29.6A1.8 1.8 0 1 0 41.6 26Z M30.7 36.4H70.8Q70 26 60.7 20.5L63.8 14.9L62.6 14.4L59.4 19.9Q50 16 42 19.9L38.8 14.3L37.7 15.1L40.8 20.4Q32 26 30.7 36.4Z M97 15.8L80.6 13.8Q77 14 77.7 18L78.5 32.3Q81 36 85.1 31.5V27.6A42 42 0 0 1 34 88.6Q28 90 32 95A49 49 0 0 0 90.9 22.3H95.8Q101 20 97 15.8Z M68.1 4.2A49 49 0 0 0 9.4 77H4.5Q-1 80 4 84L19.8 85.6Q23 85 22.5 81L22 67.3Q18 62 15.4 67.2L15.2 71.5A42 42 0 0 1 67 10.6Q72 8 68.1 4.2Z"/></svg>`;b.appendChild(badge);}b.onfocus=()=>{focusId=item.id;};b.oncontextmenu=e=>{e.preventDefault();context(item);};});
        (buttons().find(b=>b.dataset.id===focusId)||buttons()[0])?.focus();
    }
    window.onTvLongPress=()=>{const item=document.activeElement?.apkItem;if(item&&panel.contains(document.activeElement))context(item);};
    function keys(e){if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Enter','Escape','Backspace'].includes(e.key))return;e.preventDefault();e.stopImmediatePropagation();if(e.key==='Escape'||e.key==='Backspace'){close();return;}const bs=buttons(),i=bs.indexOf(document.activeElement);if(e.key==='Enter'){bs[i]?.click();return;}if(i<0){bs[0]?.focus();return;}let n=i;if(menu){if(e.key==='ArrowUp')n--;if(e.key==='ArrowDown')n++;}else{const offset=installed?1:0;const j=i-offset;if(j<0){if(e.key==='ArrowDown')n=offset;}else{if(e.key==='ArrowLeft'&&j%5>0)n--;if(e.key==='ArrowRight'&&j%5<4)n++;if(e.key==='ArrowUp')n=j<5&&installed?0:i-5;if(e.key==='ArrowDown')n+=5;}}if(n>=0&&n<bs.length)bs[n].focus();}
    document.addEventListener('keydown',keys,true);window.addEventListener('focus',refresh);
    window.onLocalManagementResult=raw=>{let data;try{data=JSON.parse(raw);}catch(e){data={ok:false};}busy=false;if(!data.ok){error='Opération impossible';draw();return;}if(pending===kind)items=(data.items||[]).sort((a,b)=>a.name.localeCompare(b.name));else if(pending==='deleteApk'){refresh();return;}draw();};
    refresh();
}

