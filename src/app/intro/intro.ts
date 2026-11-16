import { NgTemplateOutlet } from '@angular/common';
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
} from '@angular/core';
import { environment } from '../../environments/environment';
import { I18n } from '../core/i18n/i18n.service';

const SEEN_KEY = 'haveli-intro';
const EASE_OUT = 'cubic-bezier(.23, 1, .32, 1)';
const EASE_IO = 'cubic-bezier(.77, 0, .175, 1)';
/** A heavy door: slow to get moving, long soft deceleration. */
const EASE_SWING = 'cubic-bezier(.55, 0, .15, 1)';
/** Walking forward: gentle start, gentle arrival. */
const EASE_WALK = 'cubic-bezier(.45, 0, .2, 1)';

/** How far the doors swing open. Stops short of 90° so they never touch the passage walls. */
const OPEN_DEG = 84;
/** How far the camera walks into the passage. */
const WALK_PX = 620;

/**
 * Whether the gate intro should play: once per browser session, never under
 * reduced motion, and not when the page is opened on a #section link.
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

interface Mote {
  x: number;
  y: number;
  size: number;
}

/**
 * The haveli gate. The ring draws, the seal lands with a brass shimmer and a
 * glint crosses the lacquer. The doors unlatch (light leaks through the crack),
 * swing away into the gateway passage, and the camera walks through toward the
 * lit courtyard before the intro fades. About 3.6s; click or any key skips ahead.
 */
