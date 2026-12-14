import { Language } from '../types/showcase';
import { LocalPage, LocalPageSection, LocalPageFaq } from '../data/localPages';
import { TRANSLATIONS } from '../data/translations';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { ArrowRight, Calendar, CheckCircle2, MapPin, Sparkles } from 'lucide-react';

interface LocalLandingViewProps {
  lang: Language;
  page: LocalPage;
  onNavigate: (path: string) => void;
  onOpenCal?: () => void;
}

export function LocalLandingView({ lang, page, onNavigate, onOpenCal }: LocalLandingViewProps) {
  const t = TRANSLATIONS[lang];

  return (
    <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 py-10 lg:py-16 space-y-12">
      <Breadcrumbs
        items={[
          { label: t.seoUi.homeLabel, path: '/' },
          { label: t.nav.services, path: '/servizi' },
          { label: page.h1 },
        ]}
        onNavigate={onNavigate}
      />

      <header className="max-w-4xl space-y-4">
        <div className="inline-flex items-center gap-2 rounded-full border border-[#0F766E]/30 bg-[#0F766E]/10 px-3.5 py-1 text-xs font-mono font-medium text-[#0F766E] dark:border-[#2DD4BF]/35 dark:bg-[#2DD4BF]/10 dark:text-[#2DD4BF]">
          <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{page.city}</span>
          <span>·</span>
          <span>{page.service}</span>
        </div>
        <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#141210] dark:text-[#FAFAF9]">
          {page.h1}
        </h1>
        {page.intro && (
          <p className="text-lg sm:text-xl text-[#57534E] dark:text-[#A8A29E] leading-relaxed">
            {page.intro}
          </p>
        )}
        <div className="flex flex-wrap items-center gap-4 pt-4">
          <button
            type="button"
            onClick={() => onNavigate('/contatti')}
            className="inline-flex items-center gap-2 rounded-full bg-[#141210] text-[#FAFAF9] dark:bg-[#FAFAF9] dark:text-[#0C0A09] px-6 py-3 text-sm font-semibold hover:opacity-90 transition-opacity cursor-pointer"
          >
            <span>Richiedi Preventivo</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
          {onOpenCal ? (
            <button
              type="button"
              onClick={onOpenCal}
              className="inline-flex items-center gap-2 rounded-full border border-[#E5E2DC] bg-white text-[#141210] dark:border-[#292524] dark:bg-[#1C1917] dark:text-[#FAFAF9] px-6 py-3 text-sm font-semibold hover:border-[#0F766E] dark:hover:border-[#2DD4BF] transition-colors cursor-pointer"
            >
              <Calendar className="h-4 w-4 text-[#0F766E] dark:text-[#2DD4BF]" aria-hidden="true" />
              <span>Prenota Call (Cal.com)</span>
            </button>
          ) : (
            <a
              href="https://cal.com/kreativalab/call-20-minuti"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-[#E5E2DC] bg-white text-[#141210] dark:border-[#292524] dark:bg-[#1C1917] dark:text-[#FAFAF9] px-6 py-3 text-sm font-semibold hover:border-[#0F766E] dark:hover:border-[#2DD4BF] transition-colors"
            >
              <Calendar className="h-4 w-4 text-[#0F766E] dark:text-[#2DD4BF]" aria-hidden="true" />
              <span>Prenota Call (Cal.com)</span>
            </a>
          )}
        </div>
      </header>

      {/* Sections */}
      {page.sections && page.sections.length > 0 && (
        <div className="space-y-10 max-w-4xl">
          {page.sections.map((sec: LocalPageSection, idx: number) => (
            <section key={idx} className="space-y-3 rounded-2xl border border-[#E5E2DC] dark:border-[#292524] bg-white dark:bg-[#1C1917] p-6 sm:p-8 shadow-sm dark:shadow-none">
              <h2 className="font-display text-xl sm:text-2xl font-bold text-[#141210] dark:text-[#FAFAF9]">
                {sec.h2}
              </h2>
              {sec.paragraphs.map((p: string, pIdx: number) => (
                <p key={pIdx} className="text-[#57534E] dark:text-[#A8A29E] leading-relaxed">
                  {p}
                </p>
              ))}
            </section>
          ))}
        </div>
      )}

      {/* Areas & Sectors */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl">
        {page.areas && page.areas.length > 0 && (
          <div className="rounded-2xl border border-[#E5E2DC] dark:border-[#292524] bg-white dark:bg-[#1C1917] p-6 space-y-4 shadow-sm dark:shadow-none">
            <h3 className="font-display text-base font-semibold text-[#141210] dark:text-[#FAFAF9] flex items-center gap-2">
              <MapPin className="h-4 w-4 text-[#0F766E] dark:text-[#2DD4BF]" aria-hidden="true" />
              <span>Zone Servite</span>
            </h3>
            <ul className="flex flex-wrap gap-2">
              {page.areas.map((area: string, aIdx: number) => (
                <li key={aIdx} className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E2DC] bg-[#F3F1EC] dark:border-[#292524] dark:bg-[#0C0A09] px-3 py-1 text-xs font-mono text-[#57534E] dark:text-[#A8A29E]">
                  <CheckCircle2 className="h-3 w-3 text-[#0F766E] dark:text-[#2DD4BF]" aria-hidden="true" />
                  <span>{area}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {page.sectors && page.sectors.length > 0 && (
          <div className="rounded-2xl border border-[#E5E2DC] dark:border-[#292524] bg-white dark:bg-[#1C1917] p-6 space-y-4 shadow-sm dark:shadow-none">
            <h3 className="font-display text-base font-semibold text-[#141210] dark:text-[#FAFAF9] flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[#0F766E] dark:text-[#2DD4BF]" aria-hidden="true" />
              <span>Settori di Intervento</span>
            </h3>
            <ul className="flex flex-wrap gap-2">
              {page.sectors.map((sector: string, sIdx: number) => (
                <li key={sIdx} className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E2DC] bg-[#F3F1EC] dark:border-[#292524] dark:bg-[#0C0A09] px-3 py-1 text-xs font-mono text-[#57534E] dark:text-[#A8A29E]">
                  <CheckCircle2 className="h-3 w-3 text-[#0F766E] dark:text-[#2DD4BF]" aria-hidden="true" />
                  <span>{sector}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* FAQs */}
      {page.faqs && page.faqs.length > 0 && (
        <div className="max-w-4xl space-y-6">
          <h2 className="font-display text-2xl font-bold text-[#141210] dark:text-[#FAFAF9]">
            Domande Frequenti
          </h2>
          <div className="space-y-4">
            {page.faqs.map((faq: LocalPageFaq, fIdx: number) => (
              <div key={fIdx} className="rounded-2xl border border-[#E5E2DC] dark:border-[#292524] bg-white dark:bg-[#1C1917] p-6 space-y-2 shadow-sm dark:shadow-none">
                <h3 className="font-display text-base font-semibold text-[#141210] dark:text-[#FAFAF9]">
                  {faq.q}
                </h3>
                <p className="text-sm text-[#57534E] dark:text-[#A8A29E] leading-relaxed">
                  {faq.a}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Related links */}
      {page.related && page.related.length > 0 && (
        <div className="max-w-4xl space-y-4 pt-6 border-t border-[#E5E2DC] dark:border-[#292524]">
          <h3 className="font-display text-sm font-semibold text-[#141210] dark:text-[#FAFAF9]">
            Link Correlati
          </h3>
          <ul className="flex flex-wrap gap-3">
            {page.related.map((relUrl: string, rIdx: number) => {
              const readableLabel =
                relUrl === '/'
                  ? t.seoUi.homeLabel
                  : relUrl
                      .replace(/^\/servizi\//, '')
                      .replace(/^\//, '')
                      .replace(/-/g, ' ');
              return (
                <li key={rIdx}>
                  <a
                    href={relUrl}
                    onClick={(e) => {
                      if (relUrl.startsWith('/')) {
                        e.preventDefault();
                        onNavigate(relUrl);
                      }
                    }}
                    className="text-xs font-mono capitalize text-[#0F766E] dark:text-[#2DD4BF] hover:underline underline-offset-4"
                  >
                    {readableLabel} ↗
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
