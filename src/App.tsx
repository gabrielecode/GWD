import { useCallback, useEffect, useState, lazy, Suspense, MouseEvent } from 'react';
import {
  CookiePreferences,
  Language,
  ProjectFilter,
  TicinoCitySlug,
} from './types/showcase';
import { getProjectBySlug } from './data/projects';
import { SERVICES, TICINO_CITIES } from './data/services';
import { BUSINESS_INFO } from './data/business';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { FloatingActions } from './components/FloatingActions';
import { SeoHead } from './components/SeoHead';
import { BreadcrumbItem, Breadcrumbs } from './components/Breadcrumbs';
import { HomeView } from './views/HomeView';
import { ProductsHubView } from './views/ProductsHubView';
import { ProductDetailView } from './views/ProductDetailView';
import { WorksHubView } from './views/WorksHubView';
import { WorkDetailView } from './views/WorkDetailView';
import { ServicesView } from './views/ServicesView';
import { AboutView } from './views/AboutView';
import { ContactView } from './views/ContactView';
import { LOCAL_PAGES } from './data/localPages';
import { LocalLandingView } from './views/LocalLandingView';

const LegalView = lazy(() => import('./views/LegalView').then((m) => ({ default: m.LegalView })));
const AdminAffiliatesView = lazy(() => import('./views/AdminAffiliatesView').then((m) => ({ default: m.AdminAffiliatesView })));
const AdminPayoutsView = lazy(() => import('./views/AdminPayoutsView').then((m) => ({ default: m.AdminPayoutsView })));
const AffiliatePortalView = lazy(() => import('./views/AffiliatePortalView').then((m) => ({ default: m.AffiliatePortalView })));

const COOKIE_STORAGE_KEY = BUSINESS_INFO.cookieStorageKey;
const THEME_STORAGE_KEY = 'kreativalab_theme_v1';

type ThemeMode = 'light' | 'dark';

function parseUrlState(): {
  path: string;
  lang: Language;
  filter: ProjectFilter;
  city: TicinoCitySlug;
} {
  let rawPath = window.location.pathname || '/';
  let pathLang: Language | null = null;

  const prefixMatch = rawPath.match(/^\/(it|de|fr|en)(\/|$)/);
  if (prefixMatch) {
    pathLang = prefixMatch[1] as Language;
    rawPath = rawPath.slice(prefixMatch[1].length + 1) || '/';
  }

  const normalizedPath =
    rawPath.length > 1 && rawPath.endsWith('/') ? rawPath.slice(0, -1) : rawPath;

  const params = new URLSearchParams(window.location.search);
  const qLang = params.get('lang');
  const lang: Language =
    qLang === 'de' || qLang === 'fr' || qLang === 'en' || qLang === 'it'
      ? qLang
      : pathLang || 'it';

  const qFilter = params.get('filter');
  const filter: ProjectFilter =
    qFilter === 'saas' || qFilter === 'agency' || qFilter === 'all'
      ? qFilter
      : 'all';

  const cityFromPath = TICINO_CITIES.find(
    (c) => normalizedPath === `/servizi/${c.slug}`
  );
  const qCity = params.get('city');
  const city: TicinoCitySlug = cityFromPath
    ? cityFromPath.slug
    : qCity === 'lugano' ||
      qCity === 'bellinzona' ||
      qCity === 'locarno' ||
      qCity === 'mendrisio'
    ? qCity
    : 'lugano';

  return { path: normalizedPath, lang, filter, city };
}

function buildUrl(
  path: string,
  lang: Language,
  filter: ProjectFilter,
  city?: TicinoCitySlug
): string {
  const params = new URLSearchParams();
  if (lang !== 'it') params.set('lang', lang);
  if (path === '/' && filter !== 'all') params.set('filter', filter);
  const isCitySlugPath = TICINO_CITIES.some((c) => path === `/servizi/${c.slug}`);
  if (path.startsWith('/servizi') && !isCitySlugPath && city && city !== 'lugano') {
    params.set('city', city);
  }
  const qs = params.toString();
  return qs ? `${path}?${qs}` : path;
}