@Component({
  selector: 'app-intro',
  imports: [NgTemplateOutlet],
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
  /** Emits as the intro starts fading: the moment the page underneath should begin its entrance. */
  readonly reveal = output<void>();
  /** Emits once the doors have opened and the intro has faded away. */
  readonly done = output<void>();

  /** Embers drifting in the light that pours through the gate. */
  protected readonly motes: Mote[] = Array.from({ length: 18 }, () => ({
    x: 38 + Math.random() * 24,
    y: 40 + Math.random() * 40,
    size: 2 + Math.random() * 2.5,
  }));

  private readonly doc = inject(DOCUMENT);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  private readonly world = viewChild.required<ElementRef<HTMLElement>>('world');
  private readonly doorL = viewChild.required<ElementRef<HTMLElement>>('doorL');
  private readonly doorR = viewChild.required<ElementRef<HTMLElement>>('doorR');
  private readonly ring = viewChild.required<ElementRef<SVGCircleElement>>('ring');
  private readonly mount = viewChild.required<ElementRef<HTMLElement>>('mount');
  private readonly pulse = viewChild.required<ElementRef<HTMLElement>>('pulse');
  private readonly seal = viewChild.required<ElementRef<HTMLElement>>('seal');
  private readonly sealImg = viewChild.required<ElementRef<HTMLImageElement>>('sealImg');
  private readonly line = viewChild.required<ElementRef<HTMLElement>>('line');
  private readonly slit = viewChild.required<ElementRef<HTMLElement>>('slit');
  private readonly bloom = viewChild.required<ElementRef<HTMLElement>>('bloom');
  private readonly moteLayer = viewChild.required<ElementRef<HTMLElement>>('moteLayer');

  private readonly anims: Animation[] = [];
  private readonly timers: ReturnType<typeof setTimeout>[] = [];
  private started = false;
  private opening = false;
  private finished = false;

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

  /** The build-up while the gate is closed. */
  private play(): void {
    this.started = true;

    this.animate(this.ring(), [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], {
      duration: 1000,
      delay: 150,
      easing: EASE_IO,
    });
    this.animate(
      this.sealImg(),
      [
        { opacity: 0, transform: 'scale(.82) rotate(-14deg)', filter: 'blur(6px)' },
        { opacity: 1, transform: 'scale(1) rotate(0deg)', filter: 'blur(0)' },
      ],
      { duration: 900, delay: 300, easing: EASE_OUT },
    );
    this.animate(this.mount(), [{ opacity: 0 }, { opacity: 1 }], {
      duration: 600,
      delay: 300,
      easing: EASE_OUT,
    });
    // The seal lands: a brass ring pushes outward.
    this.animate(
      this.pulse(),
      [
        { opacity: 0.9, transform: 'scale(1)' },
        { opacity: 0, transform: 'scale(1.35)' },
      ],
      { duration: 900, delay: 1050, easing: EASE_OUT },
    );
    this.all(this.line(), 'span').forEach((span, i) =>
      this.track(
        span.animate(
          [
            { opacity: 0, transform: 'translateY(10px)', filter: 'blur(4px)' },
            { opacity: 1, transform: 'none', filter: 'blur(0)' },
          ],
          { duration: 600, delay: 700 + i * 110, easing: EASE_OUT, fill: 'forwards' },
        ),
      ),
    );
    // A glint crosses both doors as one continuous sweep.
    this.all(this.host, '.door__sheen span').forEach((glint, i) =>
      this.track(
        glint.animate(
          [
            { opacity: 0, transform: 'translateX(0)' },
            { opacity: 1, offset: 0.2 },
            { opacity: 1, offset: 0.8 },
            { opacity: 0, transform: 'translateX(380%)' },
          ],
          { duration: 900, delay: 950 + i * 520, easing: 'ease-in-out', fill: 'forwards' },
        ),
      ),
    );

    this.later(() => this.openDoors(false), 1900);
  }

  /** Jump to the end of the build-up and open the doors quickly. */
  protected skip(): void {
    if (!this.started || this.opening) {
      return;
    }
    this.timers.forEach(clearTimeout);
    this.anims.forEach((a) => a.finish());
    this.openDoors(true);
  }

  private openDoors(fast: boolean): void {
    if (this.opening) {
      return;
    }
    this.opening = true;

    const unlatch = fast ? 0 : 280; // the doors give a little before they swing
    const swing = fast ? 900 : 1500;
    const walkDelay = unlatch + swing * 0.22;
    const walk = fast ? 1000 : 1650;
    const end = Math.max(unlatch + swing, walkDelay + walk);

    // The seal lifts toward the viewer and dissolves; the tagline goes first.
    this.animate(
      this.seal(),
      [
        { opacity: 1, transform: 'scale(1)', filter: 'blur(0)' },
        { opacity: 0, transform: 'scale(1.18)', filter: 'blur(8px)' },
      ],
      { duration: 420, easing: EASE_OUT },
    );
    this.animate(this.line(), [{ opacity: 1 }, { opacity: 0 }], { duration: 220 });

    // Doors: unlatch, then swing away into the passage.
    const swingFrames = (sign: 1 | -1): Keyframe[] =>
      fast
        ? [
            { transform: 'rotateY(0deg)', easing: EASE_SWING },
            { transform: `rotateY(${sign * OPEN_DEG}deg)` },
          ]
        : [
            { transform: 'rotateY(0deg)', easing: EASE_OUT },
            {
              transform: `rotateY(${sign * 3}deg)`,
              offset: unlatch / (unlatch + swing),
              easing: EASE_SWING,
            },
            { transform: `rotateY(${sign * OPEN_DEG}deg)` },
          ];
    this.animate(this.doorL(), swingFrames(1), { duration: unlatch + swing });
    this.animate(this.doorR(), swingFrames(-1), { duration: unlatch + swing });

    // Faces darken as they turn away from the lamp.
    this.all(this.host, '.door__shade').forEach((shade) =>
      this.track(
        shade.animate([{ opacity: 0 }, { opacity: 0.72 }], {
          duration: swing,
          delay: unlatch,
          easing: EASE_SWING,
          fill: 'forwards',
        }),
      ),
    );

    // Light leaks through the crack, then floods in.
    this.animate(
      this.slit(),
      [
        { opacity: 0, transform: 'scaleX(1)' },
        { opacity: 1, transform: 'scaleX(1)', offset: 0.3 },
        { opacity: 0, transform: 'scaleX(12)' },
      ],
      { duration: unlatch + swing * 0.4, easing: 'ease-out' },
    );
    this.animate(
      this.bloom(),
      [
        { opacity: 0 },
        { opacity: 0.55, offset: 0.45 },
        { opacity: 1 },
      ],
      { duration: end - unlatch, delay: unlatch, easing: 'ease-in-out' },
    );

    // Walk through the gate.
    this.animate(
      this.world(),
      [{ transform: 'translateZ(0)' }, { transform: `translateZ(${WALK_PX}px)` }],
      { duration: walk, delay: walkDelay, easing: EASE_WALK },
    );

    // Embers rise in the light.
    this.all(this.moteLayer(), '.mote').forEach((mote) => {
      const drift = (Math.random() - 0.5) * 60;
      const rise = 80 + Math.random() * 140;
      this.track(
        mote.animate(
          [
            { opacity: 0, transform: 'translate(0, 0) scale(.6)' },
            { opacity: 0.9, offset: 0.25 },
            { opacity: 0, transform: `translate(${drift}px, ${-rise}px) scale(1)` },
          ],
          {
            duration: 1300 + Math.random() * 900,
            delay: unlatch + Math.random() * swing * 0.6,
            easing: 'cubic-bezier(.2, .6, .3, 1)',
            fill: 'forwards',
          },
        ),
      );
    });

    this.later(() => this.finish(fast), end - (fast ? 300 : 520));
  }

  private finish(fast: boolean): void {
    if (this.finished) {
      return;
    }
    this.finished = true;
    this.reveal.emit();
    this.doc.documentElement.classList.remove('intro-on');
    try {
      this.doc.defaultView?.sessionStorage.setItem(SEEN_KEY, '1');
    } catch {}
    const fade = this.host.nativeElement.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: fast ? 300 : 520,
      easing: 'ease-out',
      fill: 'forwards',
    });
    fade.onfinish = () => this.done.emit();
  }

  private animate(
    ref: ElementRef<Element>,
    keyframes: Keyframe[],
    options: KeyframeAnimationOptions,
  ): void {
    this.track(ref.nativeElement.animate(keyframes, { fill: 'forwards', ...options }));
  }

  private all(ref: ElementRef<Element>, selector: string): HTMLElement[] {
    return [...ref.nativeElement.querySelectorAll<HTMLElement>(selector)];
  }

  private track(animation: Animation): void {
    this.anims.push(animation);
  }

  private later(fn: () => void, ms: number): void {
    this.timers.push(setTimeout(fn, ms));
  }
}
