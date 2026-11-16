import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { Tiffin } from '../tiffin/tiffin';
import { Tone } from '../tone';
import { I18n } from '../../../core/i18n/i18n.service';

/**
 * Square notched button with the tiffin icon and a crimson count badge that pops
 * in once the basket has something in it.
 *
 * `<button app-basket-button [count]="3" (click)="openBasket()"></button>`
 */
@Component({
  selector: 'button[app-basket-button]',
  imports: [Tiffin],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './basket-button.scss',
  host: {
    type: 'button',
    '[attr.aria-label]': 'label()',
    '[attr.data-tone]': 'tone()',
    '[attr.data-has]': 'count() > 0',
  },
  template: `
    <svg class="edge" viewBox="0 0 50 50" preserveAspectRatio="none" aria-hidden="true">
      <polygon points="8.5,0.5 41.5,0.5 49.5,8.5 49.5,41.5 41.5,49.5 8.5,49.5 0.5,41.5 0.5,8.5" vector-effect="non-scaling-stroke" />
    </svg>
    <app-tiffin [tiers]="count()" />
    <span class="count" aria-hidden="true">{{ count() }}</span>
  `,
})
export class BasketButton {
  private readonly t = inject(I18n).t;
  /** Number of items in the basket. */
  readonly count = input(0);
  readonly tone = input<Tone>('dark');

  protected readonly label = computed(() => this.t().basket.yourOrder(this.count(), ''));
}
