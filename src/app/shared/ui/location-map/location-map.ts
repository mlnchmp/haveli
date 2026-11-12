import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  DOCUMENT,
  effect,
  ElementRef,
  inject,
  input,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import type {
  ExpressionSpecification,
  LngLatBoundsLike,
  Map as MapLibreMap,
} from 'maplibre-gl';
import { matches, REDUCED_MOTION } from '../../../core/media';
import { Icon } from '../icon/icon';
import { Link } from '../link/link';
import { MAP_PAINT, MAP_STYLE_URL } from './map-style';

export type LngLat = readonly [lng: number, lat: number];

const STREET_SOURCE = 'haveli-street';
/** How long the street takes to draw itself in. */
const DRAW_MS = 1400;
/** Labels go above the drawn street. */
const LABELS_FROM = 'highway-name-path';
/** Keep panning to central Bucharest. */
const MAX_BOUNDS: LngLatBoundsLike = [
  [26.0, 44.37],
  [26.24, 44.51],
];

/**
 * A live street map (MapLibre GL on OpenFreeMap's OpenStreetMap tiles, restyled
 * in the Haveli palette) with the brand seal as its pin.
 * - The library loads only as the map nears the viewport.
 * - When it first comes into view the given street draws itself in crimson
 *   and the seal drops and bounces onto the place.
 * - Drag to pan (with inertia); Ctrl/⌘ + scroll or two fingers to zoom, so the page
 *   scroll is never hijacked. Zoom and "back to the place" buttons sit bottom right.
 * - Pressing the pin opens a card with the name, address and a link out.
 * - If WebGL or the network fails, a plain card with the address and link shows instead.
 * Under reduced motion the street is drawn and the pin placed without animation.
 */
@Component({
  selector: 'app-location-map',
  imports: [Icon, Link],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './location-map.scss',
  host: {
    '[class.is-ready]': 'ready()',
    '[class.is-failed]': 'failed()',
  },
  template: `
    <div
      class="viewport"
      #viewport
      data-cursor="hide"
      role="region"
      [attr.aria-label]="'Map of the streets around ' + name() + '. Drag to move; use the buttons to zoom.'"
    ></div>
    <span class="frame" aria-hidden="true"></span>

    <button
      #pin
      type="button"
      class="pin"
      [class.is-drop]="dropped()"
      [attr.aria-expanded]="cardOpen()"
      aria-controls="map-card"
      [attr.aria-label]="name() + ', ' + address()"
      (click)="cardOpen.set(!cardOpen())"
    >
      <span class="pin__pulse" aria-hidden="true"></span>
      <span class="pin__body" aria-hidden="true"><img [src]="logo()" alt="" width="56" height="56" /></span>
    </button>

    <div class="ctrl">
      <button type="button" aria-label="Zoom in" (click)="zoom(1)"><app-icon name="plus" /></button>
      <button type="button" aria-label="Zoom out" (click)="zoom(-1)"><app-icon name="minus" /></button>
      <button type="button" [attr.aria-label]="'Back to ' + name()" (click)="home()">
        <app-icon name="target" />
      </button>
    </div>

    <div class="card" id="map-card" [attr.data-open]="cardOpen() || failed()">
      <img [src]="logo()" alt="" width="44" height="44" />
      <div>
        <p class="card__name">{{ name() }}</p>
        <p>{{ address() }}</p>
        <a app-link tone="light" [href]="linkUrl()" target="_blank" rel="noopener">{{ linkLabel() }}</a>
      </div>
    </div>
  `,
})
export class LocationMap {
  /** The place, as [lng, lat]. */
  readonly at = input.required<LngLat>();
  readonly name = input.required<string>();
  readonly address = input.required<string>();
  /** The street to draw in crimson, as [lng, lat] points. Optional. */
  readonly street = input<readonly LngLat[]>([]);
  readonly logo = input('/assets/logo/haveli-red.svg');
  readonly linkUrl = input.required<string>();
  readonly linkLabel = input('Open in OpenStreetMap');

  protected readonly ready = signal(false);
  protected readonly failed = signal(false);
  protected readonly dropped = signal(false);
  protected readonly cardOpen = signal(false);

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly viewport = viewChild.required<ElementRef<HTMLElement>>('viewport');
  private readonly pin = viewChild.required<ElementRef<HTMLElement>>('pin');
  private readonly doc = inject(DOCUMENT);
  private readonly reduce = matches(this.doc.defaultView, REDUCED_MOTION);
  private readonly inView = signal(false);
  private map: MapLibreMap | null = null;
  private played = false;
  private frame = 0;

  constructor() {
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      if (typeof IntersectionObserver === 'undefined') {
        this.load();
        this.inView.set(true);
        return;
      }
      // Load ahead of time, play the entrance once it is properly on screen.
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
        { threshold: 0.35 },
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

    destroyRef.onDestroy(() => {
      cancelAnimationFrame(this.frame);
      this.map?.remove();
    });
  }

  protected zoom(dir: 1 | -1): void {
    if (!this.map) {
      return;
    }
    if (dir > 0) {
      this.map.zoomIn({ animate: !this.reduce });
    } else {
      this.map.zoomOut({ animate: !this.reduce });
    }
  }

