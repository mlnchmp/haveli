import { ChangeDetectionStrategy, Component, ElementRef, inject, model } from '@angular/core';
import type { OrderMode } from '../../../order/order.model';

const OPTIONS: { value: OrderMode; label: string }[] = [
  { value: 'delivery', label: 'Delivery' },
  { value: 'collection', label: 'Collection' },
];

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
    'aria-label': 'How you get it',
    '[attr.data-value]': 'value()',
    '(keydown.arrowleft)': 'move($event)',
    '(keydown.arrowright)': 'move($event)',
    '(keydown.arrowup)': 'move($event)',
    '(keydown.arrowdown)': 'move($event)',
  },
  template: `
    <span class="pill" aria-hidden="true"></span>
    @for (option of options; track option.value) {
      <button
        type="button"
        role="radio"
        [attr.aria-checked]="value() === option.value"
        [attr.tabindex]="value() === option.value ? 0 : -1"
        (click)="value.set(option.value)"
      >
        {{ option.label }}
      </button>
    }
  `,
})
export class DeliveryToggle {
  readonly value = model<OrderMode>('delivery');
  protected readonly options = OPTIONS;
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  protected move(event: Event): void {
    event.preventDefault();
    const next = this.value() === 'delivery' ? 'collection' : 'delivery';
    this.value.set(next);
    const index = OPTIONS.findIndex((o) => o.value === next);
    this.host.querySelectorAll<HTMLButtonElement>('button')[index]?.focus();
  }
}
