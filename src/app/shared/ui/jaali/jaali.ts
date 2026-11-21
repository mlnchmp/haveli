import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  DOCUMENT,
  ElementRef,
  inject,
  input,
  viewChild,
} from '@angular/core';
import { FINE_POINTER, matches, REDUCED_MOTION } from '../../../core/media';

/** How quickly the lamp catches up with the pointer, per frame. */
const LERP = 0.12;

/**
 * Brass jaali lattice behind a section. A faint layer covers the area, and a lit
 * layer shows through a soft circular lamp that follows the pointer. The lamp tracks
 * the pointer anywhere over the lattice's own area, including over the section's
 * content and wherever the lattice runs on under the next section.
 * Mouse only; under reduced motion the lamp stays at its resting spot.
 *
 * Place it as the first child of a `position: relative` section.
 */
@Component({
  selector: 'app-jaali',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './jaali.scss',
  host: {
    'aria-hidden': 'true',
    '[attr.data-variant]': 'variant()',
  },
  template: `
    <div class="layer layer--dim"></div>
    <div class="layer layer--lit" #lit></div>
  `,
})
export class Jaali {
  /**
   * hero: lattice fades in from the right; kitchen: even all over;
   * band: fades in from the left at every width, static (the table menu's header and notes).
   */
  readonly variant = input<'hero' | 'kitchen' | 'band'>('hero');
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly lit = viewChild.required<ElementRef<HTMLElement>>('lit');
  private readonly win = inject(DOCUMENT).defaultView;

  constructor() {
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      const win = this.win;
      if (!win || this.variant() === 'band' || !matches(win, FINE_POINTER) || matches(win, REDUCED_MOTION)) {
        return;
      }
      const lit = this.lit().nativeElement;
      let tx = 0;
      let ty = 0;
      let x: number | null = null;
      let y: number | null = null;
      let frame = 0;

      const tick = () => {
        x = x! + (tx - x!) * LERP;
        y = y! + (ty - y!) * LERP;
        lit.style.setProperty('--mx', `${x.toFixed(1)}px`);
        lit.style.setProperty('--my', `${y.toFixed(1)}px`);
        frame = Math.abs(tx - x) + Math.abs(ty - y) > 0.4 ? win.requestAnimationFrame(tick) : 0;
      };

      const move = (event: PointerEvent) => {
        if (event.pointerType !== 'mouse') {
          return;
        }
        const r = this.host.getBoundingClientRect();
        if (
          event.clientY < r.top ||
          event.clientY > r.bottom ||
          event.clientX < r.left ||
          event.clientX > r.right
        ) {
          return;
        }
        tx = event.clientX - r.left;
        ty = event.clientY - r.top;
        if (x === null || y === null) {
          // start from the resting spot so the lamp glides to the pointer
          const rest = getComputedStyle(lit);
          x = parseFloat(rest.getPropertyValue('--rest-x')) / 100 * r.width || tx;
          y = parseFloat(rest.getPropertyValue('--rest-y')) / 100 * r.height || ty;
        }
        if (!frame) {
          frame = win.requestAnimationFrame(tick);
        }
      };

      win.addEventListener('pointermove', move, { passive: true });
      destroyRef.onDestroy(() => {
        win.removeEventListener('pointermove', move);
        win.cancelAnimationFrame(frame);
      });
    });
  }
}
