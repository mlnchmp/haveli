import {
  afterRenderEffect,
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  ElementRef,
  inject,
  input,
  output,
  viewChild,
} from '@angular/core';
import { matches, REDUCED_MOTION } from '../../../core/media';
import { Icon } from '../icon/icon';
import { I18n } from '../../../core/i18n/i18n.service';

const EASE_OUT = 'cubic-bezier(.23, 1, .32, 1)';

/** One press on the control: +1 or -1, and the button that was pressed. */
export interface QtyStep {
  delta: 1 | -1;
  source: HTMLElement;
}

/**
 * Quantity control from the design system. At zero it is a round + button; once
 * there is one, it unfolds into a pill stepper (− n +) and the number rolls up or
 * down as it changes. Crimson on cream, gold on dark tiles.
 *
 * `<app-qty name="Garlic naan" [qty]="2" (step)="change($event)" />`
 */
@Component({
  selector: 'app-qty',
  imports: [Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './qty.scss',
  host: {
    '[attr.data-qty]': 'qty()',
    '[attr.data-tone]': 'tone()',
  },
  template: `
    <button
      #add
      type="button"
      class="add"
      [attr.aria-label]="t().dish.add(name())"
      [attr.tabindex]="qty() ? -1 : null"
      [attr.aria-hidden]="qty() ? 'true' : null"
      (click)="press(1, $event)"
    >
      <app-icon name="plus" />
    </button>
    <span class="step" [attr.inert]="qty() ? null : ''">
      <button type="button" [attr.aria-label]="t().dish.less(name())" (click)="press(-1, $event)">
        <app-icon name="minus" />
      </button>
      <output #out aria-live="polite">{{ qty() }}</output>
      <button #more type="button" [attr.aria-label]="t().dish.more(name())" (click)="press(1, $event)">
        <app-icon name="plus" />
      </button>
    </span>
  `,
})
export class Qty {
  protected readonly t = inject(I18n).t;
  readonly qty = input(0);
  /** Dish name, for the button labels. */
  readonly name = input.required<string>();
  readonly tone = input<'crimson' | 'gold'>('crimson');
  readonly step = output<QtyStep>();

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly out = viewChild.required<ElementRef<HTMLElement>>('out');
  private readonly addBtn = viewChild.required<ElementRef<HTMLButtonElement>>('add');
  private readonly moreBtn = viewChild.required<ElementRef<HTMLButtonElement>>('more');
  private readonly reduce = matches(inject(DOCUMENT).defaultView, REDUCED_MOTION);

  constructor() {
    let previous: number | null = null;
    afterRenderEffect(() => {
      const now = this.qty();
      const before = previous;
      previous = now;
      if (before === null || before === now) {
        return;
      }
      // Keep focus on the control as + swaps for the stepper and back.
      const doc = this.host.ownerDocument;
      if (this.host.contains(doc.activeElement)) {
        if (before === 0 && now > 0) {
          this.moreBtn().nativeElement.focus({ preventScroll: true });
        } else if (now === 0) {
          this.addBtn().nativeElement.focus({ preventScroll: true });
        }
      }
      if (!this.reduce && typeof this.out().nativeElement.animate === 'function') {
        const from = now > before ? 70 : -70;
        this.out().nativeElement.animate(
          [{ transform: `translateY(${from}%)`, opacity: 0 }, { transform: 'none', opacity: 1 }],
          { duration: 260, easing: EASE_OUT },
        );
      }
    });
  }

  protected press(delta: 1 | -1, event: Event): void {
    this.step.emit({ delta, source: event.currentTarget as HTMLElement });
  }
}
