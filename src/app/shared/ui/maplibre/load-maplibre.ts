import type * as MapLibre from 'maplibre-gl';
import type { ExpressionSpecification } from 'maplibre-gl';

export type MapLibreLib = typeof MapLibre;

/** A point as [longitude, latitude]. */
export type LngLat = readonly [lng: number, lat: number];

let pending: Promise<MapLibreLib> | null = null;

/**
 * Loads MapLibre GL and its stylesheet on demand, once per page. Both are built as
 * separate files (see angular.json) so they stay out of the initial bundle.
 */
export function loadMapLibre(doc: Document): Promise<MapLibreLib> {
  pending ??= Promise.all([import('maplibre-gl'), loadStylesheet(doc, 'maplibre-gl.css')]).then(
    ([mod]) => {
      // v6 resolves its worker next to its own module, which the dev server's
      // pre-bundled copy breaks. The worker is copied to the app root (see angular.json).
      mod.setWorkerUrl(new URL('maplibre-gl-worker.mjs', doc.baseURI).href);
      return mod;
    },
  );
  pending.catch(() => (pending = null));
  return pending;
}

function loadStylesheet(doc: Document, href: string): Promise<void> {
  if (doc.querySelector(`link[href="${href}"]`)) {
    return Promise.resolve();
  }
  return new Promise((resolve) => {
    const link = doc.createElement('link');
    link.rel = 'stylesheet';
    link.href = href;
    link.onload = () => resolve();
    link.onerror = () => {
      // The map still works, but markers and controls lose their base styles.
      console.warn(`Could not load ${href}. Restart the dev server if angular.json changed.`);
      resolve();
    };
    doc.head.appendChild(link);
  });
}

/**
 * A `line-gradient` that is `color` from the start of the line up to `t` (0 to 1)
 * and clear after, for lines that draw themselves in. The source needs `lineMetrics`.
 */
export function drawnLine(color: string, t: number): ExpressionSpecification {
  if (t >= 1) {
    return ['interpolate', ['linear'], ['line-progress'], 0, color, 1, color] as ExpressionSpecification;
  }
  const edge = Math.max(0.0001, t);
  const clear = 'rgba(0, 0, 0, 0)';
  return [
    'interpolate',
    ['linear'],
    ['line-progress'],
    0,
    color,
    edge,
    color,
    Math.min(1, edge + 0.0001),
    clear,
    ...(edge + 0.0001 < 1 ? [1, clear] : []),
  ] as ExpressionSpecification;
}

/**
 * Runs `step` with eased progress 0 to 1 over `ms`, once per frame. Returns a cancel function.
 * `ease` defaults to ease-out cubic.
 */
export function tween(
  ms: number,
  step: (t: number) => void,
  ease: (t: number) => number = (t) => 1 - Math.pow(1 - t, 3),
): () => void {
  const start = performance.now();
  let frame = requestAnimationFrame(function tick(now) {
    const t = Math.min(1, (now - start) / ms);
    step(ease(t));
    frame = t < 1 ? requestAnimationFrame(tick) : 0;
  });
  return () => cancelAnimationFrame(frame);
}

/** Ease-in-out cubic, close to --ease-io. */
export const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
