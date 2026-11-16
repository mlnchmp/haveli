import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  DOCUMENT,
  effect,
  ElementRef,
  inject,
  input,
  model,
  signal,
  untracked,
  viewChild,
  viewChildren,
} from '@angular/core';
import type { GeoJSONSource, LngLatBoundsLike, Map as MapLibreMap } from 'maplibre-gl';
import { matches, REDUCED_MOTION } from '../../../core/media';
import { drawnLine, easeInOut, LngLat, loadMapLibre, tween } from '../maplibre/load-maplibre';
import { applyMapTheme, MAP_STYLE_URL } from '../maplibre/map-style';
import { I18n } from '../../../core/i18n/i18n.service';

/** A named place inside the zone, with where its label sits beside its dot. */
export interface ZoneArea {
  id: string;
  name: string;
  at: LngLat;
  label?: 'left' | 'right' | 'top' | 'bottom';
}

const ZONE = 'zone';
const ZONE_EDGE = 'zone-edge';
const ROUTE = 'route';
const ROUTE_GLOW = 'route-glow';
const EDGE_MS = 1800;
const ROUTE_MS = 650;
const GOLD = '#be9c63';

/** Distance in km between two points (haversine). */
export function distanceKm([lng1, lat1]: LngLat, [lng2, lat2]: LngLat): number {
  const rad = Math.PI / 180;
  const dLat = (lat2 - lat1) * rad;
  const dLng = (lng2 - lng1) * rad;
  const a =
    Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * rad) * Math.cos(lat2 * rad) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(a));
}

/** Rounds a polygon's corners (Chaikin's algorithm), returning a closed ring. */
function smoothRing(points: readonly LngLat[], passes = 3): [number, number][] {
  let ring = points.map(([x, y]) => [x, y] as [number, number]);
  for (let pass = 0; pass < passes; pass++) {
    const next: [number, number][] = [];
    ring.forEach((p, i) => {
      const q = ring[(i + 1) % ring.length];
      next.push([0.75 * p[0] + 0.25 * q[0], 0.75 * p[1] + 0.25 * q[1]]);
      next.push([0.25 * p[0] + 0.75 * q[0], 0.25 * p[1] + 0.75 * q[1]]);
    });
    ring = next;
  }
  return [...ring, ring[0]];
}

/** A gentle arc from `a` to `b`, bowing to the left of the direction of travel. */
function arc(a: LngLat, b: LngLat, steps = 40): [number, number][] {
  // Work in a locally flat frame so the bow looks even on screen.
  const k = Math.cos((a[1] * Math.PI) / 180);
  const dx = (b[0] - a[0]) * k;
  const dy = b[1] - a[1];
  const cx = (a[0] + b[0]) / 2 - (dy * 0.22) / k;
  const cy = (a[1] + b[1]) / 2 + dx * 0.22;
  const out: [number, number][] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const u = 1 - t;
    out.push([u * u * a[0] + 2 * u * t * cx + t * t * b[0], u * u * a[1] + 2 * u * t * cy + t * t * b[1]]);
  }
  return out;
}

const line = (coordinates: [number, number][]) => ({
  type: 'Feature' as const,
  properties: {},
  geometry: { type: 'LineString' as const, coordinates },
});

/**
 * A night map of a delivery zone on real streets (MapLibre GL on OpenFreeMap tiles,
 * restyled dark). Still, like an illustration: no pan or zoom, so it never traps scroll.
 * - When it first comes into view the brass border draws itself around the zone,
 *   the crimson fill rises, and the area dots pop in one by one around the seal.
 * - Pointing at a dot, or setting `hot` from outside (e.g. from area chips), lights it
 *   and draws a gold courier route from the kitchen with the distance as the crow flies.
 * - Under reduced motion everything is simply there.
 */
