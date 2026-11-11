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
import { NgTemplateOutlet } from '@angular/common';
import { environment } from '../../environments/environment';

const SEEN_KEY = 'haveli-intro';
const EASE_OUT = 'cubic-bezier(.23, 1, .32, 1)';
const EASE_IO = 'cubic-bezier(.77, 0, .175, 1)';
const EASE_DOOR = 'cubic-bezier(.65, 0, .25, 1)';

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

/**
 * The haveli gate: a gold ring draws, the seal spins in, the tagline rises,
 * then the lacquered doors swing open in 3D (about 3.1s).
 * Click or any key skips ahead and opens the doors quickly.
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
  /** Emits once the doors have opened and the intro has faded away. */
  readonly done = output<void>();

  private readonly doc = inject(DOCUMENT);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  private readonly ring = viewChild.required<ElementRef<SVGCircleElement>>('ring');
  private readonly seal = viewChild.required<ElementRef<HTMLElement>>('seal');
  private readonly sealImg = viewChild.required<ElementRef<HTMLImageElement>>('sealImg');
  private readonly line = viewChild.required<ElementRef<HTMLElement>>('line');
  private readonly doorL = viewChild.required<ElementRef<HTMLElement>>('doorL');
  private readonly doorR = viewChild.required<ElementRef<HTMLElement>>('doorR');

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
        { opacity: 0, transform: 'scale(.82) rotate(-14deg)' },
        { opacity: 1, transform: 'scale(1) rotate(0deg)' },
      ],
      { duration: 900, delay: 300, easing: EASE_OUT },
    );
    this.line()
      .nativeElement.querySelectorAll('span')
      .forEach((span, i) =>
        this.track(
          span.animate(
            [
              { opacity: 0, transform: 'translateY(10px)' },
              { opacity: 1, transform: 'none' },
            ],
            { duration: 600, delay: 700 + i * 110, easing: EASE_OUT, fill: 'forwards' },
          ),
        ),
      );
    this.later(() => this.openDoors(1300), 1750);
  }

  /** Jump to the end of the build-up and open the doors quickly. */
  protected skip(): void {
    if (!this.started || this.opening) {
      return;
    }
    this.timers.forEach(clearTimeout);
    this.anims.forEach((a) => a.finish());
    this.openDoors(650);
  }

  private openDoors(duration: number): void {
    if (this.opening) {
      return;
    }
    this.opening = true;

    this.animate(
      this.seal(),
      [
        { opacity: 1, transform: 'scale(1)' },
        { opacity: 0, transform: 'scale(.92)' },
      ],
      { duration: 320, easing: EASE_OUT },
    );
    this.animate(this.line(), [{ opacity: 1 }, { opacity: 0 }], { duration: 240 });
    this.animate(this.doorL(), [{ transform: 'rotateY(0deg)' }, { transform: 'rotateY(-112deg)' }], {
      duration,
      easing: EASE_DOOR,
    });
    this.animate(this.doorR(), [{ transform: 'rotateY(0deg)' }, { transform: 'rotateY(112deg)' }], {
      duration,
      easing: EASE_DOOR,
    });
    this.host.nativeElement.querySelectorAll<HTMLElement>('.door__shade').forEach((shade) =>
      this.track(
        shade.animate([{ opacity: 0 }, { opacity: 0.65 }], {
          duration,
          easing: 'ease-in',
          fill: 'forwards',
        }),
      ),
    );
    this.later(() => this.finish(), duration);
  }

  private finish(): void {
    if (this.finished) {
      return;
    }
    this.finished = true;
    this.doc.documentElement.classList.remove('intro-on');
    try {
      this.doc.defaultView?.sessionStorage.setItem(SEEN_KEY, '1');
    } catch {}
    const fade = this.host.nativeElement.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: 200,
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

  private track(animation: Animation): void {
    this.anims.push(animation);
  }

  private later(fn: () => void, ms: number): void {
    this.timers.push(setTimeout(fn, ms));
  }
}
