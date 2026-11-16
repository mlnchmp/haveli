import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { Icon } from '../icon/icon';
import { I18n } from '../../../core/i18n/i18n.service';

/**
 * Small marks that sit after a dish name: the pista vegetarian square and the
 * crimson house-favourite star. Each carries its own accessible label.
 */
@Component({
  selector: 'app-dish-mark',
  imports: [Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './dish-mark.scss',
  host: {
    role: 'img',
    '[attr.data-kind]': 'kind()',
    '[attr.aria-label]': 'label()',
    '[attr.title]': 'label()',
  },
  template: `
    @if (kind() === 'favourite') {
      <app-icon name="star" />
    }
  `,
})
export class DishMark {
  private readonly t = inject(I18n).t;
  readonly kind = input.required<'vegetarian' | 'favourite'>();

  protected readonly label = computed(() =>
    this.kind() === 'vegetarian' ? this.t().menu.vegetarian : this.t().menu.favourite,
  );
}