@Component({
  selector: 'app-zone-map',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './zone-map.scss',
  host: {
    role: 'img',
    '[attr.aria-label]': 'label()',
    '[class.is-ready]': 'ready()',
    '[class.is-in]': 'played()',
    '[class.is-failed]': 'failed()',
  },
  template: `
    <span class="line" aria-hidden="true"></span>
    <div class="viewport" #viewport aria-hidden="true"></div>

    <div class="markers" aria-hidden="true">
      @for (area of areas(); track area.id; let i = $index) {
        <span
          #dot
          class="dot"
          [attr.data-label]="area.label ?? 'right'"
          [class.is-hot]="hot() === area.id"
          [style.--i]="i"
          (pointerenter)="hot.set(area.id)"
          (pointerleave)="hot.set(null)"
        >
          <span class="dot__in">
            <i class="halo"></i><i class="core"></i><span class="name">{{ area.name }}</span>
          </span>
        </span>
      }
      <span #home class="home">
        <span class="home__in">
          <span class="pulse"></span>
          <img [src]="logo()" alt="" width="56" height="56" />
        </span>
      </span>
      <span #distance class="distance" [class.is-on]="!!hotArea()">
        <span class="distance__in"><b>{{ distanceText() }}</b> {{ t().map.fromKitchen }}</span>
      </span>
    </div>

    <p class="key" aria-hidden="true"><i></i>{{ keyLabel() }}</p>
    <svg class="compass" viewBox="-8 -18 16 32" aria-hidden="true">
      <path d="M0 -16 L5 0 L0 -4 L-5 0 Z" />
      <text y="12" text-anchor="middle">N</text>
    </svg>
  `,
})
export class ZoneMap {
  protected readonly t = inject(I18n).t;
  /** Where deliveries start from (the kitchen). */
  readonly home = input.required<LngLat>();
  /** The zone's outline; corners are rounded off. */
  readonly zone = input.required<readonly LngLat[]>();
  readonly areas = input<readonly ZoneArea[]>([]);
  /** Id of the lit area, shared with whatever lists the areas. */
  readonly hot = model<string | null>(null);
  readonly label = input('Map of the delivery zone');
  readonly keyLabel = input('Free delivery zone');
  readonly logo = input('/assets/logo/haveli-red.svg');

  protected readonly ready = signal(false);
  protected readonly played = signal(false);
  protected readonly failed = signal(false);
  protected readonly hotArea = computed(() => this.areas().find((a) => a.id === this.hot()) ?? null);
  /** Kept after the area is let go, so the chip fades out with its text. */
  protected readonly distanceText = signal('');

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly viewport = viewChild.required<ElementRef<HTMLElement>>('viewport');
  private readonly dots = viewChildren<ElementRef<HTMLElement>>('dot');
  private readonly homeEl = viewChild.required<ElementRef<HTMLElement>>('home');
  private readonly distanceEl = viewChild.required<ElementRef<HTMLElement>>('distance');
  private readonly doc = inject(DOCUMENT);
  private readonly reduce = matches(this.doc.defaultView, REDUCED_MOTION);
  private readonly inView = signal(false);
  private map: MapLibreMap | null = null;
  private distanceMarker: { setLngLat(p: [number, number]): unknown } | null = null;
  private stops: (() => void)[] = [];
  private stopRoute: () => void = () => {};

