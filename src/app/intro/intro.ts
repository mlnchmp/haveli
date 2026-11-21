import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  DOCUMENT,
  ElementRef,
  inject,
  output,
  viewChild,
  viewChildren,
} from '@angular/core';
import { environment } from '../../environments/environment';
import { I18n } from '../core/i18n/i18n.service';
import { Logo } from '../shared/ui/logo/logo';

const SEEN_KEY = 'haveli-intro';
/** Settling into place. */
const EASE_OUT = 'cubic-bezier(.22, 1, .36, 1)';
/** Gravity: slow to start, falling fast. */
const EASE_DROP = 'cubic-bezier(.7, 0, .84, 0)';
const EASE_IO = 'cubic-bezier(.45, 0, .2, 1)';

/** The strips, left to right: crimson at the edges, the darker room behind the seal. */
const STRIPS = [
  'var(--crimson)',
  'var(--crimson-deep)',
  'var(--crimson-wall)',
  'var(--room)',
  'var(--room)',
  'var(--crimson-wall)',
  'var(--crimson-deep)',
  'var(--crimson)',
];

/** Timeline, in ms (see the "Intro — Strips & loader" frame in Figma). */
const T = {
  stripIn: 100, // first strip starts falling in
  stripGap: 60, // between strips
  stripDur: 750,
  loaderIn: 950,
  ringStart: 1300,
  ringDur: 3000, // the load
  captionStart: 1450,
  captionSlot: 950,
  loaderOut: 4250,
  exit: 4600, // strips start falling away
  exitGap: 55,
  exitDur: 700,
};

/**
 * Whether the intro should play: once per browser session, never under reduced
 * motion, and not when the page is opened on a #section link.
 * In development it plays on every load so it can be worked on.
 */
export function shouldPlayIntro(doc: Document = document): boolean {
  const win = doc.defaultView;
  if (!win) {
    return false;
  }
  let reduce = false;
  try {
    reduce = win.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {}
  if (reduce || win.location.hash) {
    return false;
  }
  if (!environment.production) {
    return true;
  }
  try {
    return win.sessionStorage.getItem(SEEN_KEY) !== '1';
  } catch {
    return true;
  }
}

/**
 * The loading intro. Eight full-height strips in the brand colours fall into place
 * (alternately from the top and the bottom), the seal lands and a brass ring draws
 * round it for three seconds while short lines take turns underneath, then the
 * strips drop away onto the site. About 5.3s; click or any key skips to the drop.
 *
 * Cheap to draw: only transforms and opacity animate (plus the small ring's stroke).
 */
@Component({
  selector: 'app-intro',
  imports: [Logo],
  templateUrl: './intro.html',
  styleUrl: './intro.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    'aria-hidden': 'true',
    '(click)': 'skip()',
    '(document:keydown)': 'skip()',
  },
})
export class Intro {
  protected readonly t = inject(I18n).t;
  protected readonly strips = STRIPS;
  /** Emits as the strips start to fall away: the moment the page should begin its entrance. */
  readonly reveal = output<void>();
  /** Emits once the strips have gone and the intro can be removed. */
  readonly done = output<void>();

  private readonly doc = inject(DOCUMENT);

  private readonly ground = viewChild.required<ElementRef<HTMLElement>>('ground');
  private readonly stage = viewChild.required<ElementRef<HTMLElement>>('stage');
  private readonly eyebrow = viewChild.required<ElementRef<HTMLElement>>('eyebrow');
  private readonly loader = viewChild.required<ElementRef<HTMLElement>>('loader');
  private readonly seal = viewChild.required<ElementRef<HTMLElement>>('seal');
  private readonly ring = viewChild.required<ElementRef<SVGCircleElement>>('ring');
  private readonly skipButton = viewChild.required<ElementRef<HTMLElement>>('skipButton');
  private readonly stripEls = viewChildren<ElementRef<HTMLElement>>('strip');
  private readonly captionEls = viewChildren<ElementRef<HTMLElement>>('caption');

  private readonly anims: Animation[] = [];
  private readonly timers: ReturnType<typeof setTimeout>[] = [];
  private started = false;
  private exiting = false;

  constructor() {
    const root = this.doc.documentElement;
    root.classList.add('intro-on');

    inject(DestroyRef).onDestroy(() => {
      this.timers.forEach(clearTimeout);
      this.anims.forEach((a) => a.cancel());
      root.classList.remove('intro-on');
    });

    afterNextRender(() => this.play());
  }

