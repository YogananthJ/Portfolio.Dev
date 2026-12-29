import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';

const HOVER_DELAY_MS = 650;
const SIGNATURE_DRAW_DURATION = 0.54; // 540ms (within 480–620ms target)
const FLOURISH_RETRACE_DURATION = 0.14;
const FLOURISH_SETTLE_DURATION = 0.24; // 380ms total (< 450ms target)

// Module-level guard prevents replaying entrance on React StrictMode remounts,
// resize, theme/accent switches, focus return, or subsequent navigations.
let hasProcessedInitialSignature = false;

function shouldSkipEntranceChoreography(): boolean {
  if (typeof window === 'undefined') return true;
  if (hasProcessedInitialSignature) return true;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return true;

  const { pathname, search, hash } = window.location;
  if (pathname && pathname !== '/' && pathname !== '/index.html') return true;

  const params = new URLSearchParams(search);
  const section = params.get('section')?.toLowerCase();
  if (section && section !== 'home' && section !== 'overview') return true;
  if (params.has('project') || params.has('search') || params.has('modal') || params.has('view')) {
    return true;
  }

  const normalizedHash = hash.replace(/^#/, '').toLowerCase();
  if (normalizedHash && normalizedHash !== 'overview' && normalizedHash !== 'top') return true;

  try {
    const navEntries = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[];
    if (navEntries[0]?.type === 'back_forward') return true;
  } catch {
    // Ignore unsupported Navigation Timing API environments
  }

  return false;
}

function isFinePointerDevice(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(hover: hover) and (pointer: fine)').matches &&
    window.innerWidth >= 640
  );
}

interface HeroSignatureProps {
  /** Ref to the container wrapping the heading text for intentional hover flourish. */
  hostRef: React.RefObject<HTMLDivElement | null>;
}

/**
 * Signature accent stroke beneath "Yogananth J" with a squared ink tip.
 * - Uses GSAP core only (no ScrollTrigger/Flip plugins).
 * - Renders statically settled with zero layout shift, aria-hidden, and pointer-transparent.
 */
