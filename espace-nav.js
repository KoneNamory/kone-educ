// Espaces KONE.EDUC (parent, enseignant…) : un écran d'accueil avec des options à toucher.
// Chaque option ouvre une seule rubrique ; certaines options ouvrent une autre page.
// Utilisation : KE_espaceNav({ nom, question, apres, masquer, groupes: [[titre, [option…]]] })
// options de la page : apres / avant (où placer l'écran d'options), masquer, boite (grilles à replier)
// option = { id, cible (rubrique à ouvrir si différente de id), filtre ([états] à garder dans la liste, via data-ken-st), vide, titre (h2 à retrouver si la rubrique n'a pas d'identifiant), icone, nom, texte, compte, lien }
(function () {
  var CSS = [
    'body.ken-nav .ken-panel{display:none}',
    'body.ken-nav .ken-panel.ken-on{display:block;animation:kenIn .25s ease;scroll-margin-top:calc(var(--ken-top,0px) + 86px)}',
    'body.ken-nav .ken-panel.ken-on[hidden]{display:none}',
    '.ken-out{display:none!important}',
    '.ken-vide{margin:6px 0 14px;padding:18px;border-radius:14px;background:#f3f7ff;color:#5a6a8a;font-weight:700;text-align:center}',
    '@keyframes kenIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}',
    'body.ken-nav:not(.ken-mode) .ken-box{display:none}',
    'body.ken-mode .ken-box{display:block}',
    'body.ken-mode .ken-box>.d-col{display:block;margin:0}',
    'body.ken-mode .ken-hide,body.ken-mode #kenHome{display:none}',
    'body:not(.ken-mode) #kenBar{display:none}',
    '#kenHome{margin:6px 0 24px}',
    '.ken-top{display:flex;flex-wrap:wrap;gap:12px;align-items:center;justify-content:space-between;margin:4px 0 6px}',
    '.ken-top h2{margin:0;font:800 22px Manrope,Arial,sans-serif;color:#0d1b3d}',
    '.ken-grp{margin-top:18px}',
    '.ken-grp>h3{margin:0 0 10px;font:800 13px "DM Sans",Arial,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:#5a6a8a}',
    '.ken-tiles{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:12px}',
    '.ken-tile{position:relative;display:flex;gap:14px;align-items:flex-start;width:100%;margin:0;padding:16px;border:1px solid #e3ebf8;border-radius:18px;background:#fff;color:#0d1b3d;text-align:left;font:inherit;text-decoration:none;cursor:pointer;box-shadow:0 4px 14px rgba(21,61,140,.05);transition:transform .15s,box-shadow .15s,border-color .15s}',
    '.ken-tile:hover,.ken-tile:focus-visible{transform:translateY(-3px);border-color:#9fbaf5;box-shadow:0 16px 32px rgba(21,61,140,.13);outline:none}',
    '.ken-tile:active{transform:scale(.98)}',
    '.ken-tile[hidden]{display:none}',
    '.ken-ic{flex:none;display:grid;place-items:center;width:46px;height:46px;border-radius:14px;background:linear-gradient(135deg,#eaf1ff,#fff3e8);font-size:23px}',
    '.ken-tile b{display:block;font:800 16px Manrope,Arial,sans-serif;line-height:1.25}',
    '.ken-tile small{display:block;margin-top:4px;color:#5a6a8a;font-size:13px;line-height:1.4}',
    '.ken-tile.ken-link b::after{content:" ↗";color:#9fb0d0;font-weight:700}',
    '.ken-badge{position:absolute;top:12px;right:12px;min-width:24px;padding:3px 8px;border-radius:99px;background:#fa7518;color:#fff;font:800 12px "DM Sans",Arial,sans-serif;text-align:center;box-shadow:0 6px 14px rgba(250,117,24,.35)}',
    '.ken-badge.info{background:#eaf1ff;color:#1559eb;box-shadow:none}',
    '.ken-badge[data-v="0"],.ken-badge:empty{display:none}',
    '#kenBar{position:sticky;top:var(--ken-top,0px);z-index:20;display:flex;gap:10px;align-items:center;margin:8px 0 14px;padding:10px 12px;border:1px solid #e3ebf8;border-radius:16px;background:rgba(255,255,255,.96);backdrop-filter:blur(8px);box-shadow:0 10px 26px rgba(21,61,140,.08)}',
    '#kenBar button{margin:0;padding:10px 14px;border:1px solid #cfdcf5;border-radius:12px;background:#fff;color:#1559eb;font:800 14px "DM Sans",Arial,sans-serif;cursor:pointer;box-shadow:none;width:auto}',
    '#kenBar button.ken-back{background:linear-gradient(135deg,#1559eb,#3d7bff);border-color:transparent;color:#fff}',
    '#kenBar button:disabled{opacity:.35;cursor:default}',
    '#kenBar .ken-cur{flex:1;min-width:0;font:800 16px Manrope,Arial,sans-serif;color:#0d1b3d;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '#kenBar .ken-cur small{display:block;font:600 12px "DM Sans",Arial,sans-serif;color:#5a6a8a}',
    '@media(max-width:600px){#kenBar .ken-prev span,#kenBar .ken-next span{display:none}.ken-tiles{grid-template-columns:1fr 1fr}.ken-tile{flex-direction:column;gap:10px;padding:14px}.ken-tile small{display:none}.ken-badge{top:10px;right:10px}}'
  ].join('\n');

  window.KE_espaceNav = function (cfg) {
    var main = document.querySelector('main');
    if (!main) return;
    var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    var esc = function (v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };

    // Filtre d'une liste : n'affiche que les éléments dont data-ken-st contient l'un des états de l'option
    var actif = null, filtrage = false;
    function filtrer(el) {
      if (filtrage) return; filtrage = true;
      var f = actif && actif.el === el ? actif.filtre : null, n = 0;
      el.querySelectorAll('[data-ken-st]').forEach(function (it) {
        var ok = !f || it.getAttribute('data-ken-st').split(' ').some(function (x) { return f.indexOf(x) >= 0; });
        if (it.classList.contains('ken-out') === ok) it.classList.toggle('ken-out', !ok);
        if (ok) n++;
      });
      var v = el.querySelector(':scope > .ken-vide');
      if (f && !n && el.querySelector('[data-ken-st]')) {
        if (!v) { v = document.createElement('p'); v.className = 'ken-vide'; el.insertBefore(v, el.firstChild); }
        if (v.textContent !== (actif.vide || 'Rien à afficher ici pour le moment.')) v.textContent = actif.vide || 'Rien à afficher ici pour le moment.';
      } else if (v) v.remove();
      filtrage = false;
    }
    var filtres = [];
    function obsFiltre(el) {
      if (filtres.indexOf(el) >= 0) return; filtres.push(el);
      new MutationObserver(function () { if (actif && actif.el === el) filtrer(el); }).observe(el, { childList: true, subtree: true });
    }
    // Retrouver chaque rubrique (par identifiant, sinon par son titre)
    var sections = main.querySelectorAll('section.card');
    var LISTE = [];
    cfg.groupes.forEach(function (g) {
      g[1].forEach(function (o) {
        if (o.lien) return;
        var el = document.getElementById(o.cible || o.id);
        if (!el && o.titre) {
          for (var i = 0; i < sections.length; i++) {
            var h = sections[i].querySelector('h2');
            if (h && h.textContent.trim().indexOf(o.titre) === 0 && !sections[i].classList.contains('ken-panel')) { el = sections[i]; break; }
          }
          if (el && !el.id) el.id = o.id;
        }
        if (el) { el.classList.add('ken-panel'); o.el = el; LISTE.push(o); if (o.filtre) obsFiltre(el); }
      });
    });
    var IDS = {}; LISTE.forEach(function (o, i) { IDS[o.id] = i; });
    // Conteneurs des rubriques (grilles en deux colonnes) : masqués sur l'écran d'accueil
    LISTE.forEach(function (o) { var b = o.el.parentElement.closest(cfg.boite || '.d-grid'); if (b && main.contains(b)) b.classList.add('ken-box'); });
    (cfg.masquer || []).forEach(function (s) { document.querySelectorAll(s).forEach(function (e) { e.classList.add('ken-hide'); }); });

    var home = document.createElement('div'); home.id = 'kenHome';
    var html = '<div class="ken-top"><h2>' + esc(cfg.question || 'Que voulez-vous faire ?') + '</h2></div>';
    cfg.groupes.forEach(function (g) {
      var items = g[1].filter(function (o) { return o.lien || IDS[o.id] !== undefined; });
      if (!items.length) return;
      html += '<div class="ken-grp"><h3>' + esc(g[0]) + '</h3><div class="ken-tiles">';
      items.forEach(function (o) {
        var inner = '<span class="ken-ic" aria-hidden="true">' + o.icone + '</span><span><b>' + esc(o.nom) + '</b><small>' + esc(o.texte || '') + '</small></span>' +
          (o.compte ? '<span class="ken-badge' + (o.info ? ' info' : '') + '" data-count="' + esc(o.compte) + '"></span>' : '');
        html += o.lien ? '<a class="ken-tile ken-link" href="' + esc(o.lien) + '">' + inner + '</a>'
          : '<button type="button" class="ken-tile" data-go="' + esc(o.id) + '">' + inner + '</button>';
      });
      html += '</div></div>';
    });
    home.innerHTML = html;
    var bar = document.createElement('div'); bar.id = 'kenBar';
    bar.innerHTML = '<button type="button" class="ken-back">← Options</button><div class="ken-cur" id="kenCur"></div>' +
      '<button type="button" class="ken-prev" aria-label="Option précédente">‹ <span>Précédente</span></button><button type="button" class="ken-next" aria-label="Option suivante"><span>Suivante</span> ›</button>';
    var avant = cfg.avant && document.querySelector(cfg.avant);
    if (avant) avant.insertAdjacentElement('beforebegin', home);
    else ((cfg.apres && document.querySelector(cfg.apres)) || main.querySelector('.d-hero')).insertAdjacentElement('afterend', home);
    home.insertAdjacentElement('afterend', bar);
    document.body.classList.add('ken-nav');

    // Rubrique masquée, ou dans un bloc masqué (ex. vue administrateur ou vue enseignant)
    function cache(o) { return o.el.hidden || !!(o.el.parentElement && o.el.parentElement.closest('[hidden]')); }
    // Une rubrique masquée par la page (ex. « Mes disponibilités » avant validation) : option masquée aussi
    function synchro() {
      LISTE.forEach(function (o) { var t = home.querySelector('[data-go="' + o.id + '"]'); if (t && t.hidden !== cache(o)) t.hidden = cache(o); });
      home.querySelectorAll('.ken-grp').forEach(function (g) { var v = !g.querySelector('.ken-tile:not([hidden])'); if (g.hidden !== v) g.hidden = v; });
      home.querySelectorAll('[data-count]').forEach(function (s) {
        var src = document.getElementById(s.dataset.count), v = src ? src.textContent.trim() : '';
        v = /^\d+$/.test(v) && v !== '0' ? v : '';
        if (s.textContent !== v) s.textContent = v;
        if (s.dataset.v !== (v || '0')) s.dataset.v = v || '0';
      });
    }
    var obs = new MutationObserver(synchro);
    obs.observe(main, { attributes: true, attributeFilter: ['hidden'], subtree: true });
    home.querySelectorAll('[data-count]').forEach(function (s) { var el = document.getElementById(s.dataset.count); if (el) obs.observe(el, { childList: true, characterData: true, subtree: true }); });
    synchro();

    function enTete() {
      var h = 0;
      document.querySelectorAll('.ke-app').forEach(function (el) {
        var cs = getComputedStyle(el);
        if ((cs.position === 'sticky' || cs.position === 'fixed') && el.offsetHeight < 140) h = Math.max(h, el.getBoundingClientRect().bottom);
      });
      return Math.max(0, Math.round(h));
    }
    function visibles() { return LISTE.filter(function (o) { return !cache(o); }); }
    function afficher(id, defiler) {
      LISTE.forEach(function (o) { o.el.classList.remove('ken-on'); });
      actif = null;
      var i = IDS[id];
      if (i === undefined) {
        document.body.classList.remove('ken-mode');
        if (defiler) window.scrollTo({ top: 0, behavior: 'instant' });
        return;
      }
      var o = LISTE[i], vis = visibles(), j = vis.indexOf(o);
      o.el.classList.add('ken-on');
      actif = o; filtrer(o.el);
      document.body.classList.add('ken-mode');
      document.getElementById('kenCur').innerHTML = '<small>' + esc(cfg.nom || 'Mon espace') + (j >= 0 ? ' · ' + (j + 1) + ' / ' + vis.length : '') + '</small>' + o.icone + ' ' + esc(o.nom);
      bar.querySelector('.ken-prev').disabled = j <= 0;
      bar.querySelector('.ken-next').disabled = j < 0 || j === vis.length - 1;
      var haut = enTete();
      document.documentElement.style.setProperty('--ken-top', haut + 'px');
      // Les graphiques se redessinent à la bonne largeur
      setTimeout(function () { window.dispatchEvent(new Event('resize')); }, 30);
      if (defiler) {
        var monter = function () { window.scrollTo({ top: Math.max(0, o.el.getBoundingClientRect().top + window.scrollY - haut - bar.offsetHeight - 22), behavior: 'instant' }); };
        monter(); setTimeout(monter, 60);
      }
    }
    function aller(id) { if (('#' + id) === location.hash) afficher(id, true); else location.hash = id; }
    function depuisAdresse(defiler) { afficher(decodeURIComponent(location.hash.slice(1)), defiler); }
    function voisin(d) { var vis = visibles(), j = vis.indexOf(LISTE[IDS[location.hash.slice(1)]]); if (j >= 0 && vis[j + d]) aller(vis[j + d].id); }

    home.addEventListener('click', function (e) { var t = e.target.closest('[data-go]'); if (t) aller(t.dataset.go); });
    bar.querySelector('.ken-back').addEventListener('click', function () {
      if (location.hash) history.pushState('', document.title, location.pathname + location.search);
      afficher('', true);
    });
    bar.querySelector('.ken-prev').addEventListener('click', function () { voisin(-1); });
    bar.querySelector('.ken-next').addEventListener('click', function () { voisin(1); });
    window.addEventListener('hashchange', function () { depuisAdresse(true); });
    window.addEventListener('popstate', function () { depuisAdresse(true); });
    window.KE_espaceGo = aller;
    depuisAdresse(false);
  };
})();
