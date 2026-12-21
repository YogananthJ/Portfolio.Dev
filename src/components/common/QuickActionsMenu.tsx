import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
  Zap,
  Sun,
  Moon,
  Laptop,
  ChevronUp,
  X,
  ArrowUp,
  Terminal,
  Volume2,
  VolumeX,
  Layers,
  Code2,
  Award,
  Mail,
  Compass,
} from 'lucide-react';
import { useLayout } from '../../context/LayoutContext';
import { soundFX } from '../../utils/soundEffects';
import { ExpandableIconButton } from './ExpandableIconButton';
import { trackSectionNavigation } from '../../utils/urlActivityTracker';

export type QuickActionsVariant = 'floating' | 'header' | 'mobile-modal' | 'toolbar';

interface QuickActionsMenuProps {
  variant?: QuickActionsVariant;
  hidden?: boolean;
  onOpenTerminal?: () => void;
  onNavigateSection?: (sectionId: string) => void;
  openSignal?: boolean;
  onOpenSignalHandled?: () => void;
  forceCloseSignal?: number;
  onOpenChange?: (open: boolean) => void;
  returnFocusSelector?: string;
  ariaDescribedBy?: string;
  onPointerLeave?: () => void;
  onButtonBlur?: () => void;
  wrapButton?: (button: React.ReactNode) => React.ReactNode;
}

const SECTIONS = [
  { id: 'overview', label: 'Overview', icon: Compass },
  { id: 'projects', label: 'Projects', icon: Layers },
  { id: 'skills', label: 'Skills', icon: Code2 },
  { id: 'experience', label: 'Milestones', icon: Award },
  { id: 'contact', label: 'Contact', icon: Mail },
] as const;

