import { Language } from '../types/showcase';

export type SuggestedActionType =
  | 'book_call'
  | 'request_quote'
  | 'explore_service'
  | 'contact_direct'
  | 'none';

export interface QuickFaqItem {
  id: string;
  label: string;
  question: string;
  answer: string;
  suggestedAction: SuggestedActionType;
  serviceSlug?: string;
  followUpIds?: string[];
}

export interface ChatbotUiCopy {
  launcherLabel: string;
  launcherAria: string;
  title: string;
  subtitle: string;
  closeAria: string;
  resetLabel: string;
  welcomeMessage: string;
  quickTopicsLabel: string;
  inputPlaceholder: string;
  sendAria: string;
  thinkingLabel: string;
  bookCallCta: string;
  nudgeCallCta: string;
  requestQuoteCta: string;
  exploreServiceCta: string;
  directContactCta: string;
  footerCallCta: string;
  footerLeadCta: string;
  leadFormTitle: string;
  leadFormSubtitle: string;
  leadNamePlaceholder: string;
  leadEmailPlaceholder: string;
  leadPhonePlaceholder: string;
  leadServicePlaceholder: string;
  leadServiceOptions: string[];
  leadNotePlaceholder: string;
  leadConsentLabel: string;
  leadSubmitLabel: string;
  leadSubmittingLabel: string;
  leadCancelLabel: string;
  leadSuccessMessage: string;
  leadErrorName: string;
  leadErrorEmail: string;
  leadErrorConsent: string;
  leadErrorSubmit: string;
  calUrl: string;
  quickFaqs: QuickFaqItem[];
}

