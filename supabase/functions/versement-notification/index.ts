// KONE.EDUC – Confirmation d'un versement envoyée par CinetPay : on revérifie toujours auprès de CinetPay avant de valider.
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.4';
const API = 'https://client.cinetpay.com/v1';

Deno.serve(async (req) => {
  if (req.method === 'GET') return new Response('ok');
  try {
    const form = await req.formData().catch(() => null);
    const tx = String(form?.get('client_transaction_id') || form?.get('transaction_id') || '').trim();
    if (!/^KV[0-9A-F]{14}$/.test(tx)) return new Response('ignored');
    const login = await fetch(API + '/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ apikey: Deno.env.get('CINETPAY_APIKEY')!, password: Deno.env.get('CINETPAY_TRANSFER_PASSWORD')! }) }).then(r => r.json()).catch(() => ({}));
    const token = login?.data?.token; if (!token) return new Response('retry', { status: 500 });
    const chk = await fetch(API + '/transfer/check/money?token=' + token + '&lang=fr&client_transaction_id=' + tx).then(r => r.json()).catch(() => ({}));
    const d = Array.isArray(chk?.data) ? chk.data[0] : chk?.data;
    const st = String(d?.treatment_status || d?.status || '').toUpperCase();
    if (!['VAL', 'REJ'].includes(st)) return new Response('pending');
    const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
    await admin.rpc('confirm_transfer', { p_tx: tx, p_ok: st === 'VAL', p_ref: String(d?.operator_transaction_id || d?.transaction_id || tx) });
    return new Response('ok');
  } catch (_e) {
    return new Response('error', { status: 500 });
  }
});
