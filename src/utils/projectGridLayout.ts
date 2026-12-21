export type BentoCardLayout = {
  colSpanClass: string;
  isWide: boolean;
};

/**
 * Computes responsive grid column spans and width constraints for a card
 * inside the 6-track desktop Grid (`grid-cols-1 md:grid-cols-2 lg:grid-cols-6`).
 *
 * Desktop (`lg`, 3-card capacity):
 * - total === 1: intentionally constrained focal card (never full-width stretched)
 * - total % 3 === 0: complete 3-card rows (`lg:col-span-2`)
 * - total % 3 === 2: 3-card rows followed by a 2-card row (`lg:col-span-3`)
 * - total % 3 === 1 && total >= 4: trailing 4 items split into 2 + 2 (`lg:col-span-3`)
 *
 * Tablet (`md`, 2-card capacity):
 * - Equal 2-column rows (`md:col-span-1`)
 * - Odd counts >= 3: final card spans row and centers at exact single-column width
 */
export function getGridCardSpanClass(index: number, total: number): string {
  if (total <= 1) {
    return 'col-span-1 md:col-span-2 lg:col-span-6 w-full md:max-w-[560px] lg:max-w-[660px]';
  }

  const remainder3 = total % 3;
  const pairedTailCount =
    remainder3 === 0 ? 0 : remainder3 === 2 ? 2 : total >= 4 ? 4 : 0;
  const isHalfWidthLg = index >= total - pairedTailCount;

  const isOddTabletTail = total % 2 === 1 && index === total - 1;
  const mdClass = isOddTabletTail
    ? 'md:col-span-2 md:w-[calc((100%-var(--grid-gap,1.5rem))/2)] md:mx-auto lg:w-full lg:mx-0'
    : 'md:col-span-1';

  const lgClass = isHalfWidthLg ? 'lg:col-span-3' : 'lg:col-span-2';

  return `col-span-1 ${mdClass} ${lgClass}`;
}

/**
 * Computes responsive Bento spans and wide-card variant inside the
 * 12-track desktop Bento grid (`grid-cols-1 md:grid-cols-2 lg:grid-cols-12`).
 *
 * Preserves the signature asymmetric 7/5 & 5/7 lead rows and 4/4/4 subsequent
 * rows for 10 projects while cleanly balancing filtered subsets of any size.
 */
export function getBentoCardLayout(index: number, total: number): BentoCardLayout {
  if (total <= 1) {
    return {
      colSpanClass:
        'col-span-1 md:col-span-2 lg:col-span-12 w-full md:max-w-[560px] lg:max-w-[740px]',
      isWide: true,
    };
  }

  if (total === 2) {
    return {
      colSpanClass: 'col-span-1 md:col-span-1 lg:col-span-6',
      isWide: true,
    };
  }

  if (total === 3) {
    if (index === 0) {
      return {
        colSpanClass: 'col-span-1 md:col-span-2 lg:col-span-7',
        isWide: true,
      };
    }
    if (index === 1) {
      return {
        colSpanClass: 'col-span-1 md:col-span-1 lg:col-span-5',
        isWide: false,
      };
    }
    return {
      colSpanClass:
        'col-span-1 md:col-span-1 lg:col-span-12 lg:w-[calc((100%-var(--grid-gap,1.5rem))/2)] lg:mx-auto',
      isWide: true,
    };
  }

  // First 4 cards preserve the asymmetric 7/5 + 5/7 editorial Bento rhythm
  if (index === 0) {
    return {
      colSpanClass: 'col-span-1 md:col-span-2 lg:col-span-7',
      isWide: true,
    };
  }
  if (index === 1) {
    return {
      colSpanClass: 'col-span-1 md:col-span-1 lg:col-span-5',
      isWide: false,
    };
  }
  if (index === 2) {
    return {
      colSpanClass: 'col-span-1 md:col-span-1 lg:col-span-5',
      isWide: false,
    };
  }
  if (index === 3) {
    return {
      colSpanClass: 'col-span-1 md:col-span-2 lg:col-span-7',
      isWide: true,
    };
  }

  // Remaining items (index >= 4): balance trailing count on desktop and tablet
  const remaining = total - 4;
  const rem3 = remaining % 3;
  const isOddTabletTail = total % 2 === 1 && index === total - 1;
  const mdClass = isOddTabletTail
    ? 'md:col-span-2 md:w-[calc((100%-var(--grid-gap,1.5rem))/2)] md:mx-auto lg:w-full lg:mx-0'
    : 'md:col-span-1';

  if (remaining === 1) {
    return {
      colSpanClass:
        'col-span-1 md:col-span-2 md:w-[calc((100%-var(--grid-gap,1.5rem))/2)] md:mx-auto lg:col-span-12 lg:w-[calc((100%-var(--grid-gap,1.5rem))/2)] lg:mx-auto',
      isWide: true,
    };
  }

  const pairedTailCount =
    rem3 === 0 ? 0 : rem3 === 2 ? 2 : remaining >= 4 ? 4 : 0;
  const isWideTail = index >= total - pairedTailCount;

  return {
    colSpanClass: `col-span-1 ${mdClass} ${isWideTail ? 'lg:col-span-6' : 'lg:col-span-4'}`,
    isWide: isWideTail,
  };
}
