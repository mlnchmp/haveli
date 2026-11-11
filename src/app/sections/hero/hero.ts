import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  effect,
  inject,
  signal,
} from '@angular/core';
import { FINE_POINTER, matches, REDUCED_MOTION } from '../../core/media';
import { PageReveal } from '../../core/page-reveal.service';
import { ScrollService } from '../../core/scroll.service';
import { Badge } from '../../shared/ui/badge/badge';
import { Button } from '../../shared/ui/button/button';
import { Jaali } from '../../shared/ui/jaali/jaali';
import { Link } from '../../shared/ui/link/link';
import { OpenStatus } from '../../shared/ui/open-status/open-status';
import { PhotoFrame } from '../../shared/ui/photo-frame/photo-frame';

interface TitleWord {
  text: string;
  /** Stagger index across the whole title. */
  i: number;
  gold?: boolean;
  swash?: boolean;
}

/** The headline, line by line. Each word rises out of its line's mask in turn. */
const TITLE: TitleWord[][] = (() => {
  let i = 0;
  const w = (text: string, extra: Partial<TitleWord> = {}): TitleWord => ({ text, i: i++, ...extra });
  return [
    [w('Tandoor,'), w('karahi')],
    [w('and'), w('biryani', { gold: true }), w('in')],
    [w('the'), w('heart'), w('of')],
    [w('Bucharest', { swash: true })],
  ];
})();

/**
 * The opening section: open status, headline with a crimson swash under "Bucharest",
 * lead, actions, and the framed hero photo with its badge, over the brass jaali
 * lamp. The entrance plays once the page is revealed (after the gate intro, or on load).
 * The photo's brass outline drifts gently against the pointer.
 */
@Component({
  selector: 'section[app-hero]',
  imports: [Jaali, OpenStatus, Button, Link, PhotoFrame, Badge],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './hero.html',
  styleUrl: './hero.scss',
  host: {
    id: 'top',
    'data-theme': 'dark',
    'aria-labelledby': 'hero-title',
    '[class.is-live]': 'entered()',
    '(pointermove)': 'drift($event)',
  },
})
export class Hero {
  protected readonly title = TITLE;
  protected readonly entered = signal(false);
  protected readonly frameX = signal(20);
  protected readonly frameY = signal(20);

  private readonly scroll = inject(ScrollService);
  private readonly reveal = inject(PageReveal);
  private readonly win = inject(DOCUMENT).defaultView;
  private canDrift = false;

  constructor() {
    afterNextRender(() => {
      this.canDrift = matches(this.win, FINE_POINTER) && !matches(this.win, REDUCED_MOTION);
    });

    // Wait for the fonts so lines don't reflow mid-animation, then start on a fresh frame.
    effect(() => {
      if (!this.reveal.ready() || this.entered()) {
        return;
      }
      const fonts = this.win?.document.fonts?.ready ?? Promise.resolve();
      const start = () =>
        requestAnimationFrame(() => requestAnimationFrame(() => this.entered.set(true)));
      fonts.then(start);
      setTimeout(() => this.entered.set(true), 1200); // never wait longer than this
    });
  }

  protected go(event: Event, id: string): void {
    if (this.scroll.scrollTo(id)) {
      event.preventDefault();
    }
  }

  protected drift(event: Event): void {
    if (!this.canDrift || !this.win) {
      return;
    }
    const { clientX, clientY } = event as PointerEvent;
    this.frameX.set(Math.round((20 - (clientX / this.win.innerWidth - 0.5) * 18) * 10) / 10);
    this.frameY.set(Math.round((20 - (clientY / this.win.innerHeight - 0.5) * 18) * 10) / 10);
  }
}
