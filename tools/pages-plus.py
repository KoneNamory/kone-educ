#!/usr/bin/env python3
"""Génère les pages publiques : bilan de niveau, annales, offre établissements, points relais.
En-tête et pied de page repris de services.html ; styles de base repris de tools/pages-boutique.py.
Usage : python3 tools/pages-plus.py"""
import re, html, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
SITE = 'https://www.kone-educ.com'
base = (ROOT / 'services.html').read_text(encoding='utf-8')
HEAD = base[:base.index('<style>')]
BODY_START = base[base.index('<body'):base.index('<main')].replace(' aria-current="page"', '')
FOOTER = base[base.index('<footer'):base.index('<script src="site.js">')]
_src = (ROOT / 'tools' / 'pages-boutique.py').read_text(encoding='utf-8')
DV_CSS = re.search(r'^DV_CSS = r"""(.*?)^"""', _src, re.S | re.M).group(1)
SUPA = '<script src="supabase-config.js"></script><script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.121.0"></script>'


def page(fname, title, desc, css, main, scripts, extra_head=''):
    head = re.sub(r'<title>[^<]*</title>', '<title>' + html.escape(title) + '</title>', HEAD)
    for k, v in (('name="description"', desc), ('property="og:title"', title), ('property="og:description"', desc)):
        head = re.sub(r'<meta ' + k + r' content="[^"]*">', '<meta ' + k + ' content="' + html.escape(v) + '">', head)
    head = re.sub(r'<link rel="canonical" href="[^"]*">', '<link rel="canonical" href="' + SITE + '/' + fname + '">', head)
    head = re.sub(r'<meta property="og:url" content="[^"]*">', '<meta property="og:url" content="' + SITE + '/' + fname + '">', head)
    out = (head + extra_head + '<style>' + DV_CSS + css + '</style><link rel="stylesheet" href="ke-theme.css"></head>' + BODY_START + main + FOOTER + scripts
           + '<script src="site.js"></script></body></html>\n')
    (ROOT / fname).write_text(out, encoding='utf-8')
    print('écrit', fname)


