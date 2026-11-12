import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { lei, OrderMode } from '../../order/order.model';

/**
 * The dark receipt at the foot of the drawer: subtotal, delivery or collection,
 * and the amount to pay in gold.
 */
@Component({
  selector: 'dl[app-order-receipt]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './order-receipt.scss',
  template: `
    <div>
      <dt>Subtotal</dt>
      <dd>{{ amount() }}</dd>
    </div>
    <div>
      <dt>{{ mode() === 'delivery' ? 'Delivery' : 'Collection' }}</dt>
      <dd>{{ mode() === 'delivery' ? 'free in zone' : 'free' }}</dd>
    </div>
    <div class="total">
      <dt>To pay</dt>
      <dd>{{ amount() }}</dd>
    </div>
  `,
})
export class OrderReceipt {
  /** Subtotal in lei. */
  readonly total = input.required<number>();
  readonly mode = input.required<OrderMode>();

  protected readonly amount = computed(() => lei(this.total()));
}