  /** Strips in, the seal lands, the ring loads, the captions take turns. */
  private play(): void {
    this.started = true;

    this.stripEls().forEach(({ nativeElement: strip }, i) => {
      const from = i % 2 === 0 ? '-100%' : '100%';
      this.animate(strip, [{ transform: `translateY(${from})` }, { transform: 'none' }], {
        duration: T.stripDur,
        delay: T.stripIn + i * T.stripGap,
        easing: EASE_OUT,
      });
    });

    this.animate(this.eyebrow().nativeElement, [
      { opacity: 0, transform: 'translateY(8px)' },
      { opacity: 1, transform: 'none' },
    ], { duration: 500, delay: T.loaderIn + 150, easing: EASE_OUT });
    this.animate(this.loader().nativeElement, [
      { opacity: 0, transform: 'scale(.86)' },
      { opacity: 1, transform: 'none' },
    ], { duration: 550, delay: T.loaderIn, easing: EASE_OUT });
    this.animate(this.seal().nativeElement, [{ transform: 'rotate(14deg)' }, { transform: 'none' }], {
      duration: 650,
      delay: T.loaderIn,
      easing: EASE_OUT,
    });
    this.animate(this.ring().nativeElement, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], {
      duration: T.ringDur,
      delay: T.ringStart,
      easing: EASE_IO,
    });

    const captions = this.captionEls();
    captions.forEach(({ nativeElement: caption }, i) => {
      const start = T.captionStart + i * T.captionSlot;
      const last = i === captions.length - 1;
      const leave = last ? T.loaderOut : start + T.captionSlot - 250;
      const end = leave + 250;
      this.animate(caption, [
        // Each keyframe's easing runs to the next one: rise in, hold, drift up and out.
        { opacity: 0, transform: 'translateY(14px)', offset: 0, easing: EASE_OUT },
        { opacity: 1, transform: 'none', offset: 400 / (end - start), easing: 'linear' },
        { opacity: 1, transform: 'none', offset: (leave - start) / (end - start), easing: EASE_IO },
        { opacity: 0, transform: 'translateY(-10px)', offset: 1 },
      ], { duration: end - start, delay: start });
    });

    this.later(() => this.exit(false), T.loaderOut);
  }

  /** Skip straight to the strips falling away. */
  protected skip(): void {
    if (!this.started || this.exiting) {
      return;
    }
    this.timers.forEach(clearTimeout);
    this.anims.forEach((a) => a.finish());
    this.exit(true);
  }

  /** The loader lifts away, then the strips fall, one after another, onto the site. */
  private exit(fast: boolean): void {
    if (this.exiting) {
      return;
    }
    this.exiting = true;
    const lift = fast ? 200 : T.exit - T.loaderOut;

    this.animate(this.skipButton().nativeElement, [{ opacity: 0.8 }, { opacity: 0 }], { duration: 200 });
    this.animate(this.stage().nativeElement, [
      { opacity: 1, transform: 'none' },
      { opacity: 0, transform: 'scale(1.08)' },
    ], { duration: lift, easing: EASE_IO });

    this.later(() => {
      // The site is right behind the strips from here on.
      this.ground().nativeElement.style.visibility = 'hidden';
      this.reveal.emit();
      this.doc.documentElement.classList.remove('intro-on');
      try {
        this.doc.defaultView?.sessionStorage.setItem(SEEN_KEY, '1');
      } catch {}

      const strips = this.stripEls();
      const gap = fast ? 35 : T.exitGap;
      const dur = fast ? 500 : T.exitDur;
      strips.forEach(({ nativeElement: strip }, i) => {
        this.animate(strip, [{ transform: 'none' }, { transform: 'translateY(110%)' }], {
          duration: dur,
          delay: i * gap,
          easing: EASE_DROP,
        });
      });
      this.later(() => this.done.emit(), (strips.length - 1) * gap + dur);
    }, lift);
  }

  private animate(el: Element, keyframes: Keyframe[], options: KeyframeAnimationOptions): void {
    this.anims.push(el.animate(keyframes, { fill: 'both', ...options }));
  }

  private later(fn: () => void, ms: number): void {
    this.timers.push(setTimeout(fn, ms));
  }
}
