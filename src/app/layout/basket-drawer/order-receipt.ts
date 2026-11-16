import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { lei, OrderMode } from '../../order/order.model';
import { I18n } from '../../core/i18n/i18n.service';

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
      <dt>{{ t().basket.subtotal }}</dt>
      <dd>{{ amount() }}</dd>
    </div>
    <div>
      <dt>{{ mode() === 'delivery' ? t().basket.delivery : t().basket.collection }}</dt>
      <dd>{{ mode() === 'delivery' ? t().basket.freeInZone : t().basket.freeLower }}</dd>
    </div>
    <div class="total">
      <dt>{{ t().basket.toPay }}</dt>
      <dd>{{ amount() }}</dd>
    </div>
  `,
})
export class OrderReceipt {
  protected readonly t = inject(I18n).t;
  /** Subtotal in lei. */
  readonly total = input.required<number>();
  readonly mode = input.required<OrderMode>();

  protected readonly amount = computed(() => lei(this.total()));
}
