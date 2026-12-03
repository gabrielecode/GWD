export type QuoteServiceSlug =
  | 'progetti'
  | 'app'
  | 'manutenzione'
  | 'marketing';

export type QuoteItemType = 'one_off' | 'monthly';

export interface QuotePricingItem {
  id: string;
  serviceSlug: QuoteServiceSlug;
  label: string;
  type: QuoteItemType;
  price: number | null;
}

export const QUOTE_ITEMS: QuotePricingItem[] = [
  // progetti
  {
    id: 'landing-page-seo',
    serviceSlug: 'progetti',
    label: 'Landing page SEO+ (da) – 1 pagina, consegna 5-7 giorni',
    type: 'one_off',
    price: 390,
  },
  {
    id: 'sito-vetrina',
    serviceSlug: 'progetti',
    label: 'Sito vetrina fino a 5 pagine (da) – consegna 2-3 settimane',
    type: 'one_off',
    price: 950,
  },
  {
    id: 'sito-corporate',
    serviceSlug: 'progetti',
    label: 'Sito corporate multilingua + SEO IT/DE/FR/EN (da) – consegna 4-8 settimane',
    type: 'one_off',
    price: 3200,
  },
  {
    id: 'ecommerce',
    serviceSlug: 'progetti',
    label: 'E-commerce (da) – consegna da 6 settimane',
    type: 'one_off',
    price: 4800,
  },

  // app
  {
    id: 'app-studio',
    serviceSlug: 'app',
    label: 'App e gestionali: studio e prototipo (da) – deducibile dallo sviluppo se confermato',
    type: 'one_off',
    price: 1100,
  },
  {
    id: 'app-sviluppo',
    serviceSlug: 'app',
    label: 'Sviluppo completo web app, SaaS, gestionali, agenti AI (su preventivo)',
    type: 'one_off',
    price: null,
  },

  // manutenzione
  {
    id: 'manut-base',
    serviceSlug: 'manutenzione',
    label: 'Manutenzione Base (30 min modifiche/mese)',
    type: 'monthly',
    price: 69,
  },
  {
    id: 'manut-plus',
    serviceSlug: 'manutenzione',
    label: 'Manutenzione Plus (1,5 h modifiche/mese)',
    type: 'monthly',
    price: 129,
  },
  {
    id: 'manut-pro',
    serviceSlug: 'manutenzione',
    label: 'Manutenzione Pro (3 h modifiche/mese + report)',
    type: 'monthly',
    price: 249,
  },

  // marketing
  {
    id: 'seo-geo',
    serviceSlug: 'marketing',
    label: 'SEO & GEO continuativa (da)',
    type: 'monthly',
    price: 790,
  },
  {
    id: 'smm-1',
    serviceSlug: 'marketing',
    label: 'Social media (SMM) – 1 piattaforma (da)',
    type: 'monthly',
    price: 320,
  },
  {
    id: 'smm-2',
    serviceSlug: 'marketing',
    label: 'Social media (SMM) – 2 piattaforme (da)',
    type: 'monthly',
    price: 640,
  },
  {
    id: 'smm-3',
    serviceSlug: 'marketing',
    label: 'Social media (SMM) – 3 piattaforme (da)',
    type: 'monthly',
    price: 960,
  },
  {
    id: 'ads-mensile',
    serviceSlug: 'marketing',
    label: 'Google Ads – gestione mensile (da), budget escluso',
    type: 'monthly',
    price: 390,
  },
  {
    id: 'ads-annuale',
    serviceSlug: 'marketing',
    label: 'Google Ads – gestione annuale anticipata, budget escluso',
    type: 'one_off',
    price: 4200,
  },
];

export const QUOTE_CONFIG = {
  maxDiscountPct: 10,
  validityDays: 30,
  vatNote: 'IVA non applicata (Kreativalab non è assoggettata all\'IVA)',
  paymentTerms: [
    { pct: 50, label: 'Acconto all\'accettazione del preventivo' },
    { pct: 25, label: 'A stato di avanzamento lavori' },
    { pct: 25, label: 'Saldo alla consegna / messa online' },
  ],
  paymentNote: 'Pagamento tramite bonifico o TWINT. Servizi ricorrenti: fatturazione mensile anticipata.',
} as const;
