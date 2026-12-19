/**
 * How far to scroll a sideways rail so `item` sits 24px from the rail's start edge:
 * the left edge in English, the right in Arabic and Urdu. Use with `scrollBy`, which
 * moves the same way in both directions (unlike `scrollTo`, as an RTL rail's
 * scrollLeft runs from 0 down to negative values).
 */
export function railOffset(rail: HTMLElement, item: HTMLElement, gap = 24): number {
  const r = rail.getBoundingClientRect();
  const i = item.getBoundingClientRect();
  return getComputedStyle(rail).direction === 'rtl' ? i.right - r.right + gap : i.left - r.left - gap;
}
