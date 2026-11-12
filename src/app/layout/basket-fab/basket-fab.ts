import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { BasketService } from '../../order/basket.service';
import { lei } from '../../order/order.model';
import { Tiffin } from '../../shared/ui/tiffin/tiffin';

/**
 * The floating basket (tablet and desktop): a crimson pill in the lower right with
 * the tiffin, the item count and the total. It rises in once the tiffin has
 * something in it and opens the order drawer.
 */
@Component({
  selector: 'button[app-basket-fab]',
  imports: [Tiffin],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './basket-fab.scss',
  host: {
    type: 'button',
    'data-basket-target': 'fab',
    '[attr.data-empty]': 'basket.isEmpty()',
    '[attr.aria-label]': 'label()',
    '[attr.aria-hidden]': 'basket.isEmpty() ? "true" : null',
    '[attr.tabindex]': 'basket.isEmpty() ? -1 : null',
    '(click)': 'basket.open()',
  },
  template: `
    <span class="tiffin"><app-tiffin [tiers]="basket.count()" /></span>
    <span class="text">
      <span class="num">{{ basket.count() }}</span> {{ word() }}
      <span class="sum">{{ total() }}</span>
    </span>
  `,
})
export class BasketFab {
  protected readonly basket = inject(BasketService);
  protected readonly word = computed(() => (this.basket.count() === 1 ? 'item' : 'items'));
  protected readonly total = computed(() => lei(this.basket.total()));
  protected readonly label = computed(
    () => `Your order, ${this.basket.count()} ${this.word()}, ${this.total()}`,
  );
}
