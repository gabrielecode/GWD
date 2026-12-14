import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  Shuffle,
} from 'lucide-react';
import { Language, ProjectItem } from '../types/showcase';
import { TRANSLATIONS } from '../data/translations';
import { StatusBadge } from './StatusBadge';
import { ProjectThumbnail } from './VisualThumbnails';

interface FeaturedProductsCarouselProps {
  projects: ProjectItem[];
  lang: Language;
  onNavigate: (path: string) => void;
}

function shuffleItems<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function getResponsiveVisibleCount(): number {
  if (typeof window === 'undefined') return 3;
  if (window.innerWidth >= 1024) return 3;
  if (window.innerWidth >= 640) return 2;
  return 1;
}

export function FeaturedProductsCarousel({
  projects,
  lang,
  onNavigate,
}: FeaturedProductsCarouselProps) {
  const t = TRANSLATIONS[lang];
  const [deck, setDeck] = useState<ProjectItem[]>(() => shuffleItems(projects));
  const [visibleCount, setVisibleCount] = useState<number>(() =>
    getResponsiveVisibleCount()
  );
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isUserPaused, setIsUserPaused] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );
  const [isInteracting, setIsInteracting] = useState(false);

  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);

  const total = deck.length;
  const effectiveVisibleCount = Math.min(visibleCount, Math.max(1, total));
  const activeDotIndex = total > 0 ? currentIndex % total : 0;

  useEffect(() => {
    const handleResize = () => {
      setVisibleCount(getResponsiveVisibleCount());
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleNext = useCallback(() => {
    if (total <= effectiveVisibleCount) return;
    setCurrentIndex((prev) => (prev + 1) % total);
  }, [total, effectiveVisibleCount]);

  const handlePrev = useCallback(() => {
    if (total <= effectiveVisibleCount) return;
    setCurrentIndex((prev) => (prev - 1 + total) % total);
  }, [total, effectiveVisibleCount]);

  const handleShuffle = useCallback(() => {
    setDeck(shuffleItems(projects));
    setCurrentIndex(0);
  }, [projects]);

  useEffect(() => {
    if (isUserPaused || isInteracting || total <= effectiveVisibleCount) {
      return;
    }
    const timer = window.setInterval(() => {
      if (!document.hidden) {
        handleNext();
      }
    }, 4500);
    return () => window.clearInterval(timer);
  }, [
    isUserPaused,
    isInteracting,
    total,
    effectiveVisibleCount,
    handleNext,
  ]);

  const visibleWindow =
    total === 0
      ? []
      : Array.from({ length: effectiveVisibleCount }, (_, offset) => {
          const idx = (activeDotIndex + offset) % total;
          return { item: deck[idx], idx };
        });

  return (
    <div
      className="space-y-6"
      role="region"
      aria-roledescription="carousel"
      aria-label={t.featuredSaas.sectionTitle}
      onMouseEnter={() => setIsInteracting(true)}
      onMouseLeave={() => setIsInteracting(false)}
      onFocusCapture={() => setIsInteracting(true)}
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setIsInteracting(false);
        }
      }}
    >
      {/* Header & Controls */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
        <div className="max-w-xl">
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#141210] dark:text-[#FAFAF9]">
            {t.featuredSaas.sectionTitle}
          </h2>
          <p className="mt-2 text-sm sm:text-base text-[#57534E] dark:text-[#A8A29E]">
            {t.featuredSaas.sectionSubtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E2DC] bg-white dark:border-[#292524] dark:bg-[#1C1917] p-1">
            <button
              type="button"
              onClick={handlePrev}
              aria-label={t.featuredSaas.prevSlide}
              className="flex h-9 w-9 items-center justify-center rounded-full text-[#141210] hover:bg-[#F3F1EC] dark:text-[#FAFAF9] dark:hover:bg-[#292524] transition-colors cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>

            <span className="px-2 font-mono text-xs tabular-nums text-[#57534E] dark:text-[#A8A29E] select-none">
              {String(activeDotIndex + 1).padStart(2, '0')} /{' '}
              {String(total).padStart(2, '0')}
            </span>

            <button
              type="button"
              onClick={handleNext}
              aria-label={t.featuredSaas.nextSlide}
              className="flex h-9 w-9 items-center justify-center rounded-full text-[#141210] hover:bg-[#F3F1EC] dark:text-[#FAFAF9] dark:hover:bg-[#292524] transition-colors cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <button
            type="button"
            onClick={handleShuffle}
            aria-label={t.featuredSaas.shuffleCards}
            title={t.featuredSaas.shuffleCards}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E2DC] bg-white text-[#141210] hover:border-[#0F766E] dark:border-[#292524] dark:bg-[#1C1917] px-3.5 py-2 text-xs font-medium dark:text-[#FAFAF9] dark:hover:border-[#2DD4BF] transition-colors cursor-pointer min-h-[40px] whitespace-nowrap"
          >
            <Shuffle className="h-3.5 w-3.5 text-[#0F766E] dark:text-[#2DD4BF]" aria-hidden="true" />
            <span>{t.featuredSaas.shuffleCards}</span>
          </button>

          <button
            type="button"
            onClick={() => setIsUserPaused((prev) => !prev)}
            aria-label={
              isUserPaused
                ? t.featuredSaas.playAutoplay
                : t.featuredSaas.pauseAutoplay
            }
            title={
              isUserPaused
                ? t.featuredSaas.playAutoplay
                : t.featuredSaas.pauseAutoplay
            }
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[#E5E2DC] bg-white text-[#57534E] hover:text-[#141210] hover:border-[#141210]/30 dark:border-[#292524] dark:bg-[#1C1917] dark:text-[#A8A29E] dark:hover:text-[#FAFAF9] dark:hover:border-[#FAFAF9]/30 transition-colors cursor-pointer shrink-0"
          >
            {isUserPaused ? (
              <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
            ) : (
              <Pause className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={() => onNavigate('/prodotti')}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E2DC] bg-white text-[#0F766E] hover:border-[#0F766E] dark:border-[#292524] dark:bg-[#1C1917] px-4 py-2 text-xs font-semibold dark:text-[#2DD4BF] dark:hover:border-[#2DD4BF] whitespace-nowrap cursor-pointer min-h-[40px]"
          >
            <span>{t.featuredSaas.viewAll}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Windowed Viewport (renders only visible 1/2/3 cards to keep DOM compact) */}
      <div
        className="py-2 -my-2"
        onTouchStart={(e) => {
          touchStartX.current = e.touches[0].clientX;
          touchStartY.current = e.touches[0].clientY;
        }}
        onTouchEnd={(e) => {
          if (touchStartX.current === null || touchStartY.current === null) {
            return;
          }
          const deltaX = e.changedTouches[0].clientX - touchStartX.current;
          const deltaY = e.changedTouches[0].clientY - touchStartY.current;
          touchStartX.current = null;
          touchStartY.current = null;
          if (Math.abs(deltaX) > 45 && Math.abs(deltaX) > Math.abs(deltaY)) {
            if (deltaX < 0) {
              handleNext();
            } else {
              handlePrev();
            }
          }
        }}
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {visibleWindow.map(({ item }) => {
            const isSaas = item.engine === 'saas';
            const isAi = item.status === 'ai-division';
            const accentHex = isAi
              ? '#60A5FA'
              : isSaas
              ? '#2DD4BF'
              : '#FBBF24';
            const accentTextVar = isAi
              ? 'var(--kl-accent-ai)'
              : isSaas
              ? 'var(--kl-accent-saas)'
              : 'var(--kl-accent-agency)';
            const hoverBorderClass = isAi
              ? 'hover:border-[#1D4ED8]/50 dark:hover:border-[#60A5FA]/50'
              : isSaas
              ? 'hover:border-[#0F766E]/50 dark:hover:border-[#2DD4BF]/50'
              : 'hover:border-[#B45309]/50 dark:hover:border-[#FBBF24]/50';
            const detailPath = isSaas
              ? `/prodotti/${item.slug}`
              : `/lavori/${item.slug}`;

            return (
              <article
                key={item.slug}
                className={`group w-full rounded-2xl border border-[#E5E2DC] bg-white dark:border-[#292524] dark:bg-[#1C1917] p-6 flex flex-col justify-between transition-all duration-300 ease-out ${hoverBorderClass} hover:-translate-y-1 hover:shadow-[0_18px_36px_-16px_rgba(20,18,16,0.16)] dark:hover:shadow-[0_20px_44px_-16px_rgba(0,0,0,0.75)]`}
              >
                <div>
                  <div className="mb-4">
                    <ProjectThumbnail project={item} lang={lang} />
                  </div>
                  <div className="flex items-center justify-between gap-3 mb-4">
                    <StatusBadge status={item.status} lang={lang} />
                    <span className="font-mono text-xs text-[#57534E] dark:text-[#A8A29E] truncate">
                      {item.previewTheme.domainUrl}
                    </span>
                  </div>

                  <h3 className="font-display text-2xl font-bold text-[#141210] dark:text-[#FAFAF9] tracking-tight">
                    <button
                      type="button"
                      onClick={() => onNavigate(detailPath)}
                      className="text-left hover:underline underline-offset-4 transition-colors cursor-pointer"
                    >
                      {item.name}
                    </button>
                  </h3>
                  <p className="mt-2 text-sm text-[#57534E] dark:text-[#A8A29E] leading-relaxed line-clamp-3">
                    {item.tagline[lang]}
                  </p>

                  <div className="my-6 rounded-xl border border-[#E5E2DC] bg-[#F3F1EC] dark:border-[#292524] dark:bg-[#0C0A09] p-4 flex items-baseline justify-between gap-3">
                    <span
                      className="font-mono text-2xl sm:text-3xl font-semibold tabular-nums shrink-0"
                      style={{ color: accentTextVar }}
                    >
                      {item.heroMetric.value}
                    </span>
                    <span className="text-xs text-[#57534E] dark:text-[#A8A29E] text-right">
                      {item.heroMetric.label[lang]}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#E5E2DC] dark:border-[#292524]">
                  <a
                    href={item.externalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold text-[#0C0A09] hover:opacity-90 transition-opacity whitespace-nowrap min-h-[40px]"
                    style={{ backgroundColor: accentHex }}
                  >
                    <span>
                      {isSaas
                        ? t.featuredSaas.openPlatform
                        : t.filterSection.visitSite}
                    </span>
                    <span className="sr-only"> — {item.name}</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => onNavigate(detailPath)}
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-[#141210] dark:text-[#FAFAF9] hover:underline underline-offset-4 cursor-pointer min-h-[40px] whitespace-nowrap"
                  >
                    <span>
                      {isSaas
                        ? t.featuredSaas.technicalSheet
                        : t.caseStudies.viewCaseStudy}
                    </span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
}
