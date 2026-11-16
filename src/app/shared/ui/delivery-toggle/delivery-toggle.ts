import { ChangeDetectionStrategy, Component, ElementRef, inject, model } from '@angular/core';
import type { OrderMode } from '../../../order/order.model';
import { I18n } from '../../../core/i18n/i18n.service';

const OPTIONS: readonly OrderMode[] = ['delivery', 'collection'];

/**
 * Delivery or collection: a two-way segmented control with a crimson pill that
 * slides under the choice. Arrow keys move between the two, as for any radio group.
 *
 * `<app-delivery-toggle [(value)]="mode" />`
 */
@Component({
  selector: 'app-delivery-toggle',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './delivery-toggle.scss',
  host: {
    role: 'radiogroup',
    '[attr.aria-label]': 't().basket.mode',
    '[attr.data-value]': 'value()',
    '(keydown.arrowleft)': 'move($event)',
    '(keydown.arrowright)': 'move($event)',
    '(keydown.arrowup)': 'move($event)',
    '(keydown.arrowdown)': 'move($event)',
  },
  template: `
    <span class="pill" aria-hidden="true"></span>
    @for (option of options; track option) {
      <button
        type="button"
        role="radio"
        [attr.aria-checked]="value() === option"
        [attr.tabindex]="value() === option ? 0 : -1"
        (click)="value.set(option)"
      >
        {{ t().basket[option] }}
      </button>
    }
  `,
})
export class DeliveryToggle {
  protected readonly t = inject(I18n).t;
  readonly value = model<OrderMode>('delivery');
  protected readonly options = OPTIONS;
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  protected move(event: Event): void {
    event.preventDefault();
    const next = this.value() === 'delivery' ? 'collection' : 'delivery';
    this.value.set(next);
    const index = OPTIONS.indexOf(next);
    this.host.querySelectorAll<HTMLButtonElement>('button')[index]?.focus();
  }
}
