import { ArrowRight, BookOpen, Globe, Layers, MapPin, ShieldCheck } from 'lucide-react';
import { Language } from '../types/showcase';
import { TRANSLATIONS } from '../data/translations';
import { BUSINESS_INFO } from '../data/business';
import { TICINO_CITIES } from '../data/services';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { SocialShareButtons } from '../components/SocialShareButtons';

interface AboutViewProps {
  lang: Language;
  onNavigate: (path: string) => void;
}

export function AboutView({ lang, onNavigate }: AboutViewProps) {
  const t = TRANSLATIONS[lang];

  return (
    <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 py-12 lg:py-16 space-y-16">
      <Breadcrumbs
        items={[
          { label: t.seoUi.homeLabel, path: '/' },
          { label: t.nav.about },
        ]}
        onNavigate={onNavigate}
      />

      <header className="max-w-3xl space-y-4">
        <p className="text-sm font-medium text-[#0F766E] dark:text-[#2DD4BF]">
          {BUSINESS_INFO.brandName} · {BUSINESS_INFO.address.locality}
        </p>
        <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#141210] dark:text-[#FAFAF9]">
          {t.about.title}
        </h1>
        <p className="text-lg text-[#57534E] dark:text-[#A8A29E] leading-relaxed">
          {t.about.subtitle}
        </p>
      </header>

      {/* Group Story */}
      <section className="rounded-2xl border border-[#E5E2DC] dark:border-[#292524] bg-white dark:bg-[#1C1917] p-6 sm:p-10 space-y-5 shadow-sm dark:shadow-none">
        <h2 className="font-display text-2xl font-bold text-[#141210] dark:text-[#FAFAF9]">
          {t.about.groupStoryTitle}
        </h2>
        <p className="text-base text-[#57534E] dark:text-[#A8A29E] leading-relaxed max-w-4xl">
          {t.about.groupStoryBody}
        </p>
        <div className="pt-4 border-t border-[#E5E2DC] dark:border-[#292524] flex flex-wrap items-center justify-between gap-4 text-xs font-mono text-[#57534E] dark:text-[#A8A29E]">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <span>{BUSINESS_INFO.brandName}</span>
            <span>{BUSINESS_INFO.address.locality}</span>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-[#0F766E] dark:text-[#2DD4BF]" aria-hidden="true" />
              <time dateTime="2026-12-14">14.12.2026</time>
            </span>
          </div>
          <SocialShareButtons lang={lang} />
        </div>
      </section>

      {/* Team Leadership (E-E-A-T) */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#141210] dark:text-[#FAFAF9]">
              {t.eeat.teamTitle}
            </h2>
            <p className="mt-1 text-sm text-[#57534E] dark:text-[#A8A29E]">
              {t.eeat.sectionSubtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('/editorial-policy')}
            className="inline-flex w-fit items-center gap-1.5 rounded-full border border-[#0F766E]/35 dark:border-[#2DD4BF]/40 bg-[#0F766E]/10 dark:bg-[#2DD4BF]/10 px-4 py-2 text-xs font-semibold text-[#0F766E] dark:text-[#2DD4BF] hover:bg-[#0F766E]/15 dark:hover:bg-[#2DD4BF]/20 transition-colors cursor-pointer whitespace-nowrap min-h-[38px]"
          >
            <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.eeat.editorialPolicyCta}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {t.eeat.members.map((member) => (
            <div
              key={member.name}
              className="rounded-2xl border border-[#E5E2DC] dark:border-[#292524] bg-white dark:bg-[#1C1917] p-6 space-y-3 shadow-sm dark:shadow-none"
            >
              <div>
                <h3 className="font-display text-xl font-bold text-[#141210] dark:text-[#FAFAF9]">
                  {member.name}
                </h3>
                <p className="text-xs font-semibold text-[#0F766E] dark:text-[#2DD4BF]">
                  {member.role}
                </p>
                <p className="font-mono text-xs text-[#57534E] dark:text-[#A8A29E] mt-0.5">
                  {member.location}
                </p>
              </div>
              <p className="text-sm text-[#57534E] dark:text-[#A8A29E] leading-relaxed">
                {member.bio}
              </p>
              <div className="pt-3 border-t border-[#E5E2DC] dark:border-[#292524] font-mono text-xs text-[#141210] dark:text-[#FAFAF9]">
                {member.expertise}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Dual Engine: Studio & Agency */}
      <section className="space-y-6">
        <h2 className="font-display text-2xl font-bold text-[#141210] dark:text-[#FAFAF9]">
          {t.about.brandsTitle}
        </h2>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-2xl border border-[#0F766E]/30 dark:border-[#2DD4BF]/30 bg-white dark:bg-[#1C1917] p-6 sm:p-8 space-y-4 shadow-sm dark:shadow-none">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0F766E]/10 dark:bg-[#2DD4BF]/15 text-[#0F766E] dark:text-[#2DD4BF]">
                <Layers className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="font-display text-xl font-semibold text-[#141210] dark:text-[#FAFAF9]">
                {t.about.kreativalabTitle}
              </h3>
            </div>
            <p className="text-sm sm:text-base text-[#57534E] dark:text-[#A8A29E] leading-relaxed">
              {t.about.kreativalabDesc}
            </p>
            <button
              type="button"
              onClick={() => onNavigate('/prodotti')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F766E] dark:text-[#2DD4BF] hover:underline underline-offset-4 cursor-pointer"
            >
              <span>{t.dualEngine.saasCta}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="rounded-2xl border border-[#B45309]/30 dark:border-[#FBBF24]/30 bg-white dark:bg-[#1C1917] p-6 sm:p-8 space-y-4 shadow-sm dark:shadow-none">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FBBF24]/15 text-[#B45309] dark:text-[#FBBF24]">
                <Globe className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="font-display text-xl font-semibold text-[#141210] dark:text-[#FAFAF9]">
                {t.about.sitiTicinoTitle}
              </h3>
            </div>
            <p className="text-sm sm:text-base text-[#57534E] dark:text-[#A8A29E] leading-relaxed">
              {t.about.sitiTicinoDesc}
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onNavigate('/lavori')}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#B45309] dark:text-[#FBBF24] hover:underline underline-offset-4 cursor-pointer"
              >
                <span>{t.dualEngine.agencyCta}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <a
                href="https://sititicino.ch"
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-mono text-[#57534E] hover:text-[#141210] dark:text-[#A8A29E] dark:hover:text-[#FAFAF9]"
              >
                sititicino.ch ↗
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Core Web Vitals & Engineering Standards */}
      <section className="space-y-6">
        <h2 className="font-display text-2xl font-bold text-[#141210] dark:text-[#FAFAF9]">
          {t.about.standardsTitle}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {t.about.standards.map((st) => (
            <div
              key={st.target}
              className="rounded-2xl border border-[#E5E2DC] dark:border-[#292524] bg-white dark:bg-[#1C1917] p-6 space-y-2 shadow-sm dark:shadow-none"
            >
              <div className="font-mono text-2xl font-bold tabular-nums text-[#0F766E] dark:text-[#2DD4BF]">
                {st.metric}
              </div>
              <div className="font-display text-base font-semibold text-[#141210] dark:text-[#FAFAF9]">
                {st.target}
              </div>
              <p className="text-xs text-[#57534E] dark:text-[#A8A29E] leading-relaxed">
                {st.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Ticino District Hubs */}
      <section className="space-y-4">
        <h2 className="font-display text-xl font-bold text-[#141210] dark:text-[#FAFAF9]">
          {t.socialProof.zonesLabel}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {TICINO_CITIES.map((city) => (
            <button
              key={city.slug}
              type="button"
              onClick={() => onNavigate(`/servizi/${city.slug}`)}
              className="rounded-2xl border border-[#E5E2DC] dark:border-[#292524] bg-white dark:bg-[#1C1917] p-5 text-left hover:border-[#0F766E]/50 dark:hover:border-[#2DD4BF]/50 transition-colors cursor-pointer space-y-1.5 shadow-sm dark:shadow-none"
            >
              <div className="flex items-center justify-between text-sm font-semibold text-[#141210] dark:text-[#FAFAF9]">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-[#0F766E] dark:text-[#2DD4BF]" aria-hidden="true" />
                  {city.name}
                </span>
                <ArrowRight className="h-3.5 w-3.5 text-[#57534E] dark:text-[#A8A29E]" aria-hidden="true" />
              </div>
              <p className="text-xs text-[#57534E] dark:text-[#A8A29E]">{city.districtsAndHubs[lang]}</p>
            </button>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="rounded-2xl border border-[#E5E2DC] dark:border-[#292524] bg-white dark:bg-[#1C1917] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6 shadow-sm dark:shadow-none">
        <h2 className="font-display text-xl sm:text-2xl font-bold text-[#141210] dark:text-[#FAFAF9]">
          {t.about.ctaTitle}
        </h2>
        <button
          type="button"
          onClick={() => onNavigate('/contatti')}
          className="inline-flex items-center gap-2 rounded-full bg-[#2DD4BF] px-6 py-3 text-sm font-semibold text-[#0C0A09] hover:opacity-90 transition-opacity shrink-0 cursor-pointer min-h-[44px]"
        >
          <span>{t.about.ctaButton}</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </section>
    </div>
  );
}
