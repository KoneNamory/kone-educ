// Moteur commun du bilan de niveau et des « 15 minutes par jour ».
// Mathématiques (6e → Terminale) : banque SIGMA MATHS CI, lue sur son site (rien n'est copié ici).
// Français, et mathématiques du primaire : banque KONE.EDUC (questions.js). Repli local si SIGMA est injoignable.
(function () {
  var SIGMA_URL = 'https://sigma-maths-ci-site.vercel.app/data/qcm.json';
  var KATEX = 'https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/';
  var CLASSES = [
    ['cm1', 'CM1', 'primaire'], ['cm2', 'CM2', 'primaire'],
    ['6e', '6e', 'college1'], ['5e', '5e', 'college1'], ['4e', '4e', 'college2'], ['3e', '3e (BEPC)', 'college2'],
    ['2nde', 'Seconde', 'lycee1'], ['1re', 'Première', 'lycee2'], ['tle', 'Terminale (BAC)', 'lycee2']
  ];
  var sigmaCache = null;

  function melanger(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function groupe(classe) { for (var i = 0; i < CLASSES.length; i++) if (CLASSES[i][0] === classe) return CLASSES[i][2]; return 'college1'; }
  function nomClasse(classe) { for (var i = 0; i < CLASSES.length; i++) if (CLASSES[i][0] === classe) return CLASSES[i][1]; return classe; }

  function locales(matiere, classe) {
    var g = groupe(classe), src = ((window.KE_QUESTIONS || {})[matiere] || {})[g] || [];
    return src.map(function (x, i) {
      return { id: 'ke/' + matiere + '/' + g + '#' + (i + 1), q: x.q, o: x.c.map(function (t, k) { return { t: t, ok: k === x.a }; }), multi: false, e: x.e, s: x.s, src: 'KONE.EDUC' };
    });
  }
  function chargerSigma() {
    if (sigmaCache) return Promise.resolve(sigmaCache);
    var ctl = window.AbortController ? new AbortController() : null, t = setTimeout(function () { if (ctl) ctl.abort(); }, 12000);
    return fetch(SIGMA_URL, ctl ? { signal: ctl.signal } : {}).then(function (r) { clearTimeout(t); if (!r.ok) throw new Error('SIGMA ' + r.status); return r.json(); })
      .then(function (d) { sigmaCache = (d.questions || []).filter(function (q) { return q.statut !== 'brouillon' && q.o && q.o.length >= 2; }); return sigmaCache; });
  }
  // Questions de la classe : SIGMA pour les maths du collège et du lycée, sinon banque KONE.EDUC
  function charger(matiere, classe, programme) {
    if (matiere !== 'maths' || groupe(classe) === 'primaire') return Promise.resolve({ questions: locales(matiere, classe), source: 'KONE.EDUC' });
    return chargerSigma().then(function (all) {
      var pref = programme === 'fr' && classe !== '6e' ? 'fr' + classe : classe;
      var qs = all.filter(function (q) { return q.id.split('/')[0] === pref; });
      if (!qs.length && pref !== classe) qs = all.filter(function (q) { return q.id.split('/')[0] === classe; });
      if (!qs.length) throw new Error('vide');
      return { source: 'SIGMA MATHS CI', questions: qs.map(function (q) {
        return { id: q.id, q: q.q.replace(/^\s*\[(Facile|Moyen|Difficile)\]\s*/, ''), o: q.o.map(function (x) { return { t: x.t, ok: !!x.ok }; }), multi: q.type === 'multiple', e: q.e || '', s: q.lecon || 'Mathématiques', d: q.difficulte || null, src: 'SIGMA' };
      }) };
    }).catch(function () { return { questions: locales(matiere, classe), source: 'KONE.EDUC' }; });
  }
  // Tirage équilibré : une question par compétence à tour de rôle ; d'abord les questions jamais vues
  function tirer(questions, n, dejaVues) {
    var vues = {}; (dejaVues || []).forEach(function (id) { vues[id] = 1; });
    var neuves = questions.filter(function (q) { return !vues[q.id]; });
    var pool = neuves.length >= n ? neuves : neuves.concat(melanger(questions.filter(function (q) { return vues[q.id]; })));
    var par = {}; melanger(pool).forEach(function (q) { (par[q.s] = par[q.s] || []).push(q); });
    var cles = melanger(Object.keys(par)), out = [];
    while (out.length < n && cles.length) {
      cles = cles.filter(function (k) { return par[k].length; });
      for (var i = 0; i < cles.length && out.length < n; i++) out.push(par[cles[i]].shift());
    }
    return out.map(function (q) { return Object.assign({}, q, { o: melanger(q.o) }); });
  }
  function juste(q, choix) {
    var bons = q.o.map(function (x, i) { return x.ok ? i : -1; }).filter(function (i) { return i >= 0; });
    return choix.length === bons.length && bons.every(function (i) { return choix.indexOf(i) >= 0; });
  }
  function bilan(questions, reponses) {
    var parS = {}, score = 0, ids = [], faux = [];
    questions.forEach(function (q, i) {
      var ok = juste(q, reponses[i] || []); if (ok) score++; else faux.push(q.id);
      ids.push(q.id); var s = parS[q.s] = parS[q.s] || [0, 0]; s[1]++; if (ok) s[0]++;
    });
    return { score: score, total: questions.length, competences: parS, ids: ids, faux: faux };
  }
  function appreciation(score, total) {
    var p = total ? score / total : 0;
    if (p >= 0.8) return ['Très bon niveau', 'ok', 'Les bases sont solides : on peut viser l’excellence et préparer les examens en avance.'];
    if (p >= 0.5) return ['Bases à consolider', 'mid', 'Plusieurs notions sont acquises, d’autres demandent un travail régulier pour devenir solides.'];
    return ['Accompagnement recommandé', 'bad', 'Des lacunes importantes : un suivi régulier avec un enseignant permettra de reprendre les bases pas à pas.'];
  }
  // Formules mathématiques (KaTeX), chargé seulement si nécessaire
  var katexPret = null;
  function maths(el) {
    if (!/\$/.test(el.textContent)) return Promise.resolve();
    if (!katexPret) katexPret = new Promise(function (ok) {
      var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = KATEX + 'katex.min.css'; document.head.appendChild(l);
      var s = document.createElement('script'); s.src = KATEX + 'katex.min.js'; s.onload = function () {
        var a = document.createElement('script'); a.src = KATEX + 'contrib/auto-render.min.js'; a.onload = ok; a.onerror = ok; document.head.appendChild(a);
      }; s.onerror = ok; document.head.appendChild(s);
    });
    return katexPret.then(function () {
      if (window.renderMathInElement) window.renderMathInElement(el, { delimiters: [{ left: '$$', right: '$$', display: true }, { left: '\\[', right: '\\]', display: true }, { left: '\\(', right: '\\)', display: false }, { left: '$', right: '$', display: false }],
        // Raccourcis des tomes SIGMA MATHS CI
        macros: { '\\R': '\\mathbb{R}', '\\N': '\\mathbb{N}', '\\Z': '\\mathbb{Z}', '\\Q': '\\mathbb{Q}', '\\C': '\\mathbb{C}', '\\K': '\\mathbb{K}', '\\Pc': '\\mathcal{P}', '\\ent': '[\\![#1,#2]\\!]' },
        throwOnError: false });
    });
  }
  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  // Texte des questions : HTML échappé, **gras** conservé, formules $…$ laissées à KaTeX
  function texte(v) { return esc(v).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\n/g, '<br>'); }

  // Déroulé d'un questionnaire dans un conteneur.
  // mode 'bilan' : pas de correction avant la fin ; mode 'pratique' : correction et explication après chaque question.
  function lancer(box, questions, mode, fin) {
    var i = 0, reponses = [], corrige = false;
    function afficher() {
      var q = questions[i], lettres = 'ABCDEFGH';
      corrige = false;
      box.innerHTML = '<div class="qz-top"><span>Question ' + (i + 1) + ' / ' + questions.length + '</span><span class="qz-s">' + esc(q.s) + '</span></div>' +
        '<div class="qz-bar"><i style="width:' + Math.round(i / questions.length * 100) + '%"></i></div>' +
        '<div class="qz-q">' + texte(q.q) + (q.multi ? '<small>Plusieurs réponses possibles : cochez toutes les bonnes.</small>' : '') + '</div>' +
        '<div class="qz-o">' + q.o.map(function (o, k) { return '<button type="button" class="qz-c" data-k="' + k + '"><b>' + lettres[k] + '</b><span>' + texte(o.t) + '</span></button>'; }).join('') + '</div>' +
        '<div class="qz-fb" hidden></div><div class="qz-acts"><button type="button" class="qz-go" disabled>' + (mode === 'pratique' ? 'Valider' : (i === questions.length - 1 ? 'Terminer' : 'Question suivante →')) + '</button></div>';
      maths(box);
      var go = box.querySelector('.qz-go');
      box.querySelectorAll('.qz-c').forEach(function (b) {
        b.onclick = function () {
          if (corrige) return;
          if (!q.multi) box.querySelectorAll('.qz-c').forEach(function (x) { x.classList.remove('on'); });
          b.classList.toggle('on');
          go.disabled = !box.querySelector('.qz-c.on');
          if (!q.multi && mode !== 'pratique') setTimeout(function () { if (!corrige) go.click(); }, 260);
        };
      });
      go.onclick = function () {
        var choix = Array.prototype.map.call(box.querySelectorAll('.qz-c.on'), function (x) { return +x.dataset.k; });
        if (mode === 'pratique' && !corrige) {
          corrige = true; reponses[i] = choix;
          var ok = juste(q, choix);
          box.querySelectorAll('.qz-c').forEach(function (x) { var k = +x.dataset.k; if (q.o[k].ok) x.classList.add('good'); else if (choix.indexOf(k) >= 0) x.classList.add('bad'); });
          var fb = box.querySelector('.qz-fb'); fb.hidden = false; fb.className = 'qz-fb ' + (ok ? 'ok' : 'ko');
          fb.innerHTML = '<b>' + (ok ? '✅ Bonne réponse !' : '❌ Pas tout à fait.') + '</b>' + (q.e ? '<p>' + texte(q.e) + '</p>' : ''); maths(fb);
          go.textContent = i === questions.length - 1 ? 'Voir mon résultat' : 'Question suivante →';
          return;
        }
        if (mode !== 'pratique') reponses[i] = choix;
        i++;
        if (i < questions.length) { afficher(); box.scrollIntoView({ block: 'nearest' }); } else fin(bilan(questions, reponses), reponses);
      };
    }
    afficher();
  }
  // Corrigé détaillé (fin du bilan)
  function corrige(box, questions, reponses) {
    box.innerHTML = questions.map(function (q, i) {
      var ch = reponses[i] || [], ok = juste(q, ch);
      return '<details class="qz-cor ' + (ok ? 'ok' : 'ko') + '"><summary>' + (ok ? '✅' : '❌') + ' ' + texte(q.q) + '</summary><ul>' +
        q.o.map(function (o, k) { return '<li class="' + (o.ok ? 'good' : (ch.indexOf(k) >= 0 ? 'bad' : '')) + '">' + texte(o.t) + (o.ok ? ' ✔' : '') + '</li>'; }).join('') +
        '</ul>' + (q.e ? '<p>' + texte(q.e) + '</p>' : '') + '</details>';
    }).join('');
    maths(box);
  }

  window.KE_QUIZ = { CLASSES: CLASSES, groupe: groupe, nomClasse: nomClasse, charger: charger, tirer: tirer, lancer: lancer, corrige: corrige, appreciation: appreciation, maths: maths, esc: esc };
})();
