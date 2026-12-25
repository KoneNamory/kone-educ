// Faux Supabase en mémoire (persisté dans localStorage) pour tester les parcours de bout en bout.
(function () {
  var COLS = window.__KE_COLUMNS || {};
  var load = function () { try { return JSON.parse(localStorage.getItem('__ke_db') || '{}'); } catch (e) { return {}; } };
  var save = function (db) { localStorage.setItem('__ke_db', JSON.stringify(db)); };
  var log = function (op) { var l = JSON.parse(localStorage.getItem('__ke_log') || '[]'); l.push(op); localStorage.setItem('__ke_log', JSON.stringify(l)); };
  var nextId = function (db, t) { db.__seq = db.__seq || {}; db.__seq[t] = (db.__seq[t] || 0) + 1; return db.__seq[t]; };
  var checkCols = function (t, obj) {
    if (!COLS[t]) return { message: 'relation "public.' + t + '" does not exist' };
    for (var k in obj) if (COLS[t].indexOf(k) < 0) return { message: 'Could not find the \'' + k + '\' column of \'' + t + '\' in the schema cache' };
    return null;
  };
  // Reçu numéroté créé à chaque paiement confirmé (comme les déclencheurs SQL)
  var mkReceipt = function (db, kind, src) {
    db.receipts = db.receipts || []; if (db.receipts.some(function (x) { return x.kind === kind && x.source_id === src.id; })) return;
    db.__seq = db.__seq || {}; db.__seq.receipts = (db.__seq.receipts || 0) + 1;
    var pr = function (id) { return ((db.profiles || []).find(function (x) { return x.id === id; }) || {}).full_name; };
    var shop = kind === 'commande' ? (db.shops || []).find(function (x) { return x.id === src.shop_id; }) || {} : {};
    db.receipts.push({ id: db.__seq.receipts, number: 'R-2026-' + String(db.__seq.receipts).padStart(6, '0'), kind: kind, source_id: src.id,
      amount: kind === 'commande' ? src.total : src.amount, method: kind === 'commande' ? (src.payment_operator || (src.payment_method === 'cod' ? 'livraison' : 'mobile_money')) : src.payment_method,
      reference: src.payment_reference || src.payment_ref || null, label: kind === 'mensualite' ? 'Mensualité ' + String(src.month).slice(5, 7) + '/' + String(src.month).slice(0, 4) : kind === 'commande' ? 'Commande ' + src.ref + ' – ' + shop.name : 'Versement – ' + src.label,
      payer_name: kind === 'mensualite' ? pr(src.parent_id) : kind === 'commande' ? src.buyer_name : 'KONE.EDUC', payee_name: kind === 'mensualite' ? 'KONE.EDUC' : kind === 'commande' ? shop.name : src.teacher_name,
      parent_id: kind === 'versement' ? null : (src.parent_id || src.buyer_id), teacher_id: kind === 'versement' ? src.teacher_id : null, shop_id: kind === 'commande' ? src.shop_id : null, issued_at: new Date().toISOString() });
  };
  function query(table) {
    var filters = [], orders = [], op = 'select', payload = null, cols = '*', opts = {}, single = 0;
    var q = {
      select: function (c) { if (op === 'select') cols = c || '*'; return q; },
      eq: function (k, v) { filters.push([k, v]); return q; },
      neq: function (k, v) { filters.push([k, v, 'neq']); return q; },
      is: function (k, v) { filters.push([k, v, 'is']); return q; },
      like: function (k, v) { filters.push([k, v, 'like']); return q; },
      in: function (k, v) { filters.push([k, v, 'in']); return q; },
      not: function (k, op, v) { filters.push([k, v, 'not_' + op]); return q; },
      gte: function (k, v) { filters.push([k, v, 'gte']); return q; },
      gt: function (k, v) { filters.push([k, v, 'gt']); return q; },
      lte: function (k, v) { filters.push([k, v, 'lte']); return q; },
      lt: function (k, v) { filters.push([k, v, 'lt']); return q; },
      order: function (k, o) { orders.push([k, !o || o.ascending !== false]); return q; },
      limit: function () { return q; },
      range: function () { return q; },
      insert: function (v) { op = 'insert'; payload = v; return q; },
      update: function (v) { op = 'update'; payload = v; return q; },
      upsert: function (v, o) { op = 'upsert'; payload = v; opts = o || {}; return q; },
      delete: function () { op = 'delete'; return q; },
      single: function () { single = 1; return q; },
      maybeSingle: function () { single = 2; return q; },
      then: function (res, rej) { return Promise.resolve(run()).then(res, rej); }
    };
    function match(r) { return filters.every(function (f) { var a = r[f[0]], b = f[1];
      if (!f[2]) return String(a) === String(b);
      if (f[2] === 'neq') return String(a) !== String(b);
      if (f[2] === 'in') return b.map(String).indexOf(String(a)) >= 0;
      if (f[2] === 'not_is') return b === null ? a != null : String(a) !== String(b);
      if (f[2] === 'is') return b === null ? a == null : a === b;
      if (f[2] === 'like') { var re = new RegExp('^' + String(b).replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/%/g, '.*') + '$'); return a != null && re.test(String(a)); }
      if (a == null) return false;
      return f[2] === 'gte' ? String(a) >= String(b) : f[2] === 'gt' ? String(a) > String(b) : f[2] === 'lte' ? String(a) <= String(b) : String(a) < String(b); }); }
    function run() {
      var db = load(); db[table] = db[table] || [];
      var rows = db[table], err;
      if (!COLS[table]) return { data: null, error: { message: 'relation "public.' + table + '" does not exist' } };
      if (op === 'insert' || op === 'upsert') {
        var list = Array.isArray(payload) ? payload : [payload];
        for (var i = 0; i < list.length; i++) {
          if ((err = checkCols(table, list[i]))) return { data: null, error: err };
          var keys = (opts.onConflict || '').split(',').filter(Boolean);
          var existing = op === 'upsert' && keys.length ? rows.find(function (r) { return keys.every(function (k) { return String(r[k]) === String(list[i][k]); }); }) : null;
          if (existing) Object.assign(existing, list[i]);
          else { var row = Object.assign({ created_at: new Date().toISOString() }, list[i]); if (COLS[table].indexOf('id') >= 0 && row.id == null) row.id = nextId(db, table); if (table === 'course_requests' && !row.status) row.status = 'pending'; if (table === 'shops') { row = Object.assign({ status: 'pending', is_open: true, commission_rate: 0, delivery_fees: {}, pickup: true, pay_cod: true, pay_momo: false, min_order: 0 }, row); if (row.id == null) row.id = nextId(db, table); } if (table === 'products' && row.active == null) row.active = true; if (table === 'job_offers' && !row.status) row.status = 'open'; if (table === 'invoices' && !row.status) row.status = 'unpaid'; rows.push(row); }
        }
        log([op, table, payload]); save(db); return { data: null, error: null };
      }
      if (op === 'update') {
        if ((err = checkCols(table, payload))) return { data: null, error: err };
        rows.filter(match).forEach(function (r) { Object.assign(r, payload); if (table === 'invoices' && r.status === 'paid') mkReceipt(db, 'mensualite', r); if (table === 'teacher_payouts' && r.status === 'paid') mkReceipt(db, 'versement', r); });
        log(['update', table, payload, filters]); save(db); return { data: null, error: null };
      }
      if (op === 'delete') { db[table] = rows.filter(function (r) { return !match(r); }); save(db); return { data: null, error: null }; }
      var out = rows.filter(match).map(function (r) {
        var o = Object.assign({}, r), m = /(\w+)\(([^)]*)\)/.exec(cols);
        if (m) { var ref = (load()[m[1]] || []).find(function (x) { return x.id === r[m[1] === 'course_requests' ? 'course_request_id' : m[1] + '_id']; }); o[m[1]] = ref || null; }
        return o;
      });
      orders.slice().reverse().forEach(function (o) { out.sort(function (a, b) { return (a[o[0]] > b[o[0]] ? 1 : a[o[0]] < b[o[0]] ? -1 : 0) * (o[1] ? 1 : -1); }); });
      if (single === 1) return out.length ? { data: out[0], error: null } : { data: null, error: { message: 'JSON object requested, multiple (or no) rows returned' } };
      if (single === 2) return { data: out[0] || null, error: null };
      return { data: out, error: null };
    }
    return q;
  }
  var auth = {
    getUser: async function () { var u = JSON.parse(localStorage.getItem('__ke_user') || 'null'); return { data: { user: u }, error: null }; },
    getSession: async function () { var u = JSON.parse(localStorage.getItem('__ke_user') || 'null'); return { data: { session: u ? { user: u } : null } }; },
    signUp: async function (c) { var db = load(); db.__users = db.__users || []; var u = { id: 'u' + (db.__users.length + 1) + '-' + c.email.split('@')[0], email: c.email }; db.__users.push(Object.assign({ password: c.password }, u)); save(db); localStorage.setItem('__ke_user', JSON.stringify(u)); return { data: { user: u, session: { user: u } }, error: null }; },
    signInWithPassword: async function (c) { var u = (load().__users || []).find(function (x) { return x.email === c.email && x.password === c.password; }); if (!u) return { data: {}, error: { message: 'Invalid login credentials' } }; u = { id: u.id, email: u.email }; localStorage.setItem('__ke_user', JSON.stringify(u)); return { data: { user: u }, error: null }; },
    signOut: async function () { localStorage.removeItem('__ke_user'); return { error: null }; },
    resetPasswordForEmail: async function () { return { error: null }; },
    updateUser: async function () { return { error: null }; }
  };
  var storage = {
    from: function (bucket) {
      return {
        upload: async function (path, file) {
          if (['avatars', 'teacher-files', 'documents', 'shop-images'].indexOf(bucket) < 0) return { data: null, error: { message: 'Bucket not found' } };
          var db = load(); db.__storage = db.__storage || []; db.__storage.push({ bucket: bucket, path: path, type: file && file.type, size: file && file.size }); save(db);
          log(['upload', bucket, path]); return { data: { path: path }, error: null };
        },
        getPublicUrl: function (path) { return { data: { publicUrl: 'https://storage.test/' + bucket + '/' + path } }; },
        createSignedUrl: async function (path) { log(['signedUrl', bucket, path]); return { data: { signedUrl: 'about:blank#' + bucket + '/' + path }, error: null }; },
        download: async function () { return { data: new Blob(['x']), error: null }; },
        remove: async function (paths) { var db = load(); db.__storage = (db.__storage || []).filter(function (f) { return !(f.bucket === bucket && paths.indexOf(f.path) >= 0); }); save(db); return { data: [], error: null }; }
      };
    }
  };
  var rpc = async function (name, a) {
    if (name === 'course_contract') { var zc = load(), meC = JSON.parse(localStorage.getItem('__ke_user') || 'null'), c = (zc.course_requests || []).find(function (x) { return x.id === a.p_course; });
      if (!c || !meC) return { data: null, error: { message: 'Cours introuvable' } }; var pf = function (id) { return (zc.profiles || []).find(function (x) { return x.id === id; }) || {}; };
      if (meC.id !== c.parent_id && meC.id !== c.teacher_id && pf(meC.id).role !== 'admin') return { data: null, error: { message: 'Accès réservé' } };
      return { data: Object.assign({}, c, { parent_name: pf(c.parent_id).full_name, parent_phone: pf(c.parent_id).phone, teacher_name: pf(c.teacher_id).full_name, teacher_phone: pf(c.teacher_id).phone }), error: null }; }
    if (['teacher_badges', 'public_teacher_ranking', 'admin_verify_exam_result'].indexOf(name) >= 0) { var zx = load(); zx.exam_results = zx.exam_results || [];
      var nmx = function (id) { var x = (zx.profiles || []).find(function (y) { return y.id === id; }); return x ? x.full_name : ''; };
      if (name === 'admin_verify_exam_result') { var er = zx.exam_results.find(function (x) { return x.id === a.p_id; }); if (!er) return { data: null, error: { message: 'Résultat introuvable' } }; er.status = a.p_ok ? 'verified' : 'rejected'; save(zx); return { data: null, error: null }; }
      var stat = function (id) { var v = zx.exam_results.filter(function (x) { return x.teacher_id === id && x.status === 'verified'; }); var ad = v.filter(function (x) { return x.result === 'admis'; }).length; return { v: v, ad: ad }; };
      if (name === 'teacher_badges') { var tpx = (zx.teacher_profiles || []).find(function (x) { return x.id === a.p_id && x.approved; }); if (!tpx) return { data: null, error: null }; var st = stat(a.p_id);
        var bd = tpx.id_doc_path && tpx.diploma_path ? [{ ic: '✅', t: 'Profil vérifié', d: 'Diplôme et identité contrôlés par KONE.EDUC' }] : []; var by = {}; st.v.forEach(function (x) { by[x.exam] = by[x.exam] || { exam: x.exam, admis: 0, total: 0, annee: x.year }; by[x.exam].total++; if (x.result === 'admis') by[x.exam].admis++; });
        Object.keys(by).forEach(function (k) { if (by[k].admis >= 2) bd.push({ ic: '🎯', t: 'Spécialiste ' + k, d: by[k].admis + ' élèves admis' }); });
        return { data: { sessions: 0, students: 0, rating: null, reviews: 0, admis: st.ad, results: st.v.length, success_rate: st.v.length ? Math.round(100 * st.ad / st.v.length) : null, exams: Object.values(by), badges: bd }, error: null }; }
      return { data: (zx.teacher_profiles || []).filter(function (x) { return x.approved; }).map(function (x) { var st = stat(x.id); return { id: x.id, display_name: nmx(x.id), subject: x.subject, location: x.location, photo_url: x.photo_url, rating: null, reviews_count: 0, sessions: 0, admitted: st.ad, results: st.v.length, score: st.ad * 6 }; }).sort(function (p, q) { return q.score - p.score; }), error: null }; }
    if (name === 'course_room') { var zr = load(), meR = JSON.parse(localStorage.getItem('__ke_user') || 'null'); var cr = (zr.course_requests || []).find(function (x) { return x.id === a.p_course; });
      if (!cr || !meR) return { data: null, error: { message: 'Cours introuvable' } };
      var pr = (zr.profiles || []).find(function (x) { return x.id === meR.id; }) || {}, role = meR.id === cr.parent_id ? 'parent' : meR.id === cr.teacher_id ? 'teacher' : pr.role === 'admin' ? 'admin' : null;
      if (!role) return { data: null, error: { message: 'Accès réservé à la famille et à l’enseignant de ce cours' } };
      if (!cr.online_room) { cr.online_room = 'KoneEduc-' + Math.random().toString(36).slice(2, 14); save(zr); }
      var nm = function (id) { var x = (zr.profiles || []).find(function (y) { return y.id === id; }); return x ? x.full_name : null; };
      return { data: [{ room: cr.online_room, subject: cr.subject, student_name: cr.student_name, school_level: cr.school_level, parent_name: nm(cr.parent_id), teacher_name: nm(cr.teacher_id), my_role: role }], error: null }; }
    if (name === 'set_my_avatar') { var za = load(), meA = JSON.parse(localStorage.getItem('__ke_user') || 'null'); if (!meA) return { data: null, error: { message: 'Connexion requise' } };
      var pa = (za.profiles || []).find(function (x) { return x.id === meA.id; }); if (pa) pa.avatar_url = a.p_url;
      var ta = (za.teacher_profiles || []).find(function (x) { return x.id === meA.id; }); if (ta && pa && pa.role === 'teacher') ta.photo_url = a.p_url; save(za); return { data: null, error: null }; }
    // ---------- Offres KONE.EDUC
    if (['public_job_offers', 'apply_job_offer', 'withdraw_job_application', 'admin_decide_job_application'].indexOf(name) >= 0) {
      var jz = load(), meJ = JSON.parse(localStorage.getItem('__ke_user') || 'null'); jz.job_offers = jz.job_offers || []; jz.job_applications = jz.job_applications || [];
      if (name === 'public_job_offers') return { data: jz.job_offers.filter(function (o) { return o.status !== 'closed'; }).map(function (o) { var mine = meJ && jz.job_applications.find(function (x) { return x.offer_id === o.id && x.teacher_id === meJ.id; });
        return Object.assign({}, o, { applicants: jz.job_applications.filter(function (x) { return x.offer_id === o.id && x.status !== 'withdrawn'; }).length, my_status: mine ? mine.status : null }); }), error: null };
      if (name === 'apply_job_offer') { var pj = meJ && (jz.profiles || []).find(function (x) { return x.id === meJ.id; }); if (!pj || pj.role !== 'teacher') return { data: null, error: { message: 'Seuls les comptes Enseignant peuvent postuler. Créez un compte Enseignant.' } };
        var oj = jz.job_offers.find(function (o) { return o.id === a.p_offer; }); if (!oj || oj.status !== 'open') return { data: null, error: { message: 'Cette offre n’est plus disponible' } };
        if (jz.job_applications.some(function (x) { return x.offer_id === oj.id && x.teacher_id === meJ.id && x.status !== 'withdrawn'; })) return { data: null, error: { message: 'Vous avez déjà postulé à cette offre' } };
        jz.job_applications.push({ id: nextId(jz, 'job_applications'), offer_id: oj.id, teacher_id: meJ.id, teacher_name: pj.full_name, teacher_phone: pj.phone, message: a.p_message || null, status: 'pending', created_at: new Date().toISOString() }); save(jz); return { data: null, error: null }; }
      if (name === 'withdraw_job_application') { var wj = jz.job_applications.find(function (x) { return x.offer_id === a.p_offer && meJ && x.teacher_id === meJ.id && x.status === 'pending'; }); if (!wj) return { data: null, error: { message: 'Aucune candidature en cours à retirer' } }; wj.status = 'withdrawn'; save(jz); return { data: null, error: null }; }
      var aj = jz.job_applications.find(function (x) { return x.id === a.p_application && x.status === 'pending'; }); if (!aj) return { data: null, error: { message: 'Candidature introuvable ou déjà traitée' } };
      aj.status = a.p_status; if (a.p_status === 'accepted') { var o2 = jz.job_offers.find(function (o) { return o.id === aj.offer_id; }); o2.status = 'filled'; o2.selected_teacher_id = aj.teacher_id; jz.job_applications.forEach(function (x) { if (x.offer_id === o2.id && x.status === 'pending') x.status = 'rejected'; }); }
      save(jz); return { data: null, error: null };
    }
    // ---------- Litiges, signalements, contrôle de cohérence
    if (name === 'open_dispute' || name === 'resolve_dispute' || name === 'report_product' || name === 'integrity_check') {
      var dz = load(), meD = JSON.parse(localStorage.getItem('__ke_user') || 'null'); dz.order_disputes = dz.order_disputes || []; dz.product_reports = dz.product_reports || [];
      if (name === 'integrity_check') return { data: (dz.orders || []).filter(function (o) { return o.total !== o.subtotal + o.delivery_fee; }).map(function (o) { return { domaine: 'Boutique', reference: o.ref, probleme: 'Total incohérent' }; }), error: null };
      if (name === 'open_dispute') { var od = (dz.orders || []).find(function (o) { return o.id === a.p_order && meD && o.buyer_id === meD.id; }); if (!od) return { data: null, error: { message: 'Commande introuvable' } };
        if (dz.order_disputes.some(function (x) { return x.order_id === od.id && x.status === 'open'; })) return { data: null, error: { message: 'Un signalement est déjà en cours pour cette commande' } };
        dz.order_disputes.push({ id: nextId(dz, 'order_disputes'), order_id: od.id, buyer_id: meD.id, reason: a.p_reason, message: a.p_message || null, status: 'open', resolution: null, created_at: new Date().toISOString() }); save(dz); return { data: null, error: null }; }
      if (name === 'resolve_dispute') { var rd = dz.order_disputes.find(function (x) { return x.id === a.p_dispute && x.status === 'open'; }); if (!rd) return { data: null, error: { message: 'Litige introuvable ou déjà traité' } }; rd.status = 'resolved'; rd.resolution = a.p_resolution; save(dz); return { data: null, error: null }; }
      var pr0 = (dz.products || []).find(function (x) { return x.id === a.p_product; }); if (!pr0) return { data: null, error: { message: 'Article introuvable' } };
      dz.product_reports.push({ id: nextId(dz, 'product_reports'), product_id: pr0.id, product_name: pr0.name, shop_id: pr0.shop_id, reporter_id: meD && meD.id, reason: a.p_reason, handled: false, created_at: new Date().toISOString() }); save(dz); return { data: null, error: null };
    }
    // ---------- Écoles et offres publiques
    var meT = JSON.parse(localStorage.getItem('__ke_user') || 'null'), sx = load();
    var approvedT = function () { return meT && (sx.teacher_profiles || []).some(function (t) { return t.id === meT.id && t.approved; }); };
    if (name === 'submit_school_request') {
      if (String(a.p_phone || '').replace(/\D/g, '').length < 8) return { data: null, error: { message: 'Numéro de téléphone invalide' } };
      sx.school_requests = sx.school_requests || []; var sid = nextId(sx, 'school_requests');
      sx.school_requests.push({ id: sid, school_name: a.p_school, school_type: a.p_type, contact_name: a.p_contact, phone: a.p_phone, email: a.p_email || null, commune: a.p_commune, quartier: a.p_quartier, subjects: a.p_subjects, levels: a.p_levels, preparation: a.p_preparation || null, contract: a.p_contract, hours_per_week: a.p_hours, salary: a.p_salary, start_date: a.p_start, requirements: a.p_requirements, details: a.p_details, status: 'open', matched_teacher_id: null, created_at: new Date().toISOString() });
      save(sx); return { data: sid, error: null };
    }
    if (name === 'school_offers') {
      if (!approvedT()) return { data: [], error: null };
      return { data: (sx.school_requests || []).filter(function (r) { return r.status === 'open' || r.matched_teacher_id === meT.id; }).map(function (r) {
        var ints = (sx.school_interests || []).filter(function (i) { return i.request_id === r.id; });
        return { id: r.id, school_type: r.school_type, commune: r.commune, subjects: r.subjects, levels: r.levels, preparation: r.preparation, contract: r.contract, hours_per_week: r.hours_per_week, salary: r.salary, start_date: r.start_date, requirements: r.requirements, details: r.details, created_at: r.created_at, status: r.status, interested: ints.length, my_interest: ints.some(function (i) { return i.teacher_id === meT.id; }), matched_me: r.matched_teacher_id === meT.id }; }), error: null };
    }
    if (name === 'express_school_interest') {
      if (!approvedT()) return { data: null, error: { message: 'Réservé aux enseignants validés par KONE.EDUC' } };
      sx.school_interests = sx.school_interests || []; sx.school_interests.push({ id: nextId(sx, 'school_interests'), request_id: a.p_request, teacher_id: meT.id, message: a.p_message || null, created_at: new Date().toISOString() }); save(sx); return { data: null, error: null };
    }
    if (name === 'admin_match_school') {
      var rq = (sx.school_requests || []).find(function (r) { return r.id === a.p_request; }); if (!rq) return { data: null, error: { message: 'Demande introuvable' } };
      rq.status = 'matched'; rq.matched_teacher_id = a.p_teacher; sx.notifications = sx.notifications || []; sx.notifications.push({ id: nextId(sx, 'notifications'), recipient_id: a.p_teacher, title: 'Mise en relation avec une école', body: 'Contactez ' + rq.contact_name + ' au ' + rq.phone, read: false, created_at: new Date().toISOString() });
      save(sx); return { data: null, error: null };
    }
    if (name === 'public_offers') {
      return { data: (sx.course_requests || []).filter(function (r) { return r.status === 'pending' && !r.teacher_id; }).map(function (r) { return { kind: 'cours', id: r.id, title: 'Cours à domicile : ' + r.subject + ' (' + r.school_level + ')', subjects: r.subject, levels: r.school_level, preparation: r.preparation || null, commune: String(r.location).split(' · ')[0], format: r.format, contract: null, salary: null, created_at: r.created_at || new Date().toISOString() }; })
        .concat((sx.school_requests || []).filter(function (r) { return r.status === 'open'; }).map(function (r) { return { kind: 'ecole', id: r.id, title: (r.school_type || 'École') + ' : enseignant de ' + r.subjects, subjects: r.subjects, levels: r.levels, preparation: r.preparation, commune: r.commune, format: null, contract: r.contract, salary: r.salary, created_at: r.created_at }; })), error: null };
    }
    // ---------- Boutique (mêmes règles que les fonctions SQL)
    var me0 = JSON.parse(localStorage.getItem('__ke_user') || 'null'), bq = load();
    var fail = function (m) { return { data: null, error: { message: m } }; };
    var notif = function (d, to, title, body) { d.notifications = d.notifications || []; d.notifications.push({ id: nextId(d, 'notifications'), recipient_id: to, title: title, body: body, read: false, created_at: new Date().toISOString() }); };
    var restock = function (d, oid) { (d.order_items || []).filter(function (i) { return i.order_id === oid; }).forEach(function (i) { var pr = (d.products || []).find(function (x) { return x.id === i.product_id; }); if (pr && pr.stock != null) pr.stock += i.qty; }); };
    if (name === 'public_shops') {
      return { data: (bq.shops || []).filter(function (x) { return x.status === 'approved'; }).map(function (x) {
        var os = (bq.orders || []).filter(function (o) { return o.shop_id === x.id; }), rt = os.filter(function (o) { return o.rating; });
        return Object.assign({}, x, { rating: rt.length ? rt.reduce(function (t, o) { return t + o.rating; }, 0) / rt.length : null, ratings_count: rt.length,
          delivered_count: os.filter(function (o) { return o.status === 'delivered'; }).length, products_count: (bq.products || []).filter(function (p) { return p.shop_id === x.id && p.active; }).length }); }), error: null };
    }
    if (name === 'shop_reviews') return { data: (bq.orders || []).filter(function (o) { return o.shop_id === a.p_shop && o.rating; }).map(function (o) { return { rating: o.rating, review: o.review, buyer: String(o.buyer_name).split(' ')[0], at: o.delivered_at }; }), error: null };
    if (name === 'order_momo_numbers') {
      var o0 = (bq.orders || []).find(function (o) { return o.id === a.p_order && me0 && o.buyer_id === me0.id; }); if (!o0) return { data: [], error: null };
      var s0 = bq.shops.find(function (x) { return x.id === o0.shop_id; }); return { data: [{ wave: s0.momo_wave, orange: s0.momo_orange, mtn: s0.momo_mtn, moov: s0.momo_moov }], error: null };
    }
    if (name === 'place_order') {
      if (!me0) return fail('Connectez-vous pour commander');
      var sh = (bq.shops || []).find(function (x) { return x.id === a.p_shop; });
      if (!sh || sh.status !== 'approved') return fail('Boutique indisponible');
      if (sh.owner_id === me0.id) return fail('Vous ne pouvez pas commander dans votre propre boutique');
      var fee = 0;
      if (a.p_mode === 'delivery') { var f = sh.delivery_fees || {}; if (a.p_commune in f) fee = +f[a.p_commune]; else if (sh.default_delivery_fee != null) fee = sh.default_delivery_fee; else return fail('Cette boutique ne livre pas à ' + a.p_commune); }
      else if (!sh.pickup) return fail('Le retrait en boutique n’est pas proposé');
      if ((a.p_payment === 'cod' && !sh.pay_cod) || (a.p_payment === 'momo' && !sh.pay_momo)) return fail('Mode de paiement non accepté');
      var sub = 0, lines = [];
      for (var i = 0; i < a.p_items.length; i++) {
        var it = a.p_items[i], pr = (bq.products || []).find(function (x) { return x.id === it.product_id && x.shop_id === sh.id; });
        if (!pr || !pr.active) return fail('Un article n’est plus disponible');
        if (pr.stock != null && pr.stock < it.qty) return fail('Stock insuffisant pour « ' + pr.name + ' » (reste ' + pr.stock + ')');
        lines.push([pr, it.qty]); sub += pr.price * it.qty;
      }
      if (sub < (sh.min_order || 0)) return fail('Commande minimum : ' + sh.min_order + ' FCFA');
      bq.orders = bq.orders || []; bq.order_items = bq.order_items || []; bq.stock_movements = bq.stock_movements || [];
      var oid = nextId(bq, 'orders'), ref = 'R' + String(1000 + oid);
      lines.forEach(function (l) { if (l[0].stock != null) { l[0].stock -= l[1]; bq.stock_movements.push({ id: nextId(bq, 'stock_movements'), shop_id: sh.id, product_id: l[0].id, product_name: l[0].name, delta: -l[1], stock_after: l[0].stock, reason: 'vente', order_id: oid, created_at: new Date().toISOString() }); } });
      bq.orders.push({ id: oid, ref: ref, shop_id: sh.id, buyer_id: me0.id, buyer_name: a.p_name, buyer_phone: a.p_phone, delivery_mode: a.p_mode, commune: a.p_mode === 'delivery' ? a.p_commune : null, quartier: a.p_mode === 'delivery' ? a.p_quartier : null, address: a.p_mode === 'delivery' ? a.p_address : null,
        subtotal: sub, delivery_fee: fee, total: sub + fee, commission: 0, payment_method: a.p_payment, payment_status: 'unpaid', payment_ref: null, status: 'new', note: a.p_note || null, rating: null, review: null, created_at: new Date().toISOString() });
      lines.forEach(function (l) { bq.order_items.push({ id: nextId(bq, 'order_items'), order_id: oid, product_id: l[0].id, name: l[0].name, unit_price: l[0].price, qty: l[1], line_total: l[0].price * l[1] }); });
      notif(bq, sh.owner_id, '🛒 Nouvelle commande', 'Commande ' + ref); save(bq); log(['rpc', name, oid]);
      return { data: [{ order_id: oid, order_ref: ref, order_total: sub + fee }], error: null };
    }
    var ord = a && a.p_order ? (bq.orders || []).find(function (o) { return o.id === a.p_order; }) : null;
    var shopOf = ord ? (bq.shops || []).find(function (x) { return x.id === ord.shop_id; }) : null;
    if (name === 'seller_update_order') {
      if (!ord || !me0 || shopOf.owner_id !== me0.id) return fail('Commande introuvable');
      var ok = { 'new': ['accepted', 'refused'], accepted: ['ready', 'delivering', 'delivered', 'cancelled'], ready: ['delivering', 'delivered', 'cancelled'], delivering: ['delivered', 'cancelled'] }[ord.status] || [];
      if (ok.indexOf(a.p_status) < 0) return fail('Changement impossible : la commande est déjà « ' + ord.status + ' »');
      if ((a.p_status === 'refused' || a.p_status === 'cancelled') && String(a.p_note || '').trim().length < 3) return fail('Indiquez la raison au client');
      ord.status = a.p_status; ord[a.p_status + '_at'] = new Date().toISOString();
      if (a.p_status === 'refused' || a.p_status === 'cancelled') { ord.cancel_reason = a.p_note; restock(bq, ord.id); }
      if (a.p_status === 'delivered' && ord.payment_method === 'cod') { ord.payment_status = 'paid'; mkReceipt(bq, 'commande', ord); }
      notif(bq, ord.buyer_id, 'Commande ' + a.p_status, ord.ref); save(bq); return { data: null, error: null };
    }
    if (name === 'seller_confirm_payment') { if (!ord || !me0 || shopOf.owner_id !== me0.id) return fail('Commande introuvable'); ord.payment_status = 'paid'; if (a.p_operator) ord.payment_operator = a.p_operator; mkReceipt(bq, 'commande', ord); save(bq); return { data: null, error: null }; }
    if (['buyer_cancel_order', 'buyer_declare_payment', 'buyer_confirm_received', 'rate_order'].indexOf(name) >= 0 && (!ord || !me0 || ord.buyer_id !== me0.id)) return fail('Commande introuvable');
    if (name === 'buyer_cancel_order') { if (ord.status !== 'new') return fail('Le vendeur a déjà accepté la commande : contactez-le pour l’annuler'); ord.status = 'cancelled'; ord.cancel_reason = a.p_reason || 'Annulée par le client'; restock(bq, ord.id); save(bq); return { data: null, error: null }; }
    if (name === 'buyer_declare_payment') { if (ord.payment_method !== 'momo' || ord.payment_status !== 'unpaid') return fail('Paiement déjà signalé ou commande annulée'); ord.payment_status = 'declared'; ord.payment_ref = a.p_ref; save(bq); return { data: null, error: null }; }
    if (name === 'buyer_confirm_received') { if (['accepted', 'ready', 'delivering'].indexOf(ord.status) < 0) return fail('Cette commande ne peut pas être confirmée'); ord.status = 'delivered'; if (ord.payment_method === 'cod') { ord.payment_status = 'paid'; mkReceipt(bq, 'commande', ord); } save(bq); return { data: null, error: null }; }
    if (name === 'rate_order') { if (ord.status !== 'delivered') return fail('Vous pourrez noter la boutique après la livraison'); if (ord.rating) return fail('Vous avez déjà noté cette commande'); ord.rating = a.p_rating; ord.review = a.p_review || null; save(bq); return { data: null, error: null }; }
    if (name === 'create_account') {
      var d = load(); d.__users = d.__users || []; d.profiles = d.profiles || [];
      if (d.__users.some(function (x) { return x.email === a.p_email; })) return { data: null, error: { message: 'Un compte existe déjà avec cette adresse e-mail. Connectez-vous.' } };
      var id = 'u' + (d.__users.length + 1) + '-' + a.p_email.split('@')[0];
      d.__users.push({ id: id, email: a.p_email, password: a.p_password });
      d.profiles.push({ id: id, full_name: a.p_full_name, phone: a.p_phone, role: a.p_role }); save(d); log(['rpc', name, a.p_email]);
      return { data: id, error: null };
    }
    if (name === 'plan_sessions') {
      var st4 = load(); st4.sessions = st4.sessions || []; var n4 = 0;
      a.p_starts.forEach(function (t) { if (st4.sessions.some(function (x) { return x.course_request_id === a.p_course && x.starts_at === t; })) return;
        st4.sessions.push({ id: st4.sessions.length + 1, course_request_id: a.p_course, starts_at: t, duration_minutes: a.p_duration || 60, status: 'planned', note: null, change_request: null, created_at: new Date().toISOString() }); n4++; });
      save(st4); return { data: n4, error: null };
    }
    if (name === 'request_session_change') {
      var st5 = load(); var s5 = (st5.sessions || []).find(function (x) { return x.id === a.p_session; });
      if (!s5) return { data: null, error: { message: 'Séance introuvable' } };
      s5.change_request = (a.p_kind === 'report' ? 'Demande de report' : 'Demande d’annulation') + (a.p_message ? ' : ' + a.p_message : ''); save(st5); return { data: null, error: null };
    }
    if (name === 'admin_send_reminders') return { data: 0, error: null };
    if (name === 'admin_email_status') return { data: [{ enabled: false, sender: null }], error: null };
    if (name === 'admin_reset_password') return { data: 'provisoire23', error: null };
    if (name === 'admin_users') {
      var st3 = load();
      return { data: (st3.__users || []).map(function (u) { var pr = (st3.profiles || []).find(function (x) { return x.id === u.id; }) || {};
        return { id: u.id, email: u.email, full_name: pr.full_name || null, phone: pr.phone || null, role: pr.role || 'none', created_at: new Date().toISOString(), last_sign_in_at: null }; }), error: null };
    }
    if (name === 'generate_month_invoices') {
      var st2 = load(), m = String(a.p_month).slice(0, 7) + '-01', n = 0;
      st2.invoices = st2.invoices || [];
      (st2.course_requests || []).forEach(function (r) {
        if (r.status !== 'assigned' || !r.parent_id || !(r.monthly_fee > 0)) return;
        if (st2.invoices.some(function (i) { return i.course_request_id === r.id && i.month === m; })) return;
        st2.invoices.push({ id: st2.invoices.length + 1, course_request_id: r.id, parent_id: r.parent_id, month: m, amount: r.monthly_fee, due_date: m.slice(0, 8) + '10', status: 'unpaid', created_at: new Date().toISOString() }); n++;
      });
      save(st2); return { data: n, error: null };
    }
    if (name === 'teacher_offers') {
      var me = JSON.parse(localStorage.getItem('__ke_user') || 'null'), st = load();
      var tp = me && (st.teacher_profiles || []).find(function (t) { return t.id === me.id && t.approved; });
      var pr = me && (st.profiles || []).find(function (x) { return x.id === me.id; });
      if (!tp || !pr || pr.role !== 'teacher') return { data: [], error: null };
      var apps = st.course_applications || [];
      return { data: (st.course_requests || []).map(function (r) {
        var mine = apps.find(function (a) { return a.course_request_id === r.id && a.teacher_id === me.id; });
        if (!((r.status === 'pending' && !r.teacher_id) || mine)) return null;
        return { id: r.id, subject: r.subject, school_level: r.school_level, location: r.location, format: r.format, availability: r.availability, created_at: r.created_at || new Date().toISOString(), request_status: r.status,
          applicants: apps.filter(function (a) { return a.course_request_id === r.id; }).length, my_status: mine ? (mine.status || 'pending') : null, my_message: mine ? mine.message : null, preparation: r.preparation || null };
      }).filter(Boolean), error: null };
    }
    if (name === 'answer_first_feedback') {
      var me6 = JSON.parse(localStorage.getItem('__ke_user') || 'null'), s6 = load();
      var f6 = (s6.first_lesson_feedback || []).find(function (x) { return x.course_request_id === a.p_course && me6 && x.parent_id === me6.id; });
      if (!f6) return { data: null, error: { message: 'Avis introuvable' } };
      if (f6.answered_at) return { data: null, error: { message: 'Vous avez déjà donné votre avis, merci !' } };
      f6.answer = a.p_answer; f6.comment = a.p_comment || null; f6.wants_change = a.p_answer === 'bad' && !!a.p_wants_change; f6.answered_at = new Date().toISOString(); save(s6);
      return { data: null, error: null };
    }
    if (name === 'generate_month_payouts') {
      var s5 = load(), m5 = String(a.p_month).slice(0, 7) + '-01', n5 = 0;
      s5.teacher_payouts = s5.teacher_payouts || [];
      (s5.course_requests || []).forEach(function (r) {
        var rate = (s5.teacher_rates || []).find(function (t) { return t.course_request_id === r.id; });
        if (r.status !== 'assigned' || !r.teacher_id || !rate) return;
        if (s5.teacher_payouts.some(function (x) { return x.course_request_id === r.id && x.month === m5; })) return;
        var tp = (s5.profiles || []).find(function (x) { return x.id === r.teacher_id; }) || {};
        s5.__seq = s5.__seq || {}; s5.__seq.teacher_payouts = (s5.__seq.teacher_payouts || 0) + 1;
        s5.teacher_payouts.push({ id: s5.__seq.teacher_payouts, teacher_id: r.teacher_id, teacher_name: tp.full_name || 'Enseignant', course_request_id: r.id, month: m5, amount: rate.monthly_amount, label: r.subject + ' · ' + r.student_name + ' (' + r.school_level + ')', status: 'due', created_at: new Date().toISOString() }); n5++;
      });
      save(s5); return { data: n5, error: null };
    }
    if (name === 'request_account_deletion') {
      var me4 = JSON.parse(localStorage.getItem('__ke_user') || 'null'), s4 = load();
      var pr4 = me4 && (s4.profiles || []).find(function (x) { return x.id === me4.id; });
      if (!pr4) return { data: null, error: { message: 'Connectez-vous pour demander la suppression de votre compte' } };
      pr4.deletion_requested_at = new Date().toISOString(); pr4.deletion_reason = a.p_reason || null; save(s4);
      return { data: null, error: null };
    }
    if (name === 'public_teacher_profile') {
      var s3 = load(), tp3 = (s3.teacher_profiles || []).find(function (t) { return t.id === a.p_id && t.approved; });
      var p3 = tp3 && (s3.profiles || []).find(function (x) { return x.id === tp3.id; });
      if (!tp3 || !p3 || p3.role !== 'teacher') return { data: null, error: null };
      var short = function (n) { var w = String(n || '').trim().split(/\s+/).filter(Boolean); return w.length ? w[0] + (w[1] ? ' ' + w[1].charAt(0).toUpperCase() + '.' : '') : 'Parent'; };
      var rv3 = (s3.reviews || []).filter(function (r) { return r.teacher_id === tp3.id; });
      return { data: { id: tp3.id, display_name: short(p3.full_name), subject: tp3.subject, degree: tp3.degree, experience: tp3.experience, levels: tp3.levels, location: tp3.location, format: tp3.format, availability: tp3.availability, bio: tp3.bio, photo_url: tp3.photo_url,
        member_since: p3.created_at || new Date().toISOString(), diploma_checked: !!tp3.diploma_path, id_checked: !!tp3.id_doc_path,
        rating: rv3.length ? Math.round(rv3.reduce(function (x, r) { return x + r.rating; }, 0) / rv3.length * 10) / 10 : null, reviews_count: rv3.length,
        stars: [5, 4, 3, 2, 1].map(function (k) { return rv3.filter(function (r) { return r.rating === k; }).length; }),
        students: (s3.course_requests || []).filter(function (r) { return r.teacher_id === tp3.id && (r.status === 'assigned' || r.status === 'completed'); }).length,
        sessions: (s3.session_reports || []).filter(function (r) { return r.teacher_id === tp3.id; }).length,
        reviews: rv3.filter(function (r) { return r.is_public; }).map(function (r) {
          var cr = (s3.course_requests || []).find(function (c) { return c.id === r.course_request_id; }) || {}, pp = (s3.profiles || []).find(function (x) { return x.id === r.parent_id; }) || {};
          return { id: r.id, rating: r.rating, comment: r.comment, created_at: r.created_at, author: short(pp.full_name), level: cr.school_level, subject: cr.subject };
        }) }, error: null };
    }
    if (name === 'public_offer_settings') { var zo = load(); return { data: zo.__offer || {}, error: null }; }
    if (name === 'admin_set_offer_settings') { var zs = load(); zs.__offer = { sibling_discount: a.p_sibling || null, referral_reward: a.p_reward || null }; save(zs); return { data: null, error: null }; }
    if (name === 'set_my_referrer' || name === 'my_referrals' || name === 'admin_referrals' || name === 'annale_downloaded' || name === 'admin_mark_referral_rewarded') {
      var zr = load(), meR = JSON.parse(localStorage.getItem('__ke_user') || 'null');
      if (name === 'set_my_referrer') { var code = String(a.p_code || '').toUpperCase().replace(/^KE-?/, ''), par = (zr.profiles || []).find(function (x) { return String(x.id).replace(/-/g, '').slice(0, 8).toUpperCase() === code; });
        if (!par) return { data: null, error: { message: 'Code de parrainage introuvable' } }; var mp = (zr.profiles || []).find(function (x) { return meR && x.id === meR.id; });
        if (mp && !mp.referred_by && mp.id !== par.id) { mp.referred_by = par.id; mp.referred_at = new Date().toISOString(); save(zr); } log(['rpc', name, code]); return { data: 'ok', error: null }; }
      if (name === 'my_referrals') return { data: (zr.profiles || []).filter(function (x) { return meR && x.referred_by === meR.id; }).map(function (x) { return { first_name: String(x.full_name).split(' ')[0], joined_at: x.referred_at, active: false, rewarded_at: null }; }), error: null };
      if (name === 'admin_referrals') return { data: (zr.profiles || []).filter(function (x) { return x.referred_by; }).map(function (x) { var pp = (zr.profiles || []).find(function (y) { return y.id === x.referred_by; }) || {}; return { filleul_id: x.id, filleul: x.full_name, parrain_id: pp.id, parrain: pp.full_name, parrain_phone: pp.phone, joined_at: x.referred_at, active: false, rewarded_at: null }; }), error: null };
      return { data: null, error: null };
    }
    if (name !== 'public_teachers') return { data: null, error: { message: 'function not found' } };
    var db = load();
    var out = (db.teacher_profiles || []).filter(function (t) { return t.approved; }).map(function (t) {
      var p = (db.profiles || []).find(function (x) { return x.id === t.id; }) || {};
      var parts = String(p.full_name || '').trim().split(/\s+/);
      var rv = (db.reviews || []).filter(function (r) { return r.teacher_id === t.id; });
      return { id: t.id, display_name: parts[0] + (parts[1] ? ' ' + parts[1].charAt(0).toUpperCase() + '.' : ''), subject: t.subject, degree: t.degree, experience: t.experience, levels: t.levels, location: t.location, bio: t.bio, photo_url: t.photo_url,
        rating: rv.length ? Math.round(rv.reduce(function (a, r) { return a + r.rating; }, 0) / rv.length * 10) / 10 : null, reviews_count: rv.length, verified: !!(t.id_doc_path && t.diploma_path) };
    });
    return { data: out, error: null };
  };
  window.supabase = { createClient: function () { return { auth: auth, from: query, storage: storage, rpc: rpc }; } };
})();
