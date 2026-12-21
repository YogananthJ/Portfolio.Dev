import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { ArrowUp } from 'lucide-react';
import { ExpandableLabel, useTouchExpandPreview } from './ExpandableIconButton';
import { useLayout } from '../../context/LayoutContext';
import { soundFX } from '../../utils/soundEffects';

const SHOW_SCROLL_THRESHOLD_PX = 32;
const HIDE_SCROLL_THRESHOLD_PX = 12;

export type BackToTopVariant = 'floating' | 'header' | 'toolbar';

interface BackToTopProps {
  onNavigateTop?: () => void;
  variant?: BackToTopVariant;
  hidden?: boolean;
  ariaDescribedBy?: string;
  onPointerLeave?: () => void;
  onButtonBlur?: () => void;
  wrapButton?: (button: React.ReactNode) => React.ReactNode;
}

export const BackToTop: React.FC<BackToTopProps> = ({
  onNavigateTop,
  variant = 'floating',
  hidden = false,
  ariaDescribedBy,
  onPointerLeave,
  onButtonBlur,
  wrapButton,
}) => {
  const [isActive, setIsActive] = useState<boolean>(false);
  const isActiveRef = useRef<boolean>(false);
  const shouldReduceMotion = useReducedMotion();
  const touchPreviewProps = useTouchExpandPreview();
  const { layoutMode } = useLayout();

  useEffect(() => {
    let rafId: number | null = null;

    const getEffectiveScrollY = (): number => {
      const winY =
        window.scrollY ?? window.pageYOffset ?? document.documentElement.scrollTop ?? 0;

      if (layoutMode === 'split') {
        const panes = document.querySelectorAll<HTMLElement>('[data-split-scroll="true"]');
        let maxPaneScroll = 0;
        panes.forEach((pane) => {
          if (pane.scrollTop > maxPaneScroll) {
            maxPaneScroll = pane.scrollTop;
          }
        });
        return Math.max(winY, maxPaneScroll);
      }

      return winY;
    };

    const updateVisibility = () => {
      rafId = null;
      const scrollY = getEffectiveScrollY();

      const currentlyActive = isActiveRef.current;
      const nextActive = currentlyActive
        ? scrollY > HIDE_SCROLL_THRESHOLD_PX
        : scrollY >= SHOW_SCROLL_THRESHOLD_PX;

      if (nextActive !== currentlyActive) {
        isActiveRef.current = nextActive;
        setIsActive(nextActive);
      }
    };

    const handleScroll = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(updateVisibility);
    };

    // Run initial scroll detection on mount and layout switches
    updateVisibility();

    window.addEventListener('scroll', handleScroll, { passive: true });
    document.addEventListener('scroll', handleScroll, { passive: true, capture: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      document.removeEventListener('scroll', handleScroll, true);
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [layoutMode]);

  const scrollToTop = () => {
    soundFX.playClick(900);
    const behavior: ScrollBehavior = shouldReduceMotion ? 'auto' : 'smooth';

    if (layoutMode === 'split') {
      const panes = document.querySelectorAll<HTMLElement>('[data-split-scroll="true"]');
      panes.forEach((pane) => {
        pane.scrollTo({ top: 0, behavior });
      });
      window.scrollTo({ top: 0, behavior });
      return;
    }

    if (onNavigateTop) {
      onNavigateTop();
      return;
    }

    window.scrollTo({ top: 0, behavior });
  };

  if (variant === 'header') {
    if (!isActive || hidden) return null;
    const button = (
      <button
        id="back-to-top-btn"
        onClick={scrollToTop}
        onMouseLeave={onPointerLeave}
        onBlur={onButtonBlur}
        type="button"
        aria-label="Back to top"
        aria-describedby={ariaDescribedBy}
        title="Back to top"
        className="inline-flex h-8 w-8 min-[360px]:h-9 min-[360px]:w-9 items-center justify-center border border-[var(--border-color)] bg-[var(--bg-surface)] text-[var(--text-main)] hover:border-[var(--accent)] hover:text-[var(--accent)] active:scale-[0.96] transition-colors motion-reduce:transition-none motion-reduce:active:scale-100 cursor-pointer shrink-0"
      >
        <ArrowUp className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
      </button>
    );
    return <>{wrapButton ? wrapButton(button) : button}</>;
  }

  if (variant === 'toolbar') {
    if (!isActive || hidden) return null;
    return (
      <button
        id="back-to-top-btn"
        onClick={scrollToTop}
        type="button"
        aria-label="Back to top"
        title="Back to top"
        className="inline-flex items-center justify-center gap-1.5 min-h-[34px] px-2.5 py-1 border border-[var(--border-color)] bg-[var(--bg-card)] text-[var(--text-main)] hover:border-[var(--accent)] hover:text-[var(--accent)] active:scale-[0.97] font-mono text-[11px] font-bold uppercase tracking-wider rounded-xs transition-colors motion-reduce:transition-none motion-reduce:active:scale-100 cursor-pointer shrink-0"
      >
        <ArrowUp className="w-3.5 h-3.5 text-[var(--accent)] shrink-0" aria-hidden="true" />
        <span className="hidden md:inline">Top</span>
      </button>
    );
  }

  return (
    <AnimatePresence>
      {isActive && !hidden && (
        <motion.button
          id="back-to-top-btn"
          initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
          animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
          exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
          transition={{
            duration: shouldReduceMotion ? 0 : 0.22,
            ease: [0.22, 1, 0.36, 1],
          }}
          whileHover={shouldReduceMotion ? undefined : { scale: 1.04 }}
          whileTap={shouldReduceMotion ? undefined : { scale: 0.96 }}
          onClick={scrollToTop}
          type="button"
          aria-label="Back to top"
          title="Back to top"
          {...touchPreviewProps}
          className="expandable-icon-btn expandable-icon-btn--floating fixed z-30 right-5 bottom-5 bg-[var(--bg-surface)] hover:bg-[var(--bg-card)] text-[var(--text-main)] border-2 border-[var(--border-color)] hover:border-[var(--accent)] shadow-md font-mono text-xs inline-flex group cursor-pointer select-none"
        >
          <ArrowUp
            className="w-3.5 h-3.5 shrink-0 text-[var(--accent)] group-hover:-translate-y-0.5 transition-transform motion-reduce:transition-none motion-reduce:group-hover:translate-y-0"
            aria-hidden="true"
          />
          <ExpandableLabel className="text-[10px] uppercase font-bold tracking-wider">
            Back to top
          </ExpandableLabel>
        </motion.button>
      )}
    </AnimatePresence>
  );
};
