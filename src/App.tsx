import React, { useState, useEffect, useRef, Suspense } from 'react';
import { useReducedMotion } from 'framer-motion';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { ProjectShowcase } from './components/ProjectShowcase';
import { LayoutProvider, useLayout } from './context/LayoutContext';
import { ProjectItem } from './types/portfolio';
import { PROJECTS } from './data/portfolioData';
import { ScrollProgressBar } from './components/common/ScrollProgressBar';
import { BackToTop } from './components/common/BackToTop';
import { QuickActionsMenu } from './components/common/QuickActionsMenu';
import { FuturisticSpotlight } from './components/common/FuturisticSpotlight';
import { YogananthCursor } from './components/YogananthCursor.jsx';
import { ScrollSectionReveal } from './components/common/ScrollSectionReveal';
import { ThemeTransitionOverlay } from './components/common/ThemeTransitionOverlay';
import { useGlobalUtmTracking } from './hooks/useGlobalUtmTracking';
import { useErrorMonitoring } from './hooks/useErrorMonitoring';
import { useUrlActivityTracking } from './hooks/useUrlActivityTracking';
import { useControlPlacement } from './hooks/useControlPlacement';
import { trackGa4PageView, trackProjectModalOpen } from './utils/ga4';
import {
  clearProjectParam,
  getCurrentUrlParam,
  hasAnyActivityParams,
  resolveSectionFromUrl,
  toDomSectionId,
  trackProjectParam,
  trackSectionNavigation,
} from './utils/urlActivityTracker';
import { ErrorBoundary } from './components/errors/ErrorBoundary';
import { SectionErrorBoundary } from './components/errors/SectionErrorBoundary';
import { OfflineBanner } from './components/errors/OfflineBanner';
import { AppExceptionPage } from './components/errors/pages/AppExceptionPage';
import { MainLandmarkContext } from './components/errors/ErrorPageLayout';

import {
  createRetryableLazy,
  lazyWithRetry,
  retryDynamicImport,
} from './utils/lazyWithRetry';

const loadSkillsSection = () =>
  retryDynamicImport(() => import('./components/SkillsSection'));
const loadGitHubActivitySection = () =>
  retryDynamicImport(() => import('./components/GitHubActivitySection'));
const loadExperienceSection = () =>
  retryDynamicImport(() => import('./components/ExperienceSection'));
const loadContactSection = () =>
  retryDynamicImport(() => import('./components/ContactSection'));
const loadFooter = () =>
  retryDynamicImport(() => import('./components/Footer'));
const loadWorkspaceSidebar = () =>
  retryDynamicImport(() => import('./components/WorkspaceSidebar'));

const SkillsSection = createRetryableLazy(() =>
  import('./components/SkillsSection').then((m) => ({ default: m.SkillsSection }))
);
const GitHubActivitySection = createRetryableLazy(() =>
  import('./components/GitHubActivitySection').then((m) => ({ default: m.GitHubActivitySection }))
);
const ExperienceSection = createRetryableLazy(() =>
  import('./components/ExperienceSection').then((m) => ({ default: m.ExperienceSection }))
);
const ContactSection = createRetryableLazy(() =>
  import('./components/ContactSection').then((m) => ({ default: m.ContactSection }))
);
const Footer = createRetryableLazy(() =>
  import('./components/Footer').then((m) => ({ default: m.Footer }))
);
const WorkspaceSidebar = createRetryableLazy(() =>
  import('./components/WorkspaceSidebar').then((m) => ({ default: m.WorkspaceSidebar }))
);

const SECTION_LOAD_ORDER = ['overview', 'projects', 'skills', 'github-activity', 'experience', 'contact'] as const;

function getSectionOrderIndex(domId: string): number {
  const idx = SECTION_LOAD_ORDER.indexOf(domId as (typeof SECTION_LOAD_ORDER)[number]);
  return idx === -1 ? 1 : idx;
}

function preloadSectionsThrough(domId: string): Promise<void> {
  const idx = getSectionOrderIndex(domId);
  const promises: Promise<unknown>[] = [];
  if (idx >= 2) promises.push(loadSkillsSection());
  if (idx >= 3) promises.push(loadGitHubActivitySection());
  if (idx >= 4) promises.push(loadExperienceSection());
  if (idx >= 5) {
    promises.push(loadContactSection());
    promises.push(loadFooter());
  }
  return Promise.allSettled(promises).then(() => undefined);
}

interface LazySectionSlotProps {
  id: string;
  forceMount: boolean;
  minHeightClass?: string;
  fallbackLabel: string;
  children: React.ReactNode;
}

const LazySectionSlot: React.FC<LazySectionSlotProps> = ({
  id,
  forceMount,
  minHeightClass = 'min-h-[360px]',
  fallbackLabel,
  children,
}) => {
  const slotRef = useRef<HTMLDivElement | null>(null);
  const [hasEnteredNearViewport, setHasEnteredNearViewport] = useState<boolean>(forceMount);

  useEffect(() => {
    if (forceMount) {
      setHasEnteredNearViewport(true);
      return;
    }
    if (hasEnteredNearViewport) return;
    if (typeof window === 'undefined' || !('IntersectionObserver' in window)) {
      setHasEnteredNearViewport(true);
      return;
    }
    const el = slotRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setHasEnteredNearViewport(true);
          observer.disconnect();
        }
      },
      { rootMargin: '550px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [forceMount, hasEnteredNearViewport]);

  const shouldRender = forceMount || hasEnteredNearViewport;

  return (
    <div id={id} ref={slotRef} className="scroll-mt-14 sm:scroll-mt-16 w-full">
      {shouldRender ? (
        <Suspense
          fallback={
            <div className={`${minHeightClass} border-t border-[var(--border-color)] flex items-center justify-center font-mono text-xs text-[var(--text-muted)]`}>
              {fallbackLabel}
            </div>
          }
        >
          {children}
        </Suspense>
      ) : (
        <div
          aria-hidden="true"
          className={`${minHeightClass} border-t border-[var(--border-color)] bg-[var(--bg-canvas)]`}
        />
      )}
    </div>
  );
};

const ProjectModal = createRetryableLazy(() =>
  import('./components/ProjectModal').then((m) => ({ default: m.ProjectModal }))
);
const ResumeModal = createRetryableLazy(() =>
  import('./components/ResumeModal').then((m) => ({ default: m.ResumeModal }))
);
const TerminalDrawer = createRetryableLazy(() =>
  import('./components/TerminalDrawer').then((m) => ({ default: m.TerminalDrawer }))
);
const SplitScreenWorkspace = createRetryableLazy(() =>
  import('./components/SplitScreenWorkspace').then((m) => ({ default: m.SplitScreenWorkspace }))
);
const ErrorHubModal = createRetryableLazy(() =>
  import('./components/errors/ErrorHubModal').then((m) => ({ default: m.ErrorHubModal }))
);
const NotFoundPage = lazyWithRetry(() =>
  import('./components/errors/pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage }))
);
const OfflinePage = lazyWithRetry(() =>
  import('./components/errors/pages/OfflinePage').then((m) => ({ default: m.OfflinePage }))
);
const ServerErrorPage = lazyWithRetry(() =>
  import('./components/errors/pages/ServerErrorPage').then((m) => ({ default: m.ServerErrorPage }))
);
const AccessDeniedPage = lazyWithRetry(() =>
  import('./components/errors/pages/AccessDeniedPage').then((m) => ({ default: m.AccessDeniedPage }))
);
const RequestTimeoutPage = lazyWithRetry(() =>
  import('./components/errors/pages/RequestTimeoutPage').then((m) => ({ default: m.RequestTimeoutPage }))
);
const BadGatewayPage = lazyWithRetry(() =>
  import('./components/errors/pages/BadGatewayPage').then((m) => ({ default: m.BadGatewayPage }))
);
const ServiceUnavailablePage = lazyWithRetry(() =>
  import('./components/errors/pages/ServiceUnavailablePage').then((m) => ({ default: m.ServiceUnavailablePage }))
);
const GatewayTimeoutPage = lazyWithRetry(() =>
  import('./components/errors/pages/GatewayTimeoutPage').then((m) => ({ default: m.GatewayTimeoutPage }))
);

function PortfolioMainContent() {
  const { layoutMode, setLayoutMode, setActiveSimulatorId, sidebarOpen } = useLayout();
  const shouldReduceMotion = useReducedMotion();
  const controlPlacement = useControlPlacement(layoutMode);
  const [activeProject, setActiveProject] = useState<ProjectItem | null>(null);
  const [isTerminalOpen, setIsTerminalOpen] = useState<boolean>(false);
  const [isResumeModalOpen, setIsResumeModalOpen] = useState<boolean>(false);
  const [isGitHubExportOpen, setIsGitHubExportOpen] = useState<boolean>(false);
  const [isMobileNavOpen, setIsMobileNavOpen] = useState<boolean>(false);
  const [isQuickActionsModalOpen, setIsQuickActionsModalOpen] = useState<boolean>(false);
  const [pendingQuickActionsOpen, setPendingQuickActionsOpen] = useState<boolean>(false);
  const [activeSection, setActiveSection] = useState<string>('overview');
  const [isErrorHubOpen, setIsErrorHubOpen] = useState<boolean>(false);
  const [isSimulatedCrash, setIsSimulatedCrash] = useState<boolean>(false);
  const [mountedThroughIndex, setMountedThroughIndex] = useState<number>(() => {
    if (typeof window === 'undefined') return 1;
    const { domId, hasExplicitSection } = resolveSectionFromUrl();
    return hasExplicitSection ? getSectionOrderIndex(domId) : 1;
  });
  const [hasUserScrolled, setHasUserScrolled] = useState<boolean>(false);
  const { friendlyNotice, dismissNotice } = useErrorMonitoring();
  const lastSpiedSectionRef = useRef<string>('overview');
  const programmaticScrollRef = useRef<{ targetId: string; until: number } | null>(null);
  const scrollAlignCleanupRef = useRef<(() => void) | null>(null);
  const hasRestoredInitialUrlRef = useRef<boolean>(false);

  // Client-side route detection for Error Pages (/404, /offline, etc.)
  const getRouteFromUrl = (): { page: string } => {
    if (typeof window === 'undefined') return { page: 'home' };
    const pathname = window.location.pathname;
    const hash = window.location.hash;

    // Specific custom error routes (e.g. /404, /offline, /500, /403, /408, /502, /503, /504, /app-error)
    const cleanPath = pathname.toLowerCase().replace(/\/$/, '');
    const cleanHash = hash.toLowerCase().replace(/^#\/?/, '').replace(/\/$/, '');

    const errorCodes = ['404', 'offline', '500', '403', '408', '502', '503', '504', 'app-error'];
    for (const code of errorCodes) {
      if (cleanPath === `/${code}` || cleanHash === code || cleanHash === `error/${code}`) {
        return { page: `error-${code === 'app-error' ? 'app' : code}` };
      }
    }

    if (cleanPath.startsWith('/error/')) {
      const sub = cleanPath.replace('/error/', '').split('/')[0];
      return { page: `error-${sub}` };
    }

    // Home or root path
    if (cleanPath === '' || cleanPath === '/' || cleanPath === '/index.html') {
      return { page: 'home' };
    }

    // Any other unrecognized route triggers 404 (Lost in Digital Void)
    return { page: 'error-404' };
  };

  const [route, setRoute] = useState<{ page: string }>(getRouteFromUrl);
  const isAnyModalOpen = Boolean(
    activeProject || isResumeModalOpen || isErrorHubOpen || isTerminalOpen || isGitHubExportOpen
  );

  useUrlActivityTracking({
    isScrollTrackingEnabled: route.page === 'home' && layoutMode === 'standard',
    isModalOpen: isAnyModalOpen || isMobileNavOpen || isQuickActionsModalOpen,
  });

  const getSectionDocumentTop = (el: HTMLElement): number => {
    let checkNode: HTMLElement | null = el;
    let hasTransformAncestor = false;
    while (checkNode && checkNode !== document.body) {
      if (window.getComputedStyle(checkNode).transform !== 'none') {
        hasTransformAncestor = true;
        break;
      }
      checkNode = checkNode.parentElement;
    }
    if (hasTransformAncestor) {
      let top = 0;
      let curr: HTMLElement | null = el;
      while (curr) {
        top += curr.offsetTop;
        curr = curr.offsetParent as HTMLElement | null;
      }
      return top;
    }
    return el.getBoundingClientRect().top + window.scrollY;
  };

  const getHeaderOffset = () => (typeof window !== 'undefined' && window.innerWidth < 640 ? 56 : 64);

  const scrollToSectionId = (sectionId: string, behavior: ScrollBehavior = 'smooth'): boolean => {
    if (typeof window === 'undefined') return false;
    const cleanId = sectionId.replace(/^#/, '').trim().toLowerCase();
    const domId = toDomSectionId(sectionId);
    const resolvedBehavior: ScrollBehavior =
      shouldReduceMotion || behavior === 'auto'
        ? ('instant' as ScrollBehavior)
        : behavior;
    if (domId === 'overview' && cleanId !== 'education' && cleanId !== 'credentials') {
      window.scrollTo({ top: 0, behavior: resolvedBehavior });
      return true;
    }
    const isSubAnchor = cleanId === 'education' || cleanId === 'credentials';
    const el = isSubAnchor
      ? document.getElementById(cleanId)
      : document.getElementById(domId);
    if (el) {
      const offset = getHeaderOffset() + (isSubAnchor ? 16 : 0);
      const top = Math.max(0, getSectionDocumentTop(el) - offset);
      window.scrollTo({ top, behavior: resolvedBehavior });
      return true;
    }
    return false;
  };

  const startProgrammaticScrollAlignment = (
    domId: string,
    behavior: ScrollBehavior = 'smooth',
    initialDelayMs = 0
  ) => {
    if (typeof window === 'undefined') return;
    scrollAlignCleanupRef.current?.();

    let cancelled = false;
    let rafId: number | null = null;
    let delayTimerId: number | null = null;
    let expireTimerId: number | null = null;
    let observer: ResizeObserver | null = null;

    const cleanup = () => {
      cancelled = true;
      if (delayTimerId !== null) window.clearTimeout(delayTimerId);
      if (expireTimerId !== null) window.clearTimeout(expireTimerId);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      observer?.disconnect();
      window.removeEventListener('wheel', cancelOnUserInput);
      window.removeEventListener('touchstart', cancelOnUserInput);
      window.removeEventListener('pointerdown', cancelOnUserInput);
      window.removeEventListener('input', cancelOnUserInput);
      window.removeEventListener('portfolio-cancel-scroll-align', cancelOnUserInput);
    };

    const cancelOnUserInput = () => {
      programmaticScrollRef.current = null;
      cleanup();
    };

    const alignNow = () => {
      if (cancelled) return;
      programmaticScrollRef.current = {
        targetId: domId,
        until: Date.now() + 2800,
      };
      scrollToSectionId(domId, behavior);
    };

    window.addEventListener('wheel', cancelOnUserInput, { passive: true, once: true });
    window.addEventListener('touchstart', cancelOnUserInput, { passive: true, once: true });
    window.addEventListener('pointerdown', cancelOnUserInput, { passive: true, once: true });
    window.addEventListener('input', cancelOnUserInput, { passive: true, once: true });
    window.addEventListener('portfolio-cancel-scroll-align', cancelOnUserInput, { once: true });

    const sectionDomId = toDomSectionId(domId);
    const begin = () => {
      if (cancelled) return;
      alignNow();

      const mainEl = document.getElementById('main-content');
      if (mainEl && 'ResizeObserver' in window) {
        observer = new ResizeObserver(() => {
          if (cancelled) return;
          if (rafId !== null) window.cancelAnimationFrame(rafId);
          rafId = window.requestAnimationFrame(alignNow);
        });
        observer.observe(mainEl);
      }

      if (getSectionOrderIndex(sectionDomId) >= 2) {
        preloadSectionsThrough(sectionDomId)
          .then(() => {
            window.requestAnimationFrame(alignNow);
          })
          .catch(() => {});
      }

      expireTimerId = window.setTimeout(() => {
        cleanup();
      }, 2600);
    };

    if (initialDelayMs > 0) {
      delayTimerId = window.setTimeout(begin, initialDelayMs);
    } else {
      begin();
    }

    scrollAlignCleanupRef.current = cleanup;
  };

  useEffect(() => {
    return () => {
      scrollAlignCleanupRef.current?.();
    };
  }, []);

  const navigateToSection = (
    sectionId: string,
    options: { pushHistory?: boolean; behavior?: ScrollBehavior } = {}
  ) => {
    const domId = toDomSectionId(sectionId);
    const targetOrderIdx = getSectionOrderIndex(domId);
    setMountedThroughIndex((prev) => Math.max(prev, targetOrderIdx));

    const prevLayout = layoutMode;
    if (prevLayout === 'split') {
      setLayoutMode('standard');
    }
    setActiveSection(domId);
    lastSpiedSectionRef.current = domId;
    programmaticScrollRef.current = {
      targetId: domId,
      until: Date.now() + 2400,
    };

    trackSectionNavigation(domId, {
      historyMode: options.pushHistory === false ? 'replace' : 'push',
      clearSectionHash: true,
    });

    const delay = prevLayout === 'split' ? 80 : 0;
    startProgrammaticScrollAlignment(domId, options.behavior ?? 'smooth', delay);
  };

  useEffect(() => {
    const handleHistoryNavigation = () => {
      const nextRoute = getRouteFromUrl();
      setRoute(nextRoute);
      if (nextRoute.page !== 'home') return;

      const { domId, hasExplicitSection, anchorId } = resolveSectionFromUrl();
      const targetOrderIdx = getSectionOrderIndex(domId);
      const scrollTargetId = anchorId ?? domId;
      setMountedThroughIndex((prev) => Math.max(prev, targetOrderIdx));
      setActiveSection(domId);
      lastSpiedSectionRef.current = domId;
      programmaticScrollRef.current = {
        targetId: scrollTargetId,
        until: Date.now() + 2400,
      };
      if (hasExplicitSection) {
        trackSectionNavigation(domId, {
          preserveScroll: true,
          historyMode: 'replace',
          clearSectionHash: !anchorId,
        });
      }
      startProgrammaticScrollAlignment(scrollTargetId, 'smooth', 16);
    };

    window.addEventListener('popstate', handleHistoryNavigation);
    window.addEventListener('hashchange', handleHistoryNavigation);
    return () => {
      window.removeEventListener('popstate', handleHistoryNavigation);
      window.removeEventListener('hashchange', handleHistoryNavigation);
    };
  }, [shouldReduceMotion]);

  // Synchronize document title, meta description, robots, canonical, and OG tags with active route
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const BASE_URL = 'https://iam-mjyogananth.pages.dev';
    const DEFAULT_TITLE = 'Yogananth J | AI Application Developer & Full-Stack Builder';
    const DEFAULT_DESC =
      'Portfolio of Yogananth J: AI Application Developer and Prompt Engineer building RAG pipelines, CrewAI workflows, vision experiments, and React/Next.js web apps.';

    const setMeta = (attr: 'name' | 'property', key: string, content: string) => {
      const el = document.querySelector(`meta[${attr}="${key}"]`);
      if (el) el.setAttribute('content', content);
    };

    const canonicalEl = document.querySelector('link[rel="canonical"]');

    if (route.page.startsWith('error-')) {
      const code = route.page.replace('error-', '').toUpperCase();
      const errTitle = `${code} | Yogananth J`;
      document.title = errTitle;
      setMeta('name', 'robots', 'noindex, nofollow');
      setMeta('name', 'description', DEFAULT_DESC);
      if (canonicalEl) canonicalEl.setAttribute('href', `${BASE_URL}/`);
      setMeta('property', 'og:title', errTitle);
      setMeta('property', 'og:url', `${BASE_URL}/`);
      const errPath =
        typeof window !== 'undefined' && window.location.pathname && window.location.pathname !== '/'
          ? window.location.pathname
          : `/${route.page}`;
      trackGa4PageView(errPath, errTitle);
      return;
    }

    document.title = DEFAULT_TITLE;
    setMeta('name', 'robots', 'index, follow');
    setMeta('name', 'description', DEFAULT_DESC);
    if (canonicalEl) canonicalEl.setAttribute('href', `${BASE_URL}/`);
    setMeta('property', 'og:site_name', 'Yogananth J');
    setMeta('property', 'og:title', DEFAULT_TITLE);
    setMeta('property', 'og:description', DEFAULT_DESC);
    setMeta('property', 'og:url', `${BASE_URL}/`);
    setMeta('name', 'twitter:title', DEFAULT_TITLE);
    setMeta('name', 'twitter:description', DEFAULT_DESC);
    setMeta('name', 'twitter:url', `${BASE_URL}/`);
    trackGa4PageView('/', DEFAULT_TITLE);
  }, [route]);

  // Initial URL activity hydration (?section=..., #section, or default ?section=home)
  useEffect(() => {
    if (route.page !== 'home' || layoutMode !== 'standard' || typeof window === 'undefined') {
      return;
    }

    const { domId, hasExplicitSection, anchorId } = resolveSectionFromUrl();

    if (hasExplicitSection) {
      const targetOrderIdx = getSectionOrderIndex(domId);
      const scrollTargetId = anchorId ?? domId;
      setMountedThroughIndex((prev) => Math.max(prev, targetOrderIdx));
      lastSpiedSectionRef.current = domId;
      setActiveSection(domId);
      trackSectionNavigation(domId, {
        preserveScroll: true,
        historyMode: 'replace',
        clearSectionHash: !anchorId,
      });

      if (!hasRestoredInitialUrlRef.current && domId !== 'overview' && !getCurrentUrlParam('project')) {
        hasRestoredInitialUrlRef.current = true;
        if ('scrollRestoration' in window.history) {
          window.history.scrollRestoration = 'manual';
        }
        programmaticScrollRef.current = {
          targetId: scrollTargetId,
          until: Date.now() + 2800,
        };
        let cancelledByUser = false;
        let mountObserver: MutationObserver | null = null;
        let resizeObserver: ResizeObserver | null = null;
        let alignRaf: number | null = null;
        let settleTimer: number | null = null;

        const alignTarget = () => {
          if (cancelledByUser) return false;
          const found = scrollToSectionId(scrollTargetId, 'instant' as ScrollBehavior);
          if (found && mountObserver) {
            mountObserver.disconnect();
            mountObserver = null;
          }
          return found;
        };

        const scheduleAlign = () => {
          if (cancelledByUser || alignRaf !== null) return;
          alignRaf = window.requestAnimationFrame(() => {
            alignRaf = null;
            alignTarget();
          });
        };

        const handleWindowLoad = () => scheduleAlign();

        const handleUserKey = (e: KeyboardEvent) => {
          if (
            ['Enter', ' ', 'ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End', 'Backspace', 'Delete'].includes(e.key) ||
            (e.key.length === 1 && !e.metaKey && !e.ctrlKey && !e.altKey)
          ) {
            cleanupInitialAlign();
          }
        };

        const cleanupInitialAlign = () => {
          cancelledByUser = true;
          mountObserver?.disconnect();
          mountObserver = null;
          resizeObserver?.disconnect();
          resizeObserver = null;
          if (alignRaf !== null) {
            window.cancelAnimationFrame(alignRaf);
            alignRaf = null;
          }
          if (settleTimer !== null) {
            window.clearTimeout(settleTimer);
            settleTimer = null;
          }
          window.removeEventListener('wheel', cleanupInitialAlign);
          window.removeEventListener('touchstart', cleanupInitialAlign);
          window.removeEventListener('pointerdown', cleanupInitialAlign);
          window.removeEventListener('input', cleanupInitialAlign);
          window.removeEventListener('keydown', handleUserKey);
          window.removeEventListener('portfolio-cancel-scroll-align', cleanupInitialAlign);
          window.removeEventListener('load', handleWindowLoad);
        };

        window.addEventListener('wheel', cleanupInitialAlign, { passive: true, once: true });
        window.addEventListener('touchstart', cleanupInitialAlign, { passive: true, once: true });
        window.addEventListener('pointerdown', cleanupInitialAlign, { passive: true, once: true });
        window.addEventListener('input', cleanupInitialAlign, { passive: true, once: true });
        window.addEventListener('keydown', handleUserKey, { passive: true });
        window.addEventListener('portfolio-cancel-scroll-align', cleanupInitialAlign, { once: true });

        const mainEl = document.getElementById('main-content');
        if (mainEl && 'MutationObserver' in window && !document.getElementById(scrollTargetId)) {
          mountObserver = new MutationObserver(() => {
            if (cancelledByUser) return;
            if (document.getElementById(scrollTargetId)) {
              scheduleAlign();
            }
          });
          mountObserver.observe(mainEl, { childList: true, subtree: true });
        }
        if (mainEl && 'ResizeObserver' in window) {
          resizeObserver = new ResizeObserver(() => {
            if (cancelledByUser) return;
            if (document.getElementById(scrollTargetId)) {
              scheduleAlign();
            }
          });
          resizeObserver.observe(mainEl);
        }

        preloadSectionsThrough(domId)
          .then(() => {
            scheduleAlign();
          })
          .catch(() => {});

        const timer1 = window.setTimeout(alignTarget, 60);
        const timer2 = window.setTimeout(alignTarget, 260);
        const timer3 = window.setTimeout(alignTarget, 650);
        window.addEventListener('load', handleWindowLoad, { once: true });
        if (document.fonts && document.fonts.ready) {
          document.fonts.ready.then(scheduleAlign).catch(() => {});
        }
        settleTimer = window.setTimeout(() => {
          resizeObserver?.disconnect();
          resizeObserver = null;
        }, 2800);
        return () => {
          window.clearTimeout(timer1);
          window.clearTimeout(timer2);
          window.clearTimeout(timer3);
          cleanupInitialAlign();
        };
      }
      hasRestoredInitialUrlRef.current = true;
      return;
    }

    hasRestoredInitialUrlRef.current = true;
    if (!hasAnyActivityParams() && !window.location.hash) {
      trackSectionNavigation('home', { historyMode: 'replace', clearSectionHash: true });
    }
  }, [route.page, layoutMode]);

  // Listen for Error Experience Hub launch events from Terminal or Workspace Controls
  useEffect(() => {
    const handleOpenHub = () => setIsErrorHubOpen(true);
    window.addEventListener('open-error-hub', handleOpenHub);
    return () => window.removeEventListener('open-error-hub', handleOpenHub);
  }, []);

  const handleReturnHome = () => {
    window.history.pushState({}, '', '/');
    setRoute({ page: 'home' });
    navigateToSection('overview', { pushHistory: false });
  };

  const handleGoBack = () => {
    if (window.history.length > 1) {
      window.history.back();
    } else {
      handleReturnHome();
    }
  };

  // Global Keyboard Shortcuts (Cmd+K / Ctrl+K for Terminal)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // If user is focused inside an input/textarea and it's not the terminal shortcut, don't interfere
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsTerminalOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Active section scroll spy (standard layout, rAF throttled)
  useEffect(() => {
    if (layoutMode !== 'standard' || route.page !== 'home') return;
    const sectionIds = ['overview', 'projects', 'skills', 'github-activity', 'experience', 'contact'];
    let rafId: number | null = null;

    const runScrollSpy = () => {
      rafId = null;
      if (window.scrollY > 40) {
        setHasUserScrolled(true);
      }
      const lock = programmaticScrollRef.current;
      if (lock && Date.now() < lock.until) {
        if (lock.targetId === 'overview') {
          if (window.scrollY > 36) return;
        } else {
          const targetEl = document.getElementById(lock.targetId);
          if (targetEl) {
            const targetTop = Math.max(0, getSectionDocumentTop(targetEl) - getHeaderOffset());
            if (Math.abs(window.scrollY - targetTop) > 48) {
              return;
            }
          }
        }
        programmaticScrollRef.current = null;
      }

      let detectedId = 'overview';
      const docEl = document.documentElement;
      const nearBottom = window.innerHeight + window.scrollY >= docEl.scrollHeight - 40;

      if (window.scrollY <= 40) {
        detectedId = 'overview';
      } else if (nearBottom && document.getElementById('contact')) {
        detectedId = 'contact';
      } else {
        for (let i = sectionIds.length - 1; i >= 0; i--) {
          const el = document.getElementById(sectionIds[i]);
          if (el && el.getBoundingClientRect().top <= 160) {
            detectedId = sectionIds[i];
            break;
          }
        }
      }

      if (detectedId !== lastSpiedSectionRef.current) {
        lastSpiedSectionRef.current = detectedId;
        setActiveSection(detectedId);
        if (!isAnyModalOpen) {
          trackSectionNavigation(detectedId, {
            preserveScroll: true,
            historyMode: 'replace',
            clearSectionHash: true,
          });
        }
      }
    };

    const handleScroll = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(runScrollSpy);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [layoutMode, route.page, isAnyModalOpen]);

  // Check for project deep-link in URL search params (?project=...) or hash (#project-...)
  useEffect(() => {
    const syncProjectFromUrl = () => {
      if (typeof window === 'undefined') return;
      const params = new URLSearchParams(window.location.search);
      const projectId = params.get('project');
      const hash = window.location.hash;
      const hashProjectId = hash.startsWith('#project-') ? hash.replace('#project-', '') : null;
      const targetId = projectId || hashProjectId;
      if (targetId) {
        const found = PROJECTS.find((p) => p.id === targetId);
        setActiveProject((prev) => {
          if (!found) return prev ? null : prev;
          return prev?.id === found.id ? prev : found;
        });
      } else {
        setActiveProject((prev) => (prev ? null : prev));
      }
    };

    syncProjectFromUrl();
    window.addEventListener('popstate', syncProjectFromUrl);
    window.addEventListener('hashchange', syncProjectFromUrl);
    return () => {
      window.removeEventListener('popstate', syncProjectFromUrl);
      window.removeEventListener('hashchange', syncProjectFromUrl);
    };
  }, []);

  const handleOpenProjectModal = (project: ProjectItem) => {
    setActiveProject(project);
    trackProjectModalOpen(project.id, project.category);
    trackProjectParam(project.id);
  };

  const handleCloseProjectModal = () => {
    setActiveProject(null);
    clearProjectParam();
  };

  const handleOpenResumeModal = () => {
    setIsResumeModalOpen(true);
  };

  const handleCloseResumeModal = () => {
    setIsResumeModalOpen(false);
  };

  const handleExploreWork = () => {
    navigateToSection('projects');
  };

  function SimulatedCrashTrigger(): never {
    throw new Error('Simulated runtime exception triggered from Error Hub Lab');
  }

  return (
    <div
      className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-main)] flex flex-col font-sans selection:bg-[var(--accent)] selection:text-white relative w-full max-w-full overflow-x-clip"
    >
      {/* Skip to main content link for keyboard and screen-reader users */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[100] focus:px-3 focus:py-2 focus:bg-[var(--accent)] focus:text-white focus:font-mono focus:text-xs focus:font-bold focus:shadow-lg"
      >
        Skip to main content
      </a>

      {/* Simulated crash trigger for testing ErrorBoundary */}
      {isSimulatedCrash && <SimulatedCrashTrigger />}

      {/* Real-time ambient offline warning banner */}
      <OfflineBanner
        onViewOfflinePage={() => {
          window.history.pushState({}, '', '/offline');
          setRoute({ page: 'error-offline' });
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      {/* Viewport Scroll Progress Bar */}
      <ScrollProgressBar />

      {/* Subtle Hardware-Accelerated Ambient Cursor Spotlight (Non-touch devices only) */}
      <FuturisticSpotlight />

      {/* Scoped Custom User Cursor for Home Section (#overview) */}
      <YogananthCursor
        name="Yogananth"
        color="#000000"
        targetSelector="#overview"
        enabled={
          route.page === 'home' &&
          layoutMode === 'standard' &&
          !isAnyModalOpen &&
          !sidebarOpen &&
          !isMobileNavOpen &&
          !isQuickActionsModalOpen
        }
      />

      {/* 3-Zone Sticky Navigation */}
      <Header
        activeSection={activeSection}
        onNavigateSection={(sectionId) => navigateToSection(sectionId)}
        onNavigateTop={() => navigateToSection('overview')}
        onOpenTerminal={() => setIsTerminalOpen(true)}
        onOpenResume={handleOpenResumeModal}
        onMobileMenuChange={setIsMobileNavOpen}
        onOpenQuickActions={() => setPendingQuickActionsOpen(true)}
        controlPlacement={controlPlacement}
        hideUtilityControls={isAnyModalOpen || sidebarOpen}
        quickActionsOpenSignal={pendingQuickActionsOpen && controlPlacement === 'header-docked'}
        onQuickActionsSignalHandled={() => setPendingQuickActionsOpen(false)}
      />

      {/* Customizable Workspace Sidebar Drawer (lazy loaded when opened) */}
      {sidebarOpen && (
        <Suspense fallback={null}>
          <WorkspaceSidebar
            onSelectProject={(id) => {
              const proj = PROJECTS.find((p) => p.id === id);
              if (proj) {
                setActiveSimulatorId(id);
                handleOpenProjectModal(proj);
              }
            }}
          />
        </Suspense>
      )}

      {/* Main Body: Error Page vs Detail Page vs Dual-Pane Split Workbench vs Standard Editorial Flow */}
      {route.page.startsWith('error-') ? (
        <main id="main-content" tabIndex={-1} className="flex-1 w-full max-w-full focus:outline-none">
          <MainLandmarkContext.Provider value={true}>
          <SectionErrorBoundary sectionName="Diagnostic View">
            <Suspense fallback={<div className="min-h-[60vh] flex items-center justify-center font-mono text-xs text-[var(--text-muted)]">Loading diagnostic view...</div>}>
              {route.page === 'error-offline' ? (
                <OfflinePage onReturnHome={handleReturnHome} onGoBack={handleGoBack} />
              ) : route.page === 'error-500' ? (
                <ServerErrorPage onReturnHome={handleReturnHome} onGoBack={handleGoBack} />
              ) : route.page === 'error-403' ? (
                <AccessDeniedPage onReturnHome={handleReturnHome} onGoBack={handleGoBack} />
              ) : route.page === 'error-408' ? (
                <RequestTimeoutPage onReturnHome={handleReturnHome} onGoBack={handleGoBack} />
              ) : route.page === 'error-502' ? (
                <BadGatewayPage onReturnHome={handleReturnHome} onGoBack={handleGoBack} />
              ) : route.page === 'error-503' ? (
                <ServiceUnavailablePage onReturnHome={handleReturnHome} onGoBack={handleGoBack} />
              ) : route.page === 'error-504' ? (
                <GatewayTimeoutPage onReturnHome={handleReturnHome} onGoBack={handleGoBack} />
              ) : route.page === 'error-app' ? (
                <AppExceptionPage onReturnHome={handleReturnHome} onReload={() => window.location.reload()} />
              ) : (
                <NotFoundPage onReturnHome={handleReturnHome} onGoBack={handleGoBack} />
              )}
            </Suspense>
          </SectionErrorBoundary>
          </MainLandmarkContext.Provider>
        </main>
      ) : layoutMode === 'split' ? (
        <main id="main-content" tabIndex={-1} className="flex-1 w-full max-w-full overflow-x-clip focus:outline-none">
          <SectionErrorBoundary sectionName="Split-Screen Workspace">
            <Suspense fallback={<div className="min-h-[60vh] flex items-center justify-center font-mono text-xs text-[var(--text-muted)]">Loading split workspace...</div>}>
              <SplitScreenWorkspace
                onOpenModal={handleOpenProjectModal}
                onOpenTerminal={() => setIsTerminalOpen(true)}
                onNavigateSection={(sectionId) => navigateToSection(sectionId)}
                openQuickActionsSignal={pendingQuickActionsOpen}
                onQuickActionsSignalHandled={() => setPendingQuickActionsOpen(false)}
                hideToolbarUtilities={isAnyModalOpen || sidebarOpen || isMobileNavOpen}
              />
            </Suspense>
          </SectionErrorBoundary>
        </main>
      ) : (
        <main id="main-content" tabIndex={-1} className="flex-1 w-full max-w-full overflow-x-clip focus:outline-none">
          {/* Monolithic Hero Collage Section with Profile Portrait */}
          <SectionErrorBoundary sectionName="Hero Overview">
            <Hero
              onOpenTerminal={() => setIsTerminalOpen(true)}
              onExploreWork={handleExploreWork}
              onOpenResume={handleOpenResumeModal}
            />
          </SectionErrorBoundary>

          {/* Selected Works & Engineered Systems (Grid / List / Bento View) */}
          <SectionErrorBoundary sectionName="Selected Projects">
            <ScrollSectionReveal variant="curtain-rise" duration={0.62}>
              <ProjectShowcase onOpenModal={handleOpenProjectModal} />
            </ScrollSectionReveal>
          </SectionErrorBoundary>

          {/* Core Toolkit & Competencies (Lazy) */}
          <SectionErrorBoundary sectionName="Technical Skills" sectionId="skills">
            <LazySectionSlot
              id="skills"
              forceMount={mountedThroughIndex >= 2}
              fallbackLabel="Loading technical toolkit..."
            >
              <SkillsSection onOpenProject={handleOpenProjectModal} />
            </LazySectionSlot>
          </SectionErrorBoundary>

          {/* GitHub Activity & Open-Source Metrics (Lazy) */}
          <SectionErrorBoundary sectionName="GitHub Activity" sectionId="github-activity">
            <LazySectionSlot
              id="github-activity"
              forceMount={mountedThroughIndex >= 3}
              minHeightClass="min-h-[480px]"
              fallbackLabel="Loading GitHub activity..."
            >
              <GitHubActivitySection onExportModalOpenChange={setIsGitHubExportOpen} />
            </LazySectionSlot>
          </SectionErrorBoundary>

          {/* Verified Milestones & Certifications (Lazy) */}
          <SectionErrorBoundary sectionName="Experience & Milestones" sectionId="experience">
            <LazySectionSlot
              id="experience"
              forceMount={mountedThroughIndex >= 4}
              fallbackLabel="Loading milestones and education..."
            >
              <ExperienceSection onOpenProject={handleOpenProjectModal} />
            </LazySectionSlot>
          </SectionErrorBoundary>

          {/* Contact & Inquiries (Lazy) */}
          <SectionErrorBoundary sectionName="Contact Section" sectionId="contact">
            <LazySectionSlot
              id="contact"
              forceMount={mountedThroughIndex >= 5}
              fallbackLabel="Loading contact form..."
            >
              <ContactSection onOpenResume={handleOpenResumeModal} />
            </LazySectionSlot>
          </SectionErrorBoundary>
        </main>
      )}

      {/* Footer (lazy-loaded with section slots, hidden during dedicated error pages) */}
      {layoutMode === 'standard' && !route.page.startsWith('error-') && (
        <LazySectionSlot
          id="portfolio-footer-slot"
          forceMount={mountedThroughIndex >= 5 || hasUserScrolled}
          minHeightClass="min-h-[180px]"
          fallbackLabel=""
        >
          <Footer onNavigateTop={() => navigateToSection('overview')} />
        </LazySectionSlot>
      )}

      {/* Deep-Dive Project Modal with Interactive Simulator */}
      <SectionErrorBoundary sectionName="Project Details Modal">
        <Suspense fallback={null}>
          {activeProject && (
            <ProjectModal
              project={activeProject}
              onClose={handleCloseProjectModal}
            />
          )}
        </Suspense>
      </SectionErrorBoundary>

      {/* Official Technical Resume & Engineering Dossier Modal */}
      <SectionErrorBoundary sectionName="Resume Modal">
        <Suspense fallback={null}>
          {isResumeModalOpen && (
            <ResumeModal
              isOpen={isResumeModalOpen}
              onClose={handleCloseResumeModal}
            />
          )}
        </Suspense>
      </SectionErrorBoundary>

      {/* Interactive Error Experience Testing Lab Modal */}
      <SectionErrorBoundary sectionName="Error Experience Lab">
        <Suspense fallback={null}>
          {isErrorHubOpen && (
            <ErrorHubModal
              isOpen={isErrorHubOpen}
              onClose={() => setIsErrorHubOpen(false)}
              onSelectErrorRoute={(path) => {
                window.history.pushState({}, '', path);
                setRoute(getRouteFromUrl());
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onTriggerSimulatedCrash={() => setIsSimulatedCrash(true)}
            />
          )}
        </Suspense>
      </SectionErrorBoundary>

      {/* Developer Terminal Console Drawer (Cmd+K) */}
      <SectionErrorBoundary sectionName="Terminal Console">
        <Suspense fallback={null}>
          {isTerminalOpen && (
            <TerminalDrawer
              isOpen={isTerminalOpen}
              onClose={() => setIsTerminalOpen(false)}
              onOpenResume={handleOpenResumeModal}
              onNavigateSection={(sectionId) => {
                navigateToSection(sectionId);
              }}
              onSelectProject={(id) => {
                const p = PROJECTS.find((item) => item.id === id);
                if (p) {
                  setIsTerminalOpen(false);
                  handleOpenProjectModal(p);
                }
              }}
            />
          )}
        </Suspense>
      </SectionErrorBoundary>

      {/* Non-intrusive visitor-friendly runtime fallback notice (hidden when healthy) */}
      {friendlyNotice && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-4 z-[60] sm:max-w-xs px-3 py-2 bg-[var(--bg-surface)] text-[var(--text-main)] border border-[var(--border-color)] shadow-lg font-mono text-[11px] flex items-center justify-between gap-3"
        >
          <span>{friendlyNotice}</span>
          <button
            type="button"
            onClick={dismissNotice}
            aria-label="Dismiss notification"
            className="text-[var(--text-muted)] hover:text-[var(--text-main)] font-bold px-1 cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Outer-gutter floating utilities (>= 1840px) or mobile Quick Actions dialog (< 640px), hidden when modals/sidebar/drawer are active */}
      {!isAnyModalOpen && !sidebarOpen && !isMobileNavOpen && controlPlacement === 'floating-gutter' && (
        <>
          <BackToTop variant="floating" onNavigateTop={() => navigateToSection('overview')} />

          <QuickActionsMenu
            variant="floating"
            openSignal={pendingQuickActionsOpen}
            onOpenSignalHandled={() => setPendingQuickActionsOpen(false)}
            onOpenTerminal={() => setIsTerminalOpen(true)}
            onNavigateSection={(sectionId) => navigateToSection(sectionId)}
          />
        </>
      )}

      {!isAnyModalOpen && !sidebarOpen && !isMobileNavOpen && controlPlacement === 'mobile-integrated' && (
        <QuickActionsMenu
          variant="mobile-modal"
          openSignal={pendingQuickActionsOpen}
          onOpenSignalHandled={() => setPendingQuickActionsOpen(false)}
          onOpenTerminal={() => setIsTerminalOpen(true)}
          onNavigateSection={(sectionId) => navigateToSection(sectionId)}
          onOpenChange={setIsQuickActionsModalOpen}
        />
      )}

      {/* Global Framer Motion Glassmorphism Theme Transition Overlay */}
      <ThemeTransitionOverlay />
    </div>
  );
}

export default function App() {
  useGlobalUtmTracking();

  return (
    <ErrorBoundary>
      <LayoutProvider>
        <PortfolioMainContent />
      </LayoutProvider>
    </ErrorBoundary>
  );
}
