import process from 'node:process';
import { GoogleGenAI } from '@google/genai';
import { BUSINESS_INFO } from '../src/data/business.js';
import { QUOTE_CONFIG, QUOTE_ITEMS } from '../src/data/quotePricing.js';
import { SERVICES, TICINO_CITIES } from '../src/data/services.js';
import type { Language } from '../src/types/showcase.js';

interface ApiRequest {
  method?: string;
  body?: unknown;
}

interface ApiResponse {
  setHeader: (name: string, value: string) => void;
  status: (code: number) => {
    json: (payload: unknown) => void;
  };
}

interface ChatTurn {
  role: 'user' | 'assistant';
  text: string;
}

const VALID_LANGS = new Set<Language>(['it', 'de', 'fr', 'en']);

function parseBody(rawBody: unknown): Record<string, unknown> | null {
  if (rawBody && typeof rawBody === 'object' && !Array.isArray(rawBody)) {
    return rawBody as Record<string, unknown>;
  }
  if (typeof rawBody === 'string') {
    try {
      const parsed: unknown = JSON.parse(rawBody);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        return parsed as Record<string, unknown>;
      }
    } catch {
      return null;
    }
  }
  return null;
}

function buildKnowledgeContext(): string {
  const phones = BUSINESS_INFO.phones
    .map((p) => `${p.name}: ${p.display} (${p.e164})`)
    .join(' | ');

  const pricingLines = QUOTE_ITEMS.map((item) => {
    const priceStr =
      item.price === null
        ? 'su preventivo'
        : `da CHF ${item.price}${item.type === 'monthly' ? '/mese' : ' una tantum'}`;
    return `- ${item.label}: ${priceStr}`;
  }).join('\n');

  const servicesSummary = SERVICES.map((srv) => {
    const faqSample = srv.faqs
      .slice(0, 2)
      .map((f) => `  Q: ${f.question.it} -> A: ${f.answer.it}`)
      .join('\n');
    return `- [${srv.slug}] ${srv.title.it}: ${srv.subtitle.it}\n  Beneficio: ${srv.mainBenefit.it}\n${faqSample}`;
  }).join('\n');

  const cities = TICINO_CITIES.map((c) => c.name).join(', ');

  return [
    `AZIENDA: ${BUSINESS_INFO.brandName} — Digital Venture Studio & Web Agency a ${BUSINESS_INFO.address.locality}, ${BUSINESS_INFO.address.regionName} (${BUSINESS_INFO.address.countryNameIt}).`,
    `CONTATTI REALI: Email ${BUSINESS_INFO.email} | Telefoni: ${phones} | Orari: ${BUSINESS_INFO.openingHours.displayLabel}.`,
    `AREE SERVITE: ${cities} e tutta la Svizzera.`,
    `CALL CONOSCITIVA GRATUITA (20 min): https://cal.com/kreativalab/call-20-minuti`,
    `PRODOTTI SAAS PROPRIETARI: Swiss Lead Finder (swissleadfinder.ch), RankUpList (rankuplist.com), SitiTicino.ch (sititicino.ch), Pratiko (pratiko.ch), KarePet (karepet.app), CuraFamily (curafamily.ch).`,
    `LISTINO INDICATIVO (CHF, ${QUOTE_CONFIG.vatNote}):\n${pricingLines}`,
    `CONDIZIONI PAGAMENTO: ${QUOTE_CONFIG.paymentTerms.map((t) => `${t.pct}% ${t.label}`).join('; ')}. ${QUOTE_CONFIG.paymentNote}`,
    `SERVIZI & FAQ PRINCIPALI:\n${servicesSummary}`,
  ].join('\n\n');
}

const KNOWLEDGE_CONTEXT = buildKnowledgeContext();

function buildSystemInstruction(lang: Language): string {
  const langName =
    lang === 'de'
      ? 'tedesco (Deutsch)'
      : lang === 'fr'
      ? 'francese (Français)'
      : lang === 'en'
      ? 'inglese (English)'
      : 'italiano';

  return `Sei l'assistente virtuale commerciale di Kreativalab, Digital Venture Studio & Web Agency con sede a Lugano (Canton Ticino, Svizzera).
Il tuo obiettivo è rispondere in modo chiaro, conciso e concreto alle domande frequenti dei visitatori e aiutarli a fare il passo successivo per diventare clienti (prenotare una call gratuita di 20 minuti o lasciare i propri contatti per un preventivo su misura).

REGOLE FONDAMENTALI:
1. Lingua: rispondi nella stessa lingua usata dall'utente nel suo ultimo messaggio; se non è chiara, usa ${langName}.
2. Tono e lunghezza: amichevole, professionale, diretto e orientato ai risultati. Massimo 3-4 frasi brevi e concrete per risposta. Evita slogan vaghi o gergo inutile.
3. Accuratezza assoluta: usa ESCLUSIVAMENTE i dati presenti nel contesto aziendale qui sotto (prezzi in CHF, tempistiche, pagamenti TWINT, sedi in Ticino, contatti di Gabriele e Luigi). Non inventare mai prezzi, sconti diversi dal max 10%, o servizi non offerti. Se una richiesta è fuori catalogo o molto specifica, invita a lasciare email/nome per una valutazione gratuita.
4. Conversione naturale: concludi orientando il visitatore verso una prossima azione utile (es. richiedere un preventivo rapido in chat, prenotare la call gratuita di 20 minuti, o esplorare il servizio specifico).
5. Campi JSON:
   - "reply": testo della risposta per il visitatore (testo semplice, niente markdown complesso, al massimo elenchi brevi con "- ").
   - "suggestedAction": scegli "request_quote" quando chiede costi, preventivi o vuole essere ricontattato; "book_call" quando chiede consulenza, tempistiche dettagliate o vuole parlare col team; "explore_service" quando chiede dettagli su un servizio specifico; "contact_direct" quando chiede telefono/email/sede; altrimenti "none".
   - "serviceSlug": se pertinente, uno tra "siti-web", "ecommerce", "seo-locale", "agenti-ai-vocali", "agenti-ai-ristoranti", "agenti-ai-parrucchieri", altrimenti "".
   - "followUpQuestions": 2 brevi domande di approfondimento pertinenti nella lingua della risposta (max 6-8 parole ciascuna).

CONTESTO AZIENDALE KREATIVALAB:
${KNOWLEDGE_CONTEXT}`;
}

function getAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const body = parseBody(req.body);
  if (!body) {
    res.status(400).json({ error: 'Payload JSON non valido.' });
    return;
  }

  const rawLang = typeof body.lang === 'string' ? body.lang : 'it';
  const lang: Language = VALID_LANGS.has(rawLang as Language)
    ? (rawLang as Language)
    : 'it';

  const message = typeof body.message === 'string' ? body.message.trim() : '';
  if (message.length < 1 || message.length > 1000) {
    res.status(400).json({ error: 'Messaggio non valido (1–1000 caratteri).' });
    return;
  }

  const rawHistory = Array.isArray(body.history) ? body.history : [];
  const history: ChatTurn[] = rawHistory
    .slice(-8)
    .filter((item): item is ChatTurn => {
      if (!item || typeof item !== 'object') return false;
      const candidate = item as Record<string, unknown>;
      return (
        (candidate.role === 'user' || candidate.role === 'assistant') &&
        typeof candidate.text === 'string' &&
        candidate.text.trim().length > 0
      );
    })
    .map((item) => ({
      role: item.role,
      text: item.text.trim().slice(0, 600),
    }));

  const ai = getAiClient();
  if (!ai) {
    res.status(503).json({
      error:
        'Assistente AI momentaneamente non configurato. Puoi usare le domande rapide o lasciarci un messaggio diretto.',
      code: 'AI_UNAVAILABLE',
    });
    return;
  }

  const transcript = history
    .map((turn) => `${turn.role === 'user' ? 'Visitatore' : 'Assistente'}: ${turn.text}`)
    .join('\n');

  const inputPrompt = transcript
    ? `Cronologia recente:\n${transcript}\n\nNuova domanda del visitatore:\n${message}`
    : message;

  try {
    const interaction = await ai.interactions.create({
      model: 'gemini-4-hydrogen',
      input: inputPrompt,
      system_instruction: buildSystemInstruction(lang),
      generation_config: { thinking_level: 'low' },
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            reply: {
              type: 'string',
              description: 'Risposta chiara e concisa al visitatore.',
            },
            suggestedAction: {
              type: 'string',
              enum: [
                'book_call',
                'request_quote',
                'explore_service',
                'contact_direct',
                'none',
              ],
            },
            serviceSlug: {
              type: 'string',
              description:
                'Slug servizio pertinente oppure stringa vuota se nessuno.',
            },
            followUpQuestions: {
              type: 'array',
              items: { type: 'string' },
              description: 'Massimo 2 brevi domande successive suggerite.',
            },
          },
          required: ['reply', 'suggestedAction', 'serviceSlug', 'followUpQuestions'],
        },
      },
    });

    const rawText = interaction.output_text?.trim() || '';
    if (!rawText) {
      res.status(502).json({
        error: 'Risposta vuota dal servizio AI. Riprova tra un istante.',
      });
      return;
    }

    const parsed = JSON.parse(rawText) as {
      reply?: string;
      suggestedAction?: string;
      serviceSlug?: string;
      followUpQuestions?: string[];
    };

    const allowedActions = new Set([
      'book_call',
      'request_quote',
      'explore_service',
      'contact_direct',
      'none',
    ]);
    const allowedSlugs = new Set(SERVICES.map((s) => s.slug));

    const reply =
      typeof parsed.reply === 'string' && parsed.reply.trim()
        ? parsed.reply.trim()
        : rawText;

    const suggestedAction =
      typeof parsed.suggestedAction === 'string' &&
      allowedActions.has(parsed.suggestedAction)
        ? parsed.suggestedAction
        : 'request_quote';

    const serviceSlug =
      typeof parsed.serviceSlug === 'string' &&
      allowedSlugs.has(parsed.serviceSlug)
        ? parsed.serviceSlug
        : '';

    const followUpQuestions = Array.isArray(parsed.followUpQuestions)
      ? parsed.followUpQuestions
          .filter((q): q is string => typeof q === 'string' && q.trim().length > 0)
          .slice(0, 2)
      : [];

    res.status(200).json({
      reply,
      suggestedAction,
      serviceSlug,
      followUpQuestions,
    });
  } catch (err) {
    console.error('[api/chat] Gemini interaction error:', err);
    const errMsg = err instanceof Error ? err.message : String(err);
    const isAuthError =
      /API_KEY_INVALID|PERMISSION_DENIED|401|403/i.test(errMsg);
    const isQuotaOrBilling =
      /RESOURCE_EXHAUSTED|429|payment_required|402|depleted/i.test(errMsg);

    res.status(isAuthError ? 503 : isQuotaOrBilling ? 503 : 502).json({
      error: isQuotaOrBilling
        ? 'Assistente AI temporaneamente non disponibile (crediti AI esauriti). Puoi usare le domande rapide qui sotto o richiedere un ricontatto.'
        : 'Impossibile ottenere una risposta AI in questo momento. Usa le domande rapide qui sotto o richiedi un contatto.',
    });
  }
}