function getBreadcrumbItems(currentPath: string, lang: Language): BreadcrumbItem[] {
  const homeLabels: Record<Language, string> = {
    it: 'Home',
    de: 'Startseite',
    fr: 'Accueil',
    en: 'Home',
  };
  const homeLabel = homeLabels[lang] || 'Home';

  if (currentPath === '/' || currentPath === '') {
    return [{ label: homeLabel }];
  }

  const items: BreadcrumbItem[] = [{ label: homeLabel, path: '/' }];

  const localPage = LOCAL_PAGES.find(
    (p) => currentPath === `/servizi/${p.slug}` || currentPath === `/${p.slug}` || currentPath === p.slug
  );
  if (localPage) {
    items.push(
      { label: lang === 'de' ? 'Leistungen' : lang === 'fr' ? 'Services' : lang === 'en' ? 'Services' : 'Servizi', path: '/servizi' },
      { label: localPage.h1 }
    );
    return items;
  }

  if (currentPath === '/prodotti') {
    items.push({ label: lang === 'de' ? 'Produkte' : lang === 'fr' ? 'Produits' : lang === 'en' ? 'Products' : 'Prodotti' });
  } else if (currentPath.startsWith('/prodotti/')) {
    items.push({
      label: lang === 'de' ? 'Produkte' : lang === 'fr' ? 'Produits' : lang === 'en' ? 'Products' : 'Prodotti',
      path: '/prodotti',
    });
    const slug = currentPath.replace('/prodotti/', '');
    const project = getProjectBySlug(slug);
    items.push({ label: project ? project.name : slug });
  } else if (currentPath === '/lavori') {
    items.push({ label: lang === 'de' ? 'Projekte' : lang === 'fr' ? 'Projets' : lang === 'en' ? 'Works' : 'Lavori' });
  } else if (currentPath.startsWith('/lavori/')) {
    items.push({
      label: lang === 'de' ? 'Projekte' : lang === 'fr' ? 'Projets' : lang === 'en' ? 'Works' : 'Lavori',
      path: '/lavori',
    });
    const slug = currentPath.replace('/lavori/', '');
    const project = getProjectBySlug(slug);
    items.push({ label: project ? project.name : slug });
  } else if (currentPath === '/servizi') {
    items.push({ label: lang === 'de' ? 'Leistungen' : lang === 'fr' ? 'Services' : lang === 'en' ? 'Services' : 'Servizi' });
  } else if (currentPath.startsWith('/servizi/')) {
    items.push({
      label: lang === 'de' ? 'Leistungen' : lang === 'fr' ? 'Services' : lang === 'en' ? 'Services' : 'Servizi',
      path: '/servizi',
    });
    const rawSlug = currentPath.replace('/servizi/', '');
    const cityObj = TICINO_CITIES.find((c) => c.slug === rawSlug);
    items.push({ label: cityObj ? cityObj.name : rawSlug.replace(/-/g, ' ') });
  } else if (currentPath === '/chi-siamo') {
    items.push({ label: lang === 'de' ? 'Über uns' : lang === 'fr' ? 'À propos' : lang === 'en' ? 'About' : 'Chi siamo' });
  } else if (currentPath === '/contatti') {
    items.push({ label: lang === 'de' ? 'Kontakt' : lang === 'fr' ? 'Contact' : lang === 'en' ? 'Contact' : 'Contatti' });
  } else if (currentPath === '/privacy') {
    items.push({ label: 'Privacy Policy' });
  } else if (currentPath === '/cookie') {
    items.push({ label: 'Cookie Preferences' });
  } else if (currentPath === '/impressum') {
    items.push({ label: 'Impressum' });
  } else if (currentPath === '/editorial-policy') {
    items.push({
      label:
        lang === 'de'
          ? 'Redaktionsrichtlinie'
          : lang === 'fr'
          ? 'Politique Éditoriale'
          : lang === 'en'
          ? 'Editorial Policy'
          : 'Policy Editoriale',
    });
  } else if (currentPath === '/admin/affiliates') {
    items.push({ label: 'Admin Console', path: '/admin/affiliates' }, { label: 'Affiliati & Agenti' });
  } else if (currentPath === '/admin/payouts') {
    items.push({ label: 'Admin Console', path: '/admin/affiliates' }, { label: 'Payouts & Fatture' });
  } else if (currentPath === '/affiliate') {
    items.push({ label: 'Area Agenti CO 418a' });
  } else {
    items.push({ label: currentPath.replace('/', '') });
  }

  return items;
}

