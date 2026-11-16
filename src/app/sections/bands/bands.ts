import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { I18n } from '../../core/i18n/i18n.service';
import { Ribbon } from '../../shared/ui/ribbon/ribbon';

/**
 * Two ribbons of dish names crossing between the hero and the menu: gold over
 * the hero's lattice, crimson across it, running opposite ways. The lower half
 * is already cream, so the bands hand over into the menu below.
 */
@Component({
  selector: 'section[app-bands]',
  imports: [Ribbon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './bands.scss',
  host: {
    '[attr.aria-label]': 't().bands.label',
    'data-theme': 'dark',
  },
  template: `
    <app-ribbon class="band" tone="gold" [items]="dishes()" [direction]="1" [tilt]="3.2" />
    <app-ribbon class="band" tone="crimson" [items]="reversed()" [direction]="-1" [tilt]="-3.2" />
    <p class="sr-only">{{ summary() }}</p>
  `,
})
export class Bands {
  protected readonly t = inject(I18n).t;
  protected readonly dishes = computed(() => this.t().bands.dishes);
  protected readonly reversed = computed(() => [...this.dishes()].reverse());
  protected readonly summary = computed(() => {
    const dishes = this.dishes();
    return `${dishes.slice(0, -1).join(', ')} ${this.t().bands.and} ${dishes.at(-1)}.`;
  });
}
