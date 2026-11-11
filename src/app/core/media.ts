/** Safe `matchMedia` check: false when the environment has no media queries (tests, SSR). */
export function matches(win: Window | null | undefined, query: string): boolean {
  return typeof win?.matchMedia === 'function' && win.matchMedia(query).matches;
}

export const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';
export const FINE_POINTER = '(hover: hover) and (pointer: fine)';
