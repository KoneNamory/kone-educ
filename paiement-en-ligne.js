// KONE.EDUC – Bouton « Payer en ligne » : redirection vers la page de paiement sécurisée (CinetPay).
// Le reçu est créé uniquement quand le serveur de paiement confirme la transaction.
(function () {
  var client = function () { return window.db || supabase.createClient(KONE_EDUC_SUPABASE.url, KONE_EDUC_SUPABASE.publishableKey); };
  var actif = null;
  window.KE_onlinePayment = function () {
    if (actif) return actif;
    actif = client().rpc('online_payment_enabled').then(function (r) { return !r.error && r.data === true; }, function () { return false; });
    return actif;
  };
  window.KE_payButton = function (kind, id, amountText) {
    return '<button type="button" class="ke-paynow" data-kind="' + kind + '" data-id="' + id + '" onclick="KE_payOnline(this)"><span>💳 Payer en ligne' + (amountText ? ' · ' + amountText : '') + '</span><small>Wave · Orange Money · MTN · Moov · carte — reçu automatique</small></button>';
  };
  window.KE_payOnline = async function (btn) {
    var kind = btn.dataset.kind, id = Number(btn.dataset.id);
    btn.disabled = true; var lab = btn.querySelector('span'), old = lab.textContent; lab.textContent = 'Connexion au paiement sécurisé…';
    try {
      var r = await client().functions.invoke('paiement-creer', { body: { kind: kind, id: id } });
      var d = r.data || {};
      if (r.error || !d.url) throw new Error(d.error || (r.error && r.error.message) || 'Paiement indisponible');
      location.href = d.url;
    } catch (e) { alert('Paiement en ligne impossible pour le moment : ' + (e.message || e) + '\nVous pouvez payer par mobile money et indiquer la référence.'); btn.disabled = false; lab.textContent = old; }
  };
  // Les boutons n'apparaissent que si le paiement en ligne est activé
  window.KE_showPayButtons = function (root) {
    KE_onlinePayment().then(function (on) { (root || document).querySelectorAll('.ke-paynow-slot').forEach(function (s) { if (on && !s.dataset.done) { s.dataset.done = '1'; s.innerHTML = KE_payButton(s.dataset.kind, s.dataset.id, s.dataset.amount); } }); });
  };
})();
