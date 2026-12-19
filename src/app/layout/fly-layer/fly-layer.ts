import {
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  effect,
  inject,
  untracked,
  ViewEncapsulation,
} from '@angular/core';
import { matches, REDUCED_MOTION } from '../../core/media';
import { ScrollService } from '../../core/scroll.service';
import { BasketAdd, BasketService } from '../../order/basket.service';

const PHONE_MAX = 639;
const STAR =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 1.5l2.6 4.2 4.8-1.1-1.1 4.8 4.2 2.6-4.2 2.6 1.1 4.8-4.8-1.1L12 22.5l-2.6-4.2-4.8 1.1 1.1-4.8L1.5 12l4.2-2.6-1.1-4.8 4.8 1.1z"/></svg>';

/**
 * When a dish is added, a gold star token flies along a curve from the + into
 * whichever basket is on screen (the drawer's seal, the phone action bar, the nav
 * button or the floating basket), and that basket bumps. Targets mark themselves
 * with `data-basket-target`.
 */
@Component({
  selector: 'app-fly-layer',
  changeDetection: ChangeDetectionStrategy.OnPush,
  // Tokens live on <body> (or in an open dialog), outside this view, so the styles are unscoped.
  encapsulation: ViewEncapsulation.None,
  styles: `
    .fly-token {
      position: fixed;
      left: 0;
      top: 0;
      z-index: 70;
      display: grid;
      place-items: center;
      width: 30px;
      height: 30px;
      margin: -15px 0 0 -15px;
      border-radius: 50%;
      background: var(--gold);
      color: var(--crimson);
      pointer-events: none;
      box-shadow:
        0 8px 18px -6px rgb(0 0 0 / 0.45),
        inset 0 0 0 2px rgb(166 28 46 / 0.35);
    }
    .fly-token svg {
      width: 16px;
      height: 16px;
    }
  `,
  template: '',
})
export class FlyLayer {
  private readonly basket = inject(BasketService);
  private readonly scroll = inject(ScrollService);
  private readonly doc = inject(DOCUMENT);

  constructor() {
    effect(() => {
      const add = this.basket.lastAdd();
      if (add) {
        untracked(() => this.fly(add));
      }
    });
  }

  private target(): HTMLElement | null {
    const find = (name: string) =>
      this.doc.querySelector<HTMLElement>(`[data-basket-target="${name}"]`);
    if (this.basket.isOpen()) {
      return find('drawer');
    }
    if ((this.doc.defaultView?.innerWidth ?? 0) <= PHONE_MAX) {
      return find('bar');
    }
    const nav = this.doc.querySelector<HTMLElement>('app-navbar [app-basket-button]');
    if (nav && !this.scroll.hidden() && nav.offsetParent) {
      return nav;
    }
    return find('fab');
  }

  private fly({ from }: BasketAdd): void {
    const target = this.target();
    const nav = this.doc.querySelector<HTMLElement>('app-navbar [app-basket-button]');
    const done = () => {
      bump(target);
      if (nav !== target) {
        bump(nav);
      }
    };
    const win = this.doc.defaultView;
    if (!target || !win || matches(win, REDUCED_MOTION) || typeof Element.prototype.animate !== 'function') {
      return done();
    }

    // The fab's tiffin sits at its start end (left, or right in Arabic and Urdu);
    // elsewhere aim for the centre.
    const to = target.getBoundingClientRect();
    const rtl = getComputedStyle(target).direction === 'rtl';
    const x0 = from.left + from.width / 2;
    const y0 = from.top + from.height / 2;
    const x1 = target.dataset['basketTarget'] === 'fab' ? (rtl ? to.right - 34 : to.left + 34) : to.left + to.width / 2;
    const y1 = to.top + to.height / 2;
    const cx = (x0 + x1) / 2 + (x1 > x0 ? -60 : 60);
    const cy = Math.min(y0, y1) - 160;

    const token = this.doc.createElement('span');
    token.className = 'fly-token';
    token.innerHTML = STAR;
    // An open modal sits in the top layer; the token has to fly inside it to be seen.
    (this.doc.querySelector('dialog[open]') ?? this.doc.body).appendChild(token);

    const frames: Keyframe[] = [];
    for (let i = 0; i <= 16; i++) {
      const t = i / 16;
      const u = 1 - t;
      const x = u * u * x0 + 2 * u * t * cx + t * t * x1;
      const y = u * u * y0 + 2 * u * t * cy + t * t * y1;
      frames.push({
        transform: `translate(${x}px, ${y}px) rotate(${t * 300}deg) scale(${1.1 - t * 0.55})`,
        opacity: t > 0.92 ? 0 : 1,
        offset: t,
      });
    }
    token.animate(frames, {
      duration: 760,
      easing: 'cubic-bezier(.45, .05, .35, 1)',
      fill: 'forwards',
    }).onfinish = () => {
      token.remove();
      done();
    };
  }
}

function bump(el: HTMLElement | null): void {
  el?.animate?.([{ scale: 1 }, { scale: 1.1, offset: 0.3 }, { scale: 1 }], {
    duration: 460,
    easing: 'cubic-bezier(.23, 1, .32, 1)',
  });
}
