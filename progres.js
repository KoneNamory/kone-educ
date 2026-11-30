// Progrès des élèves (bilans de niveau et « 15 minutes par jour »), pour l'espace parent et l'espace enseignant.
// KE_progres(conteneur, lignes level_tests, { enseignant: bool })
window.KE_progres = function (el, rows, opt) {
  opt = opt || {};
  var esc = function (v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var CL = { cm1: 'CM1', cm2: 'CM2', '6e': '6e', '5e': '5e', '4e': '4e', '3e': '3e', '2nde': '2nde', '1re': '1re', tle: 'Tle' };
  var today = new Date().toISOString().slice(0, 10);
  var par = {};
  (rows || []).forEach(function (r) { var k = (r.student_name || '?').trim(); (par[k] = par[k] || []).push(r); });
  var noms = Object.keys(par);
  if (!noms.length) {
    el.innerHTML = '<p class="d-sub">' + (opt.enseignant ? 'Aucun bilan ni exercice pour vos élèves pour l’instant. Invitez les parents à faire le bilan de niveau gratuit.' : 'Aucun bilan pour l’instant.') + '</p>' +
      (opt.enseignant ? '' : '<div class="d-actions"><a class="d-btn sm" href="bilan-niveau.html">📊 Faire le bilan de niveau</a><a class="d-btn orange sm" href="pratique.html">⏱️ 15 minutes par jour</a></div>');
    return;
  }
  el.innerHTML = noms.map(function (n) {
    var rs = par[n].slice().sort(function (a, b) { return String(b.created_at).localeCompare(String(a.created_at)); });
    var jours = {}; rs.forEach(function (r) { if (r.kind === 'pratique') jours[r.day] = 1; });
    var serie = 0, d = new Date(today + 'T12:00:00Z');
    if (!jours[today]) d.setUTCDate(d.getUTCDate() - 1);
    while (jours[d.toISOString().slice(0, 10)]) { serie++; d.setUTCDate(d.getUTCDate() - 1); }
    var semaine = rs.filter(function (r) { return r.kind === 'pratique' && (Date.now() - new Date(r.created_at).getTime()) < 7 * 864e5; });
    var moy = semaine.length ? Math.round(semaine.reduce(function (a, r) { return a + r.score / r.total; }, 0) / semaine.length * 100) : null;
    var bilans = rs.filter(function (r) { return r.kind === 'bilan'; });
    var aRevoir = {};
    bilans.slice(0, 2).concat(semaine).forEach(function (r) {
      var c = (r.details && r.details.competences) || {};
      Object.keys(c).forEach(function (k) { var v = c[k]; if (v[0] < v[1]) aRevoir[k] = (aRevoir[k] || 0) + (v[1] - v[0]); });
    });
    var top = Object.keys(aRevoir).sort(function (a, b) { return aRevoir[b] - aRevoir[a]; }).slice(0, 3);
    return '<div class="d-item"><span class="d-av">🎒</span><div class="d-item-main"><div class="d-item-top"><b>' + esc(n) + '</b><span class="d-pill ' + (serie ? 'ok' : 'wait') + '">🔥 ' + serie + ' j</span></div>' +
      (bilans.length ? '<p class="d-sub">📊 Dernier bilan : ' + (bilans[0].subject === 'maths' ? 'Maths' : 'Français') + ' ' + esc(CL[bilans[0].level] || bilans[0].level) + ' · <b>' + bilans[0].score + '/' + bilans[0].total + '</b> le ' + new Date(bilans[0].created_at).toLocaleDateString('fr-FR') +
        (bilans.length > 1 && bilans[1].subject === bilans[0].subject ? ' (avant : ' + bilans[1].score + '/' + bilans[1].total + ')' : '') + '</p>' : '<p class="d-sub">📊 Pas encore de bilan de niveau.</p>') +
      '<p class="d-sub">⏱️ Cette semaine : ' + semaine.length + ' séance' + (semaine.length > 1 ? 's' : '') + (moy != null ? ' · réussite moyenne ' + moy + ' %' : '') + '</p>' +
      (top.length ? '<p class="d-sub">🎯 À travailler : ' + top.map(esc).join(', ') + '</p>' : '') +
      '</div></div>';
  }).join('') + (opt.enseignant ? '' : '<div class="d-actions"><a class="d-btn sm" href="bilan-niveau.html">📊 Nouveau bilan</a><a class="d-btn orange sm" href="pratique.html">⏱️ 15 minutes par jour</a></div>');
};
