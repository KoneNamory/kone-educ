// KONE.EDUC – Versement en un clic (transfert mobile money CinetPay) à un enseignant ou à un vendeur.
// Réservé aux administrateurs. Bénéficiaire, numéro et montant sont lus dans la base, jamais envoyés par le navigateur.
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.4';

const ORIGINS = ['https://www.kone-educ.com', 'https://kone-educ.com'];
const OPS: Record<string, string> = { wave: 'WAVECI', orange_money: 'OMCI', mtn_money: 'MOMOCI', moov_money: 'FLOOZ' };
const API = 'https://client.cinetpay.com/v1';

Deno.serve(async (req) => {
  const origin = req.headers.get('origin');
  const h = { 'Access-Control-Allow-Origin': origin && ORIGINS.includes(origin) ? origin : ORIGINS[0], 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type', 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Vary': 'Origin' };
  if (req.method === 'OPTIONS') return new Response('ok', { headers: h });
  const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { ...h, 'Content-Type': 'application/json' } });
  try {
    const URL_ = Deno.env.get('SUPABASE_URL')!, ANON = Deno.env.get('SUPABASE_ANON_KEY')!, SERVICE = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const APIKEY = Deno.env.get('CINETPAY_APIKEY'), PASS = Deno.env.get('CINETPAY_TRANSFER_PASSWORD');
    if (!APIKEY || !PASS) return json({ error: 'Versements automatiques pas encore configurés (mot de passe de transfert CinetPay manquant).' }, 503);
    const userClient = createClient(URL_, ANON, { global: { headers: { Authorization: req.headers.get('Authorization') || '' } } });
    const { data: { user } } = await userClient.auth.getUser();
    if (!user) return json({ error: 'Connexion requise.' }, 401);
    const body = await req.json().catch(() => ({}));
    const kind = String(body.kind || ''), id = Number(body.id);
    if (!['enseignant', 'vendeur'].includes(kind) || !Number.isInteger(id) || id <= 0) return json({ error: 'Demande invalide.' }, 400);
    const admin = createClient(URL_, SERVICE);
    const prep = await admin.rpc('prepare_transfer', { p_kind: kind, p_id: id, p_admin: user.id });
    if (prep.error) return json({ error: prep.error.message }, 400);
    const t = prep.data as { tx: string; amount: number; operator: string; phone: string; name: string };
    const fail = async (msg: string) => { await admin.rpc('confirm_transfer', { p_tx: t.tx, p_ok: false, p_ref: msg.slice(0, 90) }); return json({ error: msg }, 502); };
    // 1. Connexion à l'API de transfert
    const login = await fetch(API + '/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ apikey: APIKEY, password: PASS }) }).then(r => r.json()).catch(() => ({}));
    const token = login?.data?.token;
    if (!token) return fail('Connexion au service de transfert refusée.');
    const phone = t.phone.replace(/^225/, '');
    const parts = (t.name || 'Beneficiaire KONE').split(' ');
    // 2. Enregistrer le bénéficiaire (sans effet s'il existe déjà)
    await fetch(API + '/transfer/contact?token=' + token + '&lang=fr', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ data: JSON.stringify([{ prefix: '225', phone, name: parts.slice(-1)[0] || 'KONE', surname: parts[0] || 'Beneficiaire', email: 'versements@kone-educ.com' }]) }) }).catch(() => null);
    // 3. Envoyer l'argent
    const send = await fetch(API + '/transfer/money/send/contact?token=' + token + '&lang=fr', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ data: JSON.stringify([{ prefix: '225', phone, amount: t.amount, client_transaction_id: t.tx, payment_method: OPS[t.operator], notify_url: URL_ + '/functions/v1/versement-notification' }]) }) }).then(r => r.json()).catch(() => ({}));
    if (String(send?.code) !== '0') return fail('Transfert refusé : ' + (send?.message || 'solde insuffisant ou numéro invalide'));
    return json({ ok: true, tx: t.tx, message: 'Versement de ' + t.amount + ' FCFA envoyé à ' + (t.name || '') + '. Il sera marqué « payé » dès la confirmation de l’opérateur.' });
  } catch (_e) {
    return json({ error: 'Erreur du serveur de versement.' }, 500);
  }
});
