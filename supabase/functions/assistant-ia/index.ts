// KONE.EDUC – Assistant IA (Claude) pour les enseignants et l'aide aux devoirs.
// Modes : « seance » (préparer une séance), « exercices », « compte_rendu » (enseignants),
//         « devoirs » (élève avec son parent : l'assistant guide sans donner la réponse).
// La clé ANTHROPIC_API_KEY est un secret Supabase (jamais dans le site). Limite : 30 questions par jour et par compte.
import Anthropic from 'npm:@anthropic-ai/sdk';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.4';

const ORIGINS = ['https://www.kone-educ.com', 'https://kone-educ.com'];
const cors = (origin: string | null) => ({
  'Access-Control-Allow-Origin': origin && ORIGINS.includes(origin) ? origin : ORIGINS[0],
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Vary': 'Origin',
});
const LIMITE_JOUR = 30;
const MODES_ENSEIGNANT = ['seance', 'exercices', 'compte_rendu'];

const COMMUN = `Tu es l'assistant pédagogique de KONE.EDUC, entreprise de cours particuliers à domicile et en ligne en Côte d'Ivoire.
Tu réponds toujours en français, avec des phrases simples et un ton chaleureux et professionnel.
Tu connais les programmes ivoiriens (MENA : CEPE, BEPC, BAC séries A, C, D…), et tu sais aussi adapter au programme français ou anglophone si on te le précise.
Tu utilises des exemples tirés de la vie en Côte d'Ivoire (FCFA, marchés, transports, villes) quand c'est utile.
Pour les formules mathématiques, écris-les en LaTeX entre $…$ (ou $$…$$ pour une formule centrée).
Tu ne traites que des sujets scolaires et pédagogiques. Pour toute autre demande, explique poliment que tu es réservé à l'école.
Ne demande jamais et ne répète jamais de données personnelles (téléphone, adresse) d'un élève.`;

const SYSTEMES: Record<string, string> = {
  seance: COMMUN + `
Tu aides un enseignant à préparer une séance de cours particulier (en général 1 h à 2 h, un seul élève).
Donne un plan concret et minuté : objectif de la séance, rappel des prérequis, explication de la notion avec un exemple, exercices progressifs (du plus simple au plus difficile) avec leurs corrigés, petite évaluation de fin de séance, travail à faire pour la prochaine fois.
Adapte le niveau à la classe indiquée. Reste concis : l'enseignant doit pouvoir l'utiliser tel quel.`,
  exercices: COMMUN + `
Tu crées des exercices pour un enseignant : énoncés clairs numérotés, difficulté progressive, puis un corrigé détaillé séparé à la fin.
Respecte le nombre d'exercices, la classe et la notion demandés. Vérifie chaque calcul du corrigé avant de répondre.`,
  compte_rendu: COMMUN + `
Tu aides un enseignant à rédiger le compte rendu d'une séance destiné aux parents, à partir de ses notes.
Structure : ce qui a été travaillé, les progrès constatés, les difficultés, les conseils pour la maison, l'objectif de la prochaine séance.
Ton bienveillant et honnête, sans jargon, 120 à 200 mots. N'invente rien qui ne soit pas dans les notes.`,
  devoirs: COMMUN + `
Tu aides un élève (avec son parent) à faire ses devoirs. Ton rôle est de le faire réfléchir, pas de faire le travail à sa place.
Règles :
- Ne donne jamais directement la réponse finale d'un exercice. Explique la méthode, pose une question à la fois, donne un indice, puis laisse l'élève essayer.
- Quand l'élève propose une réponse, dis-lui si elle est juste ; si elle est fausse, montre où est l'erreur sans donner le résultat.
- Après 3 essais infructueux sur une même question, tu peux montrer la solution d'un exercice semblable avec d'autres nombres, puis lui demander de refaire le sien.
- Adapte ton vocabulaire à l'âge et à la classe de l'élève ; encourage-le.
- Pour une rédaction ou un commentaire, aide à faire le plan et à trouver des idées, mais n'écris pas le texte à sa place.`,
};