export const HeroSignature: React.FC<HeroSignatureProps> = ({ hostRef }) => {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const lineRef = useRef<HTMLSpanElement | null>(null);
  const tipRef = useRef<HTMLSpanElement | null>(null);
  const retraceRef = useRef<HTMLSpanElement | null>(null);

  const reducedMotionRef = useRef<boolean>(false);
  const entranceTlRef = useRef<gsap.core.Timeline | null>(null);
  const flourishTlRef = useRef<gsap.core.Timeline | null>(null);
  const hoverTimerRef = useRef<number | null>(null);
  const hoveredOnceRef = useRef<boolean>(false);
  const gsapCtxRef = useRef<gsap.Context | null>(null);

  useEffect(() => {
    const rootEl = rootRef.current;
    const lineEl = lineRef.current;
    const tipEl = tipRef.current;
    const retraceEl = retraceRef.current;
    if (!rootEl || !lineEl || !tipEl || !retraceEl || typeof window === 'undefined') return;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    reducedMotionRef.current = motionQuery.matches;

    const clearHoverTimer = () => {
      if (hoverTimerRef.current !== null) {
        window.clearTimeout(hoverTimerRef.current);
        hoverTimerRef.current = null;
      }
    };

    const settleImmediately = () => {
      clearHoverTimer();
      entranceTlRef.current?.kill();
      entranceTlRef.current = null;
      flourishTlRef.current?.kill();
      flourishTlRef.current = null;
      gsap.set([lineEl, tipEl, retraceEl], { clearProps: 'transform,opacity' });
    };

    const ctx = gsap.context(() => {
      if (shouldSkipEntranceChoreography()) {
        hasProcessedInitialSignature = true;
        gsap.set([lineEl, tipEl, retraceEl], { clearProps: 'transform,opacity' });
        return;
      }

      hasProcessedInitialSignature = true;

      // Measure actual width so the squared ink tip travels flush from left edge to right edge.
      const strokeWidth = lineEl.getBoundingClientRect().width;
      if (strokeWidth <= 0) {
        gsap.set([lineEl, tipEl, retraceEl], { clearProps: 'transform,opacity' });
        return;
      }

      const tl = gsap.timeline({
        onComplete: () => {
          entranceTlRef.current = null;
          gsap.set([lineEl, tipEl], { clearProps: 'transform,opacity' });
        },
      });
      entranceTlRef.current = tl;

      gsap.set(lineEl, { scaleX: 0, transformOrigin: 'left center' });
      gsap.set(tipEl, { x: -strokeWidth, scale: 1.25, opacity: 1 });

      tl.to(
        lineEl,
        {
          scaleX: 1,
          duration: SIGNATURE_DRAW_DURATION,
          ease: 'power4.out',
        },
        0
      ).to(
        tipEl,
        {
          x: 0,
          scale: 1,
          duration: SIGNATURE_DRAW_DURATION + 0.02, // 560ms settle
          ease: 'power4.out',
        },
        0
      );
    }, rootEl);
    gsapCtxRef.current = ctx;

    const handleMotionChange = (e: MediaQueryListEvent) => {
      reducedMotionRef.current = e.matches;
      if (e.matches) {
        settleImmediately();
      }
      // Never replay entrance when switching reduced motion back off.
    };
    motionQuery.addEventListener('change', handleMotionChange);

    // Hidden detail: intentional 650ms mouse hover over the name triggers a brief retrace under the J.
    const hostEl = hostRef.current;

    const cancelFlourish = () => {
      clearHoverTimer();
      if (flourishTlRef.current) {
        flourishTlRef.current.kill();
        flourishTlRef.current = null;
        gsap.set([tipEl, retraceEl], { clearProps: 'transform,opacity' });
      }
    };

    const runFlourish = () => {
      if (
        reducedMotionRef.current ||
        document.hidden ||
        !isFinePointerDevice() ||
        entranceTlRef.current
      ) {
        return;
      }
      const lineWidth = lineEl.getBoundingClientRect().width;
      if (lineWidth < 80) return;

      const retraceDist = Math.min(44, Math.max(26, Math.round(lineWidth * 0.065)));

      flourishTlRef.current?.kill();
      const ftl = gsap.timeline({
        onComplete: () => {
          flourishTlRef.current = null;
          gsap.set([tipEl, retraceEl], { clearProps: 'transform,opacity' });
        },
      });
      flourishTlRef.current = ftl;

      gsap.set(retraceEl, {
        width: `${retraceDist}px`,
        scaleX: 0,
        opacity: 1,
        transformOrigin: 'right center',
      });

      ftl
        .to(tipEl, {
          x: -retraceDist,
          scale: 1.45,
          duration: FLOURISH_RETRACE_DURATION,
          ease: 'power2.inOut',
        })
        .to(
          retraceEl,
          {
            scaleX: 1,
            duration: FLOURISH_RETRACE_DURATION,
            ease: 'power2.inOut',
          },
          0
        )
        .to(
          tipEl,
          {
            x: 0,
            scale: 1,
            duration: FLOURISH_SETTLE_DURATION,
            ease: 'power3.out',
          },
          FLOURISH_RETRACE_DURATION
        )
        .to(
          retraceEl,
          {
            scaleX: 0,
            opacity: 0,
            duration: FLOURISH_SETTLE_DURATION,
            ease: 'power3.out',
          },
          FLOURISH_RETRACE_DURATION
        );
    };

    const onPointerEnter = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || hoveredOnceRef.current) return;
      if (reducedMotionRef.current || !isFinePointerDevice()) return;
      hoveredOnceRef.current = true;
      clearHoverTimer();
      hoverTimerRef.current = window.setTimeout(() => {
        hoverTimerRef.current = null;
        runFlourish();
      }, HOVER_DELAY_MS);
    };

    const onPointerLeave = () => {
      hoveredOnceRef.current = false;
      cancelFlourish();
    };

    const onBlurOrHide = () => {
      hoveredOnceRef.current = false;
      cancelFlourish();
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        hoveredOnceRef.current = false;
        cancelFlourish();
      }
    };

    hostEl?.addEventListener('pointerenter', onPointerEnter);
    hostEl?.addEventListener('pointerleave', onPointerLeave);
    window.addEventListener('blur', onBlurOrHide);
    window.addEventListener('pagehide', onBlurOrHide);
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      clearHoverTimer();
      entranceTlRef.current = null;
      flourishTlRef.current = null;
      hostEl?.removeEventListener('pointerenter', onPointerEnter);
      hostEl?.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('blur', onBlurOrHide);
      window.removeEventListener('pagehide', onBlurOrHide);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      motionQuery.removeEventListener('change', handleMotionChange);
      gsapCtxRef.current?.revert();
      gsapCtxRef.current = null;
    };
  }, [hostRef]);

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      data-hero-signature="true"
      className="hero-signature print:hidden pointer-events-none select-none absolute -bottom-[6px] min-[380px]:-bottom-[8px] right-0 left-auto w-[36px] min-[380px]:left-0 min-[380px]:right-0 min-[380px]:w-full h-[6px] flex items-center -rotate-[0.25deg] origin-center"
    >
      {/* Slim slightly angled accent ink stroke */}
      <span
        ref={lineRef}
        data-hero-signature-line="true"
        className="block w-full h-[2.5px] min-[380px]:h-[3px] bg-[var(--accent-solid)] origin-left will-change-transform"
      />
      {/* Hidden flourish micro-retrace segment under the tail of J */}
      <span
        ref={retraceRef}
        data-hero-signature-retrace="true"
        className="absolute right-0 top-1/2 -translate-y-1/2 h-[5px] bg-[var(--accent-solid)] opacity-0 pointer-events-none"
      />
      {/* Crisp squared ink tip settled at the finishing edge of the stroke */}
      <span
        ref={tipRef}
        data-hero-signature-tip="true"
        className="absolute right-0 top-1/2 -translate-y-1/2 w-[5px] h-[5px] min-[380px]:w-[6px] min-[380px]:h-[6px] bg-[var(--accent-solid)] will-change-transform"
      />
    </div>
  );
};
