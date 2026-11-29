// KONE.EDUC – Création d'un paiement en ligne (CinetPay : Wave, Orange Money, MTN, Moov, carte)
// Le montant est lu dans la base (jamais envoyé par le navigateur). Renvoie l'adresse de la page de paiement.
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.4';

const ORIGINS = ['https://www.kone-educ.com', 'https://kone-educ.com'];
const cors = (origin: string | null) => ({
  'Access-Control-Allow-Origin': origin && ORIGINS.includes(origin) ? origin : ORIGINS[0],
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Vary': 'Origin',
});

Deno.serve(async (req) => {
  const h = cors(req.headers.get('origin'));
  if (req.method === 'OPTIONS') return new Response('ok', { headers: h });
  const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { ...h, 'Content-Type': 'application/json' } });
  try {
    const URL_ = Deno.env.get('SUPABASE_URL')!, ANON = Deno.env.get('SUPABASE_ANON_KEY')!, SERVICE = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const APIKEY = Deno.env.get('CINETPAY_APIKEY'), SITE_ID = Deno.env.get('CINETPAY_SITE_ID'), SITE = Deno.env.get('SITE_URL') || 'https://www.kone-educ.com';
    if (!APIKEY || !SITE_ID) return json({ error: 'Paiement en ligne pas encore configuré.' }, 503);
    // Utilisateur connecté (jeton du navigateur)
    const userClient = createClient(URL_, ANON, { global: { headers: { Authorization: req.headers.get('Authorization') || '' } } });
    const { data: { user } } = await userClient.auth.getUser();
    if (!user) return json({ error: 'Connectez-vous pour payer.' }, 401);
    const body = await req.json().catch(() => ({}));
    const kind = String(body.kind || ''), id = Number(body.id);
    if (!['mensualite', 'commande'].includes(kind) || !Number.isInteger(id) || id <= 0) return json({ error: 'Demande invalide.' }, 400);
    const admin = createClient(URL_, SERVICE);
    const prep = await admin.rpc('prepare_online_payment', { p_kind: kind, p_id: id, p_user: user.id });
    if (prep.error) return json({ error: prep.error.message }, 400);
    const p = prep.data as { tx: string; amount: number; label: string; name: string; phone: string };
    if (p.amount % 5 !== 0) return json({ error: 'Montant non accepté par l’opérateur (multiple de 5 FCFA requis).' }, 400);
    const r = await fetch('https://api-checkout.cinetpay.com/v2/payment', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        apikey: APIKEY, site_id: SITE_ID, transaction_id: p.tx, amount: p.amount, currency: 'XOF',
        description: ('KONE.EDUC ' + p.label).replace(/[^\w\s\-.]/g, ' ').slice(0, 80),
        notify_url: URL_ + '/functions/v1/paiement-notification',
        return_url: SITE + '/paiement-retour.html?tx=' + p.tx,
        channels: 'ALL', lang: 'fr', metadata: kind + ':' + id,
        customer_name: (p.name || 'Client').split(' ').slice(-1)[0], customer_surname: (p.name || 'KONE.EDUC').split(' ')[0],
        customer_phone_number: (p.phone || '').replace(/\D/g, ''), customer_country: 'CI', customer_city: 'Abidjan',
      }),
    });
    const out = await r.json().catch(() => ({}));
    if (!out?.data?.payment_url) return json({ error: 'Le service de paiement ne répond pas. Réessayez dans un instant.', detail: out?.message }, 502);
    return json({ url: out.data.payment_url, tx: p.tx });
  } catch (e) {
    return json({ error: 'Erreur du serveur de paiement.' }, 500);
  }
});
