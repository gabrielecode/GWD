import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  Briefcase,
  Calendar,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Globe,
  Layers,
  MapPin,
  Play,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  TrendingUp,
  Users,
} from 'lucide-react';
import {
  Language,
  ProjectFilter,
  TicinoCitySlug,
} from '../types/showcase';
import { TRANSLATIONS } from '../data/translations';
import { PROJECTS } from '../data/projects';
import { CLIENT_LOGOS, SERVICES, TESTIMONIALS, TICINO_CITIES } from '../data/services';
import { ProjectCard } from '../components/ProjectCard';
import { StatusBadge } from '../components/StatusBadge';
import { DevicePreview } from '../components/DevicePreview';
import { ContactForm } from '../components/ContactForm';
import {
  ServiceCardKind,
  ServicePreviewThumbnail,
} from '../components/VisualThumbnails';
import { FeaturedProductsCarousel } from '../components/FeaturedProductsCarousel';
import { SitiTicinoAppsSection } from '../components/SitiTicinoAppsSection';
import { ProjectCardSkeleton } from '../components/ProjectCardSkeleton';
import { ServiceFaqSection } from '../components/ServiceFaqSection';
import { SocialShareButtons } from '../components/SocialShareButtons';
import { getHeroStudioStats } from '../utils/studioStats';

interface HomeViewProps {
  lang: Language;
  activeFilter: ProjectFilter;
  onFilterChange: (filter: ProjectFilter) => void;
  onNavigate: (path: string, city?: TicinoCitySlug) => void;
}

const ITEMS_PER_PAGE = 6;

