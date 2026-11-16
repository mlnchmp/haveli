import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';
import { BasketLine as Line, lei } from '../../order/order.model';
import { Qty, QtyStep } from '../../shared/ui/qty/qty';
import { I18n } from '../../core/i18n/i18n.service';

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
        <p class="unit">{{ t().basket.each(unit()) }}</p>
      </div>
      <app-qty class="qty" [name]="line().name" [qty]="line().qty" (step)="step.emit($event)" />
      <span class="total">{{ total() }}</span>
    </div>
  `,
})
export class BasketLine {
  protected readonly t = inject(I18n).t;
  readonly line = input.required<Line>();
  readonly step = output<QtyStep>();

  protected readonly unit = computed(() => lei(this.line().price));
  protected readonly total = computed(() => lei(this.line().price * this.line().qty));
}
