import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  DOCUMENT,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { FINE_POINTER, matches, REDUCED_MOTION } from '../../core/media';
import { ScrollService } from '../../core/scroll.service';

/** Per-frame catch-up: the dot is nearly glued to the pointer, the ring lags behind. */
const DOT_LERP = 0.55;
const RING_LERP = 0.14;

/** The ring grows over anything you can press. */
const PRESSABLE = 'a, button, [role="radio"], [role="button"], label';
/** The follower steps aside where precision matters or a custom cursor takes over. */
const HIDE_OVER = 'input, textarea, select, [data-cursor="hide"]';

/**
 * Custom cursor: a dot plus a lagging ring. Gold on dark grounds, crimson on cream.
 * It grows over links and buttons, shrinks on press, and hides over fields.
 * Mouse only; not rendered on touch or under reduced motion.
 */
@Component({
  selector: 'app-cursor-follower',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './cursor-follower.scss',
  host: {
    'aria-hidden': 'true',
    '[attr.data-tone]': 'tone()',
    '[class.is-hidden]': 'hidden()',
    '[class.is-link]': 'overLink()',
    '[class.is-down]': 'down()',
  },
  template: `<span class="ring" #ring></span><span class="dot" #dot></span>`,
})
export class CursorFollower {
  private readonly doc = inject(DOCUMENT);
  private readonly scroll = inject(ScrollService);
  private readonly hostEl = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly ringEl = viewChild.required<ElementRef<HTMLElement>>('ring');
  private readonly dotEl = viewChild.required<ElementRef<HTMLElement>>('dot');

  protected readonly hidden = signal(true);
  protected readonly overLink = signal(false);
  protected readonly down = signal(false);
  protected readonly tone = signal<'dark' | 'light'>('dark');

  constructor() {
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      const win = this.doc.defaultView;
      if (!win || !matches(win, FINE_POINTER) || matches(win, REDUCED_MOTION)) {
        return;
      }
      const ring = this.ringEl().nativeElement;
      const dot = this.dotEl().nativeElement;
      let mx = 0;
      let my = 0;
      let rx = 0;
      let ry = 0;
      let dx = 0;
      let dy = 0;
      let placed = false;
      let frame = 0;

      // Positions are written straight to style: this runs every frame.
      const run = () => {
        dx += (mx - dx) * DOT_LERP;
        dy += (my - dy) * DOT_LERP;
        rx += (mx - rx) * RING_LERP;
        ry += (my - ry) * RING_LERP;
        dot.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
        ring.style.transform = `translate3d(${rx.toFixed(1)}px, ${ry.toFixed(1)}px, 0)`;
        frame = Math.abs(mx - rx) + Math.abs(my - ry) > 0.3 ? win.requestAnimationFrame(run) : 0;
      };

      const move = (event: PointerEvent) => {
        if (event.pointerType !== 'mouse') {
          return;
        }
        mx = event.clientX;
        my = event.clientY;
        if (!placed) {
          rx = dx = mx;
          ry = dy = my;
          placed = true;
        }
        const target = event.target instanceof Element ? event.target : null;
        const hide = !!target?.closest(HIDE_OVER);
        const overChrome = !!target?.closest('[data-nav-chrome]');
        this.hidden.set(hide);
        this.overLink.set(!hide && !!target?.closest(PRESSABLE));
        // Over the nav, follow the nav's ground; elsewhere, the ground under the pointer.
        this.tone.set(overChrome ? this.scroll.tone() : this.groundAt(target));
        if (!frame) {
          frame = win.requestAnimationFrame(run);
        }
      };
      const leave = () => this.hidden.set(true);
      const press = () => this.down.set(true);
      const lift = () => this.down.set(false);

      // An open modal sits in the top layer: move inside it to stay on top, and back after.
      const host = this.hostEl;
      const home = host.parentElement;
      const liftIntoDialog = () => {
        const dialog = this.doc.querySelector('dialog[open]');
        const parent = dialog ?? home;
        if (parent && host.parentElement !== parent) {
          parent.appendChild(host);
        }
      };
      const observer = new MutationObserver(liftIntoDialog);
      observer.observe(this.doc.body, { attributes: true, attributeFilter: ['open'], subtree: true });

      win.addEventListener('pointermove', move, { passive: true });
      win.addEventListener('pointerdown', press);
      win.addEventListener('pointerup', lift);
      this.doc.documentElement.addEventListener('pointerleave', leave);

      destroyRef.onDestroy(() => {
        observer.disconnect();
        win.removeEventListener('pointermove', move);
        win.removeEventListener('pointerdown', press);
        win.removeEventListener('pointerup', lift);
        this.doc.documentElement.removeEventListener('pointerleave', leave);
        win.cancelAnimationFrame(frame);
      });
    });
  }

  private groundAt(target: Element | null): 'dark' | 'light' {
    return target?.closest('[data-theme]')?.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
  }
}