export function HomeView({
  lang,
  activeFilter,
  onFilterChange,
  onNavigate,
}: HomeViewProps) {
  const t = TRANSLATIONS[lang];
  const heroStats = getHeroStudioStats(lang);
  const [selectedCaseSlug, setSelectedCaseSlug] = useState<string>('reverse-editing');
  const [searchQuery, setSearchQuery] = useState('');
  const [projectsPage, setProjectsPage] = useState(1);
  const [showAllProjects, setShowAllProjects] = useState(false);
  const [isGridLoading, setIsGridLoading] = useState(false);
  const isFirstFilterRun = useRef(true);

  useEffect(() => {
    setProjectsPage(1);
    setShowAllProjects(false);
    if (isFirstFilterRun.current) {
      isFirstFilterRun.current = false;
      setIsGridLoading(true);
      const initialTimer = window.setTimeout(() => setIsGridLoading(false), 260);
      return () => window.clearTimeout(initialTimer);
    }
    setIsGridLoading(true);
    const filterTimer = window.setTimeout(() => setIsGridLoading(false), 200);
    return () => window.clearTimeout(filterTimer);
  }, [activeFilter, searchQuery]);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredProjects = PROJECTS.filter((p) => {
    const matchesEngine = activeFilter === 'all' || p.engine === activeFilter;
    if (!matchesEngine) return false;
    if (!normalizedQuery) return true;
    return (
      p.name.toLowerCase().includes(normalizedQuery) ||
      p.sector[lang].toLowerCase().includes(normalizedQuery) ||
      p.shortDescription[lang].toLowerCase().includes(normalizedQuery)
    );
  });

  const totalProjectPages = Math.max(1, Math.ceil(filteredProjects.length / ITEMS_PER_PAGE));
  const safeProjectsPage = Math.min(projectsPage, totalProjectPages);
  const visibleProjects = showAllProjects
    ? filteredProjects
    : filteredProjects.slice(
        (safeProjectsPage - 1) * ITEMS_PER_PAGE,
        safeProjectsPage * ITEMS_PER_PAGE
      );

  const showcaseCases = PROJECTS.filter((p) =>
    ['reverse-editing', 'speedyjob', 'il-vicolo-lugano', 'aurora-ai'].includes(
      p.slug
    )
  );
  const activeCase =
    showcaseCases.find((c) => c.slug === selectedCaseSlug) || showcaseCases[0];


  const heroTitleParts = t.hero.title.split('&');
  const heroTitleStart = heroTitleParts[0]?.trim() || 'Digital Venture Studio';
  const heroTitleAccent = heroTitleParts[1] ? `& ${heroTitleParts[1].trim()}` : '';

  const bentoPillars: {
    kind: ServiceCardKind;
    title: string;
    desc: string;
    path: string;
  }[] = [
    {
      kind: 'saas',
      title: t.dualEngine.saasTitle,
      desc: t.dualEngine.saasPoints[0],
      path: '/prodotti',
    },
    {
      kind: 'siti-web',
      title: SERVICES[0].shortTitle[lang],
      desc: SERVICES[0].subtitle[lang],
      path: '/servizi/siti-web',
    },
    {
      kind: 'seo-locale',
      title: SERVICES[2].shortTitle[lang],
      desc: SERVICES[2].subtitle[lang],
      path: '/servizi/seo-locale',
    },
    {
      kind: 'agenti-ai',
      title: SERVICES[3].shortTitle[lang],
      desc: SERVICES[3].subtitle[lang],
      path: '/servizi/agenti-ai-vocali',
    },
  ];

  const metricIcons = [Layers, Globe, Sparkles, TrendingUp];

  return (
    <div className="space-y-20 lg:space-y-24 pb-20">
      {/* BLOCK 1: ATMOSPHERIC HERO + FLOATING SEARCH/FILTER BAR */}
      <section className="pt-8 lg:pt-12">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="relative rounded-3xl border border-[#E5E2DC] dark:border-[#292524] bg-gradient-to-br from-white via-[#FBFBF9] to-[#F3F1EC] dark:from-[#1C1917] dark:via-[#121110] dark:to-[#0C0A09] p-6 sm:p-8 lg:p-10 shadow-xl dark:shadow-2xl">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
              <div className="lg:col-span-5 flex flex-col justify-center">
                <div className="inline-flex w-fit items-center rounded-full border border-[#E5E2DC] dark:border-[#292524] bg-[#F3F1EC] dark:bg-[#0C0A09] px-3.5 py-1.5 text-xs font-medium text-[#0F766E] dark:text-[#2DD4BF] mb-5">
                  {t.hero.eyebrow}
                </div>

                <h1 className="font-display text-4xl sm:text-5xl lg:text-[50px] font-bold tracking-tight text-[#141210] dark:text-[#FAFAF9] leading-[1.06]">
                  <span>{heroTitleStart} </span>
                  {heroTitleAccent && (
                    <span className="bg-gradient-to-r from-[#0F766E] to-[#D97706] dark:from-[#2DD4BF] dark:to-[#FBBF24] bg-clip-text text-transparent">
                      {heroTitleAccent}
                    </span>
                  )}
                </h1>

                <p className="mt-5 text-base sm:text-lg text-[#57534E] dark:text-[#A8A29E] leading-relaxed max-w-xl">
                  {t.hero.subtitle}
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-3.5">
                  <a
                    href="https://cal.com/kreativalab/call-20-minuti"
                    target="_blank"
                    rel="noopener"
                    className="inline-flex items-center gap-2 rounded-full bg-[#2DD4BF] px-5 py-3 text-sm font-semibold text-[#0C0A09] hover:opacity-90 transition-opacity cursor-pointer min-h-[44px] whitespace-nowrap shadow-lg"
                  >
                    <span>{t.hero.ctaPrimary}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </a>

                  <a
                    href={lang === 'it' ? '/contatti' : `/contatti?lang=${lang}`}
                    onClick={(e) => {
                      if (
                        e.metaKey ||
                        e.ctrlKey ||
                        e.shiftKey ||
                        e.altKey ||
                        e.button !== 0
                      ) {
                        return;
                      }
                      e.preventDefault();
                      onNavigate('/contatti');
                    }}
                    className="inline-flex items-center gap-2.5 rounded-full border border-[#E5E2DC] dark:border-[#292524] bg-white dark:bg-[#0C0A09] pr-5 pl-2.5 py-2 text-sm font-medium text-[#141210] dark:text-[#FAFAF9] hover:border-[#D97706] dark:hover:border-[#FBBF24] transition-colors cursor-pointer min-h-[44px] whitespace-nowrap"
                  >
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#FBBF24]/20 dark:bg-[#FBBF24]/15 text-[#B45309] dark:text-[#FBBF24]">
                      <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                    </span>
                    <span>{t.hero.ctaSecondary}</span>
                  </a>
                </div>
              </div>

              <div className="lg:col-span-7">
                <div className="relative h-full min-h-[260px] sm:min-h-[340px] lg:min-h-[400px] w-full overflow-hidden rounded-2xl border border-[#E5E2DC] dark:border-[#292524] bg-[#0C0A09] shadow-2xl">
                  <img
                    src="/assets/aistudio/hero-ecosystem.webp"
                    srcSet="/assets/aistudio/hero-ecosystem-640.webp 640w, /assets/aistudio/hero-ecosystem.webp 1376w"
                    sizes="(max-width: 1024px) 100vw, 720px"
                    alt={t.seoUi.heroImageAlt}
                    width={1376}
                    height={768}
                    loading="eager"
                    fetchPriority="high"
                    decoding="async"
                    className="h-full w-full object-cover object-[48%_56%] scale-[1.15] select-none"
                  />

                  {/* Edge-blending vignette to integrate cleanly with dark charcoal surface and trim baked screenshot borders */}
                  <div
                    className="pointer-events-none absolute inset-0"
                    style={{
                      background:
                        'linear-gradient(180deg, rgba(12, 10, 9, 0.55) 0%, transparent 18%, transparent 74%, rgba(12, 10, 9, 0.92) 100%), linear-gradient(90deg, rgba(12, 10, 9, 0.65) 0%, transparent 16%, transparent 88%, rgba(12, 10, 9, 0.6) 100%)',
                    }}
                    aria-hidden="true"
                  />

                  <div className="absolute bottom-3.5 left-3.5 right-3.5 z-20 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#292524] bg-[#0C0A09]/85 px-4 py-2.5 backdrop-blur-md">
                    <div className="flex items-center gap-2.5 text-xs">
                      <span className="h-2 w-2 rounded-full bg-[#22C55E]" aria-hidden="true" />
                      <span className="font-medium text-[#FAFAF9]">kreativalab</span>
                    </div>
                    <span className="font-mono text-[11px] text-[#A8A29E]">
                      6 SaaS · 10 Client Works · 4 Lingue
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Data-Driven Hero Credibility Stats Bar */}
            <div
              aria-label="kreativalab Metrics"
              className="mt-7 pt-6 border-t border-[#E5E2DC] dark:border-[#292524]/80 grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4"
            >
              <div className="rounded-2xl border border-[#E5E2DC] dark:border-[#292524] bg-white/90 dark:bg-[#0C0A09]/75 px-4 py-3.5 flex items-center gap-3.5 transition-colors hover:border-[#0F766E]/40 dark:hover:border-[#2DD4BF]/40">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#0F766E]/25 dark:border-[#2DD4BF]/25 bg-[#0F766E]/10 dark:bg-[#2DD4BF]/10 text-[#0F766E] dark:text-[#2DD4BF] shrink-0">
                  <Users className="h-5 w-5" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-baseline gap-2">
                    <span className="font-mono text-2xl sm:text-[26px] font-bold tabular-nums text-[#141210] dark:text-[#FAFAF9] leading-none">
                      {heroStats.activeSaasUsersFormatted}
                    </span>
                    <span className="text-xs font-semibold text-[#0F766E] dark:text-[#2DD4BF] truncate">
                      {t.hero.statsBar.activeUsersLabel}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[#57534E] dark:text-[#A8A29E] truncate">
                    {t.hero.statsBar.activeUsersSub.replace(
                      '{count}',
                      String(heroStats.activeSaasPlatformsCount)
                    )}
                  </p>
                </div>
              </div>

              <div className="rounded-2xl border border-[#E5E2DC] dark:border-[#292524] bg-white/90 dark:bg-[#0C0A09]/75 px-4 py-3.5 flex items-center gap-3.5 transition-colors hover:border-[#B45309]/40 dark:hover:border-[#FBBF24]/40">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#B45309]/25 dark:border-[#FBBF24]/25 bg-[#FBBF24]/15 dark:bg-[#FBBF24]/10 text-[#B45309] dark:text-[#FBBF24] shrink-0">
                  <Briefcase className="h-5 w-5" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-baseline gap-2">
                    <span className="font-mono text-2xl sm:text-[26px] font-bold tabular-nums text-[#141210] dark:text-[#FAFAF9] leading-none">
                      {heroStats.projectsDeliveredFormatted}
                    </span>
                    <span className="text-xs font-semibold text-[#B45309] dark:text-[#FBBF24] truncate">
                      {t.hero.statsBar.projectsDeliveredLabel}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[#57534E] dark:text-[#A8A29E] truncate">
                    {t.hero.statsBar.projectsDeliveredSub}
                  </p>
                </div>
              </div>

              <div className="rounded-2xl border border-[#E5E2DC] dark:border-[#292524] bg-white/90 dark:bg-[#0C0A09]/75 px-4 py-3.5 flex items-center gap-3.5 transition-colors hover:border-[#1D4ED8]/40 dark:hover:border-[#60A5FA]/40">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#1D4ED8]/25 dark:border-[#60A5FA]/25 bg-[#60A5FA]/15 dark:bg-[#60A5FA]/10 text-[#1D4ED8] dark:text-[#60A5FA] shrink-0">
                  <Award className="h-5 w-5" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-baseline gap-2">
                    <span className="font-mono text-2xl sm:text-[26px] font-bold tabular-nums text-[#141210] dark:text-[#FAFAF9] leading-none">
                      {heroStats.yearsOfExperienceFormatted}
                    </span>
                    <span className="text-xs font-semibold text-[#1D4ED8] dark:text-[#60A5FA] truncate">
                      {t.hero.statsBar.yearsExperienceLabel}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[#57534E] dark:text-[#A8A29E] truncate">
                    {t.hero.statsBar.yearsExperienceSub}
                  </p>
                </div>
              </div>
            </div>

            {/* Bridging Floating Search & Instant Filter Bar */}
            <div className="mt-8 lg:-mb-18 relative z-20 mx-auto max-w-3xl">
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 rounded-2xl sm:rounded-full border border-[#E5E2DC] dark:border-transparent bg-white dark:bg-[#FAFAF9] p-2 shadow-[0_18px_40px_rgba(20,18,16,0.12)] dark:shadow-[0_20px_50px_rgba(0,0,0,0.65)]">
                <div className="flex flex-1 items-center gap-2.5 px-3">
                  <Search className="h-4 w-4 text-stone-500 shrink-0" aria-hidden="true" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        const target = document.getElementById('progetti-ecosistema');
                        if (target) target.scrollIntoView({ behavior: 'smooth' });
                      }
                    }}
                    placeholder="Swiss Lead Finder, SpeedyJob, PixaSolar, AI..."
                    aria-label={t.filterSection.sectionTitle}
                    className="w-full bg-transparent py-2 text-sm text-[#141210] dark:text-[#0C0A09] placeholder:text-stone-500 focus:outline-none"
                  />
                </div>

                <div className="flex w-full sm:w-auto items-center gap-1 rounded-xl sm:rounded-full bg-[#F3F1EC] dark:bg-[#1C1917] p-1 overflow-x-auto">
                  {(
                    [
                      { key: 'all', label: t.filterSection.all },
                      { key: 'saas', label: t.filterSection.saas },
                      { key: 'agency', label: t.filterSection.agency },
                    ] as const
                  ).map((item) => {
                    const active = activeFilter === item.key;
                    return (
                      <button
                        key={item.key}
                        type="button"
                        onClick={() => {
                          onFilterChange(item.key);
                          const target = document.getElementById('progetti-ecosistema');
                          if (target) target.scrollIntoView({ behavior: 'smooth' });
                        }}
                        className={`flex-1 sm:flex-initial text-center rounded-lg sm:rounded-full px-2.5 sm:px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer min-h-[38px] ${
                          active
                            ? item.key === 'agency'
                              ? 'bg-[#FBBF24] text-[#0C0A09]'
                              : 'bg-[#2DD4BF] text-[#0C0A09]'
                            : 'text-[#57534E] hover:text-[#141210] dark:text-[#A8A29E] dark:hover:text-[#FAFAF9]'
                        }`}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* BLOCK 2 & 6 PREVIEW: "COSA FACCIAMO" 4-CARD BENTO + DOPPIO MOTORE */}
      <section className="pt-4 lg:pt-8">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div>
              <p className="text-xs font-medium tracking-wider text-[#0F766E] dark:text-[#2DD4BF] uppercase mb-2">
                {t.dualEngine.saasTag} &amp; {t.dualEngine.agencyTag}
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#141210] dark:text-[#FAFAF9]">
                {t.dualEngine.sectionTitle}
              </h2>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center gap-4 max-w-xl">
              <p className="text-sm text-[#57534E] dark:text-[#A8A29E] leading-relaxed">
                {t.dualEngine.sectionSubtitle}
              </p>
              <button
                type="button"
                onClick={() => onNavigate('/servizi')}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E2DC] dark:border-[#292524] bg-white dark:bg-[#1C1917] px-4 py-2 text-xs font-semibold text-[#141210] dark:text-[#FAFAF9] hover:border-[#D97706] dark:hover:border-[#FBBF24] whitespace-nowrap shrink-0 cursor-pointer min-h-[38px]"
              >
                <span>{t.nav.services}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* 4 Service Cards with Interactive Miniature Website Previews */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {bentoPillars.map((card) => (
              <button
                key={card.title}
                type="button"
                onClick={() => onNavigate(card.path)}
                className="group glass-panel rounded-2xl p-5 text-left flex flex-col justify-between hover:border-[#0F766E]/50 dark:hover:border-[#2DD4BF]/50 transition-all duration-300 hover:-translate-y-1 cursor-pointer"
              >
                <div className="w-full">
                  <ServicePreviewThumbnail kind={card.kind} title={card.title} />
                  <div className="font-display text-lg font-semibold text-[#141210] dark:text-[#FAFAF9] mb-2">
                    {card.title}
                  </div>
                  <p className="text-xs sm:text-sm text-[#57534E] dark:text-[#A8A29E] leading-relaxed line-clamp-3">
                    {card.desc}
                  </p>
                </div>

                <div className="mt-5 flex justify-end">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full border border-[#E5E2DC] dark:border-[#292524] bg-[#F3F1EC] dark:bg-[#0C0A09] text-[#141210] dark:text-[#FAFAF9] group-hover:bg-[#141210] group-hover:text-[#FAFAF9] dark:group-hover:bg-[#FAFAF9] dark:group-hover:text-[#0C0A09] transition-colors">
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </span>
                </div>
              </button>
            ))}
          </div>

          {/* Dual-Engine Split (SaaS Teal vs Agency Gold) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <div className="lg:col-span-6 rounded-2xl border border-[#0F766E]/30 dark:border-[#2DD4BF]/30 bg-white dark:bg-[#1C1917] p-6 sm:p-8 flex flex-col justify-between shadow-sm dark:shadow-none">
              <div>
                <div className="flex items-center gap-2 text-xs font-semibold text-[#0F766E] dark:text-[#2DD4BF] mb-2">
                  <Layers className="h-4 w-4" aria-hidden="true" />
                  <span>{t.dualEngine.saasTag}</span>
                </div>
                <h3 className="font-display text-xl font-semibold text-[#141210] dark:text-[#FAFAF9] mb-2">
                  {t.dualEngine.saasTitle}
                </h3>
                <p className="text-sm text-[#57534E] dark:text-[#A8A29E] leading-relaxed mb-5">
                  {t.dualEngine.saasDescription}
                </p>
                <ul className="space-y-2.5 mb-6">
                  {t.dualEngine.saasPoints.map((pt) => (
                    <li key={pt} className="flex items-start gap-2 text-xs sm:text-sm text-[#141210] dark:text-[#FAFAF9]">
                      <Check className="h-4 w-4 text-[#0F766E] dark:text-[#2DD4BF] mt-0.5 shrink-0" aria-hidden="true" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('/prodotti')}
                className="inline-flex w-fit items-center gap-2 rounded-full border border-[#0F766E]/40 dark:border-[#2DD4BF]/50 bg-[#0F766E]/10 dark:bg-[#2DD4BF]/10 px-5 py-2.5 text-xs sm:text-sm font-semibold text-[#0F766E] dark:text-[#2DD4BF] hover:bg-[#0F766E]/15 dark:hover:bg-[#2DD4BF]/20 transition-colors cursor-pointer min-h-[42px]"
              >
                <span>{t.dualEngine.saasCta}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="lg:col-span-6 rounded-2xl border border-[#B45309]/30 dark:border-[#FBBF24]/30 bg-white dark:bg-[#1C1917] p-6 sm:p-8 flex flex-col justify-between shadow-sm dark:shadow-none">
              <div>
                <div className="flex items-center gap-2 text-xs font-semibold text-[#B45309] dark:text-[#FBBF24] mb-2">
                  <Globe className="h-4 w-4" aria-hidden="true" />
                  <span>{t.dualEngine.agencyTag}</span>
                </div>
                <h3 className="font-display text-xl font-semibold text-[#141210] dark:text-[#FAFAF9] mb-2">
                  {t.dualEngine.agencyTitle}
                </h3>
                <p className="text-sm text-[#57534E] dark:text-[#A8A29E] leading-relaxed mb-5">
                  {t.dualEngine.agencyDescription}
                </p>
                <ul className="space-y-2.5 mb-6">
                  {t.dualEngine.agencyPoints.map((pt) => (
                    <li key={pt} className="flex items-start gap-2 text-xs sm:text-sm text-[#141210] dark:text-[#FAFAF9]">
                      <Check className="h-4 w-4 text-[#B45309] dark:text-[#FBBF24] mt-0.5 shrink-0" aria-hidden="true" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('/lavori')}
                className="inline-flex w-fit items-center gap-2 rounded-full border border-[#B45309]/40 dark:border-[#FBBF24]/50 bg-[#FBBF24]/15 dark:bg-[#FBBF24]/10 px-5 py-2.5 text-xs sm:text-sm font-semibold text-[#B45309] dark:text-[#FBBF24] hover:bg-[#FBBF24]/25 dark:hover:bg-[#FBBF24]/20 transition-colors cursor-pointer min-h-[42px]"
              >
                <span>{t.dualEngine.agencyCta}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* 4-METRIC GLASS RIBBON */}
          <div className="glass-panel-warm rounded-2xl p-5 sm:p-7">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
              {t.hero.metrics.map((m, idx) => {
                const MIcon = metricIcons[idx % metricIcons.length];
                const iconTint = idx % 2 === 0 ? 'text-[#0F766E] dark:text-[#2DD4BF]' : 'text-[#B45309] dark:text-[#FBBF24]';
                return (
                  <div key={m.label} className="flex items-center gap-4">
                    <div className={`flex h-11 w-11 items-center justify-center rounded-xl border border-[#E5E2DC] dark:border-[#292524] bg-[#F3F1EC] dark:bg-[#0C0A09] ${iconTint} shrink-0`}>
                      <MIcon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div>
                      <div className="font-mono text-2xl sm:text-3xl font-bold tabular-nums text-[#141210] dark:text-[#FAFAF9] leading-none">
                        {m.value}
                      </div>
                      <div className="mt-1 text-xs text-[#57534E] dark:text-[#A8A29E]">
                        {m.label}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* PROGETTI / APP SITITICINO.CH */}
      <section>
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <SitiTicinoAppsSection lang={lang} />
        </div>
      </section>

      {/* BLOCK 3: FILTRO PROGETTI */}
      <section id="progetti-ecosistema">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
            <div className="max-w-xl">
              <p className="text-xs font-medium uppercase tracking-wider text-[#B45309] dark:text-[#FBBF24] mb-1.5">
                Portfolio &amp; Venture Studio
              </p>
              <h2 className="font-display text-3xl font-bold tracking-tight text-[#141210] dark:text-[#FAFAF9]">
                {t.filterSection.sectionTitle}
              </h2>
              <p className="mt-2 text-sm sm:text-base text-[#57534E] dark:text-[#A8A29E]">
                {t.filterSection.sectionSubtitle}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div
                className="inline-flex max-w-full overflow-x-auto items-center rounded-full border border-[#E5E2DC] dark:border-[#292524] bg-white dark:bg-[#1C1917] p-1"
                role="tablist"
                aria-label={t.filterSection.sectionTitle}
              >
                {(
                  [
                    { key: 'all', label: t.filterSection.all },
                    { key: 'saas', label: t.filterSection.saas },
                    { key: 'agency', label: t.filterSection.agency },
                  ] as const
                ).map((tab) => {
                  const isActive = activeFilter === tab.key;
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => onFilterChange(tab.key)}
                      className={`rounded-full px-3 sm:px-4 py-2 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[38px] ${
                        isActive
                          ? tab.key === 'agency'
                            ? 'bg-[#FBBF24] text-[#0C0A09] font-semibold'
                            : 'bg-[#2DD4BF] text-[#0C0A09] font-semibold'
                          : 'text-[#57534E] hover:text-[#141210] dark:text-[#A8A29E] dark:hover:text-[#FAFAF9]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
              <span className="font-mono text-xs text-[#57534E] dark:text-[#A8A29E] tabular-nums">
                {filteredProjects.length} {t.filterSection.countLabel}
              </span>
            </div>
          </div>

          {isGridLoading ? (
            <div
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
              aria-busy="true"
              aria-live="polite"
            >
              {Array.from({
                length: Math.max(3, Math.min(6, filteredProjects.length || 3)),
              }).map((_, idx) => (
                <ProjectCardSkeleton
                  key={idx}
                  accent={activeFilter === 'agency' ? 'agency' : activeFilter === 'saas' ? 'saas' : idx % 2 === 0 ? 'saas' : 'agency'}
                />
              ))}
            </div>
          ) : filteredProjects.length === 0 ? (
            <div className="rounded-2xl border border-[#E5E2DC] dark:border-[#292524] bg-white dark:bg-[#1C1917] p-10 text-center space-y-3">
              <p className="text-base text-[#141210] dark:text-[#FAFAF9]">
                Nessun progetto corrisponde a “{searchQuery}”.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  onFilterChange('all');
                }}
                className="rounded-full bg-[#2DD4BF] px-5 py-2 text-xs font-semibold text-[#0C0A09] cursor-pointer"
              >
                Ripristina filtri
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {visibleProjects.map((project) => (
                  <ProjectCard
                    key={project.slug}
                    project={project}
                    lang={lang}
                    onNavigate={(p) => onNavigate(p)}
                  />
                ))}
              </div>

              {filteredProjects.length > ITEMS_PER_PAGE && (
                <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-[#E5E2DC] dark:border-[#292524]">
                  <span className="font-mono text-xs text-[#57534E] dark:text-[#A8A29E] tabular-nums">
                    {t.pagination.showing} {visibleProjects.length} {t.pagination.of}{' '}
                    {filteredProjects.length}
                  </span>

                  <div className="flex flex-wrap items-center gap-2">
                    {!showAllProjects && totalProjectPages > 1 && (
                      <div className="inline-flex items-center gap-1 rounded-full border border-[#E5E2DC] bg-white dark:border-[#292524] dark:bg-[#1C1917] p-1">
                        <button
                          type="button"
                          disabled={safeProjectsPage <= 1}
                          onClick={() => setProjectsPage((p) => Math.max(1, p - 1))}
                          aria-label={t.pagination.prev}
                          className="inline-flex h-8 items-center gap-1 rounded-full px-2.5 text-xs font-medium text-[#141210] hover:bg-[#F3F1EC] disabled:opacity-40 dark:text-[#FAFAF9] dark:hover:bg-[#292524] transition-colors cursor-pointer disabled:cursor-not-allowed whitespace-nowrap"
                        >
                          <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                          <span className="hidden sm:inline">{t.pagination.prev}</span>
                        </button>
                        <span className="px-2 font-mono text-xs tabular-nums text-[#57534E] dark:text-[#A8A29E]">
                          {safeProjectsPage} / {totalProjectPages}
                        </span>
                        <button
                          type="button"
                          disabled={safeProjectsPage >= totalProjectPages}
                          onClick={() =>
                            setProjectsPage((p) => Math.min(totalProjectPages, p + 1))
                          }
                          aria-label={t.pagination.next}
                          className="inline-flex h-8 items-center gap-1 rounded-full px-2.5 text-xs font-medium text-[#141210] hover:bg-[#F3F1EC] disabled:opacity-40 dark:text-[#FAFAF9] dark:hover:bg-[#292524] transition-colors cursor-pointer disabled:cursor-not-allowed whitespace-nowrap"
                        >
                          <span className="hidden sm:inline">{t.pagination.next}</span>
                          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        setShowAllProjects((prev) => !prev);
                        setProjectsPage(1);
                      }}
                      className="inline-flex items-center rounded-full border border-[#E5E2DC] bg-white px-4 py-2 text-xs font-semibold text-[#141210] hover:border-[#0F766E] dark:border-[#292524] dark:bg-[#1C1917] dark:text-[#FAFAF9] dark:hover:border-[#2DD4BF] transition-colors cursor-pointer whitespace-nowrap min-h-[38px]"
                    >
                      {showAllProjects
                        ? t.pagination.showPaged
                        : `${t.pagination.showAll} (${filteredProjects.length})`}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* BLOCK 4: PRODOTTI IN EVIDENZA (CAROSELLO CASUALE) */}
      <section>
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <FeaturedProductsCarousel
            projects={PROJECTS}
            lang={lang}
            onNavigate={(p) => onNavigate(p)}
          />
        </div>
      </section>

      {/* BLOCK 5: CASI STUDIO */}
      <section>
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
            <div className="max-w-2xl">
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#141210] dark:text-[#FAFAF9]">
                {t.caseStudies.sectionTitle}
              </h2>
              <p className="mt-2 text-sm sm:text-base text-[#57534E] dark:text-[#A8A29E]">
                {t.caseStudies.sectionSubtitle}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/lavori')}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E2DC] dark:border-[#292524] bg-white dark:bg-[#1C1917] px-4 py-2 text-xs font-semibold text-[#B45309] dark:text-[#FBBF24] hover:border-[#B45309] dark:hover:border-[#FBBF24] whitespace-nowrap cursor-pointer min-h-[38px]"
            >
              <span>{t.caseStudies.viewAllWorks}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2 mb-8">
            {showcaseCases.map((item) => {
              const selected = item.slug === activeCase.slug;
              return (
                <button
                  key={item.slug}
                  type="button"
                  onClick={() => setSelectedCaseSlug(item.slug)}
                  className={`rounded-full border px-4 py-2 text-xs sm:text-sm font-medium transition-colors cursor-pointer whitespace-nowrap min-h-[40px] ${
                    selected
                      ? 'border-[#FBBF24] bg-[#FBBF24] text-[#0C0A09] font-semibold'
                      : 'border-[#E5E2DC] dark:border-[#292524] bg-white dark:bg-[#1C1917] text-[#57534E] hover:text-[#141210] dark:text-[#A8A29E] dark:hover:text-[#FAFAF9]'
                  }`}
                >
                  {item.name}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5 rounded-2xl border border-[#E5E2DC] dark:border-[#292524] bg-white dark:bg-[#1C1917] p-6 sm:p-7 space-y-6 shadow-sm dark:shadow-none">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs text-[#57534E] dark:text-[#A8A29E]">{activeCase.sector[lang]}</p>
                  <h3 className="font-display text-2xl font-bold text-[#141210] dark:text-[#FAFAF9] mt-0.5">
                    {activeCase.name}
                  </h3>
                </div>
                <StatusBadge status={activeCase.status} lang={lang} />
              </div>

              <div className="space-y-4">
                <div className="border-t border-[#E5E2DC] dark:border-[#292524] pt-4">
                  <div className="text-xs font-semibold text-[#C2410C] dark:text-[#FB923C] mb-1">
                    01. {t.caseStudies.challengeLabel}
                  </div>
                  <p className="text-sm text-[#57534E] dark:text-[#A8A29E] leading-relaxed">
                    {activeCase.problemOrChallenge[lang]}
                  </p>
                </div>

                <div className="border-t border-[#E5E2DC] dark:border-[#292524] pt-4">
                  <div className="text-xs font-semibold text-[#B45309] dark:text-[#FBBF24] mb-1">
                    02. {t.caseStudies.solutionLabel}
                  </div>
                  <p className="text-sm text-[#57534E] dark:text-[#A8A29E] leading-relaxed">
                    {activeCase.solution[lang]}
                  </p>
                </div>

                <div className="border-t border-[#E5E2DC] dark:border-[#292524] pt-4">
                  <div className="text-xs font-semibold text-[#15803D] dark:text-[#22C55E] mb-1">
                    03. {t.caseStudies.resultLabel}
                  </div>
                  <p className="text-sm text-[#141210] dark:text-[#FAFAF9] leading-relaxed">
                    {activeCase.results[lang]}
                  </p>
                </div>
              </div>

              <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate(`/lavori/${activeCase.slug}`)}
                  className="inline-flex items-center gap-2 rounded-full bg-[#FBBF24] px-5 py-2.5 text-xs sm:text-sm font-semibold text-[#0C0A09] hover:opacity-90 transition-opacity cursor-pointer min-h-[42px]"
                >
                  <span>{t.caseStudies.viewCaseStudy}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
                <a
                  href={activeCase.externalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#57534E] hover:text-[#141210] dark:text-[#A8A29E] dark:hover:text-[#FAFAF9]"
                >
                  <span>{t.caseDetail.visitLiveSite}</span>
                  <span className="sr-only"> — {activeCase.name}</span>
                </a>
              </div>
            </div>

            <div className="lg:col-span-7">
              <DevicePreview project={activeCase} lang={lang} />
            </div>
          </div>
        </div>
      </section>

      {/* BLOCK 7: PROVA SOCIALE TICINO */}
      <section>
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="max-w-2xl">
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#141210] dark:text-[#FAFAF9]">
                {t.socialProof.sectionTitle}
              </h2>
              <p className="mt-2 text-sm sm:text-base text-[#57534E] dark:text-[#A8A29E]">
                {t.socialProof.sectionSubtitle}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onNavigate('/servizi/agenti-ai-ristoranti')}
                className="rounded-full border border-[#1D4ED8]/30 dark:border-[#60A5FA]/35 bg-[#1D4ED8]/10 dark:bg-[#60A5FA]/10 px-4 py-2 text-xs font-medium text-[#1D4ED8] dark:text-[#60A5FA] hover:bg-[#1D4ED8]/15 dark:hover:bg-[#60A5FA]/20 cursor-pointer"
              >
                {t.servicesSection.aiRestaurantsCta}
              </button>
              <button
                type="button"
                onClick={() => onNavigate('/servizi/agenti-ai-parrucchieri')}
                className="rounded-full border border-[#1D4ED8]/30 dark:border-[#60A5FA]/35 bg-[#1D4ED8]/10 dark:bg-[#60A5FA]/10 px-4 py-2 text-xs font-medium text-[#1D4ED8] dark:text-[#60A5FA] hover:bg-[#1D4ED8]/15 dark:hover:bg-[#60A5FA]/20 cursor-pointer"
              >
                {t.servicesSection.aiSalonsCta}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
            {CLIENT_LOGOS.map((brand) => (
              <div
                key={brand}
                className="rounded-xl border border-[#E5E2DC] dark:border-[#292524] bg-white dark:bg-[#1C1917] px-3 py-3 text-center text-xs font-display font-semibold text-[#141210] dark:text-[#FAFAF9]"
              >
                {brand}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {TESTIMONIALS.map((rev) => (
              <blockquote
                key={rev.id}
                className="rounded-2xl border border-[#E5E2DC] dark:border-[#292524] bg-white dark:bg-[#1C1917] p-6 flex flex-col justify-between shadow-sm dark:shadow-none"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <div className="flex items-center gap-1 text-[#D97706] dark:text-[#FBBF24]" aria-label="5/5">
                      {Array.from({ length: rev.rating }).map((_, i) => (
                        <Star
                          key={i}
                          className="h-3.5 w-3.5 fill-current"
                          aria-hidden="true"
                        />
                      ))}
                    </div>
                    <span className="font-mono text-xs text-[#57534E] dark:text-[#A8A29E]">
                      Google · {rev.city}
                    </span>
                  </div>
                  <p className="text-sm text-[#141210] dark:text-[#FAFAF9] leading-relaxed">
                    “{rev.quote[lang]}”
                  </p>
                </div>

                <footer className="mt-5 pt-4 border-t border-[#E5E2DC] dark:border-[#292524]">
                  <div className="text-sm font-semibold text-[#141210] dark:text-[#FAFAF9]">
                    {rev.authorName}
                  </div>
                  <div className="text-xs text-[#57534E] dark:text-[#A8A29E]">
                    {rev.role[lang]} · {rev.company}
                  </div>
                  <div className="mt-2 font-mono text-xs text-[#0F766E] dark:text-[#2DD4BF]">
                    {rev.outcome[lang]}
                  </div>
                </footer>
              </blockquote>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {TICINO_CITIES.map((city) => (
              <button
                key={city.slug}
                type="button"
                onClick={() => onNavigate(`/servizi/${city.slug}`)}
                className="group rounded-2xl border border-[#E5E2DC] dark:border-[#292524] bg-white dark:bg-[#1C1917] p-5 text-left hover:border-[#0F766E]/50 dark:hover:border-[#2DD4BF]/50 transition-colors cursor-pointer"
              >
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="inline-flex items-center gap-1.5 font-display text-lg font-semibold text-[#141210] dark:text-[#FAFAF9]">
                    <MapPin className="h-4 w-4 text-[#0F766E] dark:text-[#2DD4BF]" aria-hidden="true" />
                    {city.name}
                  </span>
                  <ArrowRight className="h-4 w-4 text-[#57534E] dark:text-[#A8A29E] group-hover:text-[#0F766E] dark:group-hover:text-[#2DD4BF] transition-colors" aria-hidden="true" />
                </div>
                <p className="text-xs text-[#57534E] dark:text-[#A8A29E] mb-3">
                  {city.regionLabel[lang]}
                </p>
                <div className="font-mono text-xs text-[#141210] dark:text-[#FAFAF9] tabular-nums">
                  {city.stats.businessesServed} · {city.primaryKeyword}
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* BLOCK 7B: FAQ INTERATTIVE PER CATEGORIA DI SERVIZIO */}
      <ServiceFaqSection
        lang={lang}
        onNavigate={(p) => onNavigate(p)}
      />

      {/* BLOCK 7C: E-E-A-T, TEAM AUTHORITY & SOCIAL SHARING */}
      <section aria-labelledby="eeat-authority-heading">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="max-w-2xl space-y-2">
              <p className="text-xs font-medium uppercase tracking-wider text-[#0F766E] dark:text-[#2DD4BF]">
                {t.eeat.eyebrow}
              </p>
              <h2
                id="eeat-authority-heading"
                className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#141210] dark:text-[#FAFAF9]"
              >
                {t.eeat.sectionTitle}
              </h2>
              <p className="text-sm sm:text-base text-[#57534E] dark:text-[#A8A29E] leading-relaxed">
                {t.eeat.sectionSubtitle}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[#57534E] dark:text-[#A8A29E] shrink-0">
              <ShieldCheck className="h-4 w-4 text-[#0F766E] dark:text-[#2DD4BF]" aria-hidden="true" />
              <span>{t.eeat.lastVerifiedLabel}:</span>
              <time dateTime="2026-12-14" className="font-semibold text-[#141210] dark:text-[#FAFAF9] tabular-nums">
                14.12.2026
              </time>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Founders & Editorial Ownership */}
            <div className="lg:col-span-7 rounded-2xl border border-[#E5E2DC] dark:border-[#292524] bg-white dark:bg-[#1C1917] p-6 sm:p-7 flex flex-col justify-between space-y-6 shadow-sm dark:shadow-none">
              <div className="space-y-4">
                <h3 className="font-display text-lg font-semibold text-[#141210] dark:text-[#FAFAF9]">
                  {t.eeat.teamTitle}
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {t.eeat.members.map((member) => (
                    <div
                      key={member.name}
                      className="rounded-xl border border-[#E5E2DC] dark:border-[#292524] bg-[#F3F1EC]/70 dark:bg-[#0C0A09]/70 p-4 space-y-2"
                    >
                      <div>
                        <div className="font-display text-base font-bold text-[#141210] dark:text-[#FAFAF9]">
                          {member.name}
                        </div>
                        <div className="text-xs font-medium text-[#0F766E] dark:text-[#2DD4BF]">
                          {member.role}
                        </div>
                        <div className="text-[11px] font-mono text-[#57534E] dark:text-[#A8A29E] mt-0.5">
                          {member.location}
                        </div>
                      </div>
                      <p className="text-xs text-[#57534E] dark:text-[#A8A29E] leading-relaxed">
                        {member.bio}
                      </p>
                      <div className="pt-2 border-t border-[#E5E2DC] dark:border-[#292524] font-mono text-[11px] text-[#141210] dark:text-[#FAFAF9]">
                        {member.expertise}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#E5E2DC] dark:border-[#292524]">
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => onNavigate('/editorial-policy')}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#0F766E]/35 dark:border-[#2DD4BF]/40 bg-[#0F766E]/10 dark:bg-[#2DD4BF]/10 px-4 py-2 text-xs font-semibold text-[#0F766E] dark:text-[#2DD4BF] hover:bg-[#0F766E]/15 dark:hover:bg-[#2DD4BF]/20 transition-colors cursor-pointer min-h-[38px]"
                  >
                    <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{t.eeat.editorialPolicyCta}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('/chi-siamo')}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#141210] dark:text-[#FAFAF9] hover:underline underline-offset-4 cursor-pointer min-h-[38px]"
                  >
                    <span>{t.eeat.aboutTeamCta}</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>

                <SocialShareButtons lang={lang} />
              </div>
            </div>

            {/* Verified Standards Grid */}
            <div className="lg:col-span-5 rounded-2xl border border-[#E5E2DC] dark:border-[#292524] bg-white dark:bg-[#1C1917] p-6 sm:p-7 space-y-4 shadow-sm dark:shadow-none">
              <h3 className="font-display text-lg font-semibold text-[#141210] dark:text-[#FAFAF9]">
                {t.eeat.trustTitle}
              </h3>
              <ul className="space-y-3">
                {t.eeat.trustSignals.map((sig) => (
                  <li
                    key={sig.label}
                    className="flex items-start gap-3 rounded-xl border border-[#E5E2DC] dark:border-[#292524] bg-[#F3F1EC]/60 dark:bg-[#0C0A09]/60 p-3.5"
                  >
                    <CheckCircle2
                      className="h-4 w-4 text-[#0F766E] dark:text-[#2DD4BF] mt-0.5 shrink-0"
                      aria-hidden="true"
                    />
                    <div>
                      <div className="text-xs sm:text-sm font-semibold text-[#141210] dark:text-[#FAFAF9]">
                        {sig.label}
                      </div>
                      <p className="text-xs text-[#57534E] dark:text-[#A8A29E] mt-0.5 leading-relaxed">
                        {sig.detail}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* BLOCK 8: CONTATTO RAPIDO */}
      <section id="contatto-rapido">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="glass-panel-warm rounded-3xl p-6 sm:p-10 lg:p-12">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-5 space-y-6">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wider text-[#B45309] dark:text-[#FBBF24] mb-2">
                    kreativalab · Lugano
                  </p>
                  <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#141210] dark:text-[#FAFAF9]">
                    {t.quickContact.sectionTitle}
                  </h2>
                  <p className="mt-3 text-sm sm:text-base text-[#57534E] dark:text-[#A8A29E] leading-relaxed">
                    {t.quickContact.sectionSubtitle}
                  </p>
                </div>


                <div className="rounded-2xl border border-[#E5E2DC] dark:border-[#292524] bg-white dark:bg-[#0C0A09] p-5 space-y-4">
                  <div className="flex items-start gap-3">
                    <Calendar className="h-5 w-5 text-[#B45309] dark:text-[#FBBF24] mt-0.5 shrink-0" aria-hidden="true" />
                    <div>
                      <div className="font-display text-sm font-semibold text-[#141210] dark:text-[#FAFAF9]">
                        {t.quickContact.bookCallTitle}
                      </div>
                      <p className="text-xs text-[#57534E] dark:text-[#A8A29E]">
                        {t.quickContact.bookCallSub}
                      </p>
                    </div>
                  </div>

                  <a
                    href="https://cal.com/kreativalab/call-20-minuti"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block w-full rounded-full border border-[#B45309]/40 dark:border-[#FBBF24]/50 bg-[#FBBF24]/15 dark:bg-[#FBBF24]/10 py-2.5 text-center text-xs font-semibold leading-[26px] text-[#B45309] dark:text-[#FBBF24] hover:bg-[#FBBF24]/25 dark:hover:bg-[#FBBF24]/20 transition-colors min-h-[42px]"
                  >
                    {lang === 'de'
                      ? 'Termin im Kalender wählen'
                      : lang === 'fr'
                      ? 'Choisir un créneau'
                      : lang === 'en'
                      ? 'Pick a time slot'
                      : 'Scegli giorno e orario'}
                  </a>

                  <p className="text-xs text-[#57534E] dark:text-[#A8A29E]">
                    {t.quickContact.responseTime}
                  </p>
                </div>
              </div>

              <div className="lg:col-span-7">
                <ContactForm
                  lang={lang}
                  onOpenPrivacy={() => onNavigate('/privacy')}
                />
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}