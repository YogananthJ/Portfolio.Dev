import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Terminal,
  Menu,
  X,
  Columns2,
  PanelLeft,
  FileText,
  Sun,
  Moon,
  SlidersHorizontal,
  Zap,
} from 'lucide-react';
import { useLayout } from '../context/LayoutContext';
import { soundFX } from '../utils/soundEffects';
import { PreferencesPanelContent } from './LayoutController';
import { ControlPlacement } from '../hooks/useControlPlacement';
import { BackToTop } from './common/BackToTop';
import { QuickActionsMenu } from './common/QuickActionsMenu';

interface HeaderProps {
  onOpenTerminal: () => void;
  onOpenResume?: () => void;
  onNavigateSection: (sectionId: string) => void;
  onNavigateTop?: () => void;
  activeSection: string;
  onMobileMenuChange?: (open: boolean) => void;
  onOpenQuickActions?: () => void;
  controlPlacement?: ControlPlacement;
  hideUtilityControls?: boolean;
  quickActionsOpenSignal?: boolean;
  onQuickActionsSignalHandled?: () => void;
}

const NAV_LINKS = [
  { href: '?section=home', label: 'Overview', id: 'overview' },
  { href: '?section=projects', label: 'Projects', id: 'projects' },
  { href: '?section=skills', label: 'Skills', id: 'skills' },
  { href: '?section=github-activity', label: 'GitHub', id: 'github-activity' },
  { href: '?section=experience', label: 'Milestones', id: 'experience' },
  { href: '?section=contact', label: 'Contact', id: 'contact' },
] as const;

interface HeaderTooltipProps {
  id: string;
  label: string;
  align?: 'left' | 'center' | 'right';
  visible?: boolean;
  className?: string;
  children: React.ReactNode;
}

const HeaderTooltipWrapper: React.FC<HeaderTooltipProps> = ({
  id,
  label,
  align = 'center',
  visible = true,
  className = 'inline-flex',
  children,
}) => {
  const alignClass =
    align === 'left'
      ? 'left-0'
      : align === 'right'
        ? 'right-0'
        : 'left-1/2 -translate-x-1/2';

  return (
    <div className={`relative group/tip ${className}`}>
      {children}
      {visible && (
        <span
          id={id}
          role="tooltip"
          className={`pointer-events-none hidden sm:block absolute top-full ${alignClass} mt-2 z-50 px-2 py-1 text-[10px] font-mono font-bold uppercase tracking-wider whitespace-nowrap bg-[var(--text-main)] text-[var(--bg-canvas)] border border-[var(--border-color)] shadow-[2px_2px_0px_0px_var(--accent)] opacity-0 group-hover/tip:opacity-100 group-focus-within/tip:opacity-100 transition-opacity duration-150 motion-reduce:transition-none`}
        >
          {label}
        </span>
      )}
    </div>
  );
};

