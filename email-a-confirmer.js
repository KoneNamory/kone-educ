// KONE.EDUC – Rappel discret dans les espaces : confirmer l'adresse e-mail d'un nouveau compte.
// Rien ne s'affiche tant que la confirmation n'est pas activée (réglage email_confirmation de la base), et le compte n'est jamais bloqué.
(async function () {
  var client = window.db || supabase.createClient(KONE_EDUC_SUPABASE.url, KONE_EDUC_SUPABASE.publishableKey);
  var s = await client.auth.getUser();
  if (!s.data || !s.data.user) return;
  var r = await client.rpc('my_email_status');
  if (r.error || !r.data || !r.data.a_confirmer) return;
  var box = document.createElement('div'), txt = document.createElement('span'), btn = document.createElement('button');
  box.setAttribute('role', 'status');
  box.style.cssText = 'display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin:14px auto;padding:14px 16px;max-width:1100px;box-sizing:border-box;border:1px solid #ffd7b0;border-radius:14px;background:#fff7ec;color:#7a3b00;font-weight:700';
  txt.style.cssText = 'flex:1 1 220px;overflow-wrap:anywhere';
  txt.textContent = '✉️ Confirmez votre adresse ' + r.data.email + ' pour recevoir nos e-mails.' + (r.data.envoye ? ' Le lien est dans votre boîte de réception.' : '');
  btn.type = 'button'; btn.textContent = r.data.envoye ? 'Renvoyer le lien' : 'Recevoir le lien';
  btn.style.cssText = 'padding:10px 14px;border:0;border-radius:10px;background:#c2530a;color:#fff;font:700 15px Arial,sans-serif;cursor:pointer';
  btn.onclick = async function () {
    btn.disabled = true;
    var x = await client.rpc('resend_email_confirmation');
    txt.textContent = x.error ? x.error.message : x.data ? '✓ Lien envoyé à ' + r.data.email + '. Pensez à regarder dans les courriers indésirables.' : 'Envoi impossible pour le moment.';
    btn.disabled = false;
  };
  box.append(txt, btn);
  var main = document.querySelector('main'); if (main) main.prepend(box);
})();