# ---------------------------------------------------------------- bilan-niveau.html
BL_CSS = r"""
.bl-setup{max-width:760px;margin:0 auto;padding:24px;border:1px solid #e3ebf8;border-radius:24px;background:#fff;box-shadow:0 18px 50px rgba(21,61,140,.08)}
.bl-setup h2{margin:0 0 6px;text-align:left;font-size:24px}
.bl-mat{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:14px 0}
.bl-mat button{display:flex;gap:12px;align-items:center;padding:16px;border:2px solid #e3ebf8;border-radius:18px;background:#fff;font:800 17px Manrope,"DM Sans",sans-serif;color:#102149;cursor:pointer;margin:0;width:100%;box-shadow:none}
.bl-mat button span{font-size:30px}.bl-mat button.on{border-color:#1559eb;background:#eaf1ff}
.bl-setup label{display:block;margin-top:12px;font-weight:700}
.bl-setup select,.bl-setup input{display:block;width:100%;margin-top:6px;padding:13px;border:1px solid #d7e1f2;border-radius:12px;font:500 16px "DM Sans",sans-serif;background:#fff;color:#102149;box-sizing:border-box}
.bl-two{display:grid;grid-template-columns:1fr 1fr;gap:0 14px}
.bl-saved{max-width:760px;margin:0 auto 14px;padding:14px 16px;border-radius:14px;background:#eaf8ef;color:#11743a;font-weight:700}
@media(max-width:600px){.bl-setup{padding:16px}.bl-two{grid-template-columns:1fr}}
"""
BL_MAIN = """<main class="dv">
<section class="dv-hero"><div><h1>Bilan de niveau gratuit</h1><p>En 10 minutes, découvrez où en est votre enfant en mathématiques ou en français : les notions acquises, celles à revoir et un objectif clair pour le trimestre.</p>
<div class="tags"><span>Gratuit</span><span>10 à 12 questions</span><span>Du CM1 à la Terminale</span><span>Résultat immédiat</span></div><a class="dv-btn" href="#bilan">Commencer le bilan →</a></div>
<div class="dv-phone" aria-hidden="true"><div class="n"><span style="font-size:28px">📊</span><div><b>Résultat : 8 / 12</b><small>Bases à consolider</small></div></div><div class="n"><span style="font-size:28px">✅</span><div><b>Acquis : équations, fractions</b><small>À revoir : théorème de Pythagore</small></div></div><div class="n" style="margin:0"><span style="font-size:28px">🎯</span><div><b>Objectif du trimestre</b><small>10 / 12 au prochain bilan</small></div></div></div></section>
<h2 id="bilan">Votre bilan</h2>
<div id="blSaved" class="bl-saved" hidden></div>
<section class="bl-setup" id="blSetup">
<h2>1. Choisissez la matière</h2>
<div class="bl-mat" id="blMat"><button type="button" data-m="maths" class="on"><span>📐</span>Mathématiques</button><button type="button" data-m="francais"><span>📖</span>Français</button></div>
<div class="bl-two"><label>Classe de l’enfant<select id="blClasse"></select></label>
<label id="blProgBox">Programme<select id="blProg"><option value="ci">Ivoirien</option><option value="fr">Français</option></select></label></div>
<label>Prénom de l’enfant <small style="font-weight:600;color:#5b6884">(pour retrouver le bilan dans votre espace)</small><input id="blPrenom" maxlength="40" placeholder="Ex. Koffi" autocomplete="off"></label>
<p class="qz-note">🔒 Le bilan se fait sans compte. Pour le garder et le transmettre à l’enseignant, créez gratuitement votre espace parent à la fin.</p>
<div class="qz-btns" style="justify-content:flex-start"><button type="button" class="qz-btn orange" id="blGo">Commencer le bilan →</button></div>
</section>
<section class="qz" id="blQuiz" hidden></section>
<section class="qz qz-res" id="blRes" hidden></section>
<h2>Comment ça marche ?</h2>
<div class="dv-steps">
<div class="dv-step"><b>10 minutes de questions</b><p>Des questions du programme de la classe, réparties sur les grandes notions.</p></div>
<div class="dv-step"><b>Un résultat clair</b><p>Note, points forts, notions à revoir et niveau global.</p></div>
<div class="dv-step"><b>Un objectif</b><p>Un but chiffré pour le trimestre, et un nouveau bilan pour mesurer les progrès.</p></div>
<div class="dv-step"><b>Transmis à l’enseignant</b><p>Dans l’espace parent, l’enseignant KONE.EDUC voit le bilan et sait par où commencer.</p></div>
</div>
<section class="dv-final"><h2 style="margin-top:0">Et ensuite ?</h2><p>Faites travailler votre enfant 15 minutes par jour et suivez sa série de jours dans votre espace parent.</p><div class="row"><a class="dv-btn" href="pratique.html">15 minutes par jour</a><a class="dv-btn light" style="border:1px solid #e3ebf8" href="reservation.html">Réserver un enseignant</a></div></section>
</main>"""
BL_JS = r"""<script src="questions.js"></script><script src="quiz.js"></script><script>
const db = supabase.createClient(KONE_EDUC_SUPABASE.url, KONE_EDUC_SUPABASE.publishableKey);
const Q = KE_QUIZ, esc = Q.esc, ATTENTE = 'ke_bilan_attente';
let matiere = 'maths';
blClasse.innerHTML = Q.CLASSES.map(c => '<option value="' + c[0] + '">' + c[1] + '</option>').join('');
blClasse.value = '3e';
function majProg() { blProgBox.style.visibility = matiere === 'maths' && Q.groupe(blClasse.value) !== 'primaire' && blClasse.value !== '6e' ? 'visible' : 'hidden'; }
blMat.onclick = e => { const b = e.target.closest('button'); if (!b) return; matiere = b.dataset.m; blMat.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); majProg(); };
blClasse.onchange = majProg; majProg();
try { const p = new URLSearchParams(location.search); if (p.get('matiere') === 'francais') blMat.querySelector('[data-m=francais]').click(); if (p.get('classe')) { blClasse.value = p.get('classe'); majProg(); } } catch (e) {}

async function parent() {
  const u = (await db.auth.getUser()).data.user; if (!u) return null;
  const p = (await db.from('profiles').select('id, role').eq('id', u.id).maybeSingle()).data;
  return p && p.role === 'parent' ? p : null;
}
async function enregistrer(r) {
  const p = await parent(); if (!p) return false;
  const cr = (await db.from('course_requests').select('id, student_name').eq('parent_id', p.id)).data || [];
  const nom = (r.student_name || '').trim().toLowerCase();
  const lien = nom ? cr.find(c => (c.student_name || '').trim().toLowerCase().split(' ')[0] === nom.split(' ')[0]) : (cr.length === 1 ? cr[0] : null);
  const row = Object.assign({}, r, { parent_id: p.id, course_request_id: lien ? lien.id : null, student_name: r.student_name || (lien ? lien.student_name : 'Mon enfant') });
  const x = await db.from('level_tests').insert(row);
  return !x.error;
}
(async () => {
  let att = null; try { att = JSON.parse(localStorage.getItem(ATTENTE) || 'null'); } catch (e) {}
  if (att && await enregistrer(att)) { try { localStorage.removeItem(ATTENTE); } catch (e) {} blSaved.hidden = false; blSaved.innerHTML = '✓ Le bilan de ' + esc(att.student_name || 'votre enfant') + ' est enregistré dans votre <a href="espace-parent.html" style="color:inherit">espace parent</a>.'; }
})();

blGo.onclick = async () => {
  blGo.disabled = true; blGo.textContent = 'Préparation des questions…';
  const classe = blClasse.value, prog = blProg.value;
  const d = await Q.charger(matiere, classe, prog);
  const qs = Q.tirer(d.questions, d.source === 'SIGMA MATHS CI' ? 12 : 10, []);
  blGo.disabled = false; blGo.textContent = 'Commencer le bilan →';
  if (!qs.length) { alert('Aucune question disponible pour ce niveau.'); return; }
  blSetup.hidden = true; blRes.hidden = true; blQuiz.hidden = false; blQuiz.scrollIntoView({ behavior: 'smooth' });
  Q.lancer(blQuiz, qs, 'bilan', (b, rep) => resultat(b, rep, qs, classe, prog, d.source));
};

async function resultat(b, rep, qs, classe, prog, source) {
  blQuiz.hidden = true; blRes.hidden = false;
  const a = Q.appreciation(b.score, b.total), pct = Math.round(b.score / b.total * 100);
  const objectif = Math.min(b.total, b.score + Math.max(1, Math.ceil((b.total - b.score) / 2)));
  const comp = Object.keys(b.competences).map(k => [k, b.competences[k][0], b.competences[k][1]]).sort((x, y) => x[1] / x[2] - y[1] / y[2]);
  const prenom = blPrenom.value.trim();
  const ligne = c => { const r = c[1] / c[2]; return '<tr><td><i class="qz-dot" style="background:' + (r === 1 ? '#15803d' : r >= .5 ? '#fa7518' : '#d92d20') + '"></i>' + esc(c[0]) + '</td><td>' + c[1] + ' / ' + c[2] + '</td></tr>'; };
  const matNom = matiere === 'maths' ? 'Mathématiques' : 'Français', niv = Q.groupe(classe) === 'primaire' ? 'Primaire' : (['6e', '5e', '4e', '3e'].includes(classe) ? 'Collège' : 'Lycée');
  blRes.innerHTML = '<h2 style="margin:0;font:800 24px Manrope,sans-serif">Bilan ' + esc(matNom) + ' · ' + esc(Q.nomClasse(classe)) + (prenom ? ' · ' + esc(prenom) : '') + '</h2>' +
    '<div class="qz-ring" style="--p:' + pct + '"><span>' + b.score + '/' + b.total + '<small>' + pct + ' %</small></span></div>' +
    '<span class="qz-tag ' + a[1] + '">' + a[0] + '</span><p>' + a[2] + '</p>' +
    '<table class="qz-comp"><tbody>' + comp.map(ligne).join('') + '</tbody></table>' +
    '<p class="qz-note">🎯 <b>Objectif du trimestre :</b> ' + objectif + ' / ' + b.total + ' au prochain bilan. Refaites-le dans 3 mois pour mesurer les progrès.</p>' +
    '<div id="blSave" class="qz-note" style="background:#fff7ec">Enregistrement…</div>' +
    '<div class="qz-btns"><a class="qz-btn fill" href="reservation.html?matiere=' + encodeURIComponent(matiere === 'maths' ? 'Mathématiques' : 'Français') + '&niveau=' + encodeURIComponent(niv) + '">Trouver un enseignant</a>' +
    '<a class="qz-btn orange" href="pratique.html">⏱️ 15 minutes par jour</a><button type="button" class="qz-btn" id="blAgain">Refaire un bilan</button></div>' +
    '<h3 style="margin:22px 0 8px;text-align:left">Corrigé</h3><div id="blCor" style="text-align:left"></div>' +
    '<p class="qz-src">Questions : ' + (source === 'SIGMA MATHS CI' ? 'SIGMA MATHS CI' : 'KONE.EDUC') + '</p>';
  Q.corrige(blCor, qs, rep);
  blAgain.onclick = () => { blRes.hidden = true; blSetup.hidden = false; blSetup.scrollIntoView({ behavior: 'smooth' }); };
  blRes.scrollIntoView({ behavior: 'smooth' });
  const row = { student_name: prenom || null, kind: 'bilan', subject: matiere, level: classe, score: b.score, total: b.total,
    details: { competences: b.competences, ids: b.ids, faux: b.faux, programme: prog, source: source } };
  if (await enregistrer(row)) { blSave.style.background = '#eaf8ef'; blSave.innerHTML = '✓ Bilan enregistré dans votre <a href="espace-parent.html">espace parent</a>. L’enseignant de votre enfant le verra.'; return; }
  try { localStorage.setItem(ATTENTE, JSON.stringify(row)); } catch (e) {}
  blSave.innerHTML = '💾 <b>Gardez ce bilan :</b> créez gratuitement votre espace parent, il y sera enregistré automatiquement.<div class="qz-btns" style="justify-content:flex-start"><a class="qz-btn fill" href="inscription.html?role=parent&redirect=bilan-niveau.html">Créer mon espace parent</a><a class="qz-btn" href="connexion.html?redirect=bilan-niveau.html">J’ai déjà un compte</a></div>';
}
</script>"""
page('bilan-niveau.html', 'Bilan de niveau gratuit en maths et en français, du CM1 à la Terminale | KONE.EDUC',
     'Testez gratuitement le niveau de votre enfant en mathématiques ou en français : 10 minutes, résultat immédiat, notions acquises et à revoir, objectif du trimestre.',
     BL_CSS, BL_MAIN, SUPA + BL_JS, '<link rel="stylesheet" href="quiz.css">')


