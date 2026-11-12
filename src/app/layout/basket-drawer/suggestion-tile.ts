import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { MenuItem } from '../../menu/menu.model';
import { lei } from '../../order/order.model';
import { Qty, QtyStep } from '../../shared/ui/qty/qty';

/**
 * A "goes well with" quick add: a dark tile with cut corners, the dish name in
 * Rozha, its price in gold and a gold + in the corner.
 */
@Component({
  selector: 'app-suggestion-tile',
  imports: [Qty],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './suggestion-tile.scss',
  template: `
    <p class="name">{{ item().name }}</p>
    <p class="price">{{ price() }}</p>
    <app-qty class="qty" tone="gold" [name]="item().name" (step)="add.emit($event)" />
  `,
})
export class SuggestionTile {
  readonly item = input.required<MenuItem>();
  readonly add = output<QtyStep>();

  protected readonly price = computed(() => lei(this.item().priceRon));
}
