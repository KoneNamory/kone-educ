// KONE.EDUC – Notification de paiement envoyée par CinetPay.
// Règle stricte : on ne croit jamais la notification seule ; on revérifie la transaction auprès de CinetPay,
// puis la base contrôle le montant avant de marquer « payé » et de créer le reçu.
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.4';

Deno.serve(async (req) => {
  if (req.method === 'GET') return new Response('ok');
  try {
    const form = await req.formData().catch(() => null);
    const tx = String(form?.get('cpm_trans_id') || new URL(req.url).searchParams.get('tx') || '').trim();
    if (!/^KE[0-9A-F]{14}$/.test(tx)) return new Response('ignored', { status: 200 });
    const APIKEY = Deno.env.get('CINETPAY_APIKEY')!, SITE_ID = Deno.env.get('CINETPAY_SITE_ID')!;
    const r = await fetch('https://api-checkout.cinetpay.com/v2/payment/check', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ apikey: APIKEY, site_id: SITE_ID, transaction_id: tx }),
    });
    const out = await r.json().catch(() => ({}));
    const d = out?.data || {};
    const status = String(d.status || '');
    if (!['ACCEPTED', 'REFUSED'].includes(status)) return new Response('pending', { status: 200 });
    const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
    await admin.rpc('confirm_online_payment', {
      p_tx: tx, p_amount: Number(d.amount), p_operator: String(d.payment_method || ''), p_ref: String(d.operator_id || out?.data?.payment_token || ''), p_ok: status === 'ACCEPTED',
    });
    return new Response('ok', { status: 200 });
  } catch (_e) {
    return new Response('error', { status: 500 });
  }
});