# ---------------------------------------------------------------- annales.html
AN_CSS = r"""
.an-bar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:0 0 16px}
.an-bar button{padding:10px 16px;border:1px solid #e3ebf8;border-radius:99px;background:#fff;font:800 14px "DM Sans",sans-serif;color:#102149;cursor:pointer;margin:0;width:auto;box-shadow:none}
.an-bar button.on{background:#102149;color:#fff;border-color:#102149}
.an-bar select,.an-bar input{padding:10px 14px;border:1px solid #e3ebf8;border-radius:99px;font:600 14px "DM Sans",sans-serif;background:#fff;color:#102149}
.an-bar input{flex:1;min-width:180px}
.an-list{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:14px}
.an-card{display:flex;flex-direction:column;gap:8px;padding:18px;border:1px solid #e3ebf8;border-radius:20px;background:#fff;box-shadow:0 10px 30px rgba(21,61,140,.06)}
.an-card h3{margin:0;font:800 18px/1.3 Manrope,sans-serif}
.an-kind{align-self:flex-start;padding:4px 10px;border-radius:99px;font-size:12px;font-weight:800;background:#eaf1ff;color:#1559eb}
.an-meta{color:#5b6884;font-size:14px}
.an-acts{display:flex;flex-wrap:wrap;gap:8px;margin-top:auto}
.an-acts button,.an-acts a{flex:1;padding:11px;border-radius:12px;border:1px solid #cfdcf5;background:#fff;color:#1559eb;font:800 14px "DM Sans",sans-serif;text-align:center;text-decoration:none;cursor:pointer;margin:0;box-shadow:none}
.an-acts .c{background:#eaf8ef;border-color:#a7dfbb;color:#11743a}.an-lock{font-size:13px;color:#b54d00;font-weight:700}
.an-empty{padding:30px;border-radius:20px;background:#f4f7fc;text-align:center;color:#5b6884}
"""
AN_MAIN = """<main class="dv">
<section class="dv-hero"><div><h1>Annales corrigées</h1><p>Sujets des examens et concours de Côte d’Ivoire avec leurs corrigés : CEPE, BEPC, BAC, ENSEA, INPHB. Téléchargez-les une fois, révisez ensuite sans connexion.</p>
<div class="tags"><span>Sujets + corrigés</span><span>Lisibles hors ligne</span><span>Fichiers légers</span></div><a class="dv-btn" href="#liste">Voir les annales →</a></div>
<div class="dv-phone" aria-hidden="true"><div class="n"><span style="font-size:28px">📄</span><div><b>BEPC 2024 · Mathématiques</b><small>Sujet + corrigé détaillé</small></div></div><div class="n"><span style="font-size:28px">📥</span><div><b>Téléchargé sur le téléphone</b><small>À réviser même sans internet</small></div></div><div class="n" style="margin:0"><span style="font-size:28px">⏱️</span><div><b>Et chaque jour</b><small>15 minutes d’exercices corrigés</small></div></div></div></section>
<h2 id="liste">Toutes les annales</h2>
<div class="an-bar" id="anExam"><button type="button" class="on" data-e="">Toutes</button><button type="button" data-e="CEPE">CEPE</button><button type="button" data-e="BEPC">BEPC</button><button type="button" data-e="BAC">BAC</button><button type="button" data-e="ENSEA">ENSEA</button><button type="button" data-e="INPHB">INPHB</button></div>
<div class="an-bar"><select id="anSubj" aria-label="Matière"><option value="">Toutes les matières</option></select><input id="anFind" type="search" placeholder="Rechercher (année, série, matière…)" aria-label="Rechercher"></div>
<div class="an-list" id="anList"><p>Chargement…</p></div>
<section class="dv-final"><h2 style="margin-top:0">Besoin d’aide pour réviser ?</h2><p>Un enseignant KONE.EDUC peut corriger les annales avec votre enfant et l’entraîner en conditions d’examen.</p><div class="row"><a class="dv-btn" href="preparation-concours.html">Préparer un examen</a><a class="dv-btn light" style="border:1px solid #e3ebf8" href="bilan-niveau.html">Bilan de niveau gratuit</a><a class="dv-btn light" style="border:1px solid #e3ebf8" href="boutique.html">Annales papier en boutique</a></div></section>
</main>"""
AN_JS = r"""<script>
const db = supabase.createClient(KONE_EDUC_SUPABASE.url, KONE_EDUC_SUPABASE.publishableKey);
const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
let all = [], exam = '', connecte = false;
function rendre() {
  const q = anFind.value.trim().toLowerCase(), m = anSubj.value;
  const l = all.filter(a => (!exam || a.exam === exam) && (!m || a.subject === m) && (!q || [a.exam, a.year, a.subject, a.serie, a.title].join(' ').toLowerCase().includes(q)));
  anList.innerHTML = l.length ? l.map(a => {
    const lock = a.access === 'membres' && !connecte;
    return '<article class="an-card"><span class="an-kind">' + esc(a.exam) + ' ' + a.year + '</span><h3>' + esc(a.subject) + (a.serie ? ' · série ' + esc(a.serie) : '') + '</h3>' +
      (a.title ? '<div class="an-meta">' + esc(a.title) + '</div>' : '') + '<div class="an-meta">📥 ' + (a.downloads || 0) + ' téléchargement' + (a.downloads > 1 ? 's' : '') + '</div>' +
      (lock ? '<p class="an-lock">🔒 Réservé aux membres (inscription gratuite)</p><div class="an-acts"><a href="inscription.html?role=parent&redirect=annales.html">Créer mon compte gratuit</a></div>'
        : '<div class="an-acts"><button type="button" data-id="' + a.id + '" data-k="sujet">📄 Sujet</button>' + (a.corrige_path ? '<button type="button" class="c" data-id="' + a.id + '" data-k="corrige">✅ Corrigé</button>' : '') + '</div>') +
      '</article>';
  }).join('') : '<div class="an-empty">' + (all.length ? 'Aucune annale ne correspond à votre recherche.' : '📚 Les premières annales corrigées arrivent très bientôt.<br>En attendant, retrouvez les annales papier dans la <a href="boutique.html">boutique scolaire</a>.') + '</div>';
}
anExam.onclick = e => { const b = e.target.closest('button'); if (!b) return; exam = b.dataset.e; anExam.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); rendre(); };
anSubj.onchange = rendre; anFind.oninput = rendre;
anList.onclick = async e => {
  const b = e.target.closest('button[data-id]'); if (!b) return;
  const a = all.find(x => x.id == b.dataset.id), path = b.dataset.k === 'corrige' ? a.corrige_path : a.sujet_path;
  const nom = ('KONE-EDUC-' + a.exam + '-' + a.year + '-' + a.subject + (a.serie ? '-' + a.serie : '') + '-' + b.dataset.k).replace(/[^A-Za-z0-9-]+/g, '-') + '.' + (path.split('.').pop() || 'pdf');
  b.disabled = true; const t = b.textContent; b.textContent = 'Ouverture…';
  const r = await db.storage.from('annales').createSignedUrl(path, 600, { download: nom });
  b.disabled = false; b.textContent = t;
  if (r.error || !r.data) { alert('Téléchargement impossible : ' + (r.error ? r.error.message : 'fichier introuvable')); return; }
  db.rpc('annale_downloaded', { p_id: a.id });
  location.href = r.data.signedUrl;
};
(async () => {
  connecte = !!(await db.auth.getUser()).data.user;
  try { const p = new URLSearchParams(location.search).get('examen'); if (p) { const b = anExam.querySelector('[data-e="' + p.toUpperCase() + '"]'); if (b) b.click(); } } catch (e) {}
  const r = await db.from('annales').select('*').order('year', { ascending: false }).order('exam');
  all = r.data || [];
  const subj = [...new Set(all.map(a => a.subject))].sort();
  anSubj.innerHTML = '<option value="">Toutes les matières</option>' + subj.map(s => '<option>' + esc(s) + '</option>').join('');
  rendre();
})();
</script>"""
page('annales.html', 'Annales corrigées CEPE, BEPC, BAC, ENSEA, INPHB à télécharger | KONE.EDUC',
     'Sujets d’examens et de concours de Côte d’Ivoire avec corrigés : CEPE, BEPC, BAC, ENSEA, INPHB. À télécharger et à réviser même sans connexion.',
     AN_CSS, AN_MAIN, SUPA + AN_JS)


