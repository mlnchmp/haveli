import {
  afterNextRender,
  afterRenderEffect,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  DOCUMENT,
  ElementRef,
  inject,
  input,
  viewChild,
} from '@angular/core';
import { matches, REDUCED_MOTION } from '../../../core/media';
import { ScrollService } from '../../../core/scroll.service';
import { Icon } from '../icon/icon';

/** Resting drift, px per frame. */
const BASE_SPEED = 0.6;
/** Scroll speed adds this much boost per px scrolled, up to MAX_BOOST, decaying each frame. */
const BOOST_GAIN = 0.35;
const MAX_BOOST = 18;
const BOOST_DECAY = 0.93;

/**
 * A full-bleed band of words separated by stars that scrolls endlessly sideways.
 * It drifts on its own, speeds up with scroll velocity and follows scroll direction.
 * Static under reduced motion. Decorative: give the section a text alternative.
 */
@Component({
  selector: 'app-ribbon',
  imports: [Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './ribbon.scss',
  host: {
    'aria-hidden': 'true',
    '[attr.data-tone]': 'tone()',
    '[style.--tilt.deg]': 'tilt()',
  },
  template: `
    <div class="track" #track>
      @for (copy of copies; track copy) {
        @for (item of items(); track $index) {
          <span>{{ item }}</span>
          <app-icon name="star" />
        }
      }
    </div>
  `,
})
export class Ribbon {
  readonly items = input.required<readonly string[]>();
  readonly tone = input<'gold' | 'crimson'>('gold');
  /** 1 drifts left while scrolling down, -1 drifts right. */
  readonly direction = input<1 | -1>(1);
  /** Rotation in degrees. */
  readonly tilt = input(0);

  /** Three copies so the loop never shows a gap, whatever the screen width. */
  protected readonly copies = [0, 1, 2];

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly track = viewChild.required<ElementRef<HTMLElement>>('track');
  private readonly scroll = inject(ScrollService);
  private readonly doc = inject(DOCUMENT);
  /** Re-reads the loop width; set once the loop is running. */
  private measure: (() => void) | null = null;

  constructor() {
    const destroyRef = inject(DestroyRef);

    // New words (e.g. after a language switch) change the loop's width.
    afterRenderEffect(() => {
      this.items();
      this.measure?.();
    });

    afterNextRender(() => {
      const win = this.doc.defaultView;
      if (!win || matches(win, REDUCED_MOTION) || typeof IntersectionObserver === 'undefined') {
        return;
      }
      const track = this.track().nativeElement;
      let width = 0;
      let x = 0;
      let boost = 0;
      let sign = 1;
      let lastY = this.scroll.y();
      let visible = false;
      let frame = 0;

      const measure = () => (width = track.scrollWidth / this.copies.length);
      this.measure = measure;
      measure();
      this.doc.fonts?.ready.then(measure);
      win.addEventListener('resize', measure);

      // Written straight to style: this runs every frame.
      const run = () => {
        frame = 0;
        if (!visible) {
          return;
        }
        const y = this.scroll.y();
        const velocity = y - lastY;
        lastY = y;
        boost = Math.min(MAX_BOOST, boost + Math.abs(velocity) * BOOST_GAIN) * BOOST_DECAY;
        if (velocity) {
          sign = velocity > 0 ? 1 : -1;
        }
        x -= (BASE_SPEED + boost) * this.direction() * sign;
        if (width) {
          if (x <= -width) x += width;
          if (x > 0) x -= width;
        }
        track.style.transform = `translate3d(${x.toFixed(2)}px, 0, 0)`;
        frame = win.requestAnimationFrame(run);
      };

      const observer = new IntersectionObserver(
        ([entry]) => {
          visible = entry.isIntersecting;
          if (visible && !frame) {
            lastY = this.scroll.y();
            frame = win.requestAnimationFrame(run);
          }
        },
        { rootMargin: '100px' },
      );
      observer.observe(this.host);

      destroyRef.onDestroy(() => {
        observer.disconnect();
        win.removeEventListener('resize', measure);
        win.cancelAnimationFrame(frame);
      });
    });
  }
}