export const Header: React.FC<HeaderProps> = ({
  onOpenTerminal,
  onOpenResume,
  onNavigateSection,
  onNavigateTop,
  activeSection,
  onMobileMenuChange,
  onOpenQuickActions,
  controlPlacement = 'header-docked',
  hideUtilityControls = false,
  quickActionsOpenSignal = false,
  onQuickActionsSignalHandled,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [prefsOpen, setPrefsOpen] = useState(false);
  const [quickActionsOpen, setQuickActionsOpen] = useState(false);
  const [forceCloseQuickActions, setForceCloseQuickActions] = useState(0);
  const [tooltipSuppressed, setTooltipSuppressed] = useState(false);

  const {
    layoutMode,
    setLayoutMode,
    splitRatio,
    setSplitRatio,
    toggleSidebar,
    setSidebarOpen,
    sidebarOpen,
    isDark,
    toggleTheme,
  } = useLayout();

  const headerRef = useRef<HTMLElement | null>(null);
  const mobileMenuBtnRef = useRef<HTMLButtonElement | null>(null);
  const mobileDrawerRef = useRef<HTMLDivElement | null>(null);
  const mobileCloseBtnRef = useRef<HTMLButtonElement | null>(null);
  const prefsBtnRef = useRef<HTMLButtonElement | null>(null);
  const prefsPanelRef = useRef<HTMLDivElement | null>(null);

  const closeMobileDrawer = useCallback((options: { restoreFocus?: boolean } = {}) => {
    setMobileMenuOpen(false);
    if (options.restoreFocus) {
      window.requestAnimationFrame(() => {
        mobileMenuBtnRef.current?.focus({ preventScroll: true });
      });
    }
  }, []);

  const closePrefsPanel = useCallback((options: { restoreFocus?: boolean } = {}) => {
    setPrefsOpen(false);
    if (options.restoreFocus) {
      window.requestAnimationFrame(() => {
        prefsBtnRef.current?.focus({ preventScroll: true });
      });
    }
  }, []);

  // Notify parent when mobile drawer opens/closes so cursor & floating controls can pause cleanly
  useEffect(() => {
    onMobileMenuChange?.(mobileMenuOpen);
  }, [mobileMenuOpen, onMobileMenuChange]);

  useEffect(() => {
    return () => {
      onMobileMenuChange?.(false);
    };
  }, [onMobileMenuChange]);

  // Close desktop popovers if sidebar opens
  useEffect(() => {
    if (sidebarOpen) {
      setPrefsOpen(false);
      setForceCloseQuickActions((c) => c + 1);
    }
  }, [sidebarOpen]);

  // Close mobile drawer automatically if viewport expands to desktop (>= 1024px)
  // and close desktop preferences popover if viewport shrinks below sm (< 640px)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const lgMq = window.matchMedia('(min-width: 1024px)');
    const smMq = window.matchMedia('(min-width: 640px)');
    const handleLgChange = (e: MediaQueryListEvent) => {
      if (e.matches && mobileMenuOpen) {
        setMobileMenuOpen(false);
      }
    };
    const handleSmChange = (e: MediaQueryListEvent) => {
      if (!e.matches && prefsOpen) {
        setPrefsOpen(false);
      }
    };
    lgMq.addEventListener('change', handleLgChange);
    smMq.addEventListener('change', handleSmChange);
    return () => {
      lgMq.removeEventListener('change', handleLgChange);
      smMq.removeEventListener('change', handleSmChange);
    };
  }, [mobileMenuOpen, prefsOpen]);

  // Scroll lock while modal mobile drawer is open (preserves exact window.scrollY and sticky header alignment)
  useEffect(() => {
    if (!mobileMenuOpen || typeof document === 'undefined') return;
    const prevHtmlOverflowY = document.documentElement.style.overflowY;
    document.documentElement.style.overflowY = 'hidden';
    return () => {
      document.documentElement.style.overflowY = prevHtmlOverflowY;
    };
  }, [mobileMenuOpen]);

  // Focus initial control and enforce Tab/Shift+Tab focus trap inside modal mobile drawer
  useEffect(() => {
    if (!mobileMenuOpen) return;

    const rafId = window.requestAnimationFrame(() => {
      mobileCloseBtnRef.current?.focus({ preventScroll: true });
    });

    const getFocusableElements = (): HTMLElement[] => {
      const container = mobileDrawerRef.current;
      if (!container) return [];
      return Array.from(
        container.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      ).filter((el) => !el.hasAttribute('hidden') && el.getClientRects().length > 0);
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeMobileDrawer({ restoreFocus: true });
        return;
      }

      if (e.key === 'Tab') {
        const focusables = getFocusableElements();
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const active = document.activeElement as HTMLElement | null;

        if (!mobileDrawerRef.current?.contains(active)) {
          e.preventDefault();
          (e.shiftKey ? last : first).focus();
          return;
        }

        if (e.shiftKey && active === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && active === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown, true);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('keydown', handleKeyDown, true);
    };
  }, [mobileMenuOpen, closeMobileDrawer]);

  // Escape & outside-click handling for desktop Preferences Popover + Tooltip dismissal
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (document.querySelector('[role="dialog"][aria-modal="true"]')) {
          return;
        }
        if (headerRef.current?.querySelector('.group\\/tip:hover, .group\\/tip:focus-within')) {
          setTooltipSuppressed(true);
        }
        if (prefsOpen) {
          const focusWasInside =
            prefsPanelRef.current?.contains(document.activeElement) ||
            document.activeElement === prefsBtnRef.current;
          closePrefsPanel({ restoreFocus: Boolean(focusWasInside) });
        }
      }
    };

    const handleMouseDown = (e: MouseEvent) => {
      if (!prefsOpen) return;
      const target = e.target as Node;
      if (
        prefsPanelRef.current?.contains(target) ||
        prefsBtnRef.current?.contains(target)
      ) {
        return;
      }
      closePrefsPanel({ restoreFocus: false });
    };

    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleMouseDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleMouseDown);
    };
  }, [prefsOpen, closePrefsPanel]);

  const handleNavClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    sectionId: string,
    closeOverlays = false
  ) => {
    if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
      e.preventDefault();
      if (closeOverlays) {
        setPrefsOpen(false);
        setMobileMenuOpen(false);
      }
      onNavigateSection(sectionId);
    }
  };

  const handleToggleSidebar = () => {
    soundFX.playClick();
    setPrefsOpen(false);
    setMobileMenuOpen(false);
    toggleSidebar();
  };

  const handleOpenTerminal = () => {
    soundFX.playClick();
    setPrefsOpen(false);
    setMobileMenuOpen(false);
    setSidebarOpen(false);
    onOpenTerminal();
  };

  const handleOpenResume = () => {
    soundFX.playClick();
    setPrefsOpen(false);
    setMobileMenuOpen(false);
    setSidebarOpen(false);
    onOpenResume?.();
  };

  return (
    <>
      <header
        ref={headerRef}
        className="sticky top-0 z-40 bg-[var(--bg-canvas)]/95 backdrop-blur-md border-b border-[var(--border-color)] transition-colors motion-reduce:transition-none w-full"
      >
      <div className="relative max-w-[1720px] w-full mx-auto px-2.5 min-[360px]:px-3 sm:px-6 lg:px-8 xl:px-10 h-14 sm:h-16 flex items-center justify-between gap-1.5 min-[360px]:gap-2 sm:gap-4 lg:gap-3 xl:gap-6">
        {/* Zone 1: Left — Project Directory Toggle & Brand Wordmark */}
        <div className="flex items-center gap-2 sm:gap-3 min-w-0 shrink-0">
          <HeaderTooltipWrapper
            id="tooltip-directory-toggle"
            label="Project Directory"
            align="left"
            className="hidden sm:inline-flex"
            visible={!tooltipSuppressed && !sidebarOpen}
          >
            <button
              id="directory-sidebar-toggle"
              onClick={handleToggleSidebar}
              onMouseLeave={() => setTooltipSuppressed(false)}
              onBlur={() => setTooltipSuppressed(false)}
              type="button"
              aria-expanded={sidebarOpen}
              aria-describedby={!tooltipSuppressed && !sidebarOpen ? 'tooltip-directory-toggle' : undefined}
              className={`inline-flex h-9 w-9 items-center justify-center border transition-colors motion-reduce:transition-none cursor-pointer shrink-0 ${
                sidebarOpen
                  ? 'bg-[var(--accent-solid)] text-white border-[var(--accent-solid)]'
                  : 'bg-[var(--bg-surface)] text-[var(--text-main)] border-[var(--border-color)] hover:border-[var(--accent)]'
              }`}
              title="Toggle Project Directory"
              aria-label="Toggle Project Directory"
            >
              <PanelLeft className="w-4 h-4" aria-hidden="true" />
            </button>
          </HeaderTooltipWrapper>

          <a
            href="?section=home"
            onClick={(e) => handleNavClick(e, 'overview', true)}
            className="group flex items-center gap-1.5 sm:gap-2 font-display text-[13px] min-[360px]:text-base sm:text-xl lg:text-2xl font-black tracking-tight text-[var(--text-main)] whitespace-nowrap hover:text-[var(--accent)] transition-colors motion-reduce:transition-none"
          >
            <span>YOGANANTH</span>
            <span
              className="w-2 h-2 bg-[var(--accent)] group-hover:scale-125 transition-transform motion-reduce:transition-none motion-reduce:group-hover:scale-100 shrink-0"
              aria-hidden="true"
            />
          </a>
        </div>

        {/* Zone 2: Center — Single Clean 6-Item Desktop Navigation (>= 1024px) */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-3 xl:gap-5 2xl:gap-6 text-xs xl:text-[13px] font-semibold text-[var(--text-muted)] font-mono"
        >
          {NAV_LINKS.map((link) => {
            const isActive = activeSection === link.id && layoutMode === 'standard';
            return (
              <a
                key={link.id}
                href={link.href}
                onClick={(e) => handleNavClick(e, link.id, true)}
                aria-current={isActive ? 'location' : undefined}
                className={`whitespace-nowrap transition-colors motion-reduce:transition-none py-1.5 relative ${
                  isActive
                    ? 'text-[var(--accent-text)] font-bold'
                    : 'hover:text-[var(--text-main)]'
                }`}
              >
                {link.label}
                {isActive && (
                  <span
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-[var(--accent)]"
                    aria-hidden="true"
                  />
                )}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Right — Focused Hierarchy + Adaptive Docked Utilities */}
        <div className="flex items-center gap-1 min-[360px]:gap-1.5 xl:gap-2 shrink-0">
          {/* Adaptive Back to Top (Header-docked on 640px-1839px & Mobile <640px when scrolled) */}
          {(controlPlacement === 'header-docked' || controlPlacement === 'mobile-integrated') && (
            <BackToTop
              variant="header"
              hidden={hideUtilityControls || mobileMenuOpen}
              onNavigateTop={onNavigateTop}
              ariaDescribedBy={
                !tooltipSuppressed && !prefsOpen && !quickActionsOpen
                  ? 'tooltip-back-to-top'
                  : undefined
              }
              onPointerLeave={() => setTooltipSuppressed(false)}
              onButtonBlur={() => setTooltipSuppressed(false)}
              wrapButton={(btn) => (
                <HeaderTooltipWrapper
                  id="tooltip-back-to-top"
                  label="Back to top"
                  align="center"
                  visible={!tooltipSuppressed && !prefsOpen && !quickActionsOpen}
                >
                  {btn}
                </HeaderTooltipWrapper>
              )}
            />
          )}

          {/* Adaptive Quick Actions Trigger (Header-docked on 640px-1839px) */}
          {controlPlacement === 'header-docked' && (
            <QuickActionsMenu
              variant="header"
              hidden={hideUtilityControls || mobileMenuOpen}
              onOpenTerminal={onOpenTerminal}
              onNavigateSection={onNavigateSection}
              openSignal={quickActionsOpenSignal}
              onOpenSignalHandled={onQuickActionsSignalHandled}
              forceCloseSignal={forceCloseQuickActions}
              onOpenChange={(open) => {
                setQuickActionsOpen(open);
                if (open) {
                  setPrefsOpen(false);
                }
              }}
              ariaDescribedBy={
                !tooltipSuppressed && !prefsOpen && !quickActionsOpen
                  ? 'tooltip-quick-actions'
                  : undefined
              }
              onPointerLeave={() => setTooltipSuppressed(false)}
              onButtonBlur={() => setTooltipSuppressed(false)}
              wrapButton={(btn) => (
                <HeaderTooltipWrapper
                  id="tooltip-quick-actions"
                  label="Quick Actions"
                  align="center"
                  visible={!tooltipSuppressed && !prefsOpen && !quickActionsOpen}
                >
                  {btn}
                </HeaderTooltipWrapper>
              )}
            />
          )}

          {/* 1. Theme Toggle (All Viewports) */}
          <HeaderTooltipWrapper
            id="tooltip-theme-toggle"
            label={isDark ? 'Light Mode' : 'Dark Mode'}
            align="center"
            visible={!tooltipSuppressed && !prefsOpen && !quickActionsOpen}
          >
            <button
              id="header-theme-toggle"
              onClick={() => {
                soundFX.playClick();
                setTooltipSuppressed(false);
                toggleTheme();
              }}
              onMouseLeave={() => setTooltipSuppressed(false)}
              onBlur={() => setTooltipSuppressed(false)}
              type="button"
              aria-label={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              aria-describedby={
                !tooltipSuppressed && !prefsOpen && !quickActionsOpen
                  ? 'tooltip-theme-toggle'
                  : undefined
              }
              title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              className="inline-flex h-8 w-8 min-[360px]:h-9 min-[360px]:w-9 items-center justify-center border border-[var(--border-color)] bg-[var(--bg-surface)] text-[var(--text-main)] hover:border-[var(--accent)] transition-colors motion-reduce:transition-none cursor-pointer shrink-0"
            >
              {isDark ? (
                <Sun className="w-4 h-4 text-amber-400" aria-hidden="true" />
              ) : (
                <Moon className="w-4 h-4 text-[var(--text-main)]" aria-hidden="true" />
              )}
            </button>
          </HeaderTooltipWrapper>

          {/* 2. Terminal Button (>= 640px; inside Mobile Drawer < 640px) */}
          <HeaderTooltipWrapper
            id="tooltip-terminal-toggle"
            label="Terminal (⌘K)"
            align="center"
            className="hidden sm:inline-flex"
            visible={!tooltipSuppressed && !prefsOpen && !quickActionsOpen}
          >
            <button
              id="header-terminal-toggle"
              onClick={handleOpenTerminal}
              onMouseLeave={() => setTooltipSuppressed(false)}
              onBlur={() => setTooltipSuppressed(false)}
              type="button"
              aria-label="Open Developer Terminal Console (Cmd+K)"
              aria-describedby={
                !tooltipSuppressed && !prefsOpen && !quickActionsOpen
                  ? 'tooltip-terminal-toggle'
                  : undefined
              }
              title="Open Developer Terminal Console (Cmd+K)"
              className="inline-flex h-9 w-9 items-center justify-center border border-[var(--border-color)] bg-[var(--bg-surface)] text-[var(--text-main)] hover:border-[var(--accent)] transition-colors motion-reduce:transition-none cursor-pointer shrink-0"
            >
              <Terminal className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
            </button>
          </HeaderTooltipWrapper>

          {/* 3. Preferences Control Panel Toggle (>= 640px; inside Mobile Drawer < 640px) */}
          <HeaderTooltipWrapper
            id="tooltip-preferences-toggle"
            label="Preferences"
            align="right"
            className="hidden sm:inline-flex"
            visible={!tooltipSuppressed && !prefsOpen && !quickActionsOpen}
          >
            <button
              ref={prefsBtnRef}
              id="preferences-panel-toggle"
              onClick={() => {
                soundFX.playClick();
                setTooltipSuppressed(false);
                setMobileMenuOpen(false);
                setForceCloseQuickActions((c) => c + 1);
                setPrefsOpen((prev) => !prev);
              }}
              onMouseLeave={() => setTooltipSuppressed(false)}
              onBlur={() => setTooltipSuppressed(false)}
              type="button"
              aria-expanded={prefsOpen}
              aria-controls="preferences-control-panel"
              aria-label="Open preferences"
              aria-describedby={
                !tooltipSuppressed && !prefsOpen && !quickActionsOpen
                  ? 'tooltip-preferences-toggle'
                  : undefined
              }
              title="Open preferences"
              className={`inline-flex h-9 w-9 items-center justify-center border transition-colors motion-reduce:transition-none cursor-pointer shrink-0 ${
                prefsOpen
                  ? 'bg-[var(--accent-solid)] text-white border-[var(--accent-solid)]'
                  : 'bg-[var(--bg-surface)] text-[var(--text-main)] border-[var(--border-color)] hover:border-[var(--accent)]'
              }`}
            >
              <SlidersHorizontal className="w-4 h-4" aria-hidden="true" />
            </button>
          </HeaderTooltipWrapper>

          {/* 4. Primary Neo-Brutalist Resume CTA (All Viewports) */}
          {onOpenResume && (
            <button
              id="header-resume-btn"
              onClick={handleOpenResume}
              type="button"
              aria-label="View & Download Official Engineering Resume"
              title="View & Download Official Engineering Resume"
              className="inline-flex h-8 min-[360px]:h-9 px-2 min-[360px]:px-2.5 sm:px-3.5 items-center justify-center gap-1 min-[360px]:gap-1.5 text-[11px] sm:text-xs font-mono font-bold uppercase tracking-wider bg-[var(--accent-solid)] hover:bg-[var(--accent-solid-hover)] text-white border-2 border-[var(--border-color)] shadow-[2px_2px_0px_0px_var(--border-color)] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none transition-all motion-reduce:transition-none motion-reduce:active:translate-x-0 motion-reduce:active:translate-y-0 cursor-pointer shrink-0"
            >
              <FileText className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Resume</span>
            </button>
          )}

          {/* Mobile / Tablet Hamburger Toggle (< 1024px) */}
          <button
            ref={mobileMenuBtnRef}
            id="mobile-menu-toggle"
            onClick={() => {
              soundFX.playClick();
              setPrefsOpen(false);
              setForceCloseQuickActions((c) => c + 1);
              setMobileMenuOpen((prev) => !prev);
            }}
            type="button"
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-drawer"
            aria-haspopup="dialog"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className={`flex lg:hidden h-8 w-8 min-[360px]:h-9 min-[360px]:w-9 sm:h-11 sm:w-11 items-center justify-center border transition-colors motion-reduce:transition-none cursor-pointer shrink-0 ${
              mobileMenuOpen
                ? 'bg-[var(--accent-solid)] text-white border-[var(--accent-solid)]'
                : 'bg-[var(--bg-surface)] text-[var(--text-main)] border-[var(--border-color)] hover:border-[var(--accent)]'
            }`}
          >
            {mobileMenuOpen ? (
              <X className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Menu className="w-4 h-4" aria-hidden="true" />
            )}
          </button>
        </div>

        {/* Desktop Preferences Control Panel Popover (Anchored & Viewport-Clamped) */}
        {prefsOpen && (
          <div
            ref={prefsPanelRef}
            id="preferences-control-panel"
            role="region"
            aria-labelledby="preferences-panel-heading"
            className="hidden sm:block absolute top-full right-3 sm:right-6 lg:right-8 xl:right-10 mt-2 z-50 w-[320px] sm:w-[336px] max-w-[calc(100vw-1.5rem)] max-h-[calc(100vh-5.25rem)] overflow-y-auto overscroll-contain bg-[var(--bg-surface)] text-[var(--text-main)] border-2 border-[var(--border-color)] shadow-[4px_4px_0px_0px_var(--border-color)] p-4"
          >
            <div className="flex items-start justify-between gap-3 border-b border-[var(--border-color)] pb-2.5 mb-3.5 font-mono">
              <div>
                <h2
                  id="preferences-panel-heading"
                  className="text-xs font-bold uppercase tracking-wider text-[var(--text-main)] leading-tight"
                >
                  CONTROL PANEL
                </h2>
                <p className="text-[10px] uppercase tracking-wider text-[var(--text-muted)] mt-0.5">
                  INTERFACE PREFERENCES
                </p>
              </div>
              <button
                type="button"
                onClick={() => closePrefsPanel({ restoreFocus: true })}
                aria-label="Close preferences"
                className="h-7 w-7 inline-flex items-center justify-center border border-[var(--border-color)] bg-[var(--bg-card)] text-[var(--text-muted)] hover:text-[var(--text-main)] hover:border-[var(--accent)] transition-colors motion-reduce:transition-none cursor-pointer shrink-0"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>

            <PreferencesPanelContent
              includeWorkspaceControls={true}
              onRequestClose={() => setPrefsOpen(false)}
            />
          </div>
        )}
      </div>
      </header>

      {/* Modal Mobile/Tablet Drawer (< 1024px) — outside backdrop-blur header so fixed inset-0 tracks viewport */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 top-14 sm:top-16 z-50 lg:hidden flex flex-col"
          role="presentation"
        >
          {/* Isolated Click Backdrop */}
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-[2px] touch-none"
            aria-hidden="true"
            onClick={(e) => {
              e.stopPropagation();
              closeMobileDrawer({ restoreFocus: true });
            }}
          />

          {/* Drawer Sheet */}
          <div
            ref={mobileDrawerRef}
            id="mobile-nav-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation and controls"
            className="relative z-10 w-full max-h-full overflow-y-auto overscroll-contain bg-[var(--bg-surface)] text-[var(--text-main)] border-b-2 border-[var(--border-color)] shadow-2xl px-4 pt-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] space-y-5 font-mono"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Drawer Header */}
            <div className="flex items-center justify-between border-b border-[var(--border-color)] pb-2.5">
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-[var(--text-main)]">
                  Navigation &amp; Controls
                </div>
                <div className="text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                  Portfolio Directory &amp; Preferences
                </div>
              </div>
              <button
                ref={mobileCloseBtnRef}
                type="button"
                onClick={() => closeMobileDrawer({ restoreFocus: true })}
                aria-label="Close navigation menu"
                className="h-10 w-10 inline-flex items-center justify-center border border-[var(--border-color)] bg-[var(--bg-card)] text-[var(--text-main)] hover:border-[var(--accent)] cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            {/* GROUP 01 — NAVIGATION */}
            <section aria-labelledby="mobile-group-navigation" className="space-y-2">
              <h2
                id="mobile-group-navigation"
                className="text-[10px] font-bold uppercase tracking-widest text-[var(--text-muted)]"
              >
                01 / NAVIGATION
              </h2>
              <nav aria-label="Mobile navigation" className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                {NAV_LINKS.map((link) => {
                  const isActive = activeSection === link.id && layoutMode === 'standard';
                  return (
                    <a
                      key={link.id}
                      href={link.href}
                      onClick={(e) => handleNavClick(e, link.id, true)}
                      aria-current={isActive ? 'location' : undefined}
                      className={`min-h-[42px] px-3 py-2 flex items-center text-xs font-bold border transition-colors motion-reduce:transition-none ${
                        isActive
                          ? 'bg-[var(--accent-solid)] text-white border-[var(--accent-solid)]'
                          : 'bg-[var(--bg-card)] text-[var(--text-main)] border-[var(--border-color)] hover:border-[var(--accent)]'
                      }`}
                    >
                      {link.label}
                    </a>
                  );
                })}
              </nav>
            </section>

            {/* GROUP 02 — DEVELOPER TOOLS */}
            <section
              aria-labelledby="mobile-group-tools"
              className="pt-3 border-t border-[var(--border-color)] space-y-2.5"
            >
              <h2
                id="mobile-group-tools"
                className="text-[10px] font-bold uppercase tracking-widest text-[var(--text-muted)]"
              >
                02 / DEVELOPER TOOLS
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <button
                  onClick={handleOpenTerminal}
                  type="button"
                  className="min-h-[42px] py-2 px-3 text-xs font-bold uppercase bg-[var(--bg-card)] border border-[var(--border-color)] hover:border-[var(--accent)] text-[var(--text-main)] flex items-center justify-center gap-2 cursor-pointer transition-colors motion-reduce:transition-none"
                >
                  <Terminal className="w-4 h-4 text-[var(--accent)] shrink-0" aria-hidden="true" />
                  <span>Open Terminal (CLI)</span>
                </button>

                <button
                  onClick={() => {
                    soundFX.playClick();
                    setMobileMenuOpen(false);
                    if (onOpenQuickActions) {
                      onOpenQuickActions();
                    } else {
                      window.requestAnimationFrame(() => {
                        window.dispatchEvent(new CustomEvent('open-quick-actions'));
                      });
                    }
                  }}
                  type="button"
                  className="min-h-[42px] py-2 px-3 text-xs font-bold uppercase bg-[var(--bg-card)] border border-[var(--border-color)] hover:border-[var(--accent)] text-[var(--text-main)] flex items-center justify-center gap-2 cursor-pointer transition-colors motion-reduce:transition-none"
                >
                  <Zap className="w-4 h-4 text-[var(--accent)] shrink-0" aria-hidden="true" />
                  <span>Quick Actions</span>
                </button>

                <button
                  onClick={handleToggleSidebar}
                  type="button"
                  aria-pressed={sidebarOpen}
                  className="min-h-[42px] py-2 px-3 text-xs font-bold uppercase bg-[var(--bg-card)] border border-[var(--border-color)] hover:border-[var(--accent)] text-[var(--text-main)] flex items-center justify-center gap-2 cursor-pointer transition-colors motion-reduce:transition-none"
                >
                  <PanelLeft className="w-4 h-4 text-[var(--accent)] shrink-0" aria-hidden="true" />
                  <span>Project Directory</span>
                </button>

                <button
                  onClick={() => {
                    soundFX.playClick();
                    setLayoutMode(layoutMode === 'split' ? 'standard' : 'split');
                    setMobileMenuOpen(false);
                  }}
                  type="button"
                  aria-pressed={layoutMode === 'split'}
                  className={`min-h-[42px] py-2 px-3 text-xs font-bold uppercase border flex items-center justify-center gap-2 cursor-pointer transition-colors motion-reduce:transition-none ${
                    layoutMode === 'split'
                      ? 'bg-[var(--accent-solid)] text-white border-[var(--accent-solid)]'
                      : 'bg-[var(--bg-card)] text-[var(--text-main)] border-[var(--border-color)] hover:border-[var(--accent)]'
                  }`}
                >
                  <Columns2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{layoutMode === 'split' ? 'Exit Split View' : 'Split-Screen Mode'}</span>
                </button>
              </div>

              {layoutMode === 'split' && (
                <div className="pt-1">
                  <span className="block text-[10px] uppercase tracking-wider text-[var(--text-muted)] font-bold mb-1.5">
                    Split Screen Ratio
                  </span>
                  <div className="grid grid-cols-3 gap-1.5">
                    {[
                      { ratio: 40, label: '40 / 60' },
                      { ratio: 50, label: '50 / 50' },
                      { ratio: 60, label: '60 / 40' },
                    ].map((item) => (
                      <button
                        key={item.ratio}
                        onClick={() => {
                          soundFX.playClick();
                          setSplitRatio(item.ratio);
                        }}
                        type="button"
                        aria-pressed={splitRatio === item.ratio}
                        className={`min-h-[34px] py-1 border text-[11px] font-bold cursor-pointer ${
                          splitRatio === item.ratio
                            ? 'bg-[var(--accent-solid)] text-white border-[var(--accent-solid)]'
                            : 'bg-[var(--bg-card)] text-[var(--text-muted)] border-[var(--border-color)] hover:text-[var(--text-main)]'
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </section>

            {/* GROUP 03 — PREFERENCES */}
            <section
              aria-labelledby="mobile-group-preferences"
              className="pt-3 border-t border-[var(--border-color)] space-y-2.5"
            >
              <h2
                id="mobile-group-preferences"
                className="text-[10px] font-bold uppercase tracking-widest text-[var(--text-muted)]"
              >
                03 / PREFERENCES
              </h2>
              <PreferencesPanelContent
                includeWorkspaceControls={false}
                onRequestClose={() => setMobileMenuOpen(false)}
              />
            </section>
          </div>
        </div>
      )}
    </>
  );
};