# ---------------------------------------------------------------- offre-etablissements.html
ET_CSS = r"""
.et-form{margin:0 auto;max-width:820px;padding:26px;border:1px solid #e3ebf8;border-radius:24px;background:#fff;box-shadow:0 18px 50px rgba(21,61,140,.08)}
.et-form .g{display:grid;grid-template-columns:1fr 1fr;gap:0 14px}.et-form .full{grid-column:1/-1}
.et-form label{display:block;margin-top:10px;font-weight:700;font-size:14.5px}
.et-form input,.et-form select,.et-form textarea{display:block;width:100%;margin-top:6px;padding:12px;border:1px solid #d7e1f2;border-radius:11px;font:500 15px "DM Sans",sans-serif;box-sizing:border-box;background:#fff;color:#102149}
.et-chips{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}.et-chips label{display:flex;align-items:center;gap:6px;margin:0;padding:8px 12px;border:1px solid #d7e1f2;border-radius:99px;font-weight:700;cursor:pointer}
.et-chips input{width:auto;margin:0}.et-chips label:has(input:checked){background:#eaf1ff;border-color:#1559eb;color:#1559eb}
.et-msg{min-height:22px;font-weight:700}.et-msg.err{color:#b42318}
.et-ok{display:none;text-align:center;padding:30px}.et-ok.show{display:block}
@media(max-width:640px){.et-form{padding:16px}.et-form .g{grid-template-columns:1fr}}
"""
BESOINS = ['Soutien scolaire en petits groupes', 'Cours en ligne pour les élèves', 'Bilans de niveau de classe', 'Préparation au CEPE', 'Préparation au BEPC', 'Préparation au BAC', 'Épreuves blanches corrigées', 'Enseignants vacataires ou remplaçants', 'Exercices quotidiens suivis par les parents']
ET_MAIN = """<main class="dv">
<section class="dv-hero"><div><h1>Offre établissements</h1><p>Écoles primaires, collèges, lycées et groupes scolaires privés : KONE.EDUC renforce vos résultats avec du soutien en petits groupes, des bilans de niveau par classe et des épreuves blanches corrigées.</p>
<div class="tags"><span>Forfait sur mesure</span><span>Rapports par classe</span><span>Enseignants vérifiés</span></div><a class="dv-btn" href="#demande">Demander une proposition →</a></div>
<div class="dv-phone" aria-hidden="true"><div class="n"><span style="font-size:28px">🏫</span><div><b>Collège · 3e A</b><small>Bilan de niveau : 32 élèves</small></div></div><div class="n"><span style="font-size:28px">📈</span><div><b>Progrès suivis chaque mois</b><small>par élève et par compétence</small></div></div><div class="n" style="margin:0"><span style="font-size:28px">📝</span><div><b>BEPC blanc corrigé</b><small>Rapport envoyé à la direction</small></div></div></div></section>
<h2>Ce que nous proposons</h2>
<div class="dv-grid">
<div class="dv-card"><div class="ic">👥</div><b>Soutien en petits groupes</b><p>Des enseignants vérifiés interviennent dans vos locaux ou en ligne, par groupes de 5 à 10 élèves, sur les matières de votre choix.</p></div>
<div class="dv-card"><div class="ic">📊</div><b>Bilans de niveau de classe</b><p>Un bilan en début et en fin de trimestre, par élève et par compétence : vous voyez exactement les notions à reprendre.</p></div>
<div class="dv-card"><div class="ic">📝</div><b>Épreuves blanches</b><p>CEPE, BEPC, BAC : sujets conformes, correction détaillée et rapport par classe pour préparer les examens.</p></div>
<div class="dv-card"><div class="ic">⏱️</div><b>15 minutes par jour</b><p>Vos élèves s’entraînent chaque jour à la maison ; les parents et les enseignants suivent la régularité et les progrès.</p></div>
<div class="dv-card"><div class="ic">🎓</div><b>Enseignants vacataires</b><p>Besoin d’un remplaçant ou d’un vacataire ? Nous vous présentons des enseignants vérifiés (identité, diplômes).</p></div>
<div class="dv-card"><div class="ic">🧾</div><b>Simple à gérer</b><p>Un forfait clair, une facture par mois et des reçus numérotés ; paiement par Wave, Orange Money, MTN ou Moov.</p></div>
</div>
<h2>Comment ça marche ?</h2>
<div class="dv-steps">
<div class="dv-step"><b>Vos besoins</b><p>Décrivez votre établissement et vos objectifs en 2 minutes.</p></div>
<div class="dv-step"><b>Rendez-vous</b><p>Nous vous rencontrons pour préciser classes, matières et calendrier.</p></div>
<div class="dv-step"><b>Proposition</b><p>Vous recevez une proposition chiffrée adaptée à vos effectifs.</p></div>
<div class="dv-step"><b>Suivi</b><p>Rapports réguliers à la direction et aux parents tout au long de l’année.</p></div>
</div>
<h2 id="demande">Demander une proposition</h2>
<form class="et-form" id="etForm"><div id="etFields"><div class="g">
<label>Nom de l’établissement *<input id="eName" required maxlength="120"></label>
<label>Type *<select id="eKind" required><option value="">Choisir</option><option value="primaire">École primaire</option><option value="college">Collège</option><option value="lycee">Lycée</option><option value="groupe">Groupe scolaire</option><option value="superieur">Enseignement supérieur</option><option value="centre">Centre de formation</option></select></label>
<label>Ville / commune *<input id="eCity" required maxlength="80" placeholder="Ex. Cocody, Bouaké"></label>
<label>Nombre d’élèves concernés<input id="eStudents" type="number" min="1" max="100000"></label>
<label>Nom du responsable *<input id="eContact" required maxlength="80" autocomplete="name"></label>
<label>Téléphone / WhatsApp *<input id="ePhone" type="tel" required maxlength="30" autocomplete="tel"></label>
<label class="full">E-mail<input id="eEmail" type="email" maxlength="120" autocomplete="email"></label>
<label class="full">Vos besoins</label><div class="et-chips full" id="eNeeds">""" + ''.join('<label><input type="checkbox" value="' + html.escape(x) + '"> ' + html.escape(x) + '</label>' for x in BESOINS) + """</div>
<label class="full">Précisions<textarea id="eMsg" rows="3" maxlength="1500" placeholder="Classes, matières, calendrier souhaité…"></textarea></label>
<input id="eWeb" name="website" tabindex="-1" autocomplete="off" style="position:absolute;left:-5000px" aria-hidden="true">
</div><p class="et-msg" id="eOut" role="status"></p><button class="dv-btn" style="width:100%;border:0;cursor:pointer" id="eBtn">Envoyer ma demande</button></div>
<div class="et-ok" id="etOk"><div style="font-size:56px">🎉</div><h3 style="font:800 24px Manrope,sans-serif">Demande envoyée !</h3><p>Notre équipe vous contacte sous 48 h pour fixer un rendez-vous.</p><a class="dv-btn wa" href="https://wa.me/2250161701361" target="_blank" rel="noopener">Nous écrire sur WhatsApp</a></div></form>
<section class="dv-final"><h2 style="margin-top:0">Vous cherchez seulement un enseignant ?</h2><p>Pour un poste de vacataire ou un remplacement, déposez directement votre offre : c’est gratuit.</p><div class="row"><a class="dv-btn" href="ecoles.html">Recruter un enseignant</a><a class="dv-btn light" style="border:1px solid #e3ebf8" href="bilan-niveau.html">Essayer le bilan de niveau</a></div></section>
</main>"""
ET_JS = r"""<script>
const db = supabase.createClient(KONE_EDUC_SUPABASE.url, KONE_EDUC_SUPABASE.publishableKey);
etForm.onsubmit = async e => {
  e.preventDefault(); if (eWeb.value) return;
  eOut.className = 'et-msg'; eOut.textContent = ''; eBtn.disabled = true; eBtn.textContent = 'Envoi…';
  const r = await db.from('institution_requests').insert({ name: eName.value.trim(), kind: eKind.value, city: eCity.value.trim(), students: eStudents.value ? +eStudents.value : null,
    contact_name: eContact.value.trim(), phone: ePhone.value.trim(), email: eEmail.value.trim() || null, needs: Array.from(eNeeds.querySelectorAll('input:checked')).map(x => x.value), message: eMsg.value.trim() || null });
  if (r.error) { eOut.className = 'et-msg err'; eOut.textContent = 'Envoi impossible : ' + r.error.message; eBtn.disabled = false; eBtn.textContent = 'Envoyer ma demande'; return; }
  etFields.hidden = true; etOk.classList.add('show'); etForm.scrollIntoView({ behavior: 'smooth' });
};
</script>"""
page('offre-etablissements.html', 'Offre établissements : soutien scolaire et épreuves blanches pour les écoles | KONE.EDUC',
     'Écoles, collèges, lycées privés de Côte d’Ivoire : soutien en petits groupes, bilans de niveau par classe, épreuves blanches CEPE, BEPC, BAC et enseignants vacataires vérifiés.',
     ET_CSS, ET_MAIN, SUPA + ET_JS)