export const QuickActionsMenu: React.FC<QuickActionsMenuProps> = ({
  variant = 'floating',
  hidden = false,
  onOpenTerminal,
  onNavigateSection,
  openSignal = false,
  onOpenSignalHandled,
  forceCloseSignal = 0,
  onOpenChange,
  returnFocusSelector = '#mobile-menu-toggle',
  ariaDescribedBy,
  onPointerLeave,
  onButtonBlur,
  wrapButton,
}) => {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const triggerBtnRef = useRef<HTMLButtonElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const prevForceCloseRef = useRef<number>(forceCloseSignal);
  const shouldReduceMotion = useReducedMotion();

  const {
    appearance,
    setAppearance,
    isDark,
    toggleTheme,
    layoutMode,
    setLayoutMode,
    soundEnabled,
    toggleSound,
  } = useLayout();

  const restoreTriggerFocus = useCallback(() => {
    window.requestAnimationFrame(() => {
      if (variant === 'mobile-modal') {
        const target = document.querySelector<HTMLElement>(returnFocusSelector);
        target?.focus({ preventScroll: true });
      } else {
        triggerBtnRef.current?.focus({ preventScroll: true });
      }
    });
  }, [variant, returnFocusSelector]);

  const closeMenu = useCallback(
    (options: { restoreFocus?: boolean } = {}) => {
      setIsOpen(false);
      if (options.restoreFocus) {
        restoreTriggerFocus();
      }
    },
    [restoreTriggerFocus]
  );

  // Notify parent when open state changes
  useEffect(() => {
    onOpenChange?.(isOpen);
  }, [isOpen, onOpenChange]);

  // Close cleanly if hidden or if parent explicitly forces closure (e.g., sibling header popover opened)
  useEffect(() => {
    if (hidden && isOpen) {
      setIsOpen(false);
    }
  }, [hidden, isOpen]);

  useEffect(() => {
    if (forceCloseSignal !== prevForceCloseRef.current) {
      prevForceCloseRef.current = forceCloseSignal;
      if (isOpen) {
        setIsOpen(false);
      }
    }
  }, [forceCloseSignal, isOpen]);

  // Close if placement variant changes across responsive breakpoints
  useEffect(() => {
    setIsOpen(false);
  }, [variant]);

  // Open deterministically when triggered from Mobile Drawer or event bus
  useEffect(() => {
    if (openSignal) {
      setIsOpen(true);
      onOpenSignalHandled?.();
    }
  }, [openSignal, onOpenSignalHandled]);

  useEffect(() => {
    const handleOpenQuickActions = () => setIsOpen(true);
    window.addEventListener('open-quick-actions', handleOpenQuickActions);
    return () => window.removeEventListener('open-quick-actions', handleOpenQuickActions);
  }, []);

  // Click outside listener for non-modal popover variants
  useEffect(() => {
    if (!isOpen || variant === 'mobile-modal') return;

    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (
        panelRef.current?.contains(target) ||
        triggerBtnRef.current?.contains(target)
      ) {
        return;
      }
      setIsOpen(false);
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen, variant]);

  // Keyboard Escape & focus handling for popover variants
  useEffect(() => {
    if (!isOpen || variant === 'mobile-modal') return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (document.querySelector('[role="dialog"][aria-modal="true"]')) {
          return;
        }
        const focusWasInside =
          panelRef.current?.contains(document.activeElement) ||
          document.activeElement === triggerBtnRef.current;
        e.preventDefault();
        closeMenu({ restoreFocus: Boolean(focusWasInside) });
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, variant, closeMenu]);

  // Modal focus trap, scroll lock, and Escape handling for mobile-modal variant
  useEffect(() => {
    if (!isOpen || variant !== 'mobile-modal') return;

    const prevOverflowY = document.documentElement.style.overflowY;
    document.documentElement.style.overflowY = 'hidden';

    const rafId = window.requestAnimationFrame(() => {
      closeBtnRef.current?.focus({ preventScroll: true });
    });

    const getFocusable = (): HTMLElement[] => {
      const container = panelRef.current;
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
        closeMenu({ restoreFocus: true });
        return;
      }
      if (e.key === 'Tab') {
        const focusables = getFocusable();
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const active = document.activeElement as HTMLElement | null;

        if (!panelRef.current?.contains(active)) {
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
      document.documentElement.style.overflowY = prevOverflowY;
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('keydown', handleKeyDown, true);
    };
  }, [isOpen, variant, closeMenu]);

  const handleJumpToSection = (sectionId: string) => {
    soundFX.playClick(880);
    setIsOpen(false);
    if (onNavigateSection) {
      onNavigateSection(sectionId);
      return;
    }
    trackSectionNavigation(sectionId, { historyMode: 'push' });
    if (layoutMode === 'split') {
      setLayoutMode('standard');
    }
    setTimeout(() => {
      const el = document.getElementById(sectionId);
      if (el) {
        el.scrollIntoView({ behavior: shouldReduceMotion ? 'auto' : 'smooth' });
      } else if (sectionId === 'overview') {
        window.scrollTo({ top: 0, behavior: shouldReduceMotion ? 'auto' : 'smooth' });
      }
    }, 50);
  };

  const handleScrollTop = () => {
    soundFX.playClick(900);
    setIsOpen(false);
    const behavior: ScrollBehavior = shouldReduceMotion ? 'auto' : 'smooth';

    if (layoutMode === 'split') {
      const panes = document.querySelectorAll<HTMLElement>('[data-split-scroll="true"]');
      panes.forEach((pane) => {
        pane.scrollTo({ top: 0, behavior });
      });
      window.scrollTo({ top: 0, behavior });
      return;
    }

    if (onNavigateSection) {
      onNavigateSection('overview');
      return;
    }
    trackSectionNavigation('home', { historyMode: 'push' });
    window.scrollTo({ top: 0, behavior });
  };

  const renderPanelContent = () => (
    <>
      {/* Header */}
      <div className="flex items-center justify-between border-b border-[var(--border-color)] pb-2.5 mb-3">
        <div className="flex items-center gap-2">
          <span className="p-1 bg-[var(--accent)]/10 text-[var(--accent)] border border-[var(--accent)]/30 rounded-xs">
            <Zap className="w-3.5 h-3.5" aria-hidden="true" />
          </span>
          <div>
            <h2
              id="quick-actions-heading"
              className="font-bold uppercase tracking-wider text-[var(--text-main)] text-xs leading-tight"
            >
              Quick Actions
            </h2>
            <div className="text-[10px] text-[var(--text-muted)]">
              Fast Navigation &amp; Mode
            </div>
          </div>
        </div>

        <button
          ref={closeBtnRef}
          onClick={() => {
            soundFX.playClick(600);
            closeMenu({ restoreFocus: true });
          }}
          type="button"
          className="h-8 w-8 inline-flex items-center justify-center border border-transparent hover:border-[var(--border-color)] text-[var(--text-muted)] hover:text-[var(--text-main)] transition-colors cursor-pointer"
          aria-label="Close Quick Actions menu"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>

      {/* 1. Theme & Appearance Section */}
      <div className="mb-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[10px] uppercase font-bold tracking-wider text-[var(--text-muted)]">
            Appearance Mode
          </span>
          <span className="text-[10px] font-bold text-[var(--accent)] uppercase">
            {appearance}
          </span>
        </div>

        {/* Quick 1-Click Toggle Banner */}
        <button
          onClick={() => {
            soundFX.playClick();
            toggleTheme();
          }}
          type="button"
          className="w-full mb-2 py-2 px-3 min-h-[38px] flex items-center justify-between border border-[var(--border-color)] bg-[var(--bg-card)] hover:border-[var(--accent)] text-[var(--text-main)] transition-all cursor-pointer group"
        >
          <div className="flex items-center gap-2">
            {isDark ? (
              <Sun
                className="w-3.5 h-3.5 text-amber-400 group-hover:rotate-45 transition-transform motion-reduce:transition-none motion-reduce:group-hover:rotate-0"
                aria-hidden="true"
              />
            ) : (
              <Moon
                className="w-3.5 h-3.5 text-[var(--accent)] group-hover:-rotate-12 transition-transform motion-reduce:transition-none motion-reduce:group-hover:rotate-0"
                aria-hidden="true"
              />
            )}
            <span className="font-bold text-[11px]">
              {isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            </span>
          </div>
          <span className="text-[10px] text-[var(--text-muted)] font-mono uppercase tracking-wider">
            Toggle
          </span>
        </button>

        {/* Segmented Mode Selector */}
        <div className="grid grid-cols-3 gap-1">
          {[
            { id: 'light', label: 'Light', icon: Sun },
            { id: 'dark', label: 'Dark', icon: Moon },
            { id: 'system', label: 'System', icon: Laptop },
          ].map((item) => {
            const Icon = item.icon;
            const isSelected = appearance === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  soundFX.playClick();
                  setAppearance(item.id as 'light' | 'dark' | 'system');
                }}
                type="button"
                aria-pressed={isSelected}
                className={`min-h-[34px] py-1.5 px-2 text-center border font-bold uppercase transition-colors motion-reduce:transition-none flex items-center justify-center gap-1 text-[10px] cursor-pointer ${
                  isSelected
                    ? 'bg-[var(--accent)] text-white border-[var(--accent)] shadow-xs'
                    : 'bg-[var(--bg-card)] text-[var(--text-muted)] border-[var(--border-color)] hover:text-[var(--text-main)] hover:border-[var(--text-main)]'
                }`}
              >
                <Icon className="w-3 h-3" aria-hidden="true" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Jump to Top-Level Sections */}
      <div className="mb-4">
        <div className="text-[10px] uppercase font-bold tracking-wider text-[var(--text-muted)] mb-2">
          Jump to Section
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          {SECTIONS.map((sec) => {
            const Icon = sec.icon;
            return (
              <button
                key={sec.id}
                onClick={() => handleJumpToSection(sec.id)}
                type="button"
                className="min-h-[36px] p-1.5 flex items-center gap-1.5 text-left border border-[var(--border-color)] bg-[var(--bg-card)] hover:border-[var(--accent)] hover:text-[var(--accent)] text-[var(--text-main)] transition-colors cursor-pointer rounded-xs"
              >
                <Icon className="w-3.5 h-3.5 text-[var(--accent)] shrink-0" aria-hidden="true" />
                <span className="truncate text-[11px] font-medium">{sec.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. System Utilities Strip */}
      <div className="pt-2.5 border-t border-[var(--border-color)] space-y-1.5">
        <div className="text-[10px] uppercase font-bold tracking-wider text-[var(--text-muted)] mb-1">
          System Utilities
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          <button
            onClick={handleScrollTop}
            type="button"
            className="min-h-[36px] py-1.5 px-2 flex items-center justify-center gap-1.5 border border-[var(--border-color)] bg-[var(--bg-card)] hover:border-[var(--text-main)] text-[var(--text-muted)] hover:text-[var(--text-main)] transition-colors cursor-pointer text-[10px] font-bold uppercase"
          >
            <ArrowUp className="w-3 h-3 text-[var(--accent)]" aria-hidden="true" />
            <span>Top of Page</span>
          </button>

          <button
            onClick={toggleSound}
            type="button"
            aria-pressed={soundEnabled}
            aria-label={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
            className="min-h-[36px] py-1.5 px-2 flex items-center justify-center gap-1.5 border border-[var(--border-color)] bg-[var(--bg-card)] hover:border-[var(--text-main)] text-[var(--text-muted)] hover:text-[var(--text-main)] transition-colors motion-reduce:transition-none cursor-pointer text-[10px] font-bold uppercase"
          >
            {soundEnabled ? (
              <Volume2 className="w-3 h-3 text-emerald-400" aria-hidden="true" />
            ) : (
              <VolumeX className="w-3 h-3 text-zinc-400" aria-hidden="true" />
            )}
            <span>{soundEnabled ? 'Audio ON' : 'Audio OFF'}</span>
          </button>
        </div>

        {onOpenTerminal && (
          <button
            onClick={() => {
              soundFX.playClick();
              setIsOpen(false);
              onOpenTerminal();
            }}
            type="button"
            className="w-full min-h-[36px] py-1.5 px-2 flex items-center justify-between border border-[var(--border-color)] bg-[var(--bg-card)] text-[var(--text-main)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors motion-reduce:transition-none cursor-pointer text-[10px] font-mono font-bold mt-1"
          >
            <span className="flex items-center gap-1.5">
              <Terminal className="w-3 h-3 text-[var(--accent)]" aria-hidden="true" />
              <span>Terminal Console</span>
            </span>
            <span className="text-[9px] px-1.5 py-0.5 border border-[var(--border-color)] bg-[var(--bg-surface)] text-[var(--text-main)] rounded-xs">
              Cmd+K
            </span>
          </button>
        )}
      </div>
    </>
  );

  // Mobile (< 640px): no persistent corner button; opens cleanly as modal dialog from Mobile Drawer
  if (variant === 'mobile-modal') {
    if (!isOpen || hidden) return null;
    return (
      <div
        className="fixed inset-0 top-14 z-50 flex items-center justify-center p-3 pb-[max(1rem,env(safe-area-inset-bottom))]"
        role="presentation"
      >
        <div
          className="absolute inset-0 bg-black/60 backdrop-blur-[2px] touch-none"
          aria-hidden="true"
          onClick={() => closeMenu({ restoreFocus: true })}
        />
        <div
          ref={panelRef}
          id="quick-actions-panel"
          role="dialog"
          aria-modal="true"
          aria-labelledby="quick-actions-heading"
          className="relative z-10 w-full max-w-sm max-h-full overflow-y-auto overscroll-contain bg-[var(--bg-surface)] text-[var(--text-main)] border-2 border-[var(--border-color)] shadow-[4px_4px_0px_0px_var(--border-color)] p-4 font-mono text-xs"
        >
          {renderPanelContent()}
        </div>
      </div>
    );
  }

  // Header-docked (640px - 1839px) & Split-screen toolbar variants
  if (variant === 'header' || variant === 'toolbar') {
    if (hidden) return null;

    const triggerButton =
      variant === 'header' ? (
        <button
          ref={triggerBtnRef}
          id="quick-actions-trigger"
          onClick={() => {
            soundFX.playClick(isOpen ? 650 : 850);
            setIsOpen((prev) => !prev);
          }}
          onMouseLeave={onPointerLeave}
          onBlur={onButtonBlur}
          type="button"
          aria-expanded={isOpen}
          aria-controls="quick-actions-panel"
          aria-label="Quick actions"
          aria-describedby={ariaDescribedBy}
          title="Quick Actions"
          className={`inline-flex h-9 w-9 items-center justify-center border transition-colors motion-reduce:transition-none cursor-pointer shrink-0 ${
            isOpen
              ? 'bg-[var(--accent)] text-white border-[var(--accent)]'
              : 'bg-[var(--bg-surface)] text-[var(--text-main)] border-[var(--border-color)] hover:border-[var(--accent)]'
          }`}
        >
          <Zap
            className={`w-4 h-4 shrink-0 ${isOpen ? 'text-white' : 'text-[var(--accent)]'}`}
            aria-hidden="true"
          />
        </button>
      ) : (
        <button
          ref={triggerBtnRef}
          id="quick-actions-trigger"
          onClick={() => {
            soundFX.playClick(isOpen ? 650 : 850);
            setIsOpen((prev) => !prev);
          }}
          type="button"
          aria-expanded={isOpen}
          aria-controls="quick-actions-panel"
          aria-label="Quick actions"
          title="Quick Actions"
          className={`inline-flex items-center justify-center gap-1.5 min-h-[34px] px-2.5 py-1 border font-mono text-[11px] font-bold uppercase tracking-wider rounded-xs transition-colors motion-reduce:transition-none cursor-pointer shrink-0 ${
            isOpen
              ? 'bg-[var(--accent)] text-white border-[var(--accent)]'
              : 'bg-[var(--bg-card)] text-[var(--text-main)] border-[var(--border-color)] hover:border-[var(--accent)] hover:text-[var(--accent)]'
          }`}
        >
          <Zap
            className={`w-3.5 h-3.5 shrink-0 ${isOpen ? 'text-white' : 'text-[var(--accent)]'}`}
            aria-hidden="true"
          />
          <span className="hidden sm:inline">Quick Actions</span>
        </button>
      );

    const panelPositionClass =
      variant === 'header'
        ? 'absolute top-full right-3 sm:right-6 lg:right-8 xl:right-10 mt-2 z-50 w-[320px] sm:w-[336px] max-w-[calc(100vw-1.5rem)] max-h-[calc(100vh-5.25rem)]'
        : 'absolute top-full right-3 sm:right-6 mt-2 z-50 w-[320px] sm:w-[336px] max-w-[calc(100vw-1.5rem)] max-h-[calc(100dvh-9rem)]';

    return (
      <>
        {wrapButton ? wrapButton(triggerButton) : triggerButton}

        {isOpen && (
          <div
            ref={panelRef}
            id="quick-actions-panel"
            role="region"
            aria-labelledby="quick-actions-heading"
            className={`${panelPositionClass} overflow-y-auto overscroll-contain bg-[var(--bg-surface)] text-[var(--text-main)] border-2 border-[var(--border-color)] shadow-[4px_4px_0px_0px_var(--border-color)] p-4 font-mono text-xs select-none`}
          >
            {renderPanelContent()}
          </div>
        )}
      </>
    );
  }

  // Wide Desktop (>= 1840px): Fixed outer bottom-left gutter (zero content overlap)
  if (hidden) return null;

  return (
    <aside
      aria-label="Quick Actions Navigation & Preferences"
      className="fixed bottom-5 left-5 z-30 pointer-events-auto font-mono text-xs select-none"
    >
      {/* Expandable Menu Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            ref={panelRef}
            id="quick-actions-panel"
            role="region"
            aria-labelledby="quick-actions-heading"
            initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.96 }}
            animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.96 }}
            transition={
              shouldReduceMotion ? { duration: 0 } : { duration: 0.2, ease: [0.16, 1, 0.3, 1] }
            }
            className="absolute bottom-full left-0 mb-2 w-72 sm:w-80 max-w-[calc(100vw-1.5rem)] bg-[var(--bg-surface)] text-[var(--text-main)] border-2 border-[var(--border-color)] shadow-2xl p-4 origin-bottom-left max-h-[80vh] overflow-y-auto"
          >
            {renderPanelContent()}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Trigger Button */}
      <ExpandableIconButton
        ref={triggerBtnRef}
        id="quick-actions-trigger"
        variant="floating"
        onClick={() => {
          soundFX.playClick(isOpen ? 650 : 850);
          setIsOpen((prev) => !prev);
        }}
        aria-expanded={isOpen}
        aria-controls="quick-actions-panel"
        aria-label="Quick actions"
        title="Quick Actions"
        className={`inline-flex text-xs font-mono font-bold uppercase tracking-wider bg-[var(--bg-surface)] text-[var(--text-main)] border-2 shadow-md cursor-pointer ${
          isOpen
            ? 'border-[var(--accent)] ring-1 ring-[var(--accent)] text-[var(--accent)]'
            : 'border-[var(--border-color)] hover:border-[var(--accent)]'
        }`}
        icon={
          <Zap
            className={`w-3.5 h-3.5 shrink-0 text-[var(--accent)] transition-transform duration-200 motion-reduce:transition-none motion-reduce:scale-100 ${
              isOpen ? 'scale-110' : ''
            }`}
            aria-hidden="true"
          />
        }
        label={
          <>
            <span>Quick Actions</span>
            <ChevronUp
              className={`w-3.5 h-3.5 shrink-0 text-[var(--text-muted)] transition-transform duration-200 motion-reduce:transition-none ${
                isOpen ? 'rotate-180' : ''
              }`}
              aria-hidden="true"
            />
          </>
        }
      />
    </aside>
  );
};
