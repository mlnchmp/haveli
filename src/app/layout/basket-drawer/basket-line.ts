import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { BasketLine as Line, lei } from '../../order/order.model';
import { Qty, QtyStep } from '../../shared/ui/qty/qty';

/**
 * One dish in the tiffin: name and unit price, the stepper, and the line total.
 * Slides in from the right when added and folds away when it reaches zero.
 */
@Component({
  selector: 'li[app-basket-line]',
  imports: [Qty],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './basket-line.scss',
  template: `
    <div class="in">
      <div class="main">
        <p class="name">{{ line().name }}</p>
        <p class="unit">{{ unit() }} each</p>
      </div>
      <app-qty class="qty" [name]="line().name" [qty]="line().qty" (step)="step.emit($event)" />
      <span class="total">{{ total() }}</span>
    </div>
  `,
})
export class BasketLine {
  readonly line = input.required<Line>();
  readonly step = output<QtyStep>();

  protected readonly unit = computed(() => lei(this.line().price));
  protected readonly total = computed(() => lei(this.line().price * this.line().qty));
}