# ---------------------------------------------------------------- points-relais.html
PR_CSS = r"""
.pr-list{display:grid;grid-template-columns:repeat(auto-fill,minmax(290px,1fr));gap:14px}
.pr-card{display:flex;flex-direction:column;gap:8px;padding:18px;border:1px solid #e3ebf8;border-radius:20px;background:#fff;box-shadow:0 10px 30px rgba(21,61,140,.06)}
.pr-card h3{margin:0;font:800 18px/1.3 Manrope,sans-serif}.pr-card p{margin:0;color:#5b6884}
.pr-tags{display:flex;flex-wrap:wrap;gap:6px}.pr-tags span{padding:4px 10px;border-radius:99px;background:#eaf1ff;color:#1559eb;font-size:12.5px;font-weight:800}
.pr-acts{display:flex;flex-wrap:wrap;gap:8px;margin-top:auto}.pr-acts a{flex:1;padding:10px;border-radius:12px;border:1px solid #cfdcf5;color:#1559eb;font-weight:800;text-align:center;text-decoration:none;font-size:14px}
.pr-commune{margin:22px 0 10px;font:800 20px Manrope,sans-serif}
.pr-empty{padding:30px;border-radius:20px;background:#f4f7fc;text-align:center;color:#5b6884}
.pr-find{width:100%;max-width:420px;padding:12px 16px;border:1px solid #e3ebf8;border-radius:99px;font:600 15px "DM Sans",sans-serif;margin:0 0 6px}
"""
PR_MAIN = """<main class="dv">
<section class="dv-hero"><div><h1>Points relais KONE.EDUC</h1><p>Des lieux partenaires près de chez vous : écoles, bibliothèques, librairies et centres où se tiennent nos cours en petit groupe, et où retirer vos commandes de la boutique scolaire.</p>
<div class="tags"><span>Cours en petit groupe</span><span>Moins cher qu’un cours individuel</span><span>Retrait des commandes</span></div><a class="dv-btn" href="#liste">Trouver un point relais →</a></div>
<div class="dv-phone" aria-hidden="true"><div class="n"><span style="font-size:28px">📍</span><div><b>Point relais · Yopougon</b><small>Mercredi et samedi, 9 h – 17 h</small></div></div><div class="n"><span style="font-size:28px">👥</span><div><b>Groupe de 3e · Maths</b><small>6 élèves · préparation BEPC</small></div></div><div class="n" style="margin:0"><span style="font-size:28px">📦</span><div><b>Commande prête</b><small>À retirer au point relais</small></div></div></div></section>
<h2 id="liste">Les points relais</h2>
<input class="pr-find" id="prFind" type="search" placeholder="Rechercher une commune ou un quartier…" aria-label="Rechercher">
<div id="prList"><p>Chargement…</p></div>
<section class="dv-final"><h2 style="margin-top:0">Inscrire mon enfant à un cours en petit groupe</h2><p>Choisissez « Petit groupe » dans le formulaire de réservation : nous vous proposons le groupe et le point relais les plus proches.</p><div class="row"><a class="dv-btn" href="reservation.html">Réserver</a><a class="dv-btn light" style="border:1px solid #e3ebf8" href="contact.html">Devenir point relais</a></div></section>
</main>"""
PR_JS = r"""<script>
const db = supabase.createClient(KONE_EDUC_SUPABASE.url, KONE_EDUC_SUPABASE.publishableKey);
const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const K = { cours: 'Cours en petit groupe', retrait: 'Retrait des commandes', revision: 'Salle de révision' };
let all = [];
function rendre() {
  const q = prFind.value.trim().toLowerCase();
  const l = all.filter(p => !q || [p.name, p.commune, p.quartier, p.address].join(' ').toLowerCase().includes(q));
  if (!l.length) { prList.innerHTML = '<div class="pr-empty">' + (all.length ? 'Aucun point relais ne correspond.' : '📍 Les premiers points relais ouvrent bientôt. Votre établissement veut en devenir un ? <a href="contact.html">Contactez-nous</a>.') + '</div>'; return; }
  const par = {}; l.forEach(p => (par[p.commune] = par[p.commune] || []).push(p));
  prList.innerHTML = Object.keys(par).sort().map(c => '<h3 class="pr-commune">' + esc(c) + '</h3><div class="pr-list">' + par[c].map(p =>
    '<article class="pr-card"><h3>' + esc(p.name) + '</h3><p>' + esc([p.quartier, p.address].filter(Boolean).join(' · ')) + '</p>' + (p.hours ? '<p>🕒 ' + esc(p.hours) + '</p>' : '') +
    '<div class="pr-tags">' + (p.kinds || []).map(k => '<span>' + esc(K[k] || k) + '</span>').join('') + '</div><div class="pr-acts">' +
    (p.map_url ? '<a href="' + esc(p.map_url) + '" target="_blank" rel="noopener">🗺️ Itinéraire</a>' : '') + (p.phone ? '<a href="tel:' + esc(p.phone) + '">📞 Appeler</a>' : '') +
    '<a href="reservation.html">Réserver</a></div></article>').join('') + '</div>').join('');
}
prFind.oninput = rendre;
db.from('relay_points').select('*').eq('active', true).order('commune').then(r => { all = r.data || []; rendre(); });
</script>"""
page('points-relais.html', 'Points relais : cours en petit groupe et retrait des commandes | KONE.EDUC',
     'Trouvez un point relais KONE.EDUC près de chez vous en Côte d’Ivoire : cours en petit groupe, salle de révision et retrait des commandes de la boutique scolaire.',
     PR_CSS, PR_MAIN, SUPA + PR_JS)
