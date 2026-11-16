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
  signal,
  viewChild,
  viewChildren,
} from '@angular/core';
import type { Messages } from '../../core/i18n/en';
import { matches, REDUCED_MOTION } from '../../core/media';
import { ScrollService } from '../../core/scroll.service';
import { GalleryWindow, WindowSize } from '../../shared/ui/gallery-window/gallery-window';
import { Lightbox } from '../../shared/ui/lightbox/lightbox';
import { OpenCursor } from '../../shared/ui/open-cursor/open-cursor';
import { Photo } from '../../shared/ui/photo';
import { SectionHead } from '../../shared/ui/section-head/section-head';
import { I18n } from '../../core/i18n/i18n.service';

type PhotoFile = keyof Messages['gallery']['photos'];

/** Columns of the wall, top to bottom: [file, size in px, window]. Speed sets the parallax direction. */
const WALL: readonly { speed: number; items: readonly [PhotoFile, number, WindowSize][] }[] = [
  {
    speed: 0,
    items: [
      ['tandoori-chicken-platter', 364, 'full'],
      ['candlelit-table', 260, 'in-r'],
      ['dining-room-arch', 364, 'full'],
      ['samosas-by-candlelight', 260, 'in-l'],
    ],
  },
  {
    speed: -1,
    items: [
      ['rice-and-tandoori-spread', 260, 'in-l'],
      ['bar-counter', 364, 'full'],
      ['vegetable-pulao', 260, 'in-r'],
      ['carved-wooden-screen', 364, 'full'],
    ],
  },
  {
    speed: 1,
    items: [
      ['dining-room-floral-wall', 364, 'full'],
      ['onion-bhaji-platter', 260, 'in-r'],
      ['dining-room-garden-windows', 364, 'full'],
      ['table-with-brass-vase', 260, 'in-l'],
    ],
  },
];

/** How far (px) the outer columns drift against each other across the section. */
const DRIFT = 160;
/** Windows that come into view together open one after another, this far apart. */
const STAGGER = 110;

/**
 * The jharokha wall: three staggered columns of photo windows on the crimson wall.
 * Windows open from the bottom as they scroll into view, the outer columns drift
 * against the middle one (desktop), an "Open" cursor stands in over the photos,
 * and any window opens the lightbox from where it sits.
 */
@Component({
  selector: 'section[app-gallery]',
  imports: [SectionHead, GalleryWindow, OpenCursor, Lightbox],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './gallery.html',
  styleUrl: './gallery.scss',
  host: {
    id: 'gallery',
    'data-theme': 'dark',
    'aria-labelledby': 'gallery-title',
  },
})
export class Gallery {
  protected readonly t = inject(I18n).t;
  /** The wall, with each photo described in the current language. */
  protected readonly columns = computed(() => {
    const alts = this.t().gallery.photos;
    let index = 0;
    return WALL.map((col) => ({
      speed: col.speed,
      items: col.items.map(([file, px, size]) => ({
        photo: {
          src: `/assets/images/gallery/${file}.jpg`,
          alt: alts[file],
          width: px,
          height: px,
        } satisfies Photo,
        size,
        index: index++,
      })),
    }));
  });
  protected readonly photos = computed(() =>
    this.columns().flatMap((col) => col.items.map((item) => item.photo)),
  );
  /** True once windows wait to be revealed (not under reduced motion). */
  protected readonly armed = signal(false);
  /** Windows are in template order, which is photo order. */
  protected readonly originFor = (i: number) =>
    this.windows()[i]?.button().nativeElement ?? null;

  private readonly windows = viewChildren(GalleryWindow);
  private readonly cols = viewChildren<ElementRef<HTMLElement>>('col');
  private readonly lightbox = viewChild.required(Lightbox);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly scroll = inject(ScrollService);
  private readonly win = inject(DOCUMENT).defaultView;
  private readonly parallax = signal(false);

  constructor() {
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      const win = this.win;
      if (!win || matches(win, REDUCED_MOTION) || typeof IntersectionObserver === 'undefined') {
        return;
      }
      this.armed.set(true);
      this.parallax.set(true);

      const byEl = new Map(this.windows().map((w) => [w.el, w]));
      const observer = new IntersectionObserver(
        (entries) => {
          let n = 0;
          for (const entry of entries) {
            if (entry.isIntersecting) {
              byEl.get(entry.target as HTMLElement)?.reveal(n++ * STAGGER);
              observer.unobserve(entry.target);
            }
          }
        },
        { threshold: 0.12 },
      );
      byEl.forEach((_, el) => observer.observe(el));
      destroyRef.onDestroy(() => observer.disconnect());
    });

    // Columns drift with scroll on desktop.
    effect(() => {
      this.scroll.y();
      if (!this.parallax() || !this.win) {
        return;
      }
      const desktop = matches(this.win, '(min-width: 1024px)');
      const r = this.host.getBoundingClientRect();
      const vh = this.win.innerHeight;
      const p = Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height))) - 0.5;
      this.cols().forEach((col, i) => {
        const speed = WALL[i].speed;
        col.nativeElement.style.transform = desktop
          ? `translate3d(0, ${(p * -DRIFT * speed).toFixed(1)}px, 0)`
          : '';
      });
    });
  }

  protected open(index: number): void {
    this.lightbox().open(index);
  }
}
