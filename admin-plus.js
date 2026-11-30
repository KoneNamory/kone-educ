// Administration : annales, bilans de niveau, assistant IA, parrainage et offres, établissements, points relais.
// Les rubriques sont ajoutées avant admin-nav.js, qui les range dans l'écran d'options.
(function () {
  var main = document.querySelector('main'); if (!main || !window.supabase) return;
  var db = supabase.createClient(KONE_EDUC_SUPABASE.url, KONE_EDUC_SUPABASE.publishableKey);
  var esc = function (v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var date = function (d) { return d ? new Date(d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'; };
  var css = document.createElement('style');
  css.textContent = '.ap-form{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px;align-items:end;margin:10px 0 14px}' +
    '.ap-form label{display:block;font-weight:700;font-size:14px}.ap-form input,.ap-form select,.ap-form textarea{display:block;width:100%;margin-top:4px;padding:10px;border:1px solid #d7e1f2;border-radius:10px;font:inherit;box-sizing:border-box;background:#fff}' +
    '.ap-row{display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;padding:12px 0;border-top:1px solid #eef2f9}.ap-row:first-child{border-top:0}' +
    '.ap-row b{display:block}.ap-row small{color:#5a6a8a}.ap-acts{display:flex;flex-wrap:wrap;gap:6px}.ap-msg{min-height:20px;font-weight:700}.ap-msg.err{color:#b42318}.ap-msg.ok{color:#11743a}' +
    '.ap-kpis{display:flex;flex-wrap:wrap;gap:8px;margin:6px 0 12px}.ap-kpis span{padding:8px 12px;border-radius:12px;background:#f3f7ff;font-weight:700}';
  document.head.appendChild(css);
  var ancre = Array.prototype.filter.call(main.querySelectorAll(':scope > section.card'), function (s) { return /Messages de contact/.test(s.textContent.slice(0, 80)); })[0];
  function section(id, titre, html) {
    var s = document.createElement('section'); s.className = 'card'; s.id = id;
    s.innerHTML = '<h2>' + titre + '</h2>' + html;
    if (ancre) main.insertBefore(s, ancre); else main.appendChild(s);
    return s;
  }

  // ---------------------------------------------------------------- Annales
  section('annalesAdmin', '📚 Annales corrigées',
    '<p style="margin:4px 0 8px;color:#5b6884">Publiez les sujets et corrigés (PDF ou photo, 600 Ko maximum chacun). Ils apparaissent aussitôt sur la page <a href="annales.html" target="_blank">Annales</a>.</p>' +
    '<form class="ap-form" id="anForm"><label>Examen<select id="anExam" required><option>CEPE</option><option>BEPC</option><option>BAC</option><option>ENSEA</option><option>INPHB</option><option>Autre</option></select></label>' +
    '<label>Année<input id="anYear" type="number" min="1990" max="2100" required></label><label>Matière<input id="anSubject" required maxlength="60" placeholder="Ex. Mathématiques"></label>' +
    '<label>Série<input id="anSerie" maxlength="30" placeholder="Ex. D (facultatif)"></label><label>Titre<input id="anTitle" maxlength="120" placeholder="Facultatif"></label>' +
    '<label>Accès<select id="anAccess"><option value="public">Tout le monde</option><option value="membres">Membres connectés</option></select></label>' +
    '<label>Sujet *<input id="anSujet" type="file" accept="application/pdf,image/*" required></label><label>Corrigé<input id="anCorrige" type="file" accept="application/pdf,image/*"></label>' +
    '<button class="btn" id="anBtn">Publier</button></form><p class="ap-msg" id="anMsg"></p><div id="anAdminList">Chargement…</div>');
  anYear.value = new Date().getFullYear() - 1;
  async function envoyer(file, nom) {
    var f = await KE_prepareUpload(file);
    var path = anExam.value + '/' + anYear.value + '/' + Date.now() + '-' + nom + '.' + f.ext;
    var up = await db.storage.from('annales').upload(path, f.blob, { contentType: f.type, upsert: false });
    if (up.error) throw up.error; return path;
  }
  anForm.onsubmit = async function (e) {
    e.preventDefault(); anMsg.className = 'ap-msg'; anMsg.textContent = 'Envoi…'; anBtn.disabled = true;
    try {
      var sujet = await envoyer(anSujet.files[0], 'sujet');
      var corrige = anCorrige.files[0] ? await envoyer(anCorrige.files[0], 'corrige') : null;
      var r = await db.from('annales').insert({ exam: anExam.value, year: +anYear.value, subject: anSubject.value.trim(), serie: anSerie.value.trim() || null, title: anTitle.value.trim() || null, access: anAccess.value, sujet_path: sujet, corrige_path: corrige });
      if (r.error) throw r.error;
      anMsg.className = 'ap-msg ok'; anMsg.textContent = '✓ Annale publiée.'; anSujet.value = ''; anCorrige.value = ''; anTitle.value = ''; chargerAnnales();
    } catch (x) { anMsg.className = 'ap-msg err'; anMsg.textContent = x.message || String(x); }
    anBtn.disabled = false;
  };
  async function chargerAnnales() {
    var r = await db.from('annales').select('*').order('created_at', { ascending: false });
    var l = r.data || [];
    anAdminList.innerHTML = l.length ? l.map(function (a) {
      return '<div class="ap-row"><div><b>' + esc(a.exam + ' ' + a.year + ' · ' + a.subject + (a.serie ? ' (' + a.serie + ')' : '')) + '</b><small>' + (a.corrige_path ? 'Sujet + corrigé' : 'Sujet seul') + ' · ' + (a.access === 'public' ? 'public' : 'membres') + ' · ' + (a.downloads || 0) + ' téléchargement(s)</small></div>' +
        '<div class="ap-acts"><button class="btn ghost danger" data-del-annale="' + a.id + '">Supprimer</button></div></div>';
    }).join('') : '<p style="color:#5b6884">Aucune annale publiée pour l’instant.</p>';
  }
  anAdminList.onclick = async function (e) {
    var b = e.target.closest('[data-del-annale]'); if (!b || !confirm('Supprimer cette annale ?')) return;
    var a = (await db.from('annales').select('*').eq('id', b.dataset.delAnnale).single()).data;
    if (a) await db.storage.from('annales').remove([a.sujet_path].concat(a.corrige_path ? [a.corrige_path] : []));
    await db.from('annales').delete().eq('id', b.dataset.delAnnale); chargerAnnales();
  };
  chargerAnnales();

  // ---------------------------------------------------------------- Bilans de niveau et exercices
  section('bilansAdmin', '📊 Bilans de niveau et exercices', '<div class="ap-kpis" id="blKpis"></div><div id="blAdminList">Chargement…</div>');
  db.from('level_tests').select('*').order('created_at', { ascending: false }).limit(300).then(function (r) {
    var l = r.data || [], mois = l.filter(function (x) { return Date.now() - new Date(x.created_at) < 30 * 864e5; });
    var b = mois.filter(function (x) { return x.kind === 'bilan'; }), p = mois.filter(function (x) { return x.kind === 'pratique'; });
    var moy = b.length ? Math.round(b.reduce(function (a, x) { return a + x.score / x.total; }, 0) / b.length * 100) : 0;
    blKpis.innerHTML = '<span>📊 ' + b.length + ' bilan(s) sur 30 jours</span><span>⏱️ ' + p.length + ' séance(s) d’exercices</span><span>🎯 Réussite moyenne aux bilans : ' + moy + ' %</span><span>🔗 ' + b.filter(function (x) { return !x.course_request_id; }).length + ' bilan(s) de familles sans cours (à contacter)</span>';
    blAdminList.innerHTML = l.slice(0, 25).map(function (x) {
      return '<div class="ap-row"><div><b>' + esc(x.student_name) + ' · ' + (x.subject === 'maths' ? 'Maths' : 'Français') + ' ' + esc(x.level) + '</b><small>' + (x.kind === 'bilan' ? 'Bilan' : 'Exercices') + ' · ' + date(x.created_at) + (x.course_request_id ? ' · cours n° ' + x.course_request_id : ' · sans cours') + '</small></div><b>' + x.score + ' / ' + x.total + '</b></div>';
    }).join('') || '<p style="color:#5b6884">Aucun bilan pour l’instant.</p>';
  });

  // ---------------------------------------------------------------- Assistant IA
  section('iaAdmin', '🤖 Assistant IA', '<p style="margin:4px 0 8px;color:#5b6884">Suivi des questions posées à l’assistant (enseignants et aide aux devoirs). Pour l’activer : ajoutez le secret ANTHROPIC_API_KEY dans GitHub (Settings → Secrets and variables → Actions), puis lancez « Assistant IA » dans l’onglet Actions.</p><div class="ap-kpis" id="iaKpis"></div><div id="iaAdminList">Chargement…</div>');
  db.from('ai_messages').select('id, user_id, mode, student_name, question, created_at').order('created_at', { ascending: false }).limit(200).then(function (r) {
    var l = r.data || [], sem = l.filter(function (x) { return Date.now() - new Date(x.created_at) < 7 * 864e5; });
    var M = { seance: 'Préparer une séance', exercices: 'Exercices', compte_rendu: 'Compte rendu', devoirs: 'Aide aux devoirs' };
    iaKpis.innerHTML = '<span>💬 ' + sem.length + ' question(s) cette semaine</span><span>👥 ' + new Set(sem.map(function (x) { return x.user_id; })).size + ' utilisateur(s)</span>';
    iaAdminList.innerHTML = l.slice(0, 20).map(function (x) { return '<div class="ap-row"><div><b>' + esc(M[x.mode] || x.mode) + (x.student_name ? ' · ' + esc(x.student_name) : '') + '</b><small>' + date(x.created_at) + ' · ' + esc(String(x.question).slice(0, 160)) + '</small></div></div>'; }).join('') || '<p style="color:#5b6884">Aucune question pour l’instant.</p>';
  });

  // ---------------------------------------------------------------- Parrainage et offres
  section('parrainages', '🎁 Parrainage, forfaits et réductions',
    '<p style="margin:4px 0 8px;color:#5b6884">Ces textes s’affichent sur la page Tarifs et la page Parrainage. Laissez vide pour ne rien afficher.</p>' +
    '<form class="ap-form" id="ofForm"><label>Réduction fratrie<input id="ofSib" maxlength="120" placeholder="Ex. 10 % dès le 2e enfant"></label><label>Récompense de parrainage<input id="ofRew" maxlength="120" placeholder="Ex. 5 000 FCFA de réduction"></label><button class="btn">Enregistrer</button></form><p class="ap-msg" id="ofMsg"></p>' +
    '<div class="ap-kpis" id="rfKpis"></div><div id="rfList">Chargement…</div>');
  db.rpc('public_offer_settings').then(function (r) { var d = r.data || {}; ofSib.value = d.sibling_discount || ''; ofRew.value = d.referral_reward || ''; });
  ofForm.onsubmit = async function (e) {
    e.preventDefault(); var r = await db.rpc('admin_set_offer_settings', { p_sibling: ofSib.value, p_reward: ofRew.value });
    ofMsg.className = 'ap-msg ' + (r.error ? 'err' : 'ok'); ofMsg.textContent = r.error ? r.error.message : '✓ Enregistré.';
  };
  async function chargerParrainages() {
    var l = (await db.rpc('admin_referrals')).data || [];
    var aRec = l.filter(function (x) { return x.active && !x.rewarded_at; });
    rfKpis.innerHTML = '<span>👥 ' + l.length + ' filleul(s)</span><span>✅ ' + l.filter(function (x) { return x.active; }).length + ' actif(s) (ont payé)</span><span>🎁 ' + aRec.length + ' récompense(s) à accorder</span>';
    rfList.innerHTML = l.length ? l.map(function (x) {
      return '<div class="ap-row"><div><b>' + esc(x.parrain) + ' → ' + esc(x.filleul) + '</b><small>Parrain : ' + esc(x.parrain_phone || '—') + ' · inscrit le ' + date(x.joined_at) + ' · ' + (x.active ? '✅ a payé' : '⏳ pas encore payé') + (x.rewarded_at ? ' · 🎁 récompensé le ' + date(x.rewarded_at) : '') + '</small></div>' +
        (x.active && !x.rewarded_at ? '<div class="ap-acts"><button class="btn" data-reward="' + x.filleul_id + '">Récompense accordée</button></div>' : '') + '</div>';
    }).join('') : '<p style="color:#5b6884">Aucun parrainage pour l’instant.</p>';
  }
  rfList.onclick = async function (e) {
    var b = e.target.closest('[data-reward]'); if (!b || !confirm('Confirmer que la récompense a été accordée au parrain ? Il sera prévenu.')) return;
    var r = await db.rpc('admin_mark_referral_rewarded', { p_filleul: b.dataset.reward }); if (r.error) alert(r.error.message); chargerParrainages();
  };
  chargerParrainages();

  // ---------------------------------------------------------------- Établissements
  var KIND = { primaire: 'École primaire', college: 'Collège', lycee: 'Lycée', groupe: 'Groupe scolaire', superieur: 'Supérieur', centre: 'Centre de formation' };
  var ST = { new: 'Nouvelle', contacted: 'Contactée', signed: 'Contrat signé', closed: 'Classée' };
  section('etablissements', '🎓 Demandes d’établissements', '<p style="margin:4px 0 8px;color:#5b6884">Écoles intéressées par l’offre établissements (soutien en groupe, bilans de classe, épreuves blanches).</p><div id="etList">Chargement…</div>');
  async function chargerEtab() {
    var l = (await db.from('institution_requests').select('*').order('created_at', { ascending: false })).data || [];
    etList.innerHTML = l.length ? l.map(function (x) {
      return '<div class="ap-row"><div><b>' + esc(x.name) + ' · ' + esc(KIND[x.kind] || x.kind) + ' · ' + esc(x.city) + '</b><small>' + esc(x.contact_name) + ' · <a href="tel:' + esc(x.phone) + '">' + esc(x.phone) + '</a>' + (x.email ? ' · ' + esc(x.email) : '') + (x.students ? ' · ' + x.students + ' élèves' : '') + ' · ' + date(x.created_at) + '<br>' + esc((x.needs || []).join(', ')) + (x.message ? ' — ' + esc(x.message) : '') + '</small></div>' +
        '<div class="ap-acts"><a class="btn ghost" target="_blank" rel="noopener" href="https://wa.me/225' + esc(String(x.phone).replace(/\D/g, '').replace(/^225/, '')) + '">WhatsApp</a><select data-etab="' + x.id + '">' + Object.keys(ST).map(function (k) { return '<option value="' + k + '"' + (x.status === k ? ' selected' : '') + '>' + ST[k] + '</option>'; }).join('') + '</select></div></div>';
    }).join('') : '<p style="color:#5b6884">Aucune demande pour l’instant.</p>';
  }
  etList.onchange = async function (e) { var s = e.target.closest('[data-etab]'); if (!s) return; await db.from('institution_requests').update({ status: s.value }).eq('id', s.dataset.etab); };
  chargerEtab();

  // ---------------------------------------------------------------- Points relais
  section('relais', '📍 Points relais', '<p style="margin:4px 0 8px;color:#5b6884">Lieux partenaires (école, bibliothèque, librairie…) pour les cours en petit groupe et le retrait des commandes. Affichés sur la page <a href="points-relais.html" target="_blank">Points relais</a>.</p>' +
    '<form class="ap-form" id="rlForm"><label>Nom<input id="rlName" required maxlength="100"></label><label>Commune<input id="rlCommune" required maxlength="60"></label><label>Quartier<input id="rlQuartier" maxlength="80"></label>' +
    '<label>Adresse / repère<input id="rlAddress" maxlength="200"></label><label>Téléphone<input id="rlPhone" maxlength="30"></label><label>Horaires<input id="rlHours" maxlength="120" placeholder="Ex. Mer. et sam. 9 h – 17 h"></label>' +
    '<label>Lien Google Maps<input id="rlMap" maxlength="400" placeholder="https://maps.app.goo.gl/…"></label>' +
    '<label>Usage<select id="rlKinds"><option value="cours">Cours en petit groupe</option><option value="retrait">Retrait des commandes</option><option value="cours,retrait">Cours et retrait</option><option value="cours,revision">Cours et salle de révision</option></select></label><button class="btn">Ajouter</button></form><p class="ap-msg" id="rlMsg"></p><div id="rlList">Chargement…</div>');
  rlForm.onsubmit = async function (e) {
    e.preventDefault();
    var r = await db.from('relay_points').insert({ name: rlName.value.trim(), commune: rlCommune.value.trim(), quartier: rlQuartier.value.trim() || null, address: rlAddress.value.trim() || null, phone: rlPhone.value.trim() || null, hours: rlHours.value.trim() || null, map_url: rlMap.value.trim() || null, kinds: rlKinds.value.split(','), active: true });
    rlMsg.className = 'ap-msg ' + (r.error ? 'err' : 'ok'); rlMsg.textContent = r.error ? r.error.message : '✓ Point relais ajouté.';
    if (!r.error) { rlForm.reset(); chargerRelais(); }
  };
  async function chargerRelais() {
    var l = (await db.from('relay_points').select('*').order('commune')).data || [];
    rlList.innerHTML = l.length ? l.map(function (x) {
      return '<div class="ap-row"><div><b>' + esc(x.name) + ' · ' + esc(x.commune) + (x.quartier ? ', ' + esc(x.quartier) : '') + '</b><small>' + esc((x.kinds || []).join(', ')) + (x.hours ? ' · ' + esc(x.hours) : '') + (x.active ? '' : ' · masqué') + '</small></div>' +
        '<div class="ap-acts"><button class="btn ghost" data-relais="' + x.id + '" data-on="' + (x.active ? 0 : 1) + '">' + (x.active ? 'Masquer' : 'Afficher') + '</button><button class="btn ghost danger" data-relais-del="' + x.id + '">Supprimer</button></div></div>';
    }).join('') : '<p style="color:#5b6884">Aucun point relais pour l’instant.</p>';
  }
  rlList.onclick = async function (e) {
    var b = e.target.closest('[data-relais]'), d = e.target.closest('[data-relais-del]');
    if (b) await db.from('relay_points').update({ active: b.dataset.on === '1' }).eq('id', b.dataset.relais);
    if (d && confirm('Supprimer ce point relais ?')) await db.from('relay_points').delete().eq('id', d.dataset.relaisDel);
    if (b || d) chargerRelais();
  };
  chargerRelais();
})();
