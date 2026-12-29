import React, { useEffect, useRef, useState } from 'react';

/**
 * Custom User Cursor component with an instant pointer arrow and a spring-delayed name pill.
 *
 * @param {object} props
 * @param {string} [props.name='Yogananth'] - Name displayed inside the cursor label.
 * @param {string} [props.color='#000000'] - Background/fill color for cursor arrow and label.
 * @param {string} [props.targetSelector] - Optional CSS selector restricting cursor activation to a specific section (e.g. '#overview').
 * @param {boolean} [props.enabled=true] - Whether the custom cursor is currently active.
 */
export function YogananthCursor({
  name = 'Yogananth',
  color = '#000000',
  targetSelector,
  enabled = true,
}) {
  const [canRender, setCanRender] = useState(false);
  const arrowWrapRef = useRef(null);
  const arrowVisualRef = useRef(null);
  const labelWrapRef = useRef(null);
  const labelVisualRef = useRef(null);
  const isVisibleRef = useRef(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !enabled) {
      setCanRender(false);
      return;
    }

    const pointerQuery = window.matchMedia('(hover: hover) and (pointer: fine)');
    const syncPointerCapability = () => {
      setCanRender(pointerQuery.matches);
    };

    syncPointerCapability();
    pointerQuery.addEventListener('change', syncPointerCapability);
    return () => pointerQuery.removeEventListener('change', syncPointerCapability);
  }, [enabled]);

  useEffect(() => {
    if (!canRender || !enabled || typeof window === 'undefined') return;

    const targetHost = targetSelector ? document.querySelector(targetSelector) : document.documentElement;
    if (!targetHost) return;

    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let prefersReducedMotion = reducedMotionQuery.matches;
    targetHost.setAttribute('data-custom-cursor', 'active');

    let targetX = -120;
    let targetY = -120;
    let labelX = -120;
    let labelY = -120;
    let velocityX = 0;
    let velocityY = 0;
    let hasInitializedPosition = false;
    let isPressed = false;
    let isHoveringInteractive = false;
    let isDisposed = false;
    let rafId = null;
    let lastFrameTime = 0;

    // Critically/slightly over-damped spring constants (no bounce/overshoot)
    const SPRING_STIFFNESS = 320;
    const SPRING_DAMPING = 2 * Math.sqrt(SPRING_STIFFNESS) * 1.08;
    const MAX_LAG_DISTANCE = 28;

    const setCursorVisible = (visible) => {
      if (isVisibleRef.current === visible) return;
      isVisibleRef.current = visible;
      const opacity = visible ? '1' : '0';
      if (arrowWrapRef.current) arrowWrapRef.current.style.opacity = opacity;
      if (labelWrapRef.current) labelWrapRef.current.style.opacity = opacity;
    };

    const updateVisualScale = () => {
      const nextScale = prefersReducedMotion
        ? 'scale(1)'
        : isPressed
          ? 'scale(0.88)'
          : isHoveringInteractive
            ? 'scale(1.06)'
            : 'scale(1)';

      if (arrowVisualRef.current) arrowVisualRef.current.style.transform = nextScale;
      if (labelVisualRef.current) labelVisualRef.current.style.transform = nextScale;
    };

    const isInsideScopedTarget = (eventTarget) => {
      if (!(eventTarget instanceof Element)) return false;

      // Never override UX over header navigation, dialogs/modals, sidebars, or floating controls
      if (
        eventTarget.closest(
          'header, [role="dialog"], [aria-modal="true"], aside, [data-floating-control]'
        )
      ) {
        return false;
      }

      if (!targetSelector) return true;
      return targetHost.contains(eventTarget);
    };

    const tickLabelSpring = (now) => {
      rafId = null;
      if (isDisposed || document.hidden) return;

      if (prefersReducedMotion) {
        labelX = targetX;
        labelY = targetY;
        velocityX = 0;
        velocityY = 0;
        if (labelWrapRef.current) {
          labelWrapRef.current.style.transform = `translate3d(${labelX}px, ${labelY}px, 0)`;
        }
        lastFrameTime = 0;
        return;
      }

      const dt = lastFrameTime ? Math.min((now - lastFrameTime) / 1000, 0.032) : 1 / 60;
      lastFrameTime = now;

      const accelX = (targetX - labelX) * SPRING_STIFFNESS - velocityX * SPRING_DAMPING;
      const accelY = (targetY - labelY) * SPRING_STIFFNESS - velocityY * SPRING_DAMPING;

      velocityX += accelX * dt;
      velocityY += accelY * dt;
      labelX += velocityX * dt;
      labelY += velocityY * dt;

      // Prevent the label from drifting too far away on rapid cursor flicks
      const dx = targetX - labelX;
      const dy = targetY - labelY;
      const dist = Math.hypot(dx, dy);
      if (dist > MAX_LAG_DISTANCE) {
        const clampRatio = (dist - MAX_LAG_DISTANCE) / dist;
        labelX += dx * clampRatio;
        labelY += dy * clampRatio;
      }

      const settled =
        Math.abs(targetX - labelX) < 0.08 &&
        Math.abs(targetY - labelY) < 0.08 &&
        Math.abs(velocityX) < 0.4 &&
        Math.abs(velocityY) < 0.4;

      if (settled) {
        labelX = targetX;
        labelY = targetY;
        velocityX = 0;
        velocityY = 0;
      }

      if (labelWrapRef.current) {
        labelWrapRef.current.style.transform = `translate3d(${labelX}px, ${labelY}px, 0)`;
      }

      if (!settled && isVisibleRef.current) {
        rafId = window.requestAnimationFrame(tickLabelSpring);
      } else {
        lastFrameTime = 0;
      }
    };

    const scheduleLabelFrame = () => {
      if (!isDisposed && rafId === null && !document.hidden) {
        if (!lastFrameTime) {
          lastFrameTime = performance.now();
        }
        rafId = window.requestAnimationFrame(tickLabelSpring);
      }
    };

    const handlePointerMove = (e) => {
      if (e.pointerType === 'touch') {
        setCursorVisible(false);
        return;
      }

      if (!isInsideScopedTarget(e.target)) {
        if (isHoveringInteractive) {
          isHoveringInteractive = false;
          updateVisualScale();
        }
        setCursorVisible(false);
        return;
      }

      targetX = e.clientX;
      targetY = e.clientY;

      // 1. Arrow updates immediately and directly with zero lag
      if (arrowWrapRef.current) {
        arrowWrapRef.current.style.transform = `translate3d(${targetX}px, ${targetY}px, 0)`;
      }

      const hoveringNow = Boolean(
        e.target instanceof Element &&
          e.target.closest('a, button, [role="button"], input, select, textarea, [data-cursor-interactive]')
      );
      if (hoveringNow !== isHoveringInteractive) {
        isHoveringInteractive = hoveringNow;
        updateVisualScale();
      }

      if (!hasInitializedPosition) {
        hasInitializedPosition = true;
        labelX = targetX;
        labelY = targetY;
        velocityX = 0;
        velocityY = 0;
        if (labelWrapRef.current) {
          labelWrapRef.current.style.transform = `translate3d(${labelX}px, ${labelY}px, 0)`;
        }
      }

      setCursorVisible(true);
      scheduleLabelFrame();
    };

    const handlePointerDown = (e) => {
      if (e.pointerType === 'touch' || e.button !== 0) return;
      if (!isInsideScopedTarget(e.target)) return;
      isPressed = true;
      updateVisualScale();
    };

    const handlePointerUp = () => {
      if (!isPressed) return;
      isPressed = false;
      updateVisualScale();
    };

    const handlePointerLeave = () => {
      isPressed = false;
      isHoveringInteractive = false;
      velocityX = 0;
      velocityY = 0;
      updateVisualScale();
      setCursorVisible(false);
    };

    const handleBlur = () => {
      isPressed = false;
      isHoveringInteractive = false;
      velocityX = 0;
      velocityY = 0;
      updateVisualScale();
      setCursorVisible(false);
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        if (rafId !== null) {
          window.cancelAnimationFrame(rafId);
          rafId = null;
        }
        lastFrameTime = 0;
        setCursorVisible(false);
      }
    };

    const handleReducedMotionChange = (e) => {
      prefersReducedMotion = e.matches;
      if (prefersReducedMotion) {
        if (rafId !== null) {
          window.cancelAnimationFrame(rafId);
          rafId = null;
        }
        lastFrameTime = 0;
        labelX = targetX;
        labelY = targetY;
        velocityX = 0;
        velocityY = 0;
        if (labelWrapRef.current) {
          labelWrapRef.current.style.transform = `translate3d(${labelX}px, ${labelY}px, 0)`;
        }
      }
      updateVisualScale();
    };

    reducedMotionQuery.addEventListener('change', handleReducedMotionChange);
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    window.addEventListener('pointerup', handlePointerUp, { passive: true });
    window.addEventListener('blur', handleBlur);
    document.addEventListener('pointerleave', handlePointerLeave, { passive: true });
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      isDisposed = true;
      targetHost.removeAttribute('data-custom-cursor');
      reducedMotionQuery.removeEventListener('change', handleReducedMotionChange);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('blur', handleBlur);
      document.removeEventListener('pointerleave', handlePointerLeave);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [canRender, enabled, targetSelector]);

  if (!canRender || !enabled) {
    return null;
  }

  return (
    <div data-testid="yogananth-cursor" aria-hidden="true">
      {/* 1. Leader Pointer Arrow (Instant, zero-lag pointer tracking) */}
      <div
        ref={arrowWrapRef}
        data-testid="yogananth-cursor-arrow"
        className="fixed top-0 left-0 z-[9999] pointer-events-none select-none opacity-0 transition-opacity duration-150 ease-out motion-reduce:transition-none"
        style={{ transform: 'translate3d(-120px, -120px, 0)' }}
      >
        <div
          ref={arrowVisualRef}
          className="transition-transform duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] origin-top-left motion-reduce:transition-none"
          style={{ transform: 'scale(1)' }}
        >
          <svg
            width="30"
            height="30"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="block shrink-0"
            style={{ transform: 'translate(-4px, -3px)' }}
          >
            <path
              d="M4.5 3.5L19.5 11.2L12.2 13.4L9.2 20.5L4.5 3.5Z"
              fill={color}
              stroke="rgba(255,255,255,0.88)"
              strokeWidth="1.25"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      </div>

      {/* 2. Spring-Delayed Name Label (Smoothly follows the arrow via rAF spring interpolation) */}
      <div
        ref={labelWrapRef}
        data-testid="yogananth-cursor-label"
        className="fixed top-0 left-0 z-[9999] pointer-events-none select-none opacity-0 transition-opacity duration-150 ease-out motion-reduce:transition-none"
        style={{ transform: 'translate3d(-120px, -120px, 0)' }}
      >
        <div
          ref={labelVisualRef}
          className="transition-transform duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] origin-top-left motion-reduce:transition-none"
          style={{ transform: 'scale(1)' }}
        >
          <span
            className="inline-flex items-center px-3 py-1.5 rounded-full border border-white/20 text-white font-sans text-[13px] font-semibold leading-none tracking-tight whitespace-nowrap"
            style={{
              backgroundColor: color,
              color: '#FFFFFF',
              transform: 'translate3d(22px, 18px, 0)',
            }}
          >
            {name}
          </span>
        </div>
      </div>
    </div>
  );
}

export default YogananthCursor;
