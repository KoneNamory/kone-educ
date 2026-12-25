// Administration KONE.EDUC : un écran d'accueil avec des options à toucher.
// Chaque option ouvre une seule rubrique (plus de longue page à faire défiler).
(function () {
  var main = document.querySelector('main');
  if (!main) return;

  // Rubriques sans identifiant : on leur en donne un d'après leur titre
  var NOMMER = { 'Activité': 'activite', 'Demandes de cours': 'demandes', 'Candidatures Enseignant': 'candidatures', 'Messages de contact': 'messages' };
  main.querySelectorAll(':scope > section.card').forEach(function (s) {
    if (s.id) return;
    var h = s.querySelector('h2'), t = h ? h.textContent.trim() : '';
    if (NOMMER[t]) s.id = NOMMER[t];
  });

  // [id, icône, titre, description, compteur (id d'un chiffre existant), rubriques liées]
  var GROUPES = [
    ['À traiter en priorité', [
      ['demandes', '📝', 'Demandes de cours', 'Attribuer un enseignant aux familles', 'kPending'],
      ['candidatures', '👩‍🏫', 'Candidatures enseignants', 'Vérifier les pièces et valider', 'kTeachers'],
      ['billing', '💰', 'Facturation et paiements', 'Factures du mois, paiements à vérifier', 'kInvoices'],
      ['messages', '💬', 'Messages de contact', 'Répondre aux visiteurs', 'kContacts']
    ]],
    ['Suivi de l’activité', [
      ['activite', '📈', 'Activité', 'Encaissements, élèves suivis, graphiques', null, ['fbCard']],
      ['users', '👥', 'Inscrits', 'Parents, enseignants, vendeurs, comptes'],
      ['surveillance', '🛡️', 'Surveillance et alertes', 'Visites, alertes, recherche par pièce'],
      ['examresults', '🎓', 'Résultats aux examens', 'Résultats déclarés à vérifier'],
      ['avis', '⭐', 'Avis des parents', 'Valider avant publication']
    ]],
    ['Argent', [
      ['onlinepay', '💳', 'Paiement en ligne', 'Activer, reverser aux vendeurs'],
      ['receipts', '🧾', 'Reçus de paiement', 'Tous les reçus numérotés']
    ]],
    ['Boutique et offres', [
      ['shops', '🏪', 'Boutiques', 'Valider les nouvelles boutiques'],
      ['shoplog', '📒', 'Journal de la boutique', 'Entrées, sorties et cohérence'],
      ['joboffers', '📢', 'Offres KONE.EDUC', 'Publier des offres, candidatures'],
      ['schools', '🏫', 'Écoles qui recrutent', 'Demandes des établissements']
    ]],
    ['Pédagogie', [
      ['bilansAdmin', '📊', 'Bilans et exercices', 'Bilans de niveau, 15 minutes par jour'],
      ['annalesAdmin', '📚', 'Annales corrigées', 'Publier sujets et corrigés'],
      ['iaAdmin', '🤖', 'Assistant IA', 'Questions posées, utilisation']
    ]],
    ['Développement', [
      ['parrainages', '🎁', 'Parrainage et offres', 'Filleuls, récompenses, réduction fratrie'],
      ['etablissements', '🎓', 'Demandes d’établissements', 'Écoles intéressées par l’offre'],
      ['relais', '📍', 'Points relais', 'Lieux partenaires, cours en groupe']
    ]],
    ['Réglages', [
      ['emailCard', '✉️', 'Notifications par e-mail', 'Qui reçoit quels e-mails'],
      ['security', '🔐', 'Sécurité et sauvegarde', 'Sauvegardes, accès, protections']
    ]]
  ];
  var LISTE = [];
  GROUPES.forEach(function (g) { g[1].forEach(function (o) { if (document.getElementById(o[0])) LISTE.push(o); }); });
  var IDS = {}; LISTE.forEach(function (o, i) { IDS[o[0]] = i; (o[5] || []).forEach(function (x) { IDS[x] = i; }); });

  var css = document.createElement('style');
  css.textContent = [
    'body.adm-nav main>section.card{display:none}',
    'body.adm-nav main>section.card.adm-on{display:block;animation:admIn .25s ease}',
    'body.adm-nav main>section.card{scroll-margin-top:calc(var(--adm-top,0px) + 86px)}',
    'body.adm-nav main>section.card#fbCard[hidden]{display:none!important}',
    '@keyframes admIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}',
    'body.adm-panel main>.kpis:not(.act),body.adm-panel #admHome{display:none}',
    'body:not(.adm-panel) #admBar{display:none}',
    '.adm-kpi-link{cursor:pointer;transition:transform .15s,box-shadow .15s}',
    '.adm-kpi-link:hover{transform:translateY(-2px);box-shadow:0 12px 26px rgba(21,61,140,.12)}',
    '#admHome{margin:6px 0 24px}',
    '.adm-top{display:flex;flex-wrap:wrap;gap:12px;align-items:center;justify-content:space-between;margin:4px 0 6px}',
    '.adm-top h2{margin:0;font:800 22px Manrope,Arial,sans-serif;color:#0d1b3d}',
    '.adm-find{flex:1;max-width:340px;padding:11px 14px 11px 38px;border:1px solid #d7e1f2;border-radius:14px;font:15px "DM Sans",Arial,sans-serif;background:#fff url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%2718%27 height=%2718%27 fill=%27none%27 stroke=%27%235a6a8a%27 stroke-width=%272%27%3E%3Ccircle cx=%278%27 cy=%278%27 r=%276%27/%3E%3Cpath d=%27m13 13 4 4%27/%3E%3C/svg%3E") 12px 50% no-repeat}',
    '.adm-grp{margin-top:18px}',
    '.adm-grp>h3{margin:0 0 10px;font:800 13px "DM Sans",Arial,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:#5a6a8a}',
    '.adm-tiles{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:12px}',
    '.adm-tile{position:relative;display:flex;gap:14px;align-items:flex-start;width:100%;margin:0;padding:16px;border:1px solid #e3ebf8;border-radius:18px;background:#fff;color:#0d1b3d;text-align:left;font:inherit;cursor:pointer;box-shadow:0 4px 14px rgba(21,61,140,.05);transition:transform .15s,box-shadow .15s,border-color .15s}',
    '.adm-tile:hover,.adm-tile:focus-visible{transform:translateY(-3px);border-color:#9fbaf5;box-shadow:0 16px 32px rgba(21,61,140,.13);outline:none}',
    '.adm-tile:active{transform:scale(.98)}',
    '.adm-ic{flex:none;display:grid;place-items:center;width:46px;height:46px;border-radius:14px;background:linear-gradient(135deg,#eaf1ff,#fff3e8);font-size:23px}',
    '.adm-tile b{display:block;font:800 16px Manrope,Arial,sans-serif;line-height:1.25}',
    '.adm-tile small{display:block;margin-top:4px;color:#5a6a8a;font-size:13px;line-height:1.4}',
    '.adm-badge{position:absolute;top:12px;right:12px;min-width:24px;padding:3px 8px;border-radius:99px;background:#fa7518;color:#fff;font:800 12px "DM Sans",Arial,sans-serif;text-align:center;box-shadow:0 6px 14px rgba(250,117,24,.35)}',
    '.adm-badge[data-v="0"],.adm-badge:empty{display:none}',
    '.adm-none{display:none;padding:18px;border-radius:14px;background:#f3f7ff;color:#5a6a8a}',
    '#admBar{position:sticky;top:var(--adm-top,0px);z-index:20;display:flex;gap:10px;align-items:center;margin:8px 0 14px;padding:10px 12px;border:1px solid #e3ebf8;border-radius:16px;background:rgba(255,255,255,.96);backdrop-filter:blur(8px);box-shadow:0 10px 26px rgba(21,61,140,.08)}',
    '#admBar button{margin:0;padding:10px 14px;border:1px solid #cfdcf5;border-radius:12px;background:#fff;color:#1559eb;font:800 14px "DM Sans",Arial,sans-serif;cursor:pointer;box-shadow:none;width:auto}',
    '#admBar button.adm-back{background:linear-gradient(135deg,#1559eb,#3d7bff);border-color:transparent;color:#fff}',
    '#admBar button:disabled{opacity:.35;cursor:default}',
    '#admBar .adm-cur{flex:1;min-width:0;font:800 16px Manrope,Arial,sans-serif;color:#0d1b3d;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '#admBar .adm-cur small{display:block;font:600 12px "DM Sans",Arial,sans-serif;color:#5a6a8a}',
    '@media(max-width:600px){#admBar .adm-prev span,#admBar .adm-next span{display:none}.adm-tiles{grid-template-columns:1fr 1fr}.adm-tile{flex-direction:column;gap:10px;padding:14px}.adm-tile small{display:none}.adm-find{max-width:none;flex-basis:100%}}'
  ].join('\n');
  document.head.appendChild(css);

  // Écran d'accueil : les options regroupées
  var home = document.createElement('div');
  home.id = 'admHome';
  var html = '<div class="adm-top"><h2>Que voulez-vous gérer ?</h2><input class="adm-find" id="admFind" type="search" placeholder="Rechercher une option…" aria-label="Rechercher une option"></div>';
  GROUPES.forEach(function (g) {
    var items = g[1].filter(function (o) { return IDS[o[0]] !== undefined; });
    if (!items.length) return;
    html += '<div class="adm-grp"><h3>' + g[0] + '</h3><div class="adm-tiles">';
    items.forEach(function (o) {
      html += '<button type="button" class="adm-tile" data-go="' + o[0] + '"><span class="adm-ic" aria-hidden="true">' + o[1] + '</span><span><b>' + o[2] + '</b><small>' + o[3] + '</small></span>' +
        (o[4] ? '<span class="adm-badge" data-count="' + o[4] + '"></span>' : '') + '</button>';
    });
    html += '</div></div>';
  });
  html += '<p class="adm-none" id="admNone">Aucune option ne correspond à votre recherche.</p>';
  home.innerHTML = html;

  var bar = document.createElement('div');
  bar.id = 'admBar';
  bar.innerHTML = '<button type="button" class="adm-back">← Options</button><div class="adm-cur" id="admCur"></div>' +
    '<button type="button" class="adm-prev" aria-label="Option précédente">‹ <span>Précédente</span></button><button type="button" class="adm-next" aria-label="Option suivante"><span>Suivante</span> ›</button>';

  var kpis = main.querySelector(':scope > .kpis');
  var ancre = kpis || main.querySelector('.ke-ph');
  ancre.insertAdjacentElement('afterend', home);
  home.insertAdjacentElement('afterend', bar);
  document.body.classList.add('adm-nav');

  // Les quatre chiffres du haut deviennent des raccourcis
  var KPI_GO = { kPending: 'demandes', kTeachers: 'candidatures', kInvoices: 'billing', kContacts: 'messages' };
  Object.keys(KPI_GO).forEach(function (k) {
    var b = document.getElementById(k), box = b && b.closest('.kpi');
    if (!box || IDS[KPI_GO[k]] === undefined) return;
    box.classList.add('adm-kpi-link'); box.setAttribute('role', 'button'); box.tabIndex = 0;
    box.addEventListener('click', function () { aller(KPI_GO[k]); });
    box.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); aller(KPI_GO[k]); } });
  });

  // Compteurs repris des chiffres déjà calculés par la page
  function compter() {
    home.querySelectorAll('[data-count]').forEach(function (s) {
      var src = document.getElementById(s.dataset.count), v = src ? src.textContent.trim() : '';
      v = /^\d+$/.test(v) ? v : '';
      s.textContent = v; s.dataset.v = v || '0';
    });
  }
  Object.keys(KPI_GO).forEach(function (k) { var el = document.getElementById(k); if (el) new MutationObserver(compter).observe(el, { childList: true, characterData: true, subtree: true }); });
  compter();

  function afficher(id, defiler) {
    var i = IDS[id];
    main.querySelectorAll(':scope > section.card').forEach(function (s) { s.classList.remove('adm-on'); });
    if (i === undefined) {
      document.body.classList.remove('adm-panel');
      if (defiler) window.scrollTo({ top: 0, behavior: 'instant' });
      return;
    }
    var o = LISTE[i];
    [o[0]].concat(o[5] || []).forEach(function (x) { var s = document.getElementById(x); if (s) s.classList.add('adm-on'); });
    document.body.classList.add('adm-panel');
    document.getElementById('admCur').innerHTML = '<small>Administration · ' + (i + 1) + ' / ' + LISTE.length + '</small>' + o[1] + ' ' + o[2];
    bar.querySelector('.adm-prev').disabled = i === 0;
    bar.querySelector('.adm-next').disabled = i === LISTE.length - 1;
    var haut = enTete();
    document.documentElement.style.setProperty('--adm-top', haut + 'px');
    if (defiler) {
      var cible = document.getElementById(o[0]);
      var monter = function () { window.scrollTo({ top: Math.max(0, cible.getBoundingClientRect().top + window.scrollY - haut - bar.offsetHeight - 22), behavior: 'instant' }); };
      monter(); setTimeout(monter, 60);
    }
    // Une rubrique précise demandée (ex. #fbCard) : on la montre
    if (id !== o[0]) { var c = document.getElementById(id); if (c) setTimeout(function () { c.scrollIntoView({ block: 'start' }); }, 50); }
  }
  // Hauteur de l'en-tête collé en haut de l'écran (barre de l'application)
  function enTete() {
    var h = 0;
    document.querySelectorAll('.ke-app').forEach(function (el) {
      var cs = getComputedStyle(el);
      if ((cs.position === 'sticky' || cs.position === 'fixed') && el.offsetHeight < 140) h = Math.max(h, el.getBoundingClientRect().bottom);
    });
    return Math.max(0, Math.round(h));
  }
  function aller(id) {
    if (('#' + id) === location.hash) afficher(id, true);
    else location.hash = id;
  }
  function depuisAdresse(defiler) { afficher(decodeURIComponent(location.hash.slice(1)), defiler); }

  home.addEventListener('click', function (e) { var t = e.target.closest('[data-go]'); if (t) aller(t.dataset.go); });
  bar.querySelector('.adm-back').addEventListener('click', function () {
    if (location.hash) history.pushState('', document.title, location.pathname + location.search);
    afficher('', true);
  });
  bar.querySelector('.adm-prev').addEventListener('click', function () { var i = IDS[location.hash.slice(1)]; if (i > 0) aller(LISTE[i - 1][0]); });
  bar.querySelector('.adm-next').addEventListener('click', function () { var i = IDS[location.hash.slice(1)]; if (i < LISTE.length - 1) aller(LISTE[i + 1][0]); });
  window.addEventListener('hashchange', function () { depuisAdresse(true); });
  window.addEventListener('popstate', function () { depuisAdresse(true); });

  // Recherche d'une option
  document.getElementById('admFind').addEventListener('input', function () {
    var q = this.value.trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''), vus = 0;
    home.querySelectorAll('.adm-grp').forEach(function (g) {
      var n = 0;
      g.querySelectorAll('.adm-tile').forEach(function (t) {
        var ok = !q || t.textContent.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').indexOf(q) >= 0;
        t.hidden = !ok; if (ok) n++;
      });
      g.hidden = !n; vus += n;
    });
    document.getElementById('admNone').style.display = vus ? 'none' : 'block';
  });

  window.KE_adminGo = aller;
  depuisAdresse(false);
})();