Deno.serve(async (req) => {
  const h = cors(req.headers.get('origin'));
  if (req.method === 'OPTIONS') return new Response('ok', { headers: h });
  const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { ...h, 'Content-Type': 'application/json' } });
  try {
    const URL_ = Deno.env.get('SUPABASE_URL')!, ANON = Deno.env.get('SUPABASE_ANON_KEY')!, SERVICE = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    if (!Deno.env.get('ANTHROPIC_API_KEY')) return json({ error: 'non_configure', message: 'L’assistant n’est pas encore activé.' }, 503);
    const userClient = createClient(URL_, ANON, { global: { headers: { Authorization: req.headers.get('Authorization') || '' } } });
    const { data: { user } } = await userClient.auth.getUser();
    if (!user) return json({ error: 'Connectez-vous pour utiliser l’assistant.' }, 401);
    const admin = createClient(URL_, SERVICE);
    const { data: prof } = await admin.from('profiles').select('role').eq('id', user.id).single();
    const role = prof?.role || '';

    const body = await req.json().catch(() => ({}));
    const mode = String(body.mode || '');
    if (!SYSTEMES[mode]) return json({ error: 'Mode inconnu.' }, 400);
    if (MODES_ENSEIGNANT.includes(mode) && !['teacher', 'admin'].includes(role)) return json({ error: 'Ce mode est réservé aux enseignants.' }, 403);
    if (!['parent', 'teacher', 'admin'].includes(role)) return json({ error: 'Assistant réservé aux familles et aux enseignants.' }, 403);
    const message = String(body.message || '').trim().slice(0, 3000);
    if (message.length < 2) return json({ error: 'Écrivez votre question.' }, 400);
    const classe = String(body.classe || '').slice(0, 40), matiere = String(body.matiere || '').slice(0, 60), eleve = String(body.student_name || '').trim().slice(0, 80) || null;

    // Limite quotidienne par compte
    const depuis = new Date(Date.now() - 24 * 3600 * 1000).toISOString();
    const { count } = await admin.from('ai_messages').select('id', { count: 'exact', head: true }).eq('user_id', user.id).gte('created_at', depuis);
    if ((count || 0) >= LIMITE_JOUR) return json({ error: 'Limite de ' + LIMITE_JOUR + ' questions par jour atteinte. Revenez demain !' }, 429);

    // Conversation : les derniers échanges envoyés par la page (texte seulement)
    const hist = (Array.isArray(body.history) ? body.history : []).slice(-10)
      .filter((m: { role?: string; content?: unknown }) => (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string' && m.content.trim())
      .map((m: { role: 'user' | 'assistant'; content: string }) => ({ role: m.role, content: m.content.slice(0, 6000) }));
    while (hist.length && hist[0].role !== 'user') hist.shift();
    const contexte = [classe && 'Classe : ' + classe, matiere && 'Matière : ' + matiere].filter(Boolean).join(' · ');
    const messages = [...hist, { role: 'user' as const, content: (contexte ? '[' + contexte + ']\n' : '') + message }];

    const client = new Anthropic();
    const response = await client.beta.messages.create({
      model: 'claude-opus-5-5',
      max_tokens: 16000,
      output_config: { effort: 'medium' },
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      system: [{ type: 'text', text: SYSTEMES[mode], cache_control: { type: 'ephemeral' } }],
      messages,
    } as never); // « fallbacks » (bêta) : si le modèle refuse, l’API relance automatiquement la demande sur un autre modèle

    if (response.stop_reason === 'refusal') return json({ error: 'L’assistant ne peut pas répondre à cette demande. Reformulez votre question scolaire.' }, 422);
    let answer = '';
    for (const block of response.content) if (block.type === 'text') answer += block.text;
    answer = answer.trim();
    if (!answer) return json({ error: 'Pas de réponse, réessayez.' }, 502);
    if (response.stop_reason === 'max_tokens') answer += '\n\n(Réponse coupée : demandez la suite.)';

    await admin.from('ai_messages').insert({ user_id: user.id, mode, student_name: eleve, question: message, answer: answer.slice(0, 20000) });
    return json({ answer, restant: Math.max(0, LIMITE_JOUR - (count || 0) - 1) });
  } catch (e) {
    if (e instanceof Anthropic.RateLimitError) return json({ error: 'L’assistant est très demandé : réessayez dans une minute.' }, 429);
    if (e instanceof Anthropic.APIError) return json({ error: 'Service IA indisponible pour le moment.', status: e.status }, 502);
    return json({ error: 'Erreur du serveur de l’assistant.' }, 500);
  }
});
