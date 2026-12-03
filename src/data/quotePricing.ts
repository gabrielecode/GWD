export type QuoteServiceSlug =
  | 'siti-web'
  | 'ecommerce'
  | 'seo-locale'
  | 'agenti-ai-vocali'
  | 'agenti-ai-ristoranti'
  | 'agenti-ai-parrucchieri';

export type QuoteItemType = 'one_off' | 'monthly';

export interface QuotePricingItem {
  id: string;
  serviceSlug: QuoteServiceSlug;
  label: string;
  type: QuoteItemType;
  price: number | null;
}

export const QUOTE_ITEMS: QuotePricingItem[] = [
  // siti-web
  {
    id: 'siti-web-vetrina',
    serviceSlug: 'siti-web',
    label: 'Sito Web Vetrina ad Alte Prestazioni (fino a 5 pagine)',
    type: 'one_off',
    price: 1900,
  },
  {
    id: 'siti-web-aziendale-multilingua',
    serviceSlug: 'siti-web',
    label: 'Sito Aziendale Multilingua (IT / DE / FR / EN)',
    type: 'one_off',
    price: 3400,
  },
  {
    id: 'siti-web-portale-su-misura',
    serviceSlug: 'siti-web',
    label: 'Architettura Web App o Portale su misura',
    type: 'one_off',
    price: null,
  },
  {
    id: 'siti-web-manutenzione',
    serviceSlug: 'siti-web',
    label: 'Hosting Svizzero, Monitoraggio & Manutenzione',
    type: 'monthly',
    price: 120,
  },

  // ecommerce
  {
    id: 'ecommerce-shop-base',
    serviceSlug: 'ecommerce',
    label: 'E-commerce / Booking Diretto (TWINT, Carte, Apple Pay)',
    type: 'one_off',
    price: 3800,
  },
  {
    id: 'ecommerce-multivaluta',
    serviceSlug: 'ecommerce',
    label: 'Configurazione Multilingua & Listini CHF/EUR',
    type: 'one_off',
    price: 1400,
  },
  {
    id: 'ecommerce-integrazione-erp',
    serviceSlug: 'ecommerce',
    label: 'Integrazione Gestionale / ERP personalizzata',
    type: 'one_off',
    price: null,
  },
  {
    id: 'ecommerce-supporto',
    serviceSlug: 'ecommerce',
    label: 'Assistenza Tecnica Shop & Aggiornamenti continui',
    type: 'monthly',
    price: 190,
  },

  // seo-locale
  {
    id: 'seo-locale-audit-gbp',
    serviceSlug: 'seo-locale',
    label: 'Audit Tecnico & Ottimizzazione Google Business Profile',
    type: 'one_off',
    price: 850,
  },
  {
    id: 'seo-locale-polo-singolo',
    serviceSlug: 'seo-locale',
    label: 'Gestione SEO Locale Ticino (1 polo territoriale)',
    type: 'monthly',
    price: 450,
  },
  {
    id: 'seo-locale-multi-polo',
    serviceSlug: 'seo-locale',
    label: 'Piano SEO Multi-Polo Cantonale (Lugano, Bellinzona, Locarno, Mendrisio)',
    type: 'monthly',
    price: 790,
  },
  {
    id: 'seo-locale-strategia-custom',
    serviceSlug: 'seo-locale',
    label: 'Piano Editoriale & Link Building Svizzera (DE/FR)',
    type: 'monthly',
    price: null,
  },

  // agenti-ai-vocali
  {
    id: 'agenti-ai-vocali-setup',
    serviceSlug: 'agenti-ai-vocali',
    label: 'Setup & Addestramento Agente AI Vocale 24/7 (IT/DE/FR/EN)',
    type: 'one_off',
    price: 1800,
  },
  {
    id: 'agenti-ai-vocali-canone',
    serviceSlug: 'agenti-ai-vocali',
    label: 'Canone Mensile Centralino AI & Gestione Chiamate',
    type: 'monthly',
    price: 290,
  },
  {
    id: 'agenti-ai-vocali-numero-extra',
    serviceSlug: 'agenti-ai-vocali',
    label: 'Numero Svizzero Aggiuntivo o Flusso di Inoltro Avanzato',
    type: 'monthly',
    price: 90,
  },
  {
    id: 'agenti-ai-vocali-api-custom',
    serviceSlug: 'agenti-ai-vocali',
    label: 'Integrazione CRM / API proprietarie su richiesta',
    type: 'one_off',
    price: null,
  },

  // agenti-ai-ristoranti
  {
    id: 'agenti-ai-ristoranti-setup',
    serviceSlug: 'agenti-ai-ristoranti',
    label: 'Setup Agente AI Ristorante, Regole Sala/Terrazza & Menu',
    type: 'one_off',
    price: 1400,
  },
  {
    id: 'agenti-ai-ristoranti-canone',
    serviceSlug: 'agenti-ai-ristoranti',
    label: 'Abbonamento Mensile Prenotazioni Tavoli & Conferme WhatsApp',
    type: 'monthly',
    price: 240,
  },
  {
    id: 'agenti-ai-ristoranti-pos',
    serviceSlug: 'agenti-ai-ristoranti',
    label: 'Connettore Gestionale Tavoli / Cassa su misura',
    type: 'one_off',
    price: null,
  },

  // agenti-ai-parrucchieri
  {
    id: 'agenti-ai-parrucchieri-setup',
    serviceSlug: 'agenti-ai-parrucchieri',
    label: 'Setup Segreteria AI Salone, Durate Trattamenti & Stylist',
    type: 'one_off',
    price: 1200,
  },
  {
    id: 'agenti-ai-parrucchieri-canone',
    serviceSlug: 'agenti-ai-parrucchieri',
    label: 'Abbonamento Mensile Agenda 24/7 & Promemoria Anti No-Show',
    type: 'monthly',
    price: 190,
  },
  {
    id: 'agenti-ai-parrucchieri-multisede',
    serviceSlug: 'agenti-ai-parrucchieri',
    label: 'Configurazione Multi-Sede o Cabine Estetiche dedicate',
    type: 'one_off',
    price: null,
  },
];

export const QUOTE_CONFIG = {
  maxDiscountPct: 10,
  validityDays: 30,
  vatNote: 'IVA non applicabile',
} as const;