  constructor() {
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      if (typeof IntersectionObserver === 'undefined') {
        this.load();
        this.inView.set(true);
        return;
      }
      const near = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            near.disconnect();
            this.load();
          }
        },
        { rootMargin: '600px 0px' },
      );
      const seen = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            seen.disconnect();
            this.inView.set(true);
          }
        },
        { threshold: 0.3 },
      );
      near.observe(this.host);
      seen.observe(this.host);
      destroyRef.onDestroy(() => {
        near.disconnect();
        seen.disconnect();
      });
    });

    effect(() => {
      if (this.ready() && this.inView()) {
        untracked(() => this.play());
      }
    });

    // The courier route follows the lit area.
    effect(() => {
      const area = this.hotArea();
      if (this.ready()) {
        untracked(() => this.route(area));
      }
    });

    destroyRef.onDestroy(() => {
      this.stops.forEach((stop) => stop());
      this.stopRoute();
      this.map?.remove();
    });
  }

  private async load(): Promise<void> {
    try {
      const lib = await loadMapLibre(this.doc);
      const map = new lib.Map({
        container: this.viewport().nativeElement,
        style: MAP_STYLE_URL,
        bounds: this.bounds(),
        fitBoundsOptions: { padding: this.padding() },
        interactive: false,
        attributionControl: false,
        fadeDuration: 0,
      });
      map.addControl(new lib.AttributionControl({ compact: true }), 'bottom-right');
      this.map = map;

      this.areas().forEach((area, i) => {
        const el = this.dots()[i]?.nativeElement;
        if (el) {
          new lib.Marker({ element: el }).setLngLat([...area.at]).addTo(map);
        }
      });
      new lib.Marker({ element: this.homeEl().nativeElement }).setLngLat([...this.home()]).addTo(map);
      this.distanceMarker = new lib.Marker({ element: this.distanceEl().nativeElement, anchor: 'bottom' })
        .setLngLat([...this.home()])
        .addTo(map);

      map.once('style.load', () => this.paint(map));
      map.once('load', () => this.ready.set(true));
      // Keep the whole zone in frame as the layout changes.
      map.on('resize', () => map.fitBounds(this.bounds(), { padding: this.padding(), animate: false }));
    } catch {
      this.failed.set(true);
    }
  }

  private paint(map: MapLibreMap): void {
    applyMapTheme(map, 'night');
    const crimson = this.cssVar('--crimson', '#a61c2e');
    const ring = smoothRing(this.zone());

    map.addSource(ZONE, {
      type: 'geojson',
      data: { type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: [ring] } },
    });
    map.addSource(ZONE_EDGE, { type: 'geojson', lineMetrics: true, data: line(ring) });
    map.addSource(ROUTE, { type: 'geojson', lineMetrics: true, data: line([[...this.home()], [...this.home()]]) });

    map.addLayer({
      id: ZONE,
      type: 'fill',
      source: ZONE,
      paint: {
        'fill-color': crimson,
        'fill-opacity': this.reduce ? 0.38 : 0,
        'fill-opacity-transition': { duration: 1100, delay: 500 },
      },
    });
    map.addLayer({
      id: ZONE_EDGE,
      type: 'line',
      source: ZONE_EDGE,
      layout: { 'line-join': 'round', 'line-cap': 'round' },
      paint: { 'line-width': 2, 'line-gradient': drawnLine(GOLD, this.reduce ? 1 : 0) },
    });
    map.addLayer({
      id: ROUTE_GLOW,
      type: 'line',
      source: ROUTE,
      layout: { 'line-cap': 'round' },
      paint: {
        'line-width': 9,
        'line-blur': 6,
        'line-opacity': 0.45,
        'line-gradient': drawnLine(GOLD, 0),
      },
    });
    map.addLayer({
      id: ROUTE,
      type: 'line',
      source: ROUTE,
      layout: { 'line-cap': 'round' },
      paint: { 'line-width': 2.5, 'line-gradient': drawnLine('#d8bd8a', 0) },
    });
  }

  /** The entrance: border draws, fill rises, dots pop in (CSS, staggered). */
  private play(): void {
    const map = this.map;
    if (this.played() || !map) {
      return;
    }
    this.played.set(true);
    if (this.reduce) {
      return;
    }
    map.setPaintProperty(ZONE, 'fill-opacity', 0.38);
    this.stops.push(
      tween(EDGE_MS, (t) => map.setPaintProperty(ZONE_EDGE, 'line-gradient', drawnLine(GOLD, t)), easeInOut),
    );
  }

  /** Draw the courier route out to `area`, or wipe it away. */
  private route(area: ZoneArea | null): void {
    const map = this.map;
    const source = map?.getSource<GeoJSONSource>(ROUTE);
    if (!map || !source) {
      return;
    }
    this.stopRoute();
    if (!area) {
      map.setPaintProperty(ROUTE, 'line-gradient', drawnLine('#d8bd8a', 0));
      map.setPaintProperty(ROUTE_GLOW, 'line-gradient', drawnLine(GOLD, 0));
      return;
    }
    const path = arc(this.home(), area.at);
    source.setData(line(path));
    this.distanceMarker?.setLngLat(path[Math.floor(path.length / 2)]);
    const km = distanceKm(this.home(), area.at);
    this.distanceText.set(km < 0.5 ? this.t().map.nearby : `${km.toFixed(1)} km`);

    const draw = (t: number) => {
      map.setPaintProperty(ROUTE, 'line-gradient', drawnLine('#d8bd8a', t));
      map.setPaintProperty(ROUTE_GLOW, 'line-gradient', drawnLine(GOLD, t));
    };
    if (this.reduce) {
      draw(1);
    } else {
      this.stopRoute = tween(ROUTE_MS, draw);
    }
  }

  private bounds(): LngLatBoundsLike {
    const points = this.zone();
    const lngs = points.map((p) => p[0]);
    const lats = points.map((p) => p[1]);
    return [
      [Math.min(...lngs), Math.min(...lats)],
      [Math.max(...lngs), Math.max(...lats)],
    ];
  }

  private padding(): number {
    return this.host.clientWidth < 480 ? 22 : 36;
  }

  private cssVar(name: string, fallback: string): string {
    return getComputedStyle(this.doc.documentElement).getPropertyValue(name).trim() || fallback;
  }
}