  protected home(): void {
    this.map?.fitBounds(this.bounds(), {
      padding: this.padding(),
      maxZoom: 16.5,
      animate: !this.reduce,
      duration: 900,
    });
  }

  private async load(): Promise<void> {
    try {
      const [mod] = await Promise.all([import('maplibre-gl'), this.loadStyles()]);
      // UMD bundle: the API sits on `default` once bundled.
      const lib = mod.default ?? mod;
      const map = new lib.Map({
        container: this.viewport().nativeElement,
        style: MAP_STYLE_URL,
        bounds: this.bounds(),
        fitBoundsOptions: { padding: this.padding(), maxZoom: 16.5 },
        maxBounds: MAX_BOUNDS,
        minZoom: 12,
        maxZoom: 18.5,
        cooperativeGestures: true,
        dragRotate: false,
        pitchWithRotate: false,
        touchPitch: false,
        attributionControl: false,
        fadeDuration: 0,
      });
      map.addControl(new lib.AttributionControl({ compact: true }), 'top-right');
      map.touchZoomRotate.disableRotation();
      map.keyboard.disableRotation();
      this.map = map;

      new lib.Marker({ element: this.pin().nativeElement, anchor: 'bottom' })
        .setLngLat([...this.at()])
        .addTo(map);

      map.once('style.load', () => this.paint(map));
      map.once('load', () => this.ready.set(true));
    } catch {
      this.failed.set(true);
    }
  }

  /** The library's own stylesheet, built as a separate file (see angular.json) and added on demand. */
  private loadStyles(): Promise<void> {
    const href = 'maplibre-gl.css';
    if (this.doc.querySelector(`link[href="${href}"]`)) {
      return Promise.resolve();
    }
    return new Promise((resolve) => {
      const link = this.doc.createElement('link');
      link.rel = 'stylesheet';
      link.href = href;
      link.onload = link.onerror = () => resolve();
      this.doc.head.appendChild(link);
    });
  }

  /** Brand colours, and the street as a crimson line that can draw itself in. */
  private paint(map: MapLibreMap): void {
    for (const [layer, prop, value] of MAP_PAINT) {
      if (map.getLayer(layer)) {
        map.setPaintProperty(layer, prop, value);
      }
    }
    const street = this.street();
    if (street.length < 2) {
      return;
    }
    map.addSource(STREET_SOURCE, {
      type: 'geojson',
      lineMetrics: true,
      data: {
        type: 'Feature',
        properties: {},
        geometry: { type: 'LineString', coordinates: street.map((p) => [...p]) },
      },
    });
    const before = map.getLayer(LABELS_FROM) ? LABELS_FROM : undefined;
    map.addLayer(
      {
        id: STREET_SOURCE,
        type: 'line',
        source: STREET_SOURCE,
        layout: { 'line-cap': 'round', 'line-join': 'round' },
        paint: {
          'line-width': ['interpolate', ['exponential', 1.6], ['zoom'], 13, 2, 16, 5, 18.5, 11],
          'line-gradient': this.drawn(this.reduce ? 1 : 0),
        },
      },
      before,
    );
  }

  /** The entrance: the street draws in, then the seal drops onto the place. */
  private play(): void {
    const map = this.map;
    if (this.played || !map) {
      return;
    }
    this.played = true;
    this.dropped.set(!this.reduce);
    if (this.reduce || !map.getLayer(STREET_SOURCE)) {
      return;
    }
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / DRAW_MS);
      // ease-out cubic, matching --ease-out closely enough for a line
      map.setPaintProperty(STREET_SOURCE, 'line-gradient', this.drawn(1 - Math.pow(1 - t, 3)));
      this.frame = t < 1 ? requestAnimationFrame(tick) : 0;
    };
    this.frame = requestAnimationFrame(tick);
  }

  /** A line gradient that is crimson up to `t` (0 to 1) along the street and clear after. */
  private drawn(t: number): ExpressionSpecification {
    const crimson =
      getComputedStyle(this.doc.documentElement).getPropertyValue('--crimson').trim() || '#a61c2e';
    if (t >= 1) {
      return ['interpolate', ['linear'], ['line-progress'], 0, crimson, 1, crimson] as ExpressionSpecification;
    }
    const edge = Math.max(0.0001, t);
    return [
      'interpolate',
      ['linear'],
      ['line-progress'],
      0,
      crimson,
      edge,
      crimson,
      Math.min(1, edge + 0.0001),
      'rgba(166, 28, 46, 0)',
      ...(edge + 0.0001 < 1 ? [1, 'rgba(166, 28, 46, 0)'] : []),
    ] as ExpressionSpecification;
  }

  /** The place and its street, framed together. */
  private bounds(): LngLatBoundsLike {
    const points = [this.at(), ...this.street()];
    const lngs = points.map((p) => p[0]);
    const lats = points.map((p) => p[1]);
    return [
      [Math.min(...lngs), Math.min(...lats)],
      [Math.max(...lngs), Math.max(...lats)],
    ];
  }

  /** Room for the pin above the place and the card and controls below. */
  private padding() {
    const small = this.host.clientWidth < 480;
    return small
      ? { top: 100, bottom: 70, left: 50, right: 70 }
      : { top: 120, bottom: 110, left: 90, right: 110 };
  }
}