function NotFoundView({
  lang,
  onNavigate,
}: {
  lang: Language;
  onNavigate: (path: string) => void;
}) {
  const homeHref = lang === 'it' ? '/' : `/?lang=${lang}`;
  const servicesHref = lang === 'it' ? '/servizi' : `/servizi?lang=${lang}`;

  const handleNav = (e: MouseEvent<HTMLAnchorElement>, path: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
      return;
    }
    e.preventDefault();
    onNavigate(path);
  };

  return (
    <section className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 py-20 lg:py-28">
      <div className="mx-auto max-w-xl rounded-3xl border border-[#E5E2DC] dark:border-[#292524] bg-white dark:bg-[#1C1917] p-8 sm:p-10 text-center space-y-6 shadow-sm dark:shadow-none">
        <p className="font-mono text-xs uppercase tracking-wider text-[#0F766E] dark:text-[#2DD4BF]">
          404
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#141210] dark:text-[#FAFAF9]">
          Pagina non trovata
        </h1>
        <p className="text-sm sm:text-base text-[#57534E] dark:text-[#A8A29E]">
          Il percorso richiesto non è disponibile. Torna alla home oppure esplora i nostri servizi.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <a
            href={homeHref}
            onClick={(e) => handleNav(e, '/')}
            className="inline-flex items-center justify-center rounded-full bg-[#2DD4BF] px-5 py-2.5 text-sm font-semibold text-[#0C0A09] hover:opacity-90 transition-opacity min-h-[42px]"
          >
            Torna alla Home
          </a>
          <a
            href={servicesHref}
            onClick={(e) => handleNav(e, '/servizi')}
            className="inline-flex items-center justify-center rounded-full border border-[#E5E2DC] dark:border-[#292524] bg-[#F8F7F4] dark:bg-[#0C0A09] px-5 py-2.5 text-sm font-semibold text-[#141210] dark:text-[#FAFAF9] hover:border-[#0F766E] dark:hover:border-[#2DD4BF] transition-colors min-h-[42px]"
          >
            Servizi
          </a>
        </div>
      </div>
    </section>
  );
}

