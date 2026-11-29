// KONE.EDUC – Préparations aux examens et concours (liste commune à tout le site)
window.KONE_EDUC_PREPARATIONS = [
  ['Examens nationaux', ['CEPE', 'BEPC', 'BAC']],
  ['Concours ENSEA', ['ENSEA – AS', 'ENSEA – ISE Maths', 'ENSEA – ISE Économie']],
  ['Concours INPHB', ['INPHB – A2GP', 'INPHB – Classes préparatoires', 'INPHB – ITA']]
];
// Remplit un <select> : « Aucune » puis les préparations groupées
window.fillPreparations = function (select, emptyLabel) {
  select.innerHTML = '<option value="">' + (emptyLabel || 'Aucune (suivi scolaire)') + '</option>'
    + KONE_EDUC_PREPARATIONS.map(function (g) { return '<optgroup label="' + g[0] + '">' + g[1].map(function (p) { return '<option>' + p + '</option>'; }).join('') + '</optgroup>'; }).join('');
};
// Cases à cocher (plusieurs préparations) dans un conteneur
window.fillPreparationChecks = function (box, name, checked) {
  var on = String(checked || '').split(/\s*,\s*/);
  box.innerHTML = KONE_EDUC_PREPARATIONS.map(function (g) {
    return '<div class="prep-group"><b>' + g[0] + '</b>' + g[1].map(function (p) {
      return '<label class="prep-check"><input type="checkbox" name="' + name + '" value="' + p + '"' + (on.indexOf(p) >= 0 ? ' checked' : '') + '> ' + p + '</label>';
    }).join('') + '</div>';
  }).join('');
};
// Systèmes éducatifs présents en Côte d'Ivoire (réservation, candidature enseignant, administration)
window.KONE_EDUC_SYSTEMES = [
  ['ivoirien', '🇨🇮 Système ivoirien', 'Programme national (MENA) : écoles publiques, privées et confessionnelles, CEPE, BEPC, BAC'],
  ['technique', '🛠️ Technique et professionnel', 'Lycées techniques et formation professionnelle (ETFP) : BT, BEP, CAP, BAC technique'],
  ['francais', '🇫🇷 Système français', 'Programme de l’Éducation nationale française (lycées français, AEFE, CNED) : brevet, bac français'],
  ['anglophone', '🌍 Système anglophone / international', 'Écoles britanniques, américaines ou IB : IGCSE, A-Level, SAT, IB'],
  ['franco-arabe', '🕌 Franco-arabe / islamique', 'Médersas et écoles franco-arabes : arabe, études islamiques et programme national'],
  ['autre', '➕ Autre système', 'Autre programme (belge, canadien…) : précisez dans les détails']
];
window.KONE_EDUC_MATIERES = [
  ['Mathématiques', '📐'], ['Français', '📖'], ['Anglais', '🇬🇧'], ['Physique-Chimie', '⚗️'], ['SVT', '🌿'], ['Histoire-Géographie', '🗺️'],
  ['Philosophie', '💭'], ['Espagnol', '🇪🇸'], ['Allemand', '🇩🇪'], ['Arabe', '🕌'], ['Informatique', '💻'], ['Économie', '📈'],
  ['Comptabilité', '🧮'], ['EDHC', '🤝'], ['Lecture et écriture', '✏️'], ['Aide aux devoirs (toutes matières)', '📚']
];
