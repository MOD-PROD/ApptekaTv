// Appteka TV — tuile « À propos » (Gonzo 26/11)
// Clic sur le logo : tout l'écran tombe (gravité) et RESTE en bas ; une tuile s'ouvre
// AU-DESSUS des éléments tombés, sans les recouvrir. Elle affiche la version installée,
// vérifie le canal choisi dans Paramètres › Mise à jour (Stable / Bêta / Test) et, si
// une version plus récente existe, la télécharge et lance l'installation Android.
// Retour referme la tuile et l'écran revient.

// Gonzo 02/12 : le logo prend la couleur de la VERSION INSTALLÉE (Test jaune, Bêta vert,
// Stable bleu) ; des gélules colorées choisissent le canal de la mise à jour (Test seulement
// sur une version Test) ; plus de ligne « Chaînes d'accueil ».

window.TvAbout = (function () {
    const CHANNEL_LABELS = { stable: 'Stable', beta: 'Bêta', test: 'Test' };
    // Rotation de teinte depuis le vert d'origine (mêmes valeurs que les fenêtres MAJ natives).
    const CHANNEL_HUE = { stable: 88.6, beta: 0, test: -50 };
    const CHANNEL_ORDER = ['stable', 'beta', 'test'];
    const CHANNEL_COLOR = { stable: '#2f8fe6', beta: '#3fae2a', test: '#d4a90c' };
    let tile = null;
    let gravity = null;
    let state = { state: 'idle' };
    let returnFocus = null;
    let renderedState = null;
    let focusKey = null;   // bouton à refocaliser au prochain rendu (après choix d'une gélule)
    // Gonzo 02/12 : gélule cliquée une fois = elle devient le bouton « Rechercher une mise à jour ».
    let armed = null;

    function android(fn, ...args) {
        if (window.Android && typeof window.Android[fn] === 'function') return window.Android[fn](...args.map(String));
        return undefined;
    }
    function esc(s) {
        return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    }
    function channel() {
        const c = android('getUpdateChannel');
        return CHANNEL_LABELS[c] ? c : 'stable';
    }
    function installed() {
        const c = android('installedChannel');
        return CHANNEL_LABELS[c] ? c : '';
    }
    function allowed() {
        const list = String(android('allowedChannels') || CHANNEL_ORDER.join(',')).split(',');
        const ok = CHANNEL_ORDER.filter(c => list.includes(c));
        return ok.length ? ok : CHANNEL_ORDER;
    }
    function hue(c) { return `filter:hue-rotate(${CHANNEL_HUE[c] || 0}deg)`; }

    function isOpen() { return !!tile; }

    function open() {
        if (tile || gravity) return;
        returnFocus = document.activeElement;
        state = { state: 'idle' };
        armed = null;
        const handle = window.playGravitySplash && window.playGravitySplash(true, { stay: true, onLanded: (layer, pieces) => show(pieces) });
        if (handle) { gravity = handle; window.addEventListener('keydown', onKey, true); }
        else show([]);   // pas d'animation possible : la tuile s'ouvre quand même
    }

    function show(pieces) {
        renderedState = null;
        tile = document.createElement('div');
        tile.className = 'about-tile modal-box glass';
        tile.setAttribute('role', 'dialog');
        tile.setAttribute('aria-label', 'À propos');
        document.body.appendChild(tile);
        if (!gravity) window.addEventListener('keydown', onKey, true);
        place(pieces);
        render();
        android('aboutResolveInstalled');   // couleur exacte dès que GitHub a répondu
    }

    // La tuile se pose juste au-dessus du plus haut élément tombé.
    function place(pieces) {
        const margin = 18;
        let floor = innerHeight - margin;
        for (const p of pieces) {
            const r = p.getBoundingClientRect();
            if (r.width > 0 && r.height > 0 && r.top < floor) floor = r.top;
        }
        const bottom = Math.max(margin, innerHeight - floor + margin);
        Object.assign(tile.style, { bottom: bottom + 'px', maxHeight: Math.max(160, innerHeight - bottom - margin) + 'px' });
    }

    function check() {
        if (!window.Android || typeof window.Android.aboutCheckUpdate !== 'function') {
            state = { state: 'error', phase: 'check', code: 'hors appli' };
            render();
            return;
        }
        state = { state: 'checking', channel: channel() };
        render();
        android('aboutCheckUpdate');
    }

    function render() {
        if (!tile) return;
        const version = android('installedUpdateVersion') || 'indisponible';
        const ch = CHANNEL_LABELS[state.channel] || CHANNEL_LABELS[channel()];
        const s = state.state;
        let status = '';
        let buttons = [];
        let progress = '';
        if (s === 'idle') { status = 'Rechercher une mise à jour'; buttons = [['check', 'Rechercher une mise à jour']]; }
        else if (s === 'checking') { status = "Recherche d'une mise à jour…"; buttons = [['wait', 'Recherche en cours']]; }
        else if (s === 'uptodate') { status = 'Appteka TV est à jour.'; buttons = [['check', 'Rechercher à nouveau']]; }
        else if (s === 'available') {
            status = `Nouvelle version disponible : ${state.versionName} (${state.versionCode})`;
            buttons = [['install', 'Télécharger et installer']];
        } else if (s === 'downloading') {
            status = `Téléchargement… ${state.progress || 0} %`;
            progress = `<div class="about-progress"><div class="about-bar" style="width:${Math.max(0, Math.min(100, state.progress || 0))}%"></div></div>`;
            buttons = [['cancel', 'Annuler']];
        } else if (s === 'installing') { status = ''; /* Gonzo 02/12 : pas de texte « confirme l'installation » */ buttons = [['install', 'Télécharger et installer']]; }
        else if (s === 'permission') { status = "Autorise l'installation d'applications pour Appteka TV, puis réessaie."; buttons = [['install', 'Réessayer']]; }
        else if (s === 'busy') { status = 'Une recherche est déjà en cours.'; buttons = [['check', 'Réessayer']]; }
        else if (s === 'error') {
            status = state.phase === 'download' ? `Téléchargement impossible (${state.code})` : `Vérification impossible (${state.code})`;
            buttons = [[state.phase === 'download' ? 'install' : 'check', 'Réessayer']];
        }
        if (s === 'downloading' && renderedState === s && tile.querySelector('.about-bar')) {
            const pct = Math.max(0, Math.min(100, state.progress || 0));
            const statusEl = tile.querySelector('.about-status');
            const percentEl = tile.querySelector('.about-pct');
            if (statusEl && statusEl.textContent !== status) statusEl.textContent = status;
            tile.querySelector('.about-bar').style.width = pct + '%';
            if (percentEl && percentEl.textContent !== pct + '%') percentEl.textContent = pct + '%';
            return;
        }
        // Fermeture par Retour sur la télécommande.
        // Même état (progression) : le focus reste sur le même bouton ; nouvel état : bouton principal.
        const focusedKey = s === renderedState && tile.contains(document.activeElement) ? document.activeElement.dataset.k : null;
        renderedState = s;
        const inst = installed();
        const lockChannel = s === 'checking' || s === 'downloading';
        const [act0, label0] = buttons[0] || ['check', 'Rechercher une mise à jour'];
        const pct = Math.max(0, Math.min(100, state.progress || 0));
        const glyph = act0 === 'cancel' ? `<span class="about-pct">${pct}%</span>` : `<svg viewBox="0 0 100 100" width="54" height="54" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="M51.2 41.1L54 43.5V59L59.7 53.8L63.1 56.1L62.7 57.9L51.5 68.2L39.6 57L42.4 53.7L48.7 59V43.2Z M30.7 38.1V68.1Q31 72 38.6 72.3V82Q39 86 43 86Q47.5 86 47.5 82V72.3H53.8V82Q54 86 58 86Q63 86 63 82V72.3Q71 72 71 68V38.1Z M76.9 37.4Q72.5 37.4 72.5 42V61Q72.5 65 76.9 65Q81.3 65 81.3 61V42Q81.3 37.4 76.9 37.4Z M24.5 37.4Q20.1 37.4 20.1 42V61Q20.1 65 24.5 65Q29 65 29 61V42Q29 37.4 24.5 37.4Z M60 26A1.8 1.8 0 1 0 60 29.6A1.8 1.8 0 1 0 60 26Z M41.6 26A1.8 1.8 0 1 0 41.6 29.6A1.8 1.8 0 1 0 41.6 26Z M30.7 36.4H70.8Q70 26 60.7 20.5L63.8 14.9L62.6 14.4L59.4 19.9Q50 16 42 19.9L38.8 14.3L37.7 15.1L40.8 20.4Q32 26 30.7 36.4Z M97 15.8L80.6 13.8Q77 14 77.7 18L78.5 32.3Q81 36 85.1 31.5V27.6A42 42 0 0 1 34 88.6Q28 90 32 95A49 49 0 0 0 90.9 22.3H95.8Q101 20 97 15.8Z M68.1 4.2A49 49 0 0 0 9.4 77H4.5Q-1 80 4 84L19.8 85.6Q23 85 22.5 81L22 67.3Q18 62 15.4 67.2L15.2 71.5A42 42 0 0 1 67 10.6Q72 8 68.1 4.2Z"/></svg>`;
        const tag = c => c === inst ? '<span class="about-capsule-tag">installée</span>' : '';
        // Logo Android seulement quand il y a quelque chose à installer ; sinon la gélule reste
        // (nouvel appui = nouvelle recherche). 2e appui sur le logo = installation directe.
        const showAndroid = ['install', 'cancel'].includes(act0);
        const armedAct = showAndroid ? act0 : (s === 'checking' ? 'wait' : 'channel');
        const armedFace = showAndroid
            ? `<span class="about-action" style="background:${CHANNEL_COLOR[armed] || '#3fae2a'}">${glyph}</span>`
            : `<img src="capsule-canal.webp" alt="" style="${hue(armed)}" class="${s === 'checking' ? 'about-searching' : ''}">`;
        const cells = allowed().map(c => c === armed
            // Gélule choisie : remplacée par le bouton d'action (rechercher, installer, annuler…).
            ? `<button type="button" class="about-capsule about-armed focusable on" data-act="${armedAct}" data-channel="${c}" data-k="ch-${c}"
                    aria-label="${esc(label0)} (${esc(CHANNEL_LABELS[c])})" title="${esc(label0)}">
                    ${armedFace}
                    <span class="about-capsule-name">${esc(CHANNEL_LABELS[c])}</span>${tag(c)}
                </button>`
            : `<button type="button" class="about-capsule focusable" data-act="channel" data-channel="${c}" data-k="ch-${c}"
                    aria-pressed="false" ${lockChannel ? 'aria-disabled="true"' : ''} title="Canal ${esc(CHANNEL_LABELS[c])}">
                    <img src="capsule-canal.webp" alt="" style="${hue(c)}">
                    <span class="about-capsule-name">${esc(CHANNEL_LABELS[c])}</span>${tag(c)}
                </button>`).join('');
        const hint = armed ? status : 'Choisis un canal de mise à jour';
        tile.innerHTML = `
            <img class="about-logo" src="logo-store.webp" alt="Appteka TV Store" style="${hue(inst || channel())}">
            <div class="about-line">Version installée : ${esc(version)}${inst ? ' · ' + esc(CHANNEL_LABELS[inst]) : ''}</div>
            <div class="about-channels" role="group" aria-label="Canal de mise à jour">${cells}</div>
            <div class="about-status ${s === 'error' ? 'err' : ''}" aria-live="polite">${esc(hint)}</div>
            ${armed ? progress : ''}`;
        tile.querySelectorAll('button').forEach(b => b.addEventListener('click', () => act(b.dataset.act, b)));
        const again = (focusKey || focusedKey) && tile.querySelector(`[data-k="${focusKey || focusedKey}"]`);
        focusKey = null;
        (again || (armed && tile.querySelector(`[data-k="ch-${armed}"]`)) || tile.querySelector(`[data-k="ch-${inst}"]`) || tile.querySelector('button')).focus();
    }

    function act(a, el) {
        if (a === 'channel') {
            const c = el && el.dataset.channel;
            if (!c || !allowed().includes(c) || state.state === 'checking' || state.state === 'downloading') return;
            android('setUpdateChannel', c);
            if (typeof window.applySkin === 'function') window.applySkin();   // accent « Selon le canal »
            armed = c;
            focusKey = 'ch-' + c;
            renderedState = null;
            check();   // Gonzo 02/12 : 1er appui = recherche immédiate sur ce canal
            return;
        }
        if (a === 'close') close();
        else if (a === 'check' && state.state !== 'checking' && state.state !== 'downloading') check();
        else if (a === 'install' && ['available', 'permission', 'error', 'installing'].includes(state.state)) { state = { state: 'downloading', progress: 0 }; render(); android('aboutInstallUpdate'); }
        else if (a === 'cancel') android('aboutCancelUpdate');
        // 'wait' (recherche en cours) : rien à faire
    }

    function onKey(e) {
        // La tuile garde toutes les touches tant qu'elle est ouverte (même pendant la chute).
        e.stopImmediatePropagation();
        if (e.key === 'Escape' || e.key === 'Backspace') { e.preventDefault(); close(); return; }
        if (!tile) { e.preventDefault(); return; }
        // Une seule rangée : les gélules (dont celle devenue bouton d'action).
        const row = Array.from(tile.querySelectorAll('.about-channels button'));
        const i = row.indexOf(document.activeElement);
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
            e.preventDefault();
            if (i < 0) { row[0]?.focus(); return; }
            const d = e.key === 'ArrowRight' ? 1 : -1;
            (row[i + d] || row[d > 0 ? 0 : row.length - 1]).focus();
        } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            e.preventDefault();
            if (i < 0) row[0]?.focus();
        } else if (e.key === 'Enter') { e.preventDefault(); if (!e.repeat && i >= 0) act(row[i].dataset.act, row[i]); }
    }

    /** Ferme la tuile et fait revenir l'écran. Renvoie true si quelque chose était ouvert. */
    function close() {
        if (!tile && !gravity) return false;
        if (state.state === 'downloading') android('aboutCancelUpdate');
        window.removeEventListener('keydown', onKey, true);
        if (tile) { tile.remove(); tile = null; }
        if (gravity) { gravity.close(); gravity = null; }
        state = { state: 'idle' };
        const back = returnFocus;
        returnFocus = null;
        setTimeout(() => { if (back && back.isConnected && back.focus) back.focus(); }, 300);
        return true;
    }

    // Réponses d'Android (UpdateController.checkForTile / installFromTile)
    window.onSelfUpdateState = function (json) {
        let next;
        try { next = typeof json === 'string' ? JSON.parse(json) : json; } catch (e) { return; }
        if (!next || !tile) return;
        if (next.state === 'available' && next.versionName == null && state.versionName) next.versionName = state.versionName;
        state = Object.assign({ channel: state.channel }, next);
        render();
    };

    // Réponse d'Android (aboutResolveInstalled) : le canal installé vient d'être déterminé.
    window.onInstalledChannel = function () {
        if (typeof window.applySkin === 'function') window.applySkin();
        // Paramètres ouverts : les puces de canal (Test seulement sur une version Test) se mettent à jour.
        const settingsOpen = document.getElementById('settings-panel');
        if (settingsOpen && settingsOpen.offsetParent !== null && settingsOpen.innerHTML && typeof window.renderSettings === 'function') window.renderSettings();
        if (tile && state.state !== 'downloading') { renderedState = null; render(); }
    };

    return { open, close, isOpen };
})();