export default function App() {
  const initial = parseUrlState();
  const [currentPath, setCurrentPath] = useState<string>(initial.path);
  const [lang, setLang] = useState<Language>(initial.lang);
  const [filter, setFilter] = useState<ProjectFilter>(initial.filter);
  const [city, setCity] = useState<TicinoCitySlug>(initial.city);
  const [showCookieModal, setShowCookieModal] = useState(false);
  const [theme, setTheme] = useState<ThemeMode>(() => {
    if (typeof document !== 'undefined') {
      return document.documentElement.classList.contains('dark') ? 'dark' : 'light';
    }
    return 'dark';
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
      root.style.colorScheme = 'dark';
    } else {
      root.classList.remove('dark');
      root.style.colorScheme = 'light';
    }
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', theme === 'dark' ? '#0C0A09' : '#F8F7F4');
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // ignore storage access issues
    }
  }, [theme]);

  const handleToggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const [cookiePrefs, setCookiePrefs] = useState<CookiePreferences>(() => {
    try {
      const saved = localStorage.getItem(COOKIE_STORAGE_KEY);
      if (saved) return JSON.parse(saved) as CookiePreferences;
    } catch {
      // ignore storage access issues
    }
    return { necessary: true, analytics: false, decided: false };
  });

  const handleUpdateCookies = useCallback((prefs: CookiePreferences) => {
    setCookiePrefs(prefs);
    try {
      localStorage.setItem(COOKIE_STORAGE_KEY, JSON.stringify(prefs));
    } catch {
      // ignore storage access issues
    }
  }, []);

  // Sync browser back/forward navigation
  useEffect(() => {
    const onPopState = () => {
      const next = parseUrlState();
      setCurrentPath(next.path);
      setLang(next.lang);
      setFilter(next.filter);
      setCity(next.city);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback(
    (nextPath: string, nextCity?: TicinoCitySlug) => {
      const cityFromPath = TICINO_CITIES.find(
        (c) => nextPath === `/servizi/${c.slug}`
      );
      const resolvedCity = cityFromPath ? cityFromPath.slug : nextCity || city;
      setCurrentPath(nextPath);
      if (cityFromPath) setCity(cityFromPath.slug);
      else if (nextCity) setCity(nextCity);

      const url = buildUrl(nextPath, lang, filter, resolvedCity);
      window.history.pushState({}, '', url);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [lang, filter, city]
  );

  const handleFilterChange = useCallback(
    (nextFilter: ProjectFilter) => {
      setFilter(nextFilter);
      const url = buildUrl(currentPath, lang, nextFilter, city);
      window.history.replaceState({}, '', url);
    },
    [currentPath, lang, city]
  );

  const handleChangeLang = useCallback(
    (nextLang: Language) => {
      setLang(nextLang);
      const url = buildUrl(currentPath, nextLang, filter, city);
      window.history.replaceState({}, '', url);
    },
    [currentPath, filter, city]
  );

  const handleSelectCity = useCallback(
    (nextCity: TicinoCitySlug) => {
      setCity(nextCity);
      const isCitySlugPath = TICINO_CITIES.some(
        (c) => currentPath === `/servizi/${c.slug}`
      );
      const targetPath = isCitySlugPath ? `/servizi/${nextCity}` : currentPath;
      if (isCitySlugPath) setCurrentPath(targetPath);
      const url = buildUrl(targetPath, lang, filter, nextCity);
      window.history.replaceState({}, '', url);
    },
    [currentPath, lang, filter]
  );

  const renderRoute = () => {
    if (currentPath === '/' || currentPath === '') {
      return (
        <HomeView
          lang={lang}
          activeFilter={filter}
          onFilterChange={handleFilterChange}
          onNavigate={navigate}
        />
      );
    }

    if (currentPath === '/prodotti') {
      return <ProductsHubView lang={lang} onNavigate={navigate} />;
    }

    if (currentPath.startsWith('/prodotti/')) {
      const slug = currentPath.replace('/prodotti/', '');
      const project = getProjectBySlug(slug);
      if (project && project.engine === 'saas') {
        return (
          <ProductDetailView
            project={project}
            lang={lang}
            onNavigate={navigate}
          />
        );
      }
      return <NotFoundView lang={lang} onNavigate={navigate} />;
    }

    if (currentPath === '/lavori') {
      return <WorksHubView lang={lang} onNavigate={navigate} />;
    }

    if (currentPath.startsWith('/lavori/')) {
      const slug = currentPath.replace('/lavori/', '');
      const project = getProjectBySlug(slug);
      if (project && project.engine === 'agency') {
        return (
          <WorkDetailView
            project={project}
            lang={lang}
            onNavigate={navigate}
          />
        );
      }
      return <NotFoundView lang={lang} onNavigate={navigate} />;
    }

    const localPage = LOCAL_PAGES.find(
      (p) => currentPath === `/servizi/${p.slug}` || currentPath === `/${p.slug}` || currentPath === p.slug
    );
    if (localPage) {
      return <LocalLandingView lang={lang} page={localPage} onNavigate={navigate} />;
    }

    if (currentPath === '/servizi') {
      return (
        <ServicesView
          lang={lang}
          activeCity={city}
          onSelectCity={handleSelectCity}
          onNavigate={navigate}
        />
      );
    }

    if (currentPath.startsWith('/servizi/')) {
      const rawSlug = currentPath.replace('/servizi/', '');
      const isCitySlug = TICINO_CITIES.some((c) => c.slug === rawSlug);
      const isServiceSlug = SERVICES.some((s) => s.slug === rawSlug);
      if (!isCitySlug && !isServiceSlug) {
        return <NotFoundView lang={lang} onNavigate={navigate} />;
      }
      const serviceSlug = isCitySlug ? 'seo-locale' : rawSlug;
      return (
        <ServicesView
          lang={lang}
          activeServiceSlug={serviceSlug}
          activeCity={isCitySlug ? (rawSlug as TicinoCitySlug) : city}
          onSelectCity={handleSelectCity}
          onNavigate={navigate}
        />
      );
    }

    if (currentPath === '/chi-siamo') {
      return <AboutView lang={lang} onNavigate={navigate} />;
    }

    if (currentPath === '/contatti') {
      return <ContactView lang={lang} onNavigate={navigate} />;
    }

    if (currentPath === '/privacy') {
      return (
        <LegalView
          mode="privacy"
          lang={lang}
          cookiePrefs={cookiePrefs}
          onUpdateCookies={handleUpdateCookies}
          onNavigate={navigate}
        />
      );
    }

    if (currentPath === '/cookie') {
      return (
        <LegalView
          mode="cookie"
          lang={lang}
          cookiePrefs={cookiePrefs}
          onUpdateCookies={handleUpdateCookies}
          onNavigate={navigate}
        />
      );
    }

    if (currentPath === '/impressum') {
      return (
        <LegalView
          mode="impressum"
          lang={lang}
          cookiePrefs={cookiePrefs}
          onUpdateCookies={handleUpdateCookies}
          onNavigate={navigate}
        />
      );
    }

    if (currentPath === '/editorial-policy') {
      return (
        <LegalView
          mode="editorial-policy"
          lang={lang}
          cookiePrefs={cookiePrefs}
          onUpdateCookies={handleUpdateCookies}
          onNavigate={navigate}
        />
      );
    }

    if (currentPath === '/admin/affiliates') {
      return <AdminAffiliatesView onNavigate={navigate} />;
    }

    if (currentPath === '/admin/payouts') {
      return <AdminPayoutsView onNavigate={navigate} />;
    }

    if (currentPath === '/affiliate') {
      return <AffiliatePortalView onNavigate={navigate} />;
    }

    // Fallback 404
    return <NotFoundView lang={lang} onNavigate={navigate} />;
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F7F4] text-[#141210] dark:bg-[#0C0A09] dark:text-[#FAFAF9] overflow-x-clip transition-colors duration-200">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2.5 focus:bg-[#2DD4BF] focus:text-[#0C0A09] focus:font-semibold focus:rounded-lg focus:shadow-xl focus:outline-none focus:ring-2 focus:ring-[#141210] dark:focus:ring-[#FAFAF9]"
      >
        Vai al contenuto
      </a>
      <SeoHead currentPath={currentPath} lang={lang} city={city} />
      <Header
        currentPath={currentPath}
        lang={lang}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onNavigate={navigate}
        onChangeLang={handleChangeLang}
      />

      {currentPath !== '/' && !currentPath.startsWith('/admin') && currentPath !== '/affiliate' && (
        <div className="bg-[#F3F1EC] border-b border-[#E5E2DC] dark:bg-[#0C0A09] dark:border-[#292524] py-2.5 px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-[1280px]">
            <Breadcrumbs items={getBreadcrumbItems(currentPath, lang)} onNavigate={navigate} />
          </div>
        </div>
      )}

      <main id="main" className="flex-1 pt-14 lg:pt-16">
        <Suspense
          fallback={
            <div className="min-h-[60vh] flex items-center justify-center bg-[#F8F7F4] text-[#141210] dark:bg-[#0C0A09] dark:text-[#FAFAF9]">
              <div className="animate-pulse flex flex-col items-center gap-4">
                <div className="w-12 h-12 rounded-full border-2 border-[#2DD4BF] border-t-transparent animate-spin"></div>
                <p className="text-sm font-medium tracking-wide">Caricamento in corso...</p>
              </div>
            </div>
          }
        >
          {renderRoute()}
        </Suspense>
      </main>

      <Footer
        lang={lang}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onNavigate={navigate}
        onChangeLang={handleChangeLang}
        onOpenCookieSettings={() => setShowCookieModal(true)}
      />

      <FloatingActions
        lang={lang}
        cookiePrefs={cookiePrefs}
        showCookieModal={showCookieModal}
        onUpdateCookies={handleUpdateCookies}
        onCloseCookieModal={() => setShowCookieModal(false)}
        onNavigate={navigate}
      />
    </div>
  );
}
