import { FormEvent, useCallback, useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { AlertCircle, FileText, Loader2, Mail, Plus, Printer, X } from 'lucide-react';
import { QUOTE_CONFIG, QUOTE_ITEMS, QuotePricingItem, QuoteServiceSlug } from '../../data/quotePricing';
import { affiliateApi, getMemoryToken, Quote, QuoteStatus } from '../../lib/affiliateClient';
import { formatChf, formatPercent, round2 } from '../../lib/affiliateRules';

interface QuotesPanelProps {
  commissionRate: number;
  onRefreshPortal?: () => Promise<void>;
  onError?: (msg: string | null) => void;
  onNotice?: (msg: string | null) => void;
  onCountChange?: (count: number) => void;
}

const SERVICE_ORDER: QuoteServiceSlug[] = [
  'progetti',
  'app',
  'manutenzione',
  'marketing',
];

const SERVICE_LABELS: Record<QuoteServiceSlug, string> = {
  progetti: 'Progetti una tantum',
  app: 'App e gestionali',
  manutenzione: 'Manutenzione',
  marketing: 'SEO, Social & Ads',
};

const QUOTE_STATUS_LABELS: Record<QuoteStatus, { label: string; className: string }> = {
  draft: { label: 'Bozza', className: 'text-[#A8A29E]' },
  pending_review: { label: 'Richiede validazione Kreativalab', className: 'text-[#FBBF24]' },
  sent: { label: 'Inviato al cliente', className: 'text-[#2DD4BF]' },
  accepted: { label: 'Accettato', className: 'text-[#22C55E]' },
  rejected: { label: 'Rifiutato', className: 'text-[#FB923C]' },
};

export function QuotesPanel({
  commissionRate,
  onRefreshPortal,
  onError,
  onNotice,
  onCountChange,
}: QuotesPanelProps) {
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [sendingId, setSendingId] = useState<string | null>(null);
  const [printQuote, setPrintQuote] = useState<Quote | null>(null);

  const [clientName, setClientName] = useState('');
  const [clientCompany, setClientCompany] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [discountInput, setDiscountInput] = useState('0');

  const loadQuotes = useCallback(async () => {
    setLoading(true);
    try {
      const res = await affiliateApi.listMyQuotes();
      setQuotes(res.quotes);
      onCountChange?.(res.quotes.length);
    } catch (err) {
      onError?.(err instanceof Error ? err.message : 'Caricamento preventivi non riuscito.');
    } finally {
      setLoading(false);
    }
  }, [onCountChange, onError]);

  useEffect(() => {
    void loadQuotes();
  }, [loadQuotes]);

  const groupedItems = useMemo(() => {
    const map = new Map<QuoteServiceSlug, QuotePricingItem[]>();
    for (const slug of SERVICE_ORDER) {
      map.set(slug, []);
    }
    for (const item of QUOTE_ITEMS) {
      const list = map.get(item.serviceSlug);
      if (list) list.push(item);
    }
    return SERVICE_ORDER.map((slug) => ({
      slug,
      title: SERVICE_LABELS[slug],
      items: map.get(slug) ?? [],
    }));
  }, []);

  const selectedItems = useMemo(() => {
    const idSet = new Set(selectedIds);
    return QUOTE_ITEMS.filter((item) => idSet.has(item.id));
  }, [selectedIds]);

  const parsedDiscount = useMemo(() => {
    const num = Number(discountInput);
    if (!Number.isFinite(num) || num < 0) return 0;
    return Math.min(QUOTE_CONFIG.maxDiscountPct, round2(num));
  }, [discountInput]);

  const summary = useMemo(() => {
    let oneOffRaw = 0;
    let monthlyTotal = 0;
    let hasOnRequest = false;

    for (const item of selectedItems) {
      if (item.price === null) {
        hasOnRequest = true;
      } else if (item.type === 'one_off') {
        oneOffRaw = round2(oneOffRaw + item.price);
      } else {
        monthlyTotal = round2(monthlyTotal + item.price);
      }
    }

    const totalOneOff = round2(oneOffRaw * (1 - parsedDiscount / 100));
    const combinedTotal = round2(totalOneOff + monthlyTotal);
    const agentCommission = round2(combinedTotal * commissionRate);

    return {
      oneOffRaw,
      totalOneOff,
      monthlyTotal,
      combinedTotal,
      agentCommission,
      hasOnRequest,
    };
  }, [commissionRate, parsedDiscount, selectedItems]);

  const toggleItem = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((existing) => existing !== id) : [...prev, id]
    );
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    onError?.(null);
    onNotice?.(null);

    if (selectedIds.length === 0) {
      onError?.('Seleziona almeno una voce di listino per creare il preventivo.');
      return;
    }

    const rawDiscount = Number(discountInput || 0);
    if (!Number.isFinite(rawDiscount) || rawDiscount < 0 || rawDiscount > QUOTE_CONFIG.maxDiscountPct) {
      onError?.(`Lo sconto deve essere compreso tra 0% e ${QUOTE_CONFIG.maxDiscountPct}%.`);
      return;
    }

    setSubmitting(true);
    try {
      const res = await affiliateApi.createQuote({
        client_name: clientName,
        client_company: clientCompany || null,
        client_email: clientEmail || null,
        client_phone: clientPhone || null,
        item_ids: selectedIds,
        discount_pct: rawDiscount,
      });

      setClientName('');
      setClientCompany('');
      setClientEmail('');
      setClientPhone('');
      setSelectedIds([]);
      setDiscountInput('0');

      const statusMsg =
        res.quote.status === 'pending_review'
          ? 'Preventivo creato (in attesa di validazione Kreativalab per voci su richiesta) e lead registrato in esclusiva 90gg.'
          : `Preventivo ${res.quote.number} creato e lead registrato in esclusiva 90gg.`;
      onNotice?.(statusMsg);

      await loadQuotes();
      await onRefreshPortal?.();
    } catch (err) {
      onError?.(err instanceof Error ? err.message : 'Creazione preventivo non riuscita.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleOpenPrintView = (quote: Quote) => {
    setPrintQuote(quote);
    window.setTimeout(() => {
      window.print();
    }, 150);
  };

  const handleSendToClient = async (quote: Quote) => {
    if (sendingId) return;
    onError?.(null);
    onNotice?.(null);

    if (!quote.client_email) {
      onError?.('Email cliente mancante nel preventivo: impossibile inviare.');
      return;
    }

    setSendingId(quote.id);
    try {
      const headers = new Headers({ 'Content-Type': 'application/json' });
      const token = getMemoryToken();
      if (token) {
        headers.set('Authorization', `Bearer ${token}`);
      }
      const response = await fetch(
        `/api/affiliate/portal/quotes/${encodeURIComponent(quote.id)}/send`,
        {
          method: 'POST',
          headers,
        }
      );
      const payload = (await response.json().catch(() => ({}))) as {
        error?: string;
        quote?: Quote;
      };
      if (!response.ok) {
        throw new Error(payload.error || `Errore HTTP ${response.status}`);
      }

      onNotice?.(
        `Preventivo ${quote.number} inviato via email a ${quote.client_email} (in copia a te).`
      );
      await loadQuotes();
    } catch (err) {
      onError?.(err instanceof Error ? err.message : 'Invio preventivo al cliente non riuscito.');
    } finally {
      setSendingId(null);
    }
  };

  const printOneOffSubtotal = useMemo(() => {
    if (!printQuote) return 0;
    return round2(
      printQuote.items.reduce(
        (acc, item) => (item.type === 'one_off' && item.price !== null ? acc + item.price : acc),
        0
      )
    );
  }, [printQuote]);

  const printPaymentSchedule = useMemo(() => {
    if (!printQuote || printQuote.total_one_off <= 0) return [];
    const terms = QUOTE_CONFIG.paymentTerms;
    let allocated = 0;
    return terms.map((term, index) => {
      const isLast = index === terms.length - 1;
      const amount = isLast
        ? round2(printQuote.total_one_off - allocated)
        : round2((printQuote.total_one_off * term.pct) / 100);
      allocated = round2(allocated + amount);
      return {
        pct: term.pct,
        label: term.label,
        amount,
      };
    });
  }, [printQuote]);

  return (
    <section className="space-y-6">
      {/* Form + Riepilogo live */}
      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
      >
        <div className="lg:col-span-8 rounded-xl border border-[#292524] bg-[#1C1917] p-5 space-y-5 text-xs">
          <div className="space-y-1">
            <h2 className="font-display text-base font-semibold text-[#FAFAF9]">
              Nuovo Preventivo Rapido
            </h2>
            <p className="text-[#A8A29E]">
              Il cliente viene registrato automaticamente come lead First-Touch (90gg). Lo sconto (max {QUOTE_CONFIG.maxDiscountPct}%) si applica solo alle voci una tantum.
            </p>
          </div>

          {/* Dati cliente */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="quote-client-name" className="block text-[#A8A29E] mb-1">
                Nome Referente *
              </label>
              <input
                id="quote-client-name"
                required
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                placeholder="Mario Rossi"
                className="w-full rounded-lg border border-[#292524] bg-[#0C0A09] px-3 py-2 text-[#FAFAF9]"
              />
            </div>
            <div>
              <label htmlFor="quote-client-company" className="block text-[#A8A29E] mb-1">
                Azienda
              </label>
              <input
                id="quote-client-company"
                value={clientCompany}
                onChange={(e) => setClientCompany(e.target.value)}
                placeholder="Azienda SA"
                className="w-full rounded-lg border border-[#292524] bg-[#0C0A09] px-3 py-2 text-[#FAFAF9]"
              />
            </div>
            <div>
              <label htmlFor="quote-client-email" className="block text-[#A8A29E] mb-1">
                Email Cliente
              </label>
              <input
                id="quote-client-email"
                type="email"
                value={clientEmail}
                onChange={(e) => setClientEmail(e.target.value)}
                placeholder="cliente@azienda.ch"
                className="w-full rounded-lg border border-[#292524] bg-[#0C0A09] px-3 py-2 text-[#FAFAF9]"
              />
            </div>
            <div>
              <label htmlFor="quote-client-phone" className="block text-[#A8A29E] mb-1">
                Telefono Cliente
              </label>
              <input
                id="quote-client-phone"
                value={clientPhone}
                onChange={(e) => setClientPhone(e.target.value)}
                placeholder="+41 79 000 00 00"
                className="w-full rounded-lg border border-[#292524] bg-[#0C0A09] px-3 py-2 text-[#FAFAF9]"
              />
            </div>
          </div>

          {/* Voci raggruppate per servizio */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#292524] pt-4">
              <span className="font-semibold text-[#FAFAF9]">
                Voci di Listino ({selectedIds.length} selezionate)
              </span>
              <div className="flex items-center gap-2">
                <label htmlFor="quote-discount-pct" className="text-[#A8A29E]">
                  Sconto % (max {QUOTE_CONFIG.maxDiscountPct}%):
                </label>
                <input
                  id="quote-discount-pct"
                  type="number"
                  min={0}
                  max={QUOTE_CONFIG.maxDiscountPct}
                  step={0.5}
                  value={discountInput}
                  onChange={(e) => setDiscountInput(e.target.value)}
                  className="w-20 rounded-lg border border-[#292524] bg-[#0C0A09] px-2.5 py-1.5 font-mono text-right text-[#FAFAF9]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {groupedItems.map((group) => (
                <div
                  key={group.slug}
                  className="rounded-lg border border-[#292524] bg-[#0C0A09] p-3 space-y-2"
                >
                  <p className="font-semibold text-[#2DD4BF] text-[11px] uppercase tracking-wide">
                    {group.title}
                  </p>
                  <div className="space-y-1.5">
                    {group.items.map((item) => {
                      const checked = selectedIds.includes(item.id);
                      return (
                        <label
                          key={item.id}
                          className={`flex items-start justify-between gap-2 rounded-md border px-2.5 py-2 cursor-pointer transition-colors ${
                            checked
                              ? 'border-[#2DD4BF]/60 bg-[#1C1917]'
                              : 'border-[#292524]/70 hover:border-[#292524]'
                          }`}
                        >
                          <span className="flex items-start gap-2 min-w-0">
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggleItem(item.id)}
                              className="mt-0.5 accent-[#2DD4BF] shrink-0"
                            />
                            <span className="text-[#FAFAF9] leading-snug">
                              {item.label}
                              <span className="block text-[10px] text-[#A8A29E]">
                                {item.type === 'one_off' ? 'Una tantum' : 'Canone mensile'}
                              </span>
                            </span>
                          </span>
                          <span
                            className={`font-mono text-[11px] shrink-0 whitespace-nowrap ${
                              item.price === null ? 'text-[#FBBF24]' : 'text-[#FAFAF9]'
                            }`}
                          >
                            {item.price === null
                              ? 'su richiesta'
                              : `${formatChf(item.price)}${item.type === 'monthly' ? '/m' : ''}`}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Riepilogo Live */}
        <aside className="lg:col-span-4 rounded-xl border border-[#292524] bg-[#1C1917] p-5 space-y-4 text-xs">
          <div className="flex items-center gap-2 border-b border-[#292524] pb-3">
            <FileText className="h-4 w-4 text-[#2DD4BF]" aria-hidden="true" />
            <h3 className="font-display text-base font-semibold text-[#FAFAF9]">
              Riepilogo Live
            </h3>
          </div>

          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-[#A8A29E]">
              <span>Totale una tantum</span>
              <span className="font-mono tabular-nums text-sm font-semibold text-[#FAFAF9]">
                {formatChf(summary.totalOneOff)}
              </span>
            </div>
            {parsedDiscount > 0 && summary.oneOffRaw > 0 && (
              <div className="flex items-center justify-between text-[11px] text-[#A8A29E]">
                <span>Sconto applicato ({parsedDiscount}% su una tantum)</span>
                <span className="font-mono tabular-nums text-[#2DD4BF]">
                  −{formatChf(round2(summary.oneOffRaw - summary.totalOneOff))}
                </span>
              </div>
            )}
            <div className="flex items-center justify-between text-[#A8A29E]">
              <span>Canone mensile</span>
              <span className="font-mono tabular-nums text-sm font-semibold text-[#FAFAF9]">
                {formatChf(summary.monthlyTotal)}/mese
              </span>
            </div>

            <div className="border-t border-[#292524] pt-3 flex items-center justify-between">
              <span className="font-medium text-[#FAFAF9]">
                La tua provvigione ({formatPercent(commissionRate)})
              </span>
              <span className="font-mono tabular-nums text-base font-bold text-[#2DD4BF]">
                {formatChf(summary.agentCommission)}
              </span>
            </div>
          </div>

          {summary.hasOnRequest && (
            <div className="rounded-lg border border-[#FBBF24]/50 bg-[#0C0A09] p-3 text-[#FBBF24] flex items-start gap-2">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <p className="font-semibold">Richiede validazione Kreativalab</p>
                <p className="text-[11px] text-[#A8A29E] mt-0.5">
                  Hai selezionato una o più voci &ldquo;su richiesta&rdquo;: il preventivo verrà salvato in attesa di quotazione finale.
                </p>
              </div>
            </div>
          )}

          <p className="text-[11px] text-[#A8A29E]">
            {QUOTE_CONFIG.vatNote} · Validità offerta {QUOTE_CONFIG.validityDays} giorni.
          </p>

          <button
            type="submit"
            disabled={submitting || selectedIds.length === 0}
            className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#2DD4BF] px-4 py-2.5 font-semibold text-[#0C0A09] cursor-pointer disabled:opacity-50"
          >
            {submitting ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Plus className="h-4 w-4" aria-hidden="true" />
            )}
            <span>Genera Preventivo</span>
          </button>
        </aside>
      </form>

      {/* Lista preventivi */}
      <div className="rounded-xl border border-[#292524] bg-[#1C1917] overflow-hidden">
        <div className="px-4 py-3 border-b border-[#292524] flex items-center justify-between">
          <h3 className="font-display text-sm font-semibold text-[#FAFAF9]">
            I Miei Preventivi ({quotes.length})
          </h3>
        </div>

        {loading ? (
          <div className="p-8 flex items-center justify-center gap-2 text-xs text-[#A8A29E]">
            <Loader2 className="h-4 w-4 animate-spin text-[#2DD4BF]" aria-hidden="true" />
            <span>Caricamento preventivi...</span>
          </div>
        ) : quotes.length === 0 ? (
          <div className="p-8 text-center text-xs text-[#A8A29E]">
            Nessun preventivo generato al momento.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#292524] text-[#A8A29E]">
                  <th className="py-3 px-4 font-medium">Numero</th>
                  <th className="py-3 px-4 font-medium">Cliente</th>
                  <th className="py-3 px-4 font-medium text-right">Totale</th>
                  <th className="py-3 px-4 font-medium">Stato</th>
                  <th className="py-3 px-4 font-medium text-right">Azioni</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#292524]">
                {quotes.map((q) => {
                  const statusMeta = QUOTE_STATUS_LABELS[q.status] ?? {
                    label: q.status,
                    className: 'text-[#FAFAF9]',
                  };
                  const hasOnRequestItem = q.items.some((i) => i.price === null);
                  const isSending = sendingId === q.id;
                  return (
                    <tr key={q.id}>
                      <td className="py-3 px-4">
                        <div className="font-mono font-semibold text-[#2DD4BF]">{q.number}</div>
                        <div className="text-[11px] font-mono text-[#A8A29E]">
                          Valido fino al {q.valid_until}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-medium text-[#FAFAF9]">{q.client_name}</div>
                        <div className="text-[#A8A29E]">
                          {q.client_company || q.client_email || q.client_phone || '—'}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums">
                        <div className="text-[#FAFAF9]">
                          {formatChf(q.total_one_off)}
                          {q.total_monthly > 0 ? ` + ${formatChf(q.total_monthly)}/m` : ''}
                        </div>
                        <div className="text-[11px] text-[#A8A29E]">
                          {q.discount_pct > 0 ? `Sconto ${q.discount_pct}%` : 'Listino standard'}
                          {hasOnRequestItem ? ' · + voci su richiesta' : ''}
                        </div>
                      </td>
                      <td className={`py-3 px-4 font-medium ${statusMeta.className}`}>
                        {statusMeta.label}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleOpenPrintView(q)}
                            className="inline-flex items-center gap-1 rounded-md border border-[#292524] bg-[#0C0A09] px-2.5 py-1.5 text-xs font-medium text-[#FAFAF9] hover:border-[#2DD4BF] transition-colors cursor-pointer"
                          >
                            <Printer className="h-3.5 w-3.5 text-[#2DD4BF]" aria-hidden="true" />
                            <span>Scarica PDF</span>
                          </button>
                          {q.status === 'draft' && (
                            <button
                              type="button"
                              disabled={isSending}
                              onClick={() => void handleSendToClient(q)}
                              className="inline-flex items-center gap-1 rounded-md bg-[#2DD4BF] px-2.5 py-1.5 text-xs font-semibold text-[#0C0A09] hover:opacity-90 transition-opacity cursor-pointer disabled:opacity-50"
                            >
                              {isSending ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                              ) : (
                                <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                              )}
                              <span>Invia al cliente</span>
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Vista Stampabile PDF (senza provvigione) */}
      {printQuote &&
        createPortal(
          <div className="quote-print-portal fixed inset-0 z-50 bg-black/80 overflow-y-auto p-4 sm:p-8">
            <style>{`
              @page {
                size: A4;
                margin: 14mm;
              }
              @media print {
                html, body {
                  background: #ffffff !important;
                  background-image: none !important;
                  color: #141210 !important;
                  height: auto !important;
                  overflow: visible !important;
                }
                body > *:not(.quote-print-portal) {
                  display: none !important;
                }
                .quote-print-portal {
                  position: static !important;
                  inset: auto !important;
                  padding: 0 !important;
                  background: #ffffff !important;
                  overflow: visible !important;
                }
                .quote-print-no-print {
                  display: none !important;
                }
                .quote-print-sheet {
                  box-shadow: none !important;
                  border: none !important;
                  max-width: none !important;
                  padding: 0 !important;
                }
              }
            `}</style>

            <div className="quote-print-no-print mx-auto max-w-3xl mb-4 flex items-center justify-between gap-3">
              <p className="text-xs text-[#FAFAF9]">
                Anteprima stampabile preventivo <span className="font-mono text-[#2DD4BF]">{printQuote.number}</span>
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#2DD4BF] px-3.5 py-2 text-xs font-semibold text-[#0C0A09] cursor-pointer"
                >
                  <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Stampa / Salva PDF</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPrintQuote(null)}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#292524] bg-[#1C1917] px-3 py-2 text-xs text-[#FAFAF9] cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Chiudi</span>
                </button>
              </div>
            </div>

            <article className="quote-print-sheet mx-auto max-w-3xl rounded-xl border border-[#E5E2DC] bg-white text-[#141210] p-8 sm:p-10 shadow-xl space-y-6">
              {/* Header Brand + Quote Metadata */}
              <header className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b-2 border-[#0F766E] pb-5">
                <div className="flex items-center gap-3">
                  <img
                    src="/logo.webp"
                    alt="Kreativalab"
                    width={48}
                    height={48}
                    className="h-12 w-12 rounded-lg object-cover border border-[#E5E2DC]"
                  />
                  <div>
                    <h1 className="font-display text-2xl font-bold tracking-tight text-[#141210]">
                      Kreativalab
                    </h1>
                    <p className="text-xs text-[#57534E]">
                      Lugano, Canton Ticino (CH) · www.kreativalab.ch · contatto@kreativalab.ch
                    </p>
                  </div>
                </div>

                <div className="text-left sm:text-right text-xs space-y-1">
                  <p className="font-mono text-base font-bold text-[#0F766E]">
                    Preventivo {printQuote.number}
                  </p>
                  <p className="text-[#57534E]">
                    Data: <span className="font-mono text-[#141210]">{printQuote.created_at.slice(0, 10)}</span>
                  </p>
                  <p className="text-[#57534E]">
                    Validità: <span className="font-mono text-[#141210]">fino al {printQuote.valid_until}</span>
                  </p>
                </div>
              </header>

              {/* Client Block */}
              <section className="rounded-lg bg-[#F8F7F4] border border-[#E5E2DC] p-4 text-xs space-y-1">
                <p className="text-[11px] uppercase tracking-wider font-semibold text-[#57534E]">
                  Destinatario Preventivo
                </p>
                <p className="text-sm font-semibold text-[#141210]">
                  {printQuote.client_name}
                  {printQuote.client_company ? ` — ${printQuote.client_company}` : ''}
                </p>
                <p className="text-[#57534E]">
                  {[printQuote.client_email, printQuote.client_phone].filter(Boolean).join(' · ') || '—'}
                </p>
              </section>

              {/* Items Table */}
              <section>
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b-2 border-[#E5E2DC] text-[#57534E]">
                      <th className="py-2.5 pr-4 font-semibold">Descrizione Servizio</th>
                      <th className="py-2.5 px-4 font-semibold">Tipologia</th>
                      <th className="py-2.5 pl-4 font-semibold text-right">Importo</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5E2DC]">
                    {printQuote.items.map((item) => (
                      <tr key={item.id}>
                        <td className="py-3 pr-4 font-medium text-[#141210]">{item.label}</td>
                        <td className="py-3 px-4 text-[#57534E]">
                          {item.type === 'one_off' ? 'Una tantum' : 'Canone mensile'}
                        </td>
                        <td className="py-3 pl-4 text-right font-mono tabular-nums text-[#141210] whitespace-nowrap">
                          {item.price === null
                            ? 'su richiesta'
                            : `${formatChf(item.price)}${item.type === 'monthly' ? '/mese' : ''}`}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </section>

              {/* Totals Block (Never shows commission) */}
              <section className="border-t-2 border-[#E5E2DC] pt-4 flex flex-col items-end space-y-2 text-xs">
                {printQuote.discount_pct > 0 && (
                  <div className="w-full sm:w-80 flex items-center justify-between text-[#0F766E]">
                    <span>Sconto ({printQuote.discount_pct}% su una tantum)</span>
                    <span className="font-mono tabular-nums">
                      −{formatChf(round2(printOneOffSubtotal - printQuote.total_one_off))}
                    </span>
                  </div>
                )}
                <div className="w-full sm:w-80 flex items-center justify-between text-sm font-semibold text-[#141210]">
                  <span>Totale una tantum</span>
                  <span className="font-mono tabular-nums">{formatChf(printQuote.total_one_off)}</span>
                </div>
                <div className="w-full sm:w-80 flex items-center justify-between text-sm font-semibold text-[#141210]">
                  <span>Canone mensile</span>
                  <span className="font-mono tabular-nums">{formatChf(printQuote.total_monthly)}/mese</span>
                </div>
                <p className="w-full sm:w-80 text-right text-[11px] text-[#57534E] pt-1">
                  {QUOTE_CONFIG.vatNote} · Offerta valida fino al {printQuote.valid_until}
                </p>
              </section>

              {/* Condizioni di pagamento (solo se total_one_off > 0, senza provvigione) */}
              {printQuote.total_one_off > 0 && (
                <section className="rounded-lg bg-[#F8F7F4] border border-[#E5E2DC] p-4 text-xs space-y-2.5">
                  <p className="text-[11px] uppercase tracking-wider font-semibold text-[#57534E]">
                    Condizioni di pagamento
                  </p>
                  <div className="divide-y divide-[#E5E2DC]">
                    {printPaymentSchedule.map((row, index) => (
                      <div
                        key={`${row.pct}-${index}`}
                        className="py-1.5 first:pt-0 last:pb-0 flex items-center justify-between gap-4"
                      >
                        <div className="flex items-center gap-2 text-[#141210]">
                          <span className="font-mono font-semibold text-[#0F766E] w-10 shrink-0">
                            {row.pct}%
                          </span>
                          <span>{row.label}</span>
                        </div>
                        <span className="font-mono tabular-nums font-medium text-[#141210] whitespace-nowrap">
                          {formatChf(row.amount)}
                        </span>
                      </div>
                    ))}
                  </div>
                  <p className="text-[11px] text-[#57534E] pt-1 border-t border-[#E5E2DC]">
                    {QUOTE_CONFIG.paymentNote}
                  </p>
                </section>
              )}
            </article>
          </div>,
          document.body
        )}
    </section>
  );
}
