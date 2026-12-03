// Appteka TV - fiche application en HTML
// Remplace l'écran de détails natif : installer / mettre à jour / ouvrir /
// désinstaller, résumé IA, toutes les infos, versions, captures, apps similaires.

(function () {
    const DL_IDLE = -30, DL_AWAIT = -10, DL_STARTED = -20, DL_ERROR = -40, DL_COMPLETED = 101;

    const root = document.getElementById('details');
    const viewer = document.getElementById('viewer');
    const viewerImg = viewer.querySelector('img');

    let stack = [];          // historique des fiches ouvertes (ids)
    let data = null;         // fiche affichée
    let state = null;        // état installé / téléchargement
    let returnFocus = null;  // carte à re-sélectionner en sortant
    let confirmRisk = false; // 2e appui requis si app suspecte
    let versionInfo = {};    // id -> {abi, time} (chargé à la demande)
    let versionsRequestedFor = null;
    let viewerShots = [], viewerIndex = 0;

    const A = () => window.Android || {};
    const call = (fn, ...args) => { if (typeof A()[fn] === 'function') A()[fn](...args.map(String)); };

    // ------------------------------------------------------------ utilitaires

    function esc(t) {
        const d = document.createElement('div');
        d.textContent = t == null ? '' : String(t);
        return d.innerHTML;
    }

    function fmtDate(t) {
        if (!t) return '';
        const ms = t > 1e12 ? t : t * 1000;
        return new Date(ms).toLocaleDateString((window.TvI18n && window.TvI18n.locale) || 'fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });
    }

    function stars(n) {
        const r = Math.round(n || 0);
        return '★'.repeat(r) + '☆'.repeat(Math.max(0, 5 - r));
    }

    function iconHtml(src, cls) {
        return src
            ? `<img class="${cls}" src="${esc(src)}" alt="" onerror="this.style.visibility='hidden'">`
            : `<div class="${cls}" style="display:flex;align-items:center;justify-content:center;font-size:56px">📺</div>`;
    }

    // ------------------------------------------------------------ ouverture

    function open(id, preview) {
        if (authorOpen()) closeAuthor(false);
        if (!isOpen()) {
            returnFocus = document.activeElement;
            stack = [];
        }
        if (stack[stack.length - 1] !== String(id)) stack.push(String(id));
        data = null;
        state = null;
        confirmRisk = false;
        root.classList.remove('hidden');
        root.scrollTop = 0;
        root.innerHTML = preview
            ? `<div class="d-head">${iconHtml(preview.icon, 'd-icon')}<div class="d-title">
                 <div class="d-name">${esc(preview.name)}</div>
                 <div class="d-sub">Chargement de la fiche…</div></div></div>`
            : '<div class="d-loading">Chargement…</div>';
        call('openAppDetails', id);
    }

    function close() {
        root.classList.add('hidden');
        root.innerHTML = '';
        data = null;
        state = null;
        stack = [];
        call('closeDetails');
        if (returnFocus && document.body.contains(returnFocus)) returnFocus.focus({ preventScroll: true });
    }

    function isOpen() { return !root.classList.contains('hidden'); }

    // Retour : visionneuse > version précédente > fermeture
    function back() {
        if (!viewer.classList.contains('hidden')) { closeViewer(); return true; }
        if (authorOpen()) { closeAuthor(true); return true; }
        if (!isOpen()) return false;
        if (stack.length > 1) {
            stack.pop();
            const prev = stack.pop();
            open(prev);
            return true;
        }
        close();
        return true;
    }

    // ------------------------------------------------------------ rendu

    function render(keepFocus) {
        if (!data) return;
        const d = data;
        const focusedKey = keepFocus && document.activeElement && document.activeElement.dataset
            ? document.activeElement.dataset.fk : null;
        const scroll = root.scrollTop;

        const sec = d.security || {};
        const badges = [];
        if (d.category) badges.push(`<span class="badge blue">${esc(d.category)}</span>`);
        if (d.official) badges.push('<span class="badge green">✔ Développeur officiel</span>');
        if (d.openSource) badges.push('<span class="badge green">Open source</span>');
        if (d.exclusive) badges.push('<span class="badge blue">Exclusif Appteka</span>');
        if (sec.status === 'completed') {
            if (sec.verdict === 'safe') badges.push('<span class="badge green">🛡 Analyse : sûre</span>');
            else if (sec.verdict === 'suspicious') badges.push('<span class="badge orange">⚠ Analyse : suspecte</span>');
            else if (sec.verdict === 'malware') badges.push('<span class="badge red">⛔ Analyse : malveillante</span>');
        } else if (sec.status === 'pending' || sec.status === 'scanning') {
            badges.push('<span class="badge">🛡 Analyse en cours</span>');
        }

        const html = [];
        html.push(`
          <button class="close-btn back-btn mobile-only" type="button" data-action="back" aria-label="Retour">←</button>
          <div class="d-head">
            ${iconHtml(d.icon, 'd-icon')}
            <div class="d-title">
              <div class="d-name">${esc(d.name)}</div>
              <div class="d-sub">${esc(d.author || '')} · v${esc(d.version)} · ${fmtDate(d.time)}</div>
              <div class="d-badges">${badges.join('')}</div>
              <div id="d-actions" class="d-actions"></div>
              <div id="d-note"></div>
            </div>
          </div>
          <div class="d-stats">
            ${d.rating ? `<div><div class="stat-value">${Number(d.rating).toFixed(1)} ★</div><div class="stat-label">${d.rateCount} avis</div></div>` : ''}
            <div><div class="stat-value">${esc(d.downloadsText)}</div><div class="stat-label">téléchargements</div></div>
            <div><div class="stat-value">${esc(d.size)}</div><div class="stat-label">taille</div></div>
            <div><div class="stat-value">${esc(d.android || ('API ' + d.sdkVersion))}</div><div class="stat-label">Android minimum</div></div>
            ${d.favorites ? `<div><div class="stat-value">${d.favorites}</div><div class="stat-label">favoris</div></div>` : ''}
          </div>`);

        // Gonzo 02/12 : chaque rubrique est une section repliable (état mémorisé),
        // masquable dans Paramètres › Affichage TV. Ordre demandé par Gonzo.
        const desc = trText('description'), whatsNew = trText('whatsNew');

        // Résumé IA
        const ai = aiBody(d);
        if (ai) html.push(section('ai', '<span class="ai-icon">✨</span>Résumé IA', ai, { cls: 'ai-block', focusBody: true }));

        if (d.screenshots && d.screenshots.length) {
            html.push(section('shots', 'Captures d\'écran', `<div class="shots">${
                d.screenshots.map((s, i) =>
                    `<img class="shot focusable" tabindex="0" data-fk="shot-${i}" data-shot="${i}" src="${esc(s.preview)}" alt="">`
                ).join('')}</div>`));
        }

        if (desc) html.push(section('desc', 'Description', `<div class="d-text">${esc(desc)}</div>`, { focusBody: true }));

        if (whatsNew) html.push(section('whatsnew', 'Nouveautés', `<div class="d-text">${esc(whatsNew)}</div>`, { focusBody: true }));

        if (d.versions && d.versions.length) {
            html.push(section('versions', 'Versions <span class="sec-count" id="versions-count"></span><span class="sec-count" id="versions-compat" hidden> · <span>Compatibles seulement</span></span>',
                '<div id="versions-block"></div>'));
        }

        // Gonzo 02/12 : tous les avis et toute la discussion dans la rubrique, à la télécommande
        if (d.scores || (d.reviews && d.reviews.length) || d.topicId) {
            const total = (d.scores || []).reduce((a, b) => a + b, 0) || 1;
            html.push(section('reviews', 'Avis', `
                ${d.scores ? `<div class="score-bars">${d.scores.map((n, i) =>
                    `<span>${5 - i}</span><div class="score-bar"><div style="width:${(n / total * 100).toFixed(0)}%"></div></div><span>${n}</span>`
                ).join('')}</div>` : ''}
                <div id="reviews-block"></div>`));
        }

        const perms = d.permissions || [];
        html.push(section('info', 'Informations', `
            <div class="info-grid">
              <span class="k">Paquet</span><span class="v">${esc(d.package)}</span>
              <span class="k">Version</span><span class="v">${esc(d.version)} (code ${d.versionCode})</span>
              <span class="k">Android minimum</span><span class="v">${esc(d.android)} (API ${d.sdkVersion})</span>
              ${d.abi.length ? `<span class="k">Architectures</span><span class="v">${esc(d.abi.join(', '))}</span>` : ''}
              ${d.languages.length ? `<span class="k">Langues</span><span class="v">${esc(d.languages.join(', '))}</span>` : ''}
              <span class="k">Mise en ligne</span><span class="v">${fmtDate(d.time)} par ${esc(d.author || '?')}</span>
              ${d.sourceUrl ? `<span class="k">Code source</span><span class="v">${esc(d.sourceUrl)}</span>` : ''}
              <span class="k">SHA-1</span><span class="v">${esc(d.sha1)}</span>
              <span class="k">Permissions</span><span class="v d-perms">${perms.length} — OK pour les afficher</span>
            </div>`, { focusBody: true, bodyCls: 'expandable' }));

        if (d.similar && d.similar.length) {
            html.push(section('similar', 'Apps similaires', '<div class="apps-row similar-row"></div>'));
        }

        root.innerHTML = html.join('');

        // Cartes similaires (réutilise le rendu de la page d'accueil)
        const simRow = root.querySelector('.similar-row');
        if (simRow && window.TvCards) {
            d.similar.forEach(app => {
                const card = window.TvCards.create(app);
                card.classList.add('focusable');
                card.dataset.fk = 'sim-' + app.id;
                simRow.appendChild(card);
            });
        }

        bindEvents();
        renderReviews();
        renderVersions();
        requestVersionsInfo();
        renderActions();
        root.scrollTop = scroll;

        const again = focusedKey && root.querySelector(`[data-fk="${CSS.escape(focusedKey)}"]`);
        if (again) again.focus({ preventScroll: true });
        else focusFirstAction();
    }

    // Contenu du Résumé IA (sans la description, qui a sa propre rubrique)
    function aiBody(d) {
        const status = d.aiStatus;
        if (status === 'disabled') return '';
        const note = trText('aiNote');
        let body;
        if (note) {
            body = `<div class="d-text">${esc(note)}</div>`;
        } else if (status === 'pending') {
            body = '<div class="d-text">⏳ Résumé en cours de génération… il s\'affichera tout seul.</div>';
        } else if (d.fileStatus === 0) {
            body = `<div class="d-text">Aucun résumé pour l'instant.</div>
                    <div class="d-actions" style="margin-top:12px">
                      <button class="btn focusable" data-fk="ai-request" data-action="ai">✨ Générer le résumé IA</button>
                    </div>`;
        } else {
            return '';
        }
        const tags = (d.aiTags || []).length
            ? `<div class="chips">${d.aiTags.map(t => `<span class="chip">#${esc(t)}</span>`).join('')}</div>` : '';
        const shortText = trText('aiShort');
        const short = shortText && note ? `<div class="d-text" style="font-weight:600;margin-bottom:8px">${esc(shortText)}</div>` : '';
        return short + body + tags;
    }

    // ------------------------------------------------------------ rubriques repliables

    // Clés des rubriques, dans l'ordre d'affichage (partagées avec Paramètres › Affichage TV)
    const SECTIONS = [
        ['ai', 'Résumé IA'], ['shots', 'Captures d\'écran'], ['desc', 'Description'], ['whatsnew', 'Nouveautés'],
        ['versions', 'Versions'], ['reviews', 'Avis'], ['info', 'Informations'], ['similar', 'Apps similaires'],
    ];
    function readPref(key) {
        try {
            if (window.Android && typeof window.Android.getPref === 'function') return window.Android.getPref(key);
            return window.localStorage.getItem('tv_' + key);
        } catch (e) { return null; }
    }
    function writePref(key, value) {
        try {
            if (window.Android && typeof window.Android.setPref === 'function') window.Android.setPref(key, value);
            else window.localStorage.setItem('tv_' + key, value);
        } catch (e) { /* stockage indisponible */ }
    }
    // Rubriques repliées (toutes ouvertes par défaut), mémorisées entre deux lancements
    const collapsed = (function () {
        try { const v = JSON.parse(readPref('detailCollapsed') || '[]'); return Array.isArray(v) ? v : []; }
        catch (e) { return []; }
    })();
    function isCollapsed(key) { return collapsed.includes(key); }
    function setCollapsed(key, on) {
        const i = collapsed.indexOf(key);
        if (on && i < 0) collapsed.push(key);
        if (!on && i >= 0) collapsed.splice(i, 1);
        writePref('detailCollapsed', JSON.stringify(collapsed));
    }
    // Rubriques masquées dans les paramètres (réglage global)
    function isHidden(key) {
        try {
            const s = JSON.parse(readPref('settings') || '{}') || {};
            return Array.isArray(s.hiddenSections) && s.hiddenSections.includes(key);
        } catch (e) { return false; }
    }

    function section(key, title, body, opts) {
        if (isHidden(key)) return '';
        const o = opts || {};
        const closed = isCollapsed(key);
        const bodyAttrs = o.focusBody ? 'tabindex="0"' : '';
        return `<div class="d-block sec ${o.cls || ''} ${closed ? 'collapsed' : ''}" data-sec="${key}">
            <button type="button" class="sec-head focusable" data-fk="sec-${key}" data-sec-toggle="${key}" aria-expanded="${!closed}">
              <h3>${title}</h3><span class="sec-chev" aria-hidden="true">▾</span>
            </button>
            <div class="sec-body ${o.focusBody ? 'focusable' : ''} ${o.bodyCls || ''}" data-fk="${key}" ${bodyAttrs} ${closed ? 'hidden' : ''}>${body}</div>
          </div>`;
    }

    function toggleSection(key) {
        const blk = root.querySelector(`.sec[data-sec="${key}"]`);
        if (!blk) return;
        const closed = !blk.classList.contains('collapsed');
        setCollapsed(key, closed);
        blk.classList.toggle('collapsed', closed);
        const head = blk.querySelector('.sec-head');
        const body = blk.querySelector('.sec-body');
        if (head) head.setAttribute('aria-expanded', String(!closed));
        if (body) body.hidden = closed;
        if (!closed) blk.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }

    // ------------------------------------------------------------ traduction

    // Comme sur le téléphone : traduction fournie avec la fiche -> affichée d'office,
    // bouton Traduire / Original dans la barre d'actions.
    let tr = { id: null, data: null, on: false, loading: false };

    function hasContent(t) {
        return !!t && ['description', 'whatsNew', 'aiNote'].some(k => t[k] && String(t[k]).trim());
    }

    function resetTranslation(d) {
        tr = { id: d.id, data: null, on: false, loading: false };
        if (hasContent(d.translation)) { tr.data = d.translation; tr.on = true; }
    }

    function trText(field) {
        const d = data;
        if (!d) return '';
        if (tr.on && tr.data) {
            const v = tr.data[field];
            if (v && String(v).trim()) return v;
        }
        if (field === 'aiNote') return d.aiNoteOriginal != null ? d.aiNoteOriginal : d.aiNote;
        return d[field];
    }

    function canTranslate(d) {
        return !!(d && (d.description || d.whatsNew || d.aiNoteOriginal || d.aiNote));
    }

    function onTranslateClick() {
        if (!data || tr.loading) return;
        if (tr.data) { tr.on = !tr.on; render(true); return; }
        tr.loading = true;
        renderActions();
        call('translateDetails', data.id);
    }

    window.onTranslation = function (json) {
        const t = typeof json === 'string' ? JSON.parse(json) : json;
        if (!data || String(t.id) !== String(data.id)) return;
        tr.loading = false;
        if (hasContent(t)) { tr.data = t; tr.on = true; render(true); }
        else renderActions();
    };

    window.onTranslationError = function (json) {
        const t = typeof json === 'string' ? JSON.parse(json) : (json || {});
        if (!data || (t.id != null && String(t.id) !== String(data.id))) return;
        tr.loading = false;
        renderActions();
    };

    // ------------------------------------------------------------ versions

    function versionCompatible(v) {
        const info = versionInfo[v.id];
        if (!info || info.error) return null; // inconnu (pas encore chargé)
        return window.TvArch ? window.TvArch.isAllowed(info.abi) : true;
    }

    // Filtre actif quand Paramètres › Compatibilité APK n'autorise pas toutes les architectures
    function archFilterOn() {
        const T = window.TvArch;
        if (!T || typeof T.allowed !== 'function') return false;
        const allowed = T.allowed() || [];
        const all = (T.all || []).concat(['universal']);
        return !all.length || all.some(a => !allowed.includes(a));
    }

    function fmtAbi(abi) {
        if (!abi || !abi.length) return '';
        const short = { 'arm64-v8a': 'ARM64', 'armeabi-v7a': 'ARM32', 'armeabi': 'ARM', 'x86_64': 'x86_64', 'x86': 'x86', 'universal': 'Universelle' };
        return abi.map(a => short[a] || a).join(' / ');
    }

    function renderVersions(focusKey) {
        const block = root.querySelector('#versions-block');
        if (!block || !data) return;
        const a = document.activeElement;
        const keep = focusKey || (a && block.contains(a) ? a.dataset.fk : null);
        const installedCode = state && state.installedVersionCode >= 0 ? state.installedVersionCode : null;

        // Gonzo 03/12 : plus récentes toujours en haut, plus de bouton de tri ni de bouton
        // « Compatibles seulement ». Le filtre suit Paramètres › Compatibilité APK et son état
        // s'affiche dans le titre : « Versions (x) · Compatibles seulement ».
        const list0 = data.versions.slice().sort((x, y) => {
            const tx = (versionInfo[x.id] || {}).time, ty = (versionInfo[y.id] || {}).time;
            if (tx && ty && tx !== ty) return ty - tx;
            return y.code - x.code;
        });
        const total = list0.length;
        const pending = list0.some(v => !versionInfo[v.id]);
        const compatOn = archFilterOn();
        const list = compatOn ? list0.filter(v => versionCompatible(v) !== false) : list0;
        const hidden = total - list.length;

        block.innerHTML = `
            ${compatOn && pending ? '<div class="d-more" style="margin-bottom:8px">Vérification des architectures…</div>' : ''}
            ${hidden ? `<div class="d-more" style="margin-bottom:8px">${hidden} version(s) incompatible(s) masquée(s)</div>` : ''}
            <div class="versions">${list.map(v => {
                const info = versionInfo[v.id] || {};
                const comp = versionCompatible(v);
                const meta = [
                    info.time ? fmtDate(info.time) : '',
                    fmtAbi(info.abi),
                    'code ' + v.code, 'API ' + v.sdk, v.downloads + ' téléch.',
                ].filter(Boolean).join(' · ');
                return `
                  <div class="version focusable ${v.current ? 'current' : ''} ${installedCode === v.code ? 'installed' : ''} ${comp === false ? 'incompatible' : ''}"
                       tabindex="0" data-fk="v-${esc(v.id)}" data-version="${esc(v.id)}" data-code="${v.code}">
                    <span class="v-name">v${esc(v.name)}${v.current ? ' · affichée' : ''}</span>
                    <span class="v-meta">${esc(meta)}</span>
                  </div>`;
            }).join('')}</div>`;

        const count = root.querySelector('#versions-count');
        if (count) count.textContent = `(${list.length})`;
        const compatTag = root.querySelector('#versions-compat');
        if (compatTag) compatTag.hidden = !compatOn;
        block.querySelectorAll('[data-action]').forEach(b => b.addEventListener('click', () => onAction(b.dataset.action)));
        block.querySelectorAll('.version').forEach(v => v.addEventListener('click', () => {
            if (v.dataset.version !== String(data.id)) open(v.dataset.version);
        }));
        if (keep) {
            const el = block.querySelector(`[data-fk="${CSS.escape(keep)}"]`) || block.querySelector('.focusable');
            if (el) el.focus({ preventScroll: true });
        }
    }

    // ------------------------------------------------------------ avis et discussion

    // Gonzo 02/12 : la rubrique Avis montre tous les avis (page par page) et la discussion
    // de l'appli, sans quitter l'interface TV. Écrire reste dans l'écran Appteka classique.
    let rv = { id: null };

    function resetReviews(d) {
        const first = (d.reviews || []).slice();
        rv = {
            id: d.id,
            tab: 'reviews',
            reviews: first,
            reviewsMore: first.length >= 10 || (d.rateCount || 0) > first.length,
            reviewsLoading: false,
            reviewsError: false,
            chat: null,            // null = pas encore chargée
            chatMore: true,
            chatLoading: false,
            chatError: false,
        };
    }

    function fmtTime(t) {
        if (!t) return '';
        const ms = t > 1e12 ? t : t * 1000;
        const loc = (window.TvI18n && window.TvI18n.locale) || 'fr-FR';
        return new Date(ms).toLocaleString(loc, { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
    }

    function requestReviews() {
        if (!data || rv.reviewsLoading || !rv.reviewsMore) return;
        const last = rv.reviews[rv.reviews.length - 1];
        rv.reviewsLoading = true; rv.reviewsError = false;
        call('loadReviews', data.id, last && last.rateId ? last.rateId : '');
    }

    function requestDiscussion() {
        if (!data || !data.topicId || rv.chatLoading || !rv.chatMore) return;
        const oldest = rv.chat && rv.chat.length ? rv.chat[rv.chat.length - 1].msgId : -1;
        rv.chatLoading = true; rv.chatError = false;
        call('loadDiscussion', data.id, data.topicId, oldest);
    }

    function reviewsTab(tab) {
        rv.tab = tab;
        if (tab === 'chat' && rv.chat === null) requestDiscussion();
        renderReviews(tab === 'chat' ? 'rv-tab-chat' : 'rv-tab-reviews');
    }

    function renderReviews(focusKey) {
        const block = root.querySelector('#reviews-block');
        if (!block || !data) return;
        if (rv.id !== data.id) resetReviews(data);
        const a = document.activeElement;
        const keep = focusKey || (a && block.contains(a) ? a.dataset.fk : null);
        const onChat = rv.tab === 'chat';
        const count = Math.max(data.rateCount || 0, rv.reviews.length);

        // fiche sans avis dans sa réponse mais avec des notes : première page tout de suite
        if (!onChat && !rv.reviews.length && rv.reviewsMore && !rv.reviewsLoading && !rv.reviewsError) requestReviews();

        let list = '', foot = '';
        if (!onChat) {
            list = rv.reviews.map(r => `
              <div class="review focusable" tabindex="0" data-fk="rv-${esc(r.rateId || '')}-${esc(r.time || '')}">
                <span class="stars">${stars(r.score)}</span><span class="who">${esc(r.author || '')}</span>
                ${r.time ? `<span class="when">${esc(fmtDate(r.time))}</span>` : ''}
                ${r.text ? `<div class="txt">${esc(r.text)}</div>` : ''}
              </div>`).join('');
            if (!rv.reviews.length && !rv.reviewsLoading) list = '<div class="d-more">Aucun avis pour l\'instant.</div>';
            if (rv.reviewsLoading) foot = '<div class="d-more">Chargement…</div>';
            else if (rv.reviewsError) foot = '<button class="mini-btn focusable" data-fk="rv-more" data-action="rv-more">Réessayer</button>';
            else if (rv.reviewsMore) foot = '<button class="mini-btn focusable" data-fk="rv-more" data-action="rv-more">Voir plus d\'avis</button>';
        } else if (!data.topicId) {
            list = '<div class="d-more">Aucun message dans la discussion.</div>';
        } else {
            list = (rv.chat || []).map(m => {
                const text = m.text || '';
                const att = m.attachments ? `<div class="att">📎 ${m.attachments} image(s)</div>` : '';
                return `
                  <div class="review msg focusable ${m.type ? 'sys' : ''}" tabindex="0" data-fk="msg-${esc(m.msgId)}">
                    <span class="who">${esc(m.author || '')}</span><span class="when">${esc(fmtTime(m.time))}</span>
                    ${text ? `<div class="txt">${esc(text)}</div>` : ''}${att}
                  </div>`;
            }).join('');
            if (rv.chat && !rv.chat.length && !rv.chatLoading) list = '<div class="d-more">Aucun message dans la discussion.</div>';
            if (rv.chatLoading) foot = '<div class="d-more">Chargement…</div>';
            else if (rv.chatError) foot = '<button class="mini-btn focusable" data-fk="msg-more" data-action="msg-more">Réessayer</button>';
            else if (rv.chatMore && rv.chat && rv.chat.length) foot = '<button class="mini-btn focusable" data-fk="msg-more" data-action="msg-more">Messages plus anciens</button>';
        }

        block.innerHTML = `
            <div class="v-tools rv-tabs">
              <button class="mini-btn focusable ${onChat ? '' : 'on'}" data-fk="rv-tab-reviews" data-action="rv-reviews">Avis (${count})</button>
              <button class="mini-btn focusable ${onChat ? 'on' : ''}" data-fk="rv-tab-chat" data-action="rv-chat">Discussion</button>
              <button class="mini-btn focusable" data-fk="classic-reviews" data-action="classic-reviews">Écrire un avis ou un message</button>
            </div>
            <div class="rv-list">${list}</div>
            ${foot ? `<div class="mini-row rv-foot">${foot}</div>` : ''}`;

        block.querySelectorAll('[data-action]').forEach(b => b.addEventListener('click', (e) => {
            e.stopPropagation(); onAction(b.dataset.action);
        }));
        if (keep) {
            const el = block.querySelector(`[data-fk="${CSS.escape(keep)}"]`);
            if (el) el.focus({ preventScroll: true });
            else if (a && !document.body.contains(a)) {
                const f = block.querySelector('.rv-foot .focusable') || block.querySelector('.rv-list .focusable:last-child') ||
                    block.querySelector('.focusable');
                if (f) f.focus({ preventScroll: true });
            }
        }
    }

    function focusInReviews() {
        const block = root.querySelector('#reviews-block');
        return !!(block && block.contains(document.activeElement));
    }

    window.onReviews = function (json) {
        const o = typeof json === 'string' ? JSON.parse(json) : json;
        if (!data || String(o.id) !== String(data.id) || rv.id !== data.id) return;
        const seen = new Set(rv.reviews.map(r => String(r.rateId)));
        const fresh = (o.entries || []).filter(r => !seen.has(String(r.rateId)));
        rv.reviews = rv.reviews.concat(fresh);
        rv.reviewsLoading = false;
        if (!fresh.length) rv.reviewsMore = false;
        // la sélection passe au 1er avis ajouté, seulement si elle était déjà dans la rubrique
        // (« Voir plus d'avis ») : le chargement automatique ne vole plus le focus.
        renderReviews(fresh.length && focusInReviews() ? `rv-${fresh[0].rateId || ''}-${fresh[0].time || ''}` : null);
    };

    window.onReviewsError = function (json) {
        const o = typeof json === 'string' ? JSON.parse(json) : json;
        if (!data || String(o.id) !== String(data.id)) return;
        rv.reviewsLoading = false; rv.reviewsError = true;
        renderReviews();
    };

    window.onDiscussion = function (json) {
        const o = typeof json === 'string' ? JSON.parse(json) : json;
        if (!data || String(o.id) !== String(data.id) || rv.id !== data.id) return;
        const seen = new Set((rv.chat || []).map(m => String(m.msgId)));
        // les plus récents en haut
        const fresh = (o.messages || []).filter(m => !seen.has(String(m.msgId))).sort((x, y) => y.msgId - x.msgId);
        const firstPage = rv.chat === null;
        rv.chat = (rv.chat || []).concat(fresh);
        rv.chatLoading = false;
        if (!fresh.length) rv.chatMore = false;
        renderReviews(!firstPage && fresh.length && focusInReviews() ? 'msg-' + fresh[0].msgId : null);
    };

    window.onDiscussionError = function (json) {
        const o = typeof json === 'string' ? JSON.parse(json) : json;
        if (!data || String(o.id) !== String(data.id)) return;
        rv.chatLoading = false; rv.chatError = true;
        if (rv.chat === null) rv.chat = [];
        renderReviews();
    };

    function requestVersionsInfo() {
        if (!data || !data.versions || !data.versions.length) return;
        if (versionsRequestedFor === data.id) return;
        versionsRequestedFor = data.id;
        const ids = data.versions.map(v => String(v.id)).filter(id => !versionInfo[id]);
        // la version affichée est déjà connue
        versionInfo[String(data.id)] = { abi: data.abi || [], time: data.time };
        const rest = ids.filter(id => id !== String(data.id));
        if (rest.length && window.Android && window.Android.loadVersionsInfo) window.Android.loadVersionsInfo(JSON.stringify(rest));
        else renderVersions();
    }

    let versionsRenderTimer = null;
    window.onVersionInfo = function (json) {
        const v = typeof json === 'string' ? JSON.parse(json) : json;
        versionInfo[String(v.id)] = v;
        // Gonzo 03/12 : un seul rafraîchissement quand toutes les réponses sont là. Avant, la
        // liste (triée et filtrée par architecture) se redessinait à chaque réponse : sa hauteur
        // changeait sans arrêt et la rubrique Avis, juste dessous, sautait (« ça clignote »).
        // Filet de sécurité : rendu après 2,5 s sans nouvelle réponse.
        clearTimeout(versionsRenderTimer);
        const waiting = data && data.versions && data.versions.some(x => !versionInfo[String(x.id)]);
        versionsRenderTimer = setTimeout(() => renderVersions(), waiting ? 2500 : 0);
    };

    // ------------------------------------------------------------ actions

    function renderActions() {
        const box = root.querySelector('#d-actions');
        const note = root.querySelector('#d-note');
        if (!box || !data) return;
        const focusedKey = document.activeElement && box.contains(document.activeElement)
            ? document.activeElement.dataset.fk : null;

        const d = data;
        const s = state || { installedVersionCode: -1, download: DL_IDLE, install: 'idle' };
        const installed = s.installedVersionCode >= 0;
        const dl = s.download;
        const downloading = dl === DL_AWAIT || dl === DL_STARTED || (dl >= 0 && dl < 100);
        const installing = s.install && s.install !== 'idle';
        const risky = d.security && d.security.status === 'completed' &&
            (d.security.verdict === 'malware' || d.security.verdict === 'suspicious');

        const btns = [];
        let progress = '';
        let noteText = '';

        if (downloading || installing) {
            let label, pct = null;
            if (installing) {
                // Gonzo 02/12 : plus de texte « Confirmez l'installation à l'écran ».
                label = s.install === 'writing' ? `Préparation de l'installation ${s.installPercent || 0} %`
                    : 'Installation…';
                if (s.install === 'writing') pct = s.installPercent || 0;
            } else if (dl >= 0) {
                label = `Téléchargement ${dl} %`; pct = dl;
            } else {
                label = 'Démarrage du téléchargement…';
            }
            progress = `<div class="d-progress"><div class="d-progress-label">${label}</div>
                <div class="d-progress-bar"><div class="d-progress-fill ${pct == null ? 'indeterminate' : ''}"
                style="${pct == null ? '' : 'width:' + pct + '%'}"></div></div></div>`;
            btns.push(['cancel', 'Annuler', 'danger']);
        } else {
            const installLabel = risky && confirmRisk ? 'Installer quand même' : null;
            if (!installed) {
                btns.push(['install', installLabel || (dl === DL_ERROR ? 'Réessayer l\'installation' : 'Installer'), risky ? 'warn' : 'primary']);
            } else if (s.installedVersionCode < d.versionCode) {
                btns.push(['install', installLabel || 'Mettre à jour', risky ? 'warn' : 'update']);
                if (s.launchable) btns.push(['launch', 'Ouvrir', '']);
                btns.push(['uninstall', 'Désinstaller', 'danger']);
            } else {
                if (s.launchable) btns.push(['launch', 'Ouvrir', 'primary']);
                btns.push(['uninstall', 'Désinstaller', 'danger']);
                if (s.installedVersionCode > d.versionCode) {
                    noteText = `Version plus récente installée (${esc(s.installedVersionName || s.installedVersionCode)}). ` +
                        'Désinstalle-la d\'abord pour installer celle-ci.';
                }
            }
            if (installed && s.installedVersionCode === d.versionCode) {
                noteText = noteText || `Installée (v${esc(s.installedVersionName || d.version)})`;
            }
            if (dl === DL_ERROR) noteText = 'Le téléchargement a échoué.' + (s.downloadError ? ` (${esc(s.downloadError)})` : '') +
                (s.downloadErrorDetail ? ` Reçu : ${esc(s.downloadErrorDetail)}` : '');
        }
        if (risky && confirmRisk && !downloading && !installing) {
            noteText = d.security.verdict === 'malware'
                ? '⛔ L\'analyse a détecté un logiciel malveillant. Appuie encore pour installer quand même.'
                : '⚠ L\'analyse juge cette app suspecte. Appuie encore pour installer quand même.';
        }
        const fav = window.TvFavorites && window.TvFavorites.has(d.id);
        btns.push(['fav', fav ? '★ Favori' : '☆ Favori', fav ? 'fav-on' : '']);
        if (document.documentElement.classList.contains('mobile')) btns.push(['send-tv', '📺 Envoyer à la TV', '']);
        if (d.authorId) btns.push(['author', 'Store de ' + (d.author || 'l\'auteur'), '']);
        if (canTranslate(d)) {
            btns.push(['translate', tr.loading ? '🌐 Traduction…' : tr.on ? '🌐 Original' : '🌐 Traduire', tr.on ? 'tr-on' : '']);
        }

        const signature = JSON.stringify(btns);
        const existingProgress = box.querySelector('.d-progress');
        if (box.dataset.actionSignature === signature && existingProgress && progress) {
            const temp = document.createElement('div');
            temp.innerHTML = progress;
            const label = existingProgress.querySelector('.d-progress-label');
            const nextLabel = temp.querySelector('.d-progress-label');
            if (label.textContent !== nextLabel.textContent) label.textContent = nextLabel.textContent;
            const fill = existingProgress.querySelector('.d-progress-fill');
            const nextFill = temp.querySelector('.d-progress-fill');
            fill.classList.toggle('indeterminate', nextFill.classList.contains('indeterminate'));
            fill.style.width = nextFill.style.width;
            return;
        }
        box.dataset.actionSignature = signature;
        box.innerHTML = btns.map(([act, label, cls]) =>
            `<button class="btn focusable ${cls}" data-fk="act-${act}" data-action="${act}">${label}</button>`
        ).join('') + progress;
        note.innerHTML = noteText ? `<div class="d-note">${noteText}</div>` : '';

        box.querySelectorAll('[data-action]').forEach(b => b.addEventListener('click', () => onAction(b.dataset.action)));

        // Rendre le focus au même bouton (ou au premier si l'ancien a disparu)
        if (focusedKey) {
            const again = box.querySelector(`[data-fk="${focusedKey}"]`) || box.querySelector('.btn');
            if (again) again.focus({ preventScroll: true });
        }

        // Marque la version installée dans la liste
        root.querySelectorAll('.version').forEach(v => {
            v.classList.toggle('installed', installed && Number(v.dataset.code) === s.installedVersionCode);
        });
    }

    function focusFirstAction() {
        const b = root.querySelector('#d-actions .btn');
        if (b) b.focus({ preventScroll: true });
    }

    function onAction(act) {
        const d = data;
        if (!d) return;
        const risky = d.security && d.security.status === 'completed' &&
            (d.security.verdict === 'malware' || d.security.verdict === 'suspicious');
        switch (act) {
            case 'install':
                if (risky && !confirmRisk) { confirmRisk = true; renderActions(); return; }
                confirmRisk = false;
                state = Object.assign({}, state || {}, { download: DL_AWAIT });
                renderActions();
                call('install', d.id);
                break;
            case 'cancel': call('cancel', d.id); break;
            case 'launch': call('launch', d.package); break;
            case 'uninstall': call('uninstall', d.package); break;
            case 'send-tv': call('sendToTv', d.id, d.name || ''); break;
            case 'back': back(); break;
            case 'classic-reviews': call('openClassic', 'details', d.id); break;
            case 'rv-reviews': reviewsTab('reviews'); break;
            case 'rv-chat': reviewsTab('chat'); break;
            case 'rv-more': requestReviews(); renderReviews('rv-more'); break;
            case 'msg-more': requestDiscussion(); renderReviews('msg-more'); break;
            case 'author': if (window.TvAuthor) window.TvAuthor.open(d.authorId, d.author); break;
            case 'translate': onTranslateClick(); break;
            case 'fav':
                if (window.TvFavorites) {
                    window.TvFavorites.toggle({
                        id: d.id, name: d.name, icon: d.icon, downloads: d.downloadsText,
                        size: d.size, package: d.package,
                    });
                }
                renderActions();
                break;
            case 'ai':
                data.aiStatus = 'pending';
                render(false);
                const ai = root.querySelector('[data-fk="ai"]');
                if (ai) ai.focus({ preventScroll: true });
                call('requestAISummary', d.id);
                break;
        }
    }

    function bindEvents() {
        root.querySelectorAll('[data-action="ai"]').forEach(b => b.addEventListener('click', () => onAction('ai')));
        root.querySelectorAll('[data-action="back"], [data-action="classic-reviews"]').forEach(b =>
            b.addEventListener('click', (e) => { e.stopPropagation(); onAction(b.dataset.action); }));
        root.querySelectorAll('[data-sec-toggle]').forEach(b => b.addEventListener('click', (e) => {
            e.stopPropagation(); toggleSection(b.dataset.secToggle);
        }));
        root.querySelectorAll('.shot').forEach(img => img.addEventListener('click', () => openViewer(Number(img.dataset.shot))));
        root.querySelectorAll('.expandable').forEach(b => b.addEventListener('click', () => expand(b)));
    }

    function expand(block) {
        const t = block.querySelector('.d-text.clamped');
        if (t) { t.classList.remove('clamped'); const m = block.querySelector('.d-more'); if (m) m.remove(); return; }
        const p = block.querySelector('.d-perms');
        if (p && data) {
            const list = data.permissions.map(x => x.replace(/^android\.permission\./, '')).join('\n');
            p.textContent = list || 'aucune';
            p.style.whiteSpace = 'pre-line';
        }
    }

    // ------------------------------------------------------------ visionneuse

    viewer.addEventListener('click', () => { if (!viewer.classList.contains('hidden')) closeViewer(); });

    function openViewer(i) {
        viewerShots = (data && data.screenshots) || [];
        if (!viewerShots.length) return;
        viewerIndex = i;
        showShot();
        viewer.classList.remove('hidden');
        viewer.focus();
    }
    function showShot() {
        viewerImg.src = viewerShots[viewerIndex].original || viewerShots[viewerIndex].preview;
        viewer.querySelector('.viewer-hint').textContent =
            `${viewerIndex + 1} / ${viewerShots.length} · ◀ ▶ pour défiler · Retour pour fermer`;
    }
    function closeViewer() {
        viewer.classList.add('hidden');
        viewerImg.src = '';
        const shot = root.querySelector(`[data-shot="${viewerIndex}"]`);
        if (shot) shot.focus();
    }

    // ------------------------------------------------------------ navigation D-pad

    function focusables() {
        return Array.from(root.querySelectorAll('.focusable, .app-card'))
            .filter(el => el.offsetParent !== null);
    }

    // Navigation spatiale : élément le plus proche dans la direction demandée
    function move(dir) {
        const cur = document.activeElement;
        const list = focusables();
        if (!list.includes(cur)) { focusFirstAction(); return; }
        const r = cur.getBoundingClientRect();
        const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
        let best = null, bestScore = Infinity;
        for (const el of list) {
            if (el === cur) continue;
            const e = el.getBoundingClientRect();
            const ex = e.left + e.width / 2, ey = e.top + e.height / 2;
            let main, cross;
            // Haut/bas : écart horizontal entre les deux éléments (0 s'ils se chevauchent), pas
            // entre leurs centres. Sinon un titre ou une carte pleine largeur « saute » les petits
            // boutons alignés à gauche (onglets Avis / Discussion / Écrire, Gonzo 03/12).
            const gapX = Math.max(0, e.left - r.right, r.left - e.right);
            const tie = Math.abs(e.left - r.left) * 0.05;
            if (dir === 'down') { if (e.top < r.bottom - 4) continue; main = e.top - r.bottom; cross = gapX * 2 + tie; }
            else if (dir === 'up') { if (e.bottom > r.top + 4) continue; main = r.top - e.bottom; cross = gapX * 2 + tie; }
            else if (dir === 'right') {
                if (e.left < r.right - 4) continue;
                if (e.bottom < r.top || e.top > r.bottom) continue; // même ligne
                main = e.left - r.right; cross = Math.abs(ey - cy);
            } else {
                if (e.right > r.left + 4) continue;
                if (e.bottom < r.top || e.top > r.bottom) continue;
                main = r.left - e.right; cross = Math.abs(ey - cy);
            }
            const score = main + cross * 2;
            if (score < bestScore) { bestScore = score; best = el; }
        }
        if (best) {
            best.focus({ preventScroll: true });
            best.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'center' });
        } else if (dir === 'up') {
            root.scrollTo({ top: 0, behavior: 'smooth' });
        } else if (dir === 'down') {
            // Bas de page : défile le texte long
            root.scrollBy({ top: 200, behavior: 'smooth' });
        }
    }

    function handleKey(e) {
        if (!viewer.classList.contains('hidden')) {
            if (e.key === 'ArrowRight') { viewerIndex = (viewerIndex + 1) % viewerShots.length; showShot(); }
            else if (e.key === 'ArrowLeft') { viewerIndex = (viewerIndex - 1 + viewerShots.length) % viewerShots.length; showShot(); }
            else if (e.key === 'Escape' || e.key === 'Enter') closeViewer();
            e.preventDefault();
            return true;
        }
        if (authorOpen()) return authorKey(e);
        if (!isOpen()) return false;
        const dirs = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' };
        if (dirs[e.key]) { e.preventDefault(); move(dirs[e.key]); return true; }
        if (e.key === 'Escape') { e.preventDefault(); back(); return true; }
        if (e.key === 'Enter') {
            const el = document.activeElement;
            if (el && el.classList.contains('app-card')) return false; // géré par la carte
            if (el && root.contains(el)) { e.preventDefault(); el.click(); }
            return true;
        }
        // Raccourci : touche jaune / F = favori
        if (e.key === 'ColorF2Yellow' || e.key === 'Yellow' || e.key === 'f' || e.key === 'F') {
            const el = document.activeElement;
            if (!(el && el.classList.contains('app-card'))) onAction('fav');
            return true;
        }
        // Raccourci : touche D / lecture = installer
        if (e.key === 'd' || e.key === 'D' || e.key === 'MediaPlay') {
            const el = document.activeElement;
            if (el && el.classList.contains('app-card')) return true; // la carte s'en charge
            if (root.querySelector('[data-action="install"]')) onAction('install');
            return true;
        }
        return true;
    }

    // ------------------------------------------------------------ appels Android

    window.onDetails = function (json) {
        const d = typeof json === 'string' ? JSON.parse(json) : json;
        if (!isOpen() || String(d.id) !== stack[stack.length - 1]) return;
        const first = !data || data.id !== d.id;
        data = d;
        if (first || tr.id !== d.id) resetTranslation(d);
        if (rv.id !== d.id) resetReviews(d);
        else if (!tr.data && hasContent(d.translation)) tr.data = d.translation;
        render(!first);
    };

    window.onDetailsError = function () {
        if (!isOpen()) return;
        root.innerHTML = `<div class="d-loading">Impossible de charger la fiche.<br>Retour pour revenir.</div>`;
    };

    window.onAppState = function (json) {
        const s = typeof json === 'string' ? JSON.parse(json) : json;
        if (!data || String(s.id) !== String(data.id)) return;
        state = s;
        renderActions();
    };

    window.onAIError = function () {
        if (!data) return;
        data.aiStatus = 'idle';
        render(true);
    };

    // ------------------------------------------------------------ store d'un auteur

    const authorEl = document.getElementById('author');
    let author = null;        // {id, name, key, apps}
    let authorReturn = null;

    function authorOpen() { return !authorEl.classList.contains('hidden'); }

    // opts.focusHome (Gonzo 02/12) : ouvert depuis l'icône Store de l'accueil, la sélection
    // part sur « Supprimer de l'accueil » pour pouvoir retirer le store tout de suite.
    function openAuthor(id, name, opts) {
        if (!id) return;
        authorReturn = document.activeElement;
        author = { id: String(id), name: name || ('profil ' + id), key: 'author:' + id, apps: undefined,
            focusHome: !!(opts && opts.focusHome) };
        authorEl.classList.remove('hidden');
        renderAuthor();
        call('loadSource', author.key, 'profile', author.id);
    }

    function closeAuthor(restoreFocus) {
        authorEl.classList.add('hidden');
        authorEl.innerHTML = '';
        author = null;
        if (!restoreFocus) return;
        if (authorReturn && document.body.contains(authorReturn)) authorReturn.focus({ preventScroll: true });
        else {
            // la rangée Store vient d'être retirée de l'accueil : sélection sur la 1re rangée
            const f = document.querySelector('#rows .app-card, #rows .row-icon');
            if (f) f.focus({ preventScroll: true });
        }
    }

    function authorOnHome() {
        return !!(author && window.TvStore && window.TvStore.getProfile && window.TvStore.getProfile() === author.id);
    }

    function authorHomeLabel() { return authorOnHome() ? 'Supprimer de l\'accueil' : 'Afficher sur l\'accueil'; }

    // Gonzo 02/12 : bouton TV / Global de chaque store (TV par défaut), mémorisé par store.
    function authorScope() { return author && window.TvStore && window.TvStore.scope ? window.TvStore.scope(author.id) : 'global'; }
    function authorScopeLabel() { return authorScope() === 'tv' ? '📺 TV' : '🌐 Global'; }
    function toggleAuthorScope() {
        if (!author || !window.TvStore || !window.TvStore.setScope) return;
        const next = authorScope() === 'tv' ? 'global' : 'tv';
        window.TvStore.setScope(author.id, next);
        const s = document.getElementById('status');
        if (s) s.textContent = next === 'tv' ? `Store de ${author.name} : applis TV seulement` : `Store de ${author.name} : toutes les applis`;
        renderAuthor();
        const b = authorEl.querySelector('[data-fk="author-scope"]');
        if (b) b.focus({ preventScroll: true });
    }

    // Bouton bascule : Afficher sur l'accueil ↔ Supprimer de l'accueil
    function toggleAuthorHome() {
        if (!author || !window.TvStore) return;
        const s = document.getElementById('status');
        if (authorOnHome()) {
            window.TvStore.clear();
            if (s) s.textContent = `Store de ${author.name} retiré de l'accueil`;
        } else {
            window.TvStore.setProfile(author.id, author.name.indexOf('profil ') === 0 ? '' : author.name);
            if (s) s.textContent = `Store de ${author.name} ajouté à l'accueil`;
        }
        const b = authorEl.querySelector('[data-fk="author-home"]');
        if (b) {
            b.textContent = authorHomeLabel();
            b.classList.toggle('danger', authorOnHome());
            b.focus({ preventScroll: true });
        }
    }

    function renderAuthor() {
        if (!author) return;
        const a = document.activeElement;
        const keepId = a && authorEl.contains(a) ? (a.dataset.id || a.dataset.fk) : null;
        const all = author.apps;
        const archOk = all ? all.filter(x => !window.TvArch || window.TvArch.isAllowed(x.abi)) : all;
        const hidden = all && archOk ? all.length - archOk.length : 0;
        // mêmes filtres de contenu que les catégories de l'accueil
        const f = archOk && window.TvStore && window.TvStore.filter ? window.TvStore.filter(archOk, author.id) : { apps: archOk, hidden: 0, pending: 0, catHidden: 0 };
        const apps = f.apps;
        authorEl.innerHTML = `
            <div class="author-head">
              <button class="close-btn back-btn mobile-only" type="button" data-fk="author-back" aria-label="Retour">←</button>
              <div style="flex:1;min-width:0">
                <div class="author-title">Store de ${esc(author.name)}</div>
                <div class="author-sub">Profil ${esc(author.id)}${apps ? ' · ' + apps.length + ' app(s)' : ''}${hidden ? ' · ' + hidden + ' masquée(s) (architecture)' : ''}</div>
                ${f.catHidden ? `<div class="author-sub">${f.catHidden} masquée(s) hors catégorie TV (bouton Global pour tout voir)</div>` : ''}
                ${f.hidden ? `<div class="author-sub">${f.hidden} masquée(s) par les filtres</div>` : ''}
                ${f.pending ? `<div class="author-sub">Vérification des langues…</div>` : ''}
              </div>
              <div class="d-actions">
                <button class="btn focusable" data-fk="author-scope" title="Filtre de ce store : TV ou Global">${authorScopeLabel()}</button>
                <button class="btn focusable ${authorOnHome() ? 'danger' : ''}" data-fk="author-home">${authorHomeLabel()}</button>
              </div>
            </div>
            <div class="author-grid">${
                all === undefined ? '<div class="d-loading" style="height:auto;padding:40px">Chargement…</div>'
                : all === null ? '<div class="d-loading" style="height:auto;padding:40px">Erreur réseau</div>'
                : !apps.length ? `<div class="d-loading" style="height:auto;padding:40px">${f.hidden || f.pending || f.catHidden ? 'Aucune application ne correspond aux filtres' : 'Aucune application'}</div>` : ''
            }</div>`;
        const grid = authorEl.querySelector('.author-grid');
        (apps || []).forEach(app => grid.appendChild(window.TvCards.create(app)));
        const backBtn = authorEl.querySelector('[data-fk="author-back"]');
        if (backBtn) backBtn.addEventListener('click', () => closeAuthor(true));
        authorEl.querySelector('[data-fk="author-home"]').addEventListener('click', toggleAuthorHome);
        authorEl.querySelector('[data-fk="author-scope"]').addEventListener('click', toggleAuthorScope);
        let target = keepId && (authorEl.querySelector(`.app-card[data-id="${CSS.escape(keepId)}"]`) ||
            authorEl.querySelector(`[data-fk="${CSS.escape(keepId)}"]`));
        if (!target && author.focusHome) target = authorEl.querySelector('[data-fk="author-home"]');
        if (!target) target = grid.querySelector('.app-card') || authorEl.querySelector('.btn');
        if (target) target.focus({ preventScroll: true });
    }

    function authorKey(e) {
        const dir = window.TvNav.DIRS[e.key];
        if (dir) { e.preventDefault(); window.TvNav.move(authorEl, dir); return true; }
        if (e.key === 'Escape') { e.preventDefault(); closeAuthor(true); return true; }
        if (e.key === 'Enter') {
            const el = document.activeElement;
            if (el && el.classList.contains('app-card')) return true; // la carte ouvre la fiche
            if (el && authorEl.contains(el)) { e.preventDefault(); el.click(); }
            return true;
        }
        return true;
    }

    window.TvAuthor = {
        open: openAuthor,
        isOpen: authorOpen,
        onApps(key, apps) {
            if (!author || author.key !== key) return;
            const first = author.apps === undefined;
            author.apps = apps;
            renderAuthor();
            // 1re réponse : sélection sur la première app
            const card = first && !author.focusHome && authorEl.querySelector('.author-grid .app-card');
            if (card) card.focus({ preventScroll: true });
        },
        refresh() { if (author && author.apps) renderAuthor(); },
        onError(key) { if (author && author.key === key && author.apps === undefined) { author.apps = null; renderAuthor(); } },
    };

    // Retour (Gonzo 24/11) : tout fermer d'un coup pour revenir à l'accueil
    function closeAll() {
        let any = false;
        if (!viewer.classList.contains('hidden')) { closeViewer(); any = true; }
        if (authorOpen()) { closeAuthor(false); any = true; }
        if (isOpen()) { close(); any = true; }
        return any;
    }

    window.TvDetails = { open, close, isOpen, back, handleKey, closeAll };
})();
