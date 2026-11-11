import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { Icon } from '../icon/icon';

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
  readonly kind = input.required<'vegetarian' | 'favourite'>();

  protected readonly label = computed(() =>
    this.kind() === 'vegetarian' ? 'Vegetarian' : 'House favourite',
  );
}
