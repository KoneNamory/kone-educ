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
    KE_onlinePayment().then(function (on) {
      (root || document).querySelectorAll('.ke-paynow-slot').forEach(function (s) {
        if (!on || s.dataset.done) return; s.dataset.done = '1'; s.innerHTML = KE_payButton(s.dataset.kind, s.dataset.id, s.dataset.amount);
        // Mode strict : quand le paiement en ligne est actif, plus de déclaration manuelle de référence (anti-arnaque)
        var manuel = s.nextElementSibling; if (manuel && (manuel.classList.contains('p-pay') || manuel.classList.contains('c-momo'))) { manuel.hidden = true; s.insertAdjacentHTML('beforeend', '<p class="ke-paystrict">🔒 Pour votre sécurité, le paiement se fait uniquement en ligne : le reçu est délivré automatiquement après confirmation de l’opérateur.</p>'); }
      });
    });
  };
  // Administration : verser en un clic à un enseignant ou à un vendeur (transfert mobile money)
  window.KE_payout = async function (btn, kind, id) {
    if (!confirm('Envoyer maintenant ce versement par mobile money ? L’argent part du compte KONE.EDUC chez CinetPay.')) return;
    btn.disabled = true; var old = btn.textContent; btn.textContent = 'Envoi…';
    try {
      var r = await client().functions.invoke('versement-envoyer', { body: { kind: kind, id: id } }); var d = r.data || {};
      if (r.error || !d.ok) throw new Error(d.error || (r.error && r.error.message) || 'Versement impossible');
      alert('✓ ' + d.message); btn.textContent = '⏳ Envoyé';
    } catch (e) { alert('Versement non envoyé : ' + (e.message || e)); btn.disabled = false; btn.textContent = old; }
  };
})();
