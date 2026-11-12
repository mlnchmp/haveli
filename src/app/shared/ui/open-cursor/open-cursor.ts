import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  DOCUMENT,
  ElementRef,
  inject,
  input,
  signal,
} from '@angular/core';
import { FINE_POINTER, matches, REDUCED_MOTION } from '../../../core/media';

/** Per-frame catch-up to the pointer. */
const LERP = 0.2;

/**
 * A cream disc with a word in it ("Open") that stands in for the pointer over
 * anything marked `data-open-cursor`. It pops in where the pointer is and trails it
 * slightly. Mouse only; not rendered on touch or under reduced motion.
 */
@Component({
  selector: 'app-open-cursor',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './open-cursor.scss',
  host: {
    'aria-hidden': 'true',
    '[class.is-enabled]': 'enabled()',
    '[class.is-on]': 'on()',
  },
  template: `<span>{{ label() }}</span>`,
})
export class OpenCursor {
  readonly label = input('Open');

  protected readonly enabled = signal(false);
  protected readonly on = signal(false);

  constructor() {
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const doc = inject(DOCUMENT);
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      const win = doc.defaultView;
      if (!win || !matches(win, FINE_POINTER) || matches(win, REDUCED_MOTION)) {
        return;
      }
      this.enabled.set(true);
      let cx = 0;
      let cy = 0;
      let tx = 0;
      let ty = 0;
      let frame = 0;

      const run = () => {
        cx += (tx - cx) * LERP;
        cy += (ty - cy) * LERP;
        host.style.translate = `${cx.toFixed(1)}px ${cy.toFixed(1)}px`;
        frame = this.on() || Math.abs(tx - cx) > 0.3 ? win.requestAnimationFrame(run) : 0;
      };

      const move = (event: PointerEvent) => {
        if (event.pointerType !== 'mouse') {
          return;
        }
        tx = event.clientX;
        ty = event.clientY;
        const target = event.target instanceof Element ? event.target : null;
        const over = !!target?.closest('[data-open-cursor]');
        if (over && !this.on()) {
          // pop in where the pointer is rather than sliding over from the last spot
          cx = tx;
          cy = ty;
        }
        this.on.set(over);
        if (!frame) {
          frame = win.requestAnimationFrame(run);
        }
      };
      const leave = () => this.on.set(false);

      win.addEventListener('pointermove', move, { passive: true });
      doc.documentElement.addEventListener('pointerleave', leave);
      destroyRef.onDestroy(() => {
        win.removeEventListener('pointermove', move);
        doc.documentElement.removeEventListener('pointerleave', leave);
        win.cancelAnimationFrame(frame);
      });
    });
  }
}