export const CHATBOT_COPY: Record<Language, ChatbotUiCopy> = {
  it: {
    launcherLabel: 'Chiedi & Preventivi',
    launcherAria: 'Apri assistente domande frequenti e preventivi Kreativalab',
    title: 'Assistente Kreativalab',
    subtitle: 'Domande rapide · Lugano, Ticino',
    closeAria: 'Chiudi chat',
    resetLabel: 'Nuova chat',
    welcomeMessage:
      'Ciao! Sono qui per rispondere alle domande su tempistiche, siti web, e-commerce, SEO locale in Ticino e agenti AI. Come posso aiutarti a far crescere la tua attività?',
    quickTopicsLabel: 'Domande frequenti',
    inputPlaceholder: 'Scrivi una domanda (es. sito web, TWINT, SEO)...',
    sendAria: 'Invia domanda',
    thinkingLabel: 'Sto elaborando la risposta...',
    bookCallCta: 'Prenota call gratuita (20 min)',
    nudgeCallCta: 'Prenota call gratuita',
    requestQuoteCta: 'Richiedi preventivo rapido',
    exploreServiceCta: 'Vedi dettagli servizio',
    directContactCta: 'Contatti diretti & telefoni',
    footerCallCta: 'Call gratuita 20 min',
    footerLeadCta: 'Lascia i tuoi dati',
    leadFormTitle: 'Richiedi un preventivo o ricontatto',
    leadFormSubtitle:
      'Risposta garantita entro poche ore lavorative da Gabriele o Luigi.',
    leadNamePlaceholder: 'Il tuo nome o azienda',
    leadEmailPlaceholder: 'La tua email',
    leadPhonePlaceholder: 'Telefono (facoltativo)',
    leadServicePlaceholder: 'Cosa ti serve?',
    leadServiceOptions: ['Sito web', 'E-commerce', 'SEO locale', 'Agente AI', 'Altro'],
    leadNotePlaceholder: 'Es. Sito vetrina per studio a Lugano, e-commerce TWINT...',
    leadConsentLabel: 'Acconsento al trattamento dei dati (nLPD / GDPR)',
    leadSubmitLabel: 'Invia richiesta',
    leadSubmittingLabel: 'Invio in corso...',
    leadCancelLabel: 'Annulla',
    leadSuccessMessage:
      'Richiesta inviata! Ti abbiamo spedito un’email di conferma e ti risponderemo entro 1 giorno lavorativo.',
    leadErrorName: 'Inserisci almeno 2 caratteri per il nome.',
    leadErrorEmail: 'Inserisci un indirizzo email valido.',
    leadErrorConsent: 'Conferma il consenso per inviare la richiesta.',
    leadErrorSubmit:
      'Invio non riuscito al momento. Puoi scriverci a contatto@kreativalab.ch o prenotare la call.',
    calUrl: 'https://cal.com/kreativalab/call-20-minuti',
    quickFaqs: [
      {
        id: 'pricing',
        label: 'Preventivo su misura',
        question: 'Quanto costa un sito web o un e-commerce?',
        answer:
          'Il costo dipende dagli obiettivi del progetto, dal numero di pagine, dalle lingue e dalle integrazioni richieste. Partiamo sempre da una call gratuita di 20 minuti per capire le tue esigenze e preparare una proposta chiara, con pagamento a fasi tramite bonifico bancario o TWINT.',
        suggestedAction: 'request_quote',
        followUpIds: ['timelines', 'seo'],
      },
      {
        id: 'timelines',
        label: 'Tempi di consegna',
        question: 'In quanto tempo viene consegnato un progetto?',
        answer:
          'Landing Page SEO+ in 5–7 giorni lavorativi; Sito Vetrina in 2–3 settimane; Sito Corporate multilingua in 4–8 settimane; E-commerce a partire da 6 settimane. Ogni consegna include collaudo Core Web Vitals (Lighthouse 90+) e proprietà al 100% di dominio e codice.',
        suggestedAction: 'book_call',
        serviceSlug: 'siti-web',
        followUpIds: ['pricing', 'ecommerce'],
      },
      {
        id: 'ecommerce',
        label: 'E-commerce & TWINT',
        question: 'Supportate TWINT, PostFinance e prezzi multivaluta?',
        answer:
          'Sì, integriamo nativamente TWINT, Stripe, carte di credito, Apple Pay e PostFinance, con gestione multivaluta, aliquote IVA svizzere e spedizioni Posta Svizzera o ritiro in sede in Ticino.',
        suggestedAction: 'explore_service',
        serviceSlug: 'ecommerce',
        followUpIds: ['pricing', 'seo'],
      },
      {
        id: 'seo',
        label: 'SEO Locale Ticino',
        question: 'Come funziona la SEO locale a Lugano e in Ticino?',
        answer:
          'Ottimizziamo Google Business Profile, coerenza NAP su portali svizzeri e pagine dedicate per Lugano, Bellinzona, Locarno e Mendrisio. I primi miglioramenti su Maps arrivano in 4–6 settimane; il posizionamento organico Top 10 si consolida in 3–6 mesi.',
        suggestedAction: 'explore_service',
        serviceSlug: 'seo-locale',
        followUpIds: ['pricing', 'ai-agents'],
      },
      {
        id: 'ai-agents',
        label: 'Agenti AI Vocali 24/7',
        question: 'Come funzionano i vostri Agenti AI Vocali per ristoranti e saloni?',
        answer:
          'Rispondono alle chiamate 24/7 in IT, DE, FR ed EN con voce neurale naturale (< 800 ms), gestiscono prenotazioni tavoli o appuntamenti in salone sul calendario live e inviano conferme WhatsApp/SMS — zero commissioni per coperto e conformità nLPD svizzera.',
        suggestedAction: 'explore_service',
        serviceSlug: 'agenti-ai-vocali',
        followUpIds: ['pricing', 'contact'],
      },
      {
        id: 'contact',
        label: 'Parla con noi',
        question: 'Come posso ricevere un preventivo o prenotare una call?',
        answer:
          'Puoi prenotare subito una call conoscitiva gratuita di 20 minuti su Cal.com oppure lasciarci nome ed email qui sotto: Gabriele (078 934 07 02) e Luigi (076 441 13 59) rispondono Lun–Ven 08:30–18:30.',
        suggestedAction: 'request_quote',
        followUpIds: ['pricing', 'timelines'],
      },
    ],
  },
  de: {
    launcherLabel: 'Fragen & Offerte',
    launcherAria: 'Kreativalab FAQ- und Offerten-Assistent öffnen',
    title: 'Kreativalab Assistent',
    subtitle: 'Schnelle Antworten · Lugano, Tessin',
    closeAria: 'Chat schließen',
    resetLabel: 'Neuer Chat',
    welcomeMessage:
      'Hallo! Ich beantworte gerne Ihre Fragen zu Lieferzeiten, Websites, E-Commerce, lokaler SEO im Tessin und KI-Sprachagenten. Wie kann ich Ihnen helfen, Ihr Geschäft auszubauen?',
    quickTopicsLabel: 'Häufige Fragen',
    inputPlaceholder: 'Frage stellen (z.B. Website, TWINT, SEO)...',
    sendAria: 'Nachricht senden',
    thinkingLabel: 'Antwort wird erstellt...',
    bookCallCta: 'Gratis Call buchen (20 Min.)',
    nudgeCallCta: 'Gratis Call buchen',
    requestQuoteCta: 'Schnelle Offerte anfordern',
    exploreServiceCta: 'Leistung ansehen',
    directContactCta: 'Direktkontakt & Telefon',
    footerCallCta: '20-Min. Call buchen',
    footerLeadCta: 'Kontaktdaten senden',
    leadFormTitle: 'Unverbindliche Offerte anfordern',
    leadFormSubtitle:
      'Antwort innerhalb weniger Geschäftsstunden von Gabriele oder Luigi.',
    leadNamePlaceholder: 'Ihr Name oder Unternehmen',
    leadEmailPlaceholder: 'Ihre E-Mail-Adresse',
    leadPhonePlaceholder: 'Telefon (optional)',
    leadServicePlaceholder: 'Was benötigen Sie?',
    leadServiceOptions: ['Website', 'E-Commerce', 'Lokale SEO', 'KI-Agent', 'Anderes'],
    leadNotePlaceholder: 'z.B. Website für Praxis in Lugano, E-Commerce mit TWINT...',
    leadConsentLabel: 'Ich stimme der Datenverarbeitung zu (nDSG / DSGVO)',
    leadSubmitLabel: 'Anfrage senden',
    leadSubmittingLabel: 'Wird gesendet...',
    leadCancelLabel: 'Abbrechen',
    leadSuccessMessage:
      'Anfrage gesendet! Sie haben eine Bestätigung per E-Mail erhalten; wir melden uns innerhalb eines Werktags.',
    leadErrorName: 'Bitte mindestens 2 Zeichen für den Namen eingeben.',
    leadErrorEmail: 'Bitte eine gültige E-Mail-Adresse eingeben.',
    leadErrorConsent: 'Bitte bestätigen Sie die Datenschutzeinwilligung.',
    leadErrorSubmit:
      'Senden derzeit fehlgeschlagen. Schreiben Sie an contatto@kreativalab.ch oder buchen Sie direkt einen Call.',
    calUrl: 'https://cal.com/kreativalab/call-20-minuti',
    quickFaqs: [
      {
        id: 'pricing',
        label: 'Individuelle Offerte',
        question: 'Was kostet eine Website oder ein Online-Shop?',
        answer:
          'Die Investition hängt von Zielen, Seitenumfang, Sprachen und gewünschten Integrationen ab. Wir starten immer mit einem kostenlosen 20-Minuten-Call für ein passgenaues Angebot – zahlbar in Phasen per Banküberweisung oder TWINT.',
        suggestedAction: 'request_quote',
        followUpIds: ['timelines', 'seo'],
      },
      {
        id: 'timelines',
        label: 'Lieferzeiten',
        question: 'Wie lange dauert die Umsetzung?',
        answer:
          'SEO+ Landing Page in 5–7 Werktagen; Firmenwebsite in 2–3 Wochen; mehrsprachige Corporate-Website in 4–8 Wochen; E-Commerce ab 6 Wochen. Inklusive Lighthouse 90+ Check und 100 % Eigentum an Domain & Code.',
        suggestedAction: 'book_call',
        serviceSlug: 'siti-web',
        followUpIds: ['pricing', 'ecommerce'],
      },
      {
        id: 'ecommerce',
        label: 'E-Commerce & TWINT',
        question: 'Unterstützen Sie TWINT und mehrere Währungen?',
        answer:
          'Ja, wir integrieren TWINT, Stripe, Kreditkarten, Apple Pay und PostFinance nativ – inklusive Mehrwährungs-Setup, Schweizer MwSt-Sätzen und Post- oder Abholversand.',
        suggestedAction: 'explore_service',
        serviceSlug: 'ecommerce',
        followUpIds: ['pricing', 'seo'],
      },
      {
        id: 'seo',
        label: 'Lokale SEO Tessin',
        question: 'Wie funktioniert lokale SEO im Tessin?',
        answer:
          'Wir optimieren Google Business Profile, NAP-Konsistenz und eigene Standortseiten für Lugano, Bellinzona, Locarno und Mendrisio. Erste Maps-Effekte zeigen sich in 4–6 Wochen, Top-10-Rankings in 3–6 Monaten.',
        suggestedAction: 'explore_service',
        serviceSlug: 'seo-locale',
        followUpIds: ['pricing', 'ai-agents'],
      },
      {
        id: 'ai-agents',
        label: 'KI-Sprachagenten 24/7',
        question: 'Wie arbeiten Ihre KI-Telefonagenten?',
        answer:
          'Sie nehmen Anrufe 24/7 auf IT, DE, FR und EN mit natürlicher Stimme (< 800 ms) entgegen, buchen Tische oder Salon-Termine direkt im Kalender und senden WhatsApp/SMS-Bestätigungen – nDSG-konform und ohne Provision pro Gast.',
        suggestedAction: 'explore_service',
        serviceSlug: 'agenti-ai-vocali',
        followUpIds: ['pricing', 'contact'],
      },
      {
        id: 'contact',
        label: 'Kontakt & Beratung',
        question: 'Wie kann ich eine Offerte oder einen Termin anfragen?',
        answer:
          'Buchen Sie direkt einen kostenlosen 20-Minuten-Call auf Cal.com oder hinterlassen Sie hier Name & E-Mail. Gabriele (078 934 07 02) und Luigi (076 441 13 59) sind Mo–Fr 08:30–18:30 erreichbar.',
        suggestedAction: 'request_quote',
        followUpIds: ['pricing', 'timelines'],
      },
    ],
  },
  fr: {
    launcherLabel: 'Questions & Devis',
    launcherAria: 'Ouvrir l’assistant FAQ et devis Kreativalab',
    title: 'Assistant Kreativalab',
    subtitle: 'Réponses rapides · Lugano, Tessin',
    closeAria: 'Fermer le chat',
    resetLabel: 'Nouveau chat',
    welcomeMessage:
      'Bonjour ! Je réponds à vos questions sur les délais, sites web, e-commerce, SEO local au Tessin et agents vocaux IA. Comment puis-je vous aider à développer votre activité ?',
    quickTopicsLabel: 'Questions fréquentes',
    inputPlaceholder: 'Posez votre question (site web, TWINT, SEO)...',
    sendAria: 'Envoyer',
    thinkingLabel: 'Rédaction en cours...',
    bookCallCta: 'Réserver un appel gratuit (20 min)',
    nudgeCallCta: 'Réserver appel gratuit',
    requestQuoteCta: 'Demander un devis rapide',
    exploreServiceCta: 'Voir le service',
    directContactCta: 'Contacts directs',
    footerCallCta: 'Appel gratuit 20 min',
    footerLeadCta: 'Être recontacté',
    leadFormTitle: 'Demander un devis ou un rappel',
    leadFormSubtitle:
      'Réponse sous quelques heures ouvrables par Gabriele ou Luigi.',
    leadNamePlaceholder: 'Votre nom ou entreprise',
    leadEmailPlaceholder: 'Votre e-mail',
    leadPhonePlaceholder: 'Téléphone (facultatif)',
    leadServicePlaceholder: 'De quoi avez-vous besoin ?',
    leadServiceOptions: ['Site web', 'E-commerce', 'SEO local', 'Agent IA', 'Autre'],
    leadNotePlaceholder: 'Ex. Site vitrine à Lugano, e-commerce TWINT...',
    leadConsentLabel: 'J’accepte le traitement des données (nLPD / RGPD)',
    leadSubmitLabel: 'Envoyer la demande',
    leadSubmittingLabel: 'Envoi...',
    leadCancelLabel: 'Annuler',
    leadSuccessMessage:
      'Demande envoyée ! Un e-mail de confirmation vous a été transmis ; nous vous répondrons sous 1 jour ouvrable.',
    leadErrorName: 'Veuillez saisir au moins 2 caractères pour le nom.',
    leadErrorEmail: 'Veuillez saisir une adresse e-mail valide.',
    leadErrorConsent: 'Veuillez accepter la politique de confidentialité.',
    leadErrorSubmit:
      'Envoi impossible pour le moment. Écrivez à contatto@kreativalab.ch ou réservez un appel.',
    calUrl: 'https://cal.com/kreativalab/call-20-minuti',
    quickFaqs: [
      {
        id: 'pricing',
        label: 'Devis sur mesure',
        question: 'Combien coûte un site web ou un e-commerce ?',
        answer:
          'Le coût dépend des objectifs, du nombre de pages, des langues et des intégrations souhaitées. Tout commence par un appel gratuit de 20 minutes pour définir votre besoin, avec paiement échelonné par virement bancaire ou TWINT.',
        suggestedAction: 'request_quote',
        followUpIds: ['timelines', 'seo'],
      },
      {
        id: 'timelines',
        label: 'Délais de livraison',
        question: 'Quel est le délai de mise en ligne ?',
        answer:
          'Landing Page SEO+ en 5–7 jours ; Site Vitrine en 2–3 semaines ; Site Corporate multilingue en 4–8 semaines ; E-commerce dès 6 semaines. Audit Lighthouse 90+ et propriété à 100 % du domaine et du code inclus.',
        suggestedAction: 'book_call',
        serviceSlug: 'siti-web',
        followUpIds: ['pricing', 'ecommerce'],
      },
      {
        id: 'ecommerce',
        label: 'E-commerce & TWINT',
        question: 'Prenez-vous en charge TWINT et PostFinance ?',
        answer:
          'Oui, intégration native de TWINT, Stripe, cartes bancaires, Apple Pay et PostFinance, avec gestion multidevise, TVA suisse et expéditions Poste Suisse.',
        suggestedAction: 'explore_service',
        serviceSlug: 'ecommerce',
        followUpIds: ['pricing', 'seo'],
      },
      {
        id: 'seo',
        label: 'SEO Local Tessin',
        question: 'Comment fonctionne le SEO local au Tessin ?',
        answer:
          'Nous optimisons Google Business Profile, la cohérence NAP suisse et des pages dédiées à Lugano, Bellinzona, Locarno et Mendrisio. Premiers gains Maps en 4–6 semaines, Top 10 organique en 3–6 mois.',
        suggestedAction: 'explore_service',
        serviceSlug: 'seo-locale',
        followUpIds: ['pricing', 'ai-agents'],
      },
      {
        id: 'ai-agents',
        label: 'Agents Vocaux IA 24/7',
        question: 'Comment fonctionnent les agents vocaux IA ?',
        answer:
          'Ils répondent 24h/24 en IT, DE, FR et EN (< 800 ms), réservent tables ou rendez-vous salon en direct dans votre agenda et envoient une confirmation WhatsApp/SMS — conformes nLPD et sans commission par couvert.',
        suggestedAction: 'explore_service',
        serviceSlug: 'agenti-ai-vocali',
        followUpIds: ['pricing', 'contact'],
      },
      {
        id: 'contact',
        label: 'Parler à l’équipe',
        question: 'Comment obtenir un devis ou réserver un appel ?',
        answer:
          'Réservez un appel découverte gratuit de 20 minutes sur Cal.com ou laissez vos coordonnées ci-dessous. Gabriele (078 934 07 02) et Luigi (076 441 13 59) répondent du lun. au ven. 08:30–18:30.',
        suggestedAction: 'request_quote',
        followUpIds: ['pricing', 'timelines'],
      },
    ],
  },
  en: {
    launcherLabel: 'FAQ & Quotes',
    launcherAria: 'Open Kreativalab FAQ and quote assistant',
    title: 'Kreativalab Assistant',
    subtitle: 'Instant answers · Lugano, Ticino',
    closeAria: 'Close chat',
    resetLabel: 'New chat',
    welcomeMessage:
      'Hi! I can answer questions about timelines, websites, e-commerce, Ticino local SEO, and 24/7 AI voice agents. How can I help grow your business?',
    quickTopicsLabel: 'Common questions',
    inputPlaceholder: 'Ask a question (website, TWINT, SEO)...',
    sendAria: 'Send message',
    thinkingLabel: 'Preparing answer...',
    bookCallCta: 'Book free 20-min call',
    nudgeCallCta: 'Book free call',
    requestQuoteCta: 'Request quick quote',
    exploreServiceCta: 'View service details',
    directContactCta: 'Direct contact & phone',
    footerCallCta: 'Free 20-min call',
    footerLeadCta: 'Leave your details',
    leadFormTitle: 'Request a quote or callback',
    leadFormSubtitle:
      'Guaranteed reply within a few business hours from Gabriele or Luigi.',
    leadNamePlaceholder: 'Your name or company',
    leadEmailPlaceholder: 'Your email',
    leadPhonePlaceholder: 'Phone (optional)',
    leadServicePlaceholder: 'What do you need?',
    leadServiceOptions: ['Website', 'E-commerce', 'Local SEO', 'AI Agent', 'Other'],
    leadNotePlaceholder: 'e.g. Corporate site in Lugano, TWINT e-commerce...',
    leadConsentLabel: 'I consent to data processing (Swiss FADP / GDPR)',
    leadSubmitLabel: 'Send request',
    leadSubmittingLabel: 'Sending...',
    leadCancelLabel: 'Cancel',
    leadSuccessMessage:
      'Request received! We sent a confirmation email and will reply within 1 business day.',
    leadErrorName: 'Please enter at least 2 characters for your name.',
    leadErrorEmail: 'Please enter a valid email address.',
    leadErrorConsent: 'Please confirm consent to send your request.',
    leadErrorSubmit:
      'Could not send right now. Email contatto@kreativalab.ch or book a discovery call directly.',
    calUrl: 'https://cal.com/kreativalab/call-20-minuti',
    quickFaqs: [
      {
        id: 'pricing',
        label: 'Custom quote',
        question: 'How much does a website or e-commerce store cost?',
        answer:
          'Project investment depends on your goals, page count, languages, and required integrations. We always start with a free 20-minute call to scope your project clearly, with milestone payments via bank transfer or TWINT.',
        suggestedAction: 'request_quote',
        followUpIds: ['timelines', 'seo'],
      },
      {
        id: 'timelines',
        label: 'Delivery timelines',
        question: 'How long does it take to launch?',
        answer:
          'SEO+ Landing Pages ship in 5–7 business days; Showcase Websites in 2–3 weeks; Multilingual Corporate sites in 4–8 weeks; E-commerce from 6 weeks. Includes 90+ Lighthouse verification and 100% domain & code ownership.',
        suggestedAction: 'book_call',
        serviceSlug: 'siti-web',
        followUpIds: ['pricing', 'ecommerce'],
      },
      {
        id: 'ecommerce',
        label: 'E-commerce & TWINT',
        question: 'Do you integrate TWINT and Swiss Post?',
        answer:
          'Yes — native TWINT, Stripe, cards, Apple Pay, and PostFinance support, with multi-currency setup, Swiss VAT rates, Swiss Post shipping, and local Ticino pickup.',
        suggestedAction: 'explore_service',
        serviceSlug: 'ecommerce',
        followUpIds: ['pricing', 'seo'],
      },
      {
        id: 'seo',
        label: 'Ticino Local SEO',
        question: 'How does local SEO in Lugano & Ticino work?',
        answer:
          'We optimize Google Business Profile, Swiss directory NAP consistency, and dedicated hubs for Lugano, Bellinzona, Locarno, and Mendrisio. Maps traction starts in 4–6 weeks; organic Top 10 consolidates in 3–6 months.',
        suggestedAction: 'explore_service',
        serviceSlug: 'seo-locale',
        followUpIds: ['pricing', 'ai-agents'],
      },
      {
        id: 'ai-agents',
        label: '24/7 AI Voice Agents',
        question: 'How do your AI Voice Agents work for restaurants & salons?',
        answer:
          'They answer calls 24/7 in IT, DE, FR, and EN (< 800 ms latency), book tables or salon chairs live into your calendar, and send WhatsApp/SMS confirmations — zero per-cover fees and Swiss FADP compliant.',
        suggestedAction: 'explore_service',
        serviceSlug: 'agenti-ai-vocali',
        followUpIds: ['pricing', 'contact'],
      },
      {
        id: 'contact',
        label: 'Talk to us',
        question: 'How can I get a quote or book a call?',
        answer:
          'Book a free 20-minute discovery call on Cal.com or leave your details below. Gabriele (+41 78 934 07 02) and Luigi (+41 76 441 13 59) are available Mon–Fri 08:30–18:30 CET.',
        suggestedAction: 'request_quote',
        followUpIds: ['pricing', 'timelines'],
      },
    ],
  },
};
