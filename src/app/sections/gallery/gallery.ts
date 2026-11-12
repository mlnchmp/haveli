import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  DOCUMENT,
  effect,
  ElementRef,
  inject,
  signal,
  viewChild,
  viewChildren,
} from '@angular/core';
import { matches, REDUCED_MOTION } from '../../core/media';
import { ScrollService } from '../../core/scroll.service';
import { GalleryWindow, WindowSize } from '../../shared/ui/gallery-window/gallery-window';
import { Lightbox } from '../../shared/ui/lightbox/lightbox';
import { OpenCursor } from '../../shared/ui/open-cursor/open-cursor';
import { Photo } from '../../shared/ui/photo';
import { SectionHead } from '../../shared/ui/section-head/section-head';

const photo = (file: string, alt: string, px: number): Photo => ({
  src: `/assets/images/gallery/${file}.jpg`,
  alt,
  width: px,
  height: px,
});

/** Columns of the wall, top to bottom. Speed sets the column's parallax direction. */
const WALL: readonly { speed: number; items: readonly [Photo, WindowSize][] }[] = [
  {
    speed: 0,
    items: [
      [photo('tandoori-chicken-platter', 'A platter of tandoori chicken on lettuce', 364), 'full'],
      [photo('candlelit-table', 'Rice dishes beside a brass jug and a lit candle', 260), 'in-r'],
      [photo('dining-room-arch', 'A carved arch opening onto tables laid with orange cloths', 364), 'full'],
      [photo('samosas-by-candlelight', 'Samosas and salad by candlelight, a garden fountain behind', 260), 'in-l'],
    ],
  },
  {
    speed: -1,
    items: [
      [photo('rice-and-tandoori-spread', 'Tandoori chicken and two rice dishes by lantern light', 260), 'in-l'],
      [photo('bar-counter', 'The dark wood bar counter under a warm pendant lamp', 364), 'full'],
      [photo('vegetable-pulao', 'Vegetable pulao with peas, carrot and fresh mint', 260), 'in-r'],
      [photo('carved-wooden-screen', 'A carved wooden screen beside a table against floral wallpaper', 364), 'full'],
    ],
  },
  {
    speed: 1,
    items: [
      [photo('dining-room-floral-wall', 'Tables laid for dinner along a gold floral wall', 364), 'full'],
      [photo('onion-bhaji-platter', 'A platter of onion bhaji on lettuce', 260), 'in-r'],
      [photo('dining-room-garden-windows', 'A bright dining room with tall windows and coral tablecloths', 364), 'full'],
      [photo('table-with-brass-vase', 'A table for two beside a tall brass vase', 260), 'in-l'],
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
  protected readonly columns = (() => {
    let index = 0;
    return WALL.map((col) => ({
      speed: col.speed,
      items: col.items.map(([photo, size]) => ({ photo, size, index: index++ })),
    }));
  })();
  protected readonly photos = this.columns.flatMap((col) => col.items.map((item) => item.photo));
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
        const speed = this.columns[i].speed;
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
