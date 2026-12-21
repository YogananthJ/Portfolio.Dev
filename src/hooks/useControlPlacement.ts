import { useEffect, useState } from 'react';
import { LayoutMode } from '../types/layout';

export type ControlPlacement =
  | 'floating-gutter'
  | 'header-docked'
  | 'mobile-integrated'
  | 'split-toolbar';

const WIDE_GUTTER_QUERY = '(min-width: 1840px)';
const SM_UP_QUERY = '(min-width: 640px)';

function getInitialMatches(query: string, fallback: boolean): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return fallback;
  }
  return window.matchMedia(query).matches;
}

/**
 * Determines non-overlapping utility placement using CSS media-query breakpoints
 * rather than continuous resize or layout-measurement loops.
 *
 * - split-toolbar: Split-Screen Workbench toolbar hosts utilities (zero pane overlap)
 * - floating-gutter: Wide desktop (>= 1840px) has >= 60px outer margin per side outside max-w-[1720px]
 * - header-docked: Tablet/desktop (640px - 1839px) docks triggers cleanly inside sticky Header
 * - mobile-integrated: Mobile (< 640px) uses sticky Header BackToTop + Mobile Drawer Quick Actions
 */
export function useControlPlacement(layoutMode: LayoutMode): ControlPlacement {
  const [hasWideGutter, setHasWideGutter] = useState<boolean>(() =>
    getInitialMatches(WIDE_GUTTER_QUERY, false)
  );
  const [isSmUp, setIsSmUp] = useState<boolean>(() =>
    getInitialMatches(SM_UP_QUERY, true)
  );

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return;
    }

    const wideMq = window.matchMedia(WIDE_GUTTER_QUERY);
    const smMq = window.matchMedia(SM_UP_QUERY);

    const syncWide = () => setHasWideGutter(wideMq.matches);
    const syncSm = () => setIsSmUp(smMq.matches);

    syncWide();
    syncSm();

    wideMq.addEventListener('change', syncWide);
    smMq.addEventListener('change', syncSm);

    return () => {
      wideMq.removeEventListener('change', syncWide);
      smMq.removeEventListener('change', syncSm);
    };
  }, []);

  if (layoutMode === 'split') {
    return 'split-toolbar';
  }
  if (hasWideGutter) {
    return 'floating-gutter';
  }
  if (isSmUp) {
    return 'header-docked';
  }
  return 'mobile-integrated';
}
