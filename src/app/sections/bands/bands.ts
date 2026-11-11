import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Ribbon } from '../../shared/ui/ribbon/ribbon';

const DISHES = [
  'Seekh kebab',
  'Butter chicken',
  'Lamb roganjosh',
  'Garlic naan',
  'Chicken biryani',
  'Palak paneer',
  'Tandoori mix grill',
  'Gajar ka halwa',
  'Kadai lamb',
  'Mango kulfi',
];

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
    'aria-label': 'Some of our dishes',
    'data-theme': 'dark',
  },
  template: `
    <app-ribbon class="band" tone="gold" [items]="dishes" [direction]="1" [tilt]="3.2" />
    <app-ribbon class="band" tone="crimson" [items]="reversed" [direction]="-1" [tilt]="-3.2" />
    <p class="sr-only">{{ summary }}</p>
  `,
})
export class Bands {
  protected readonly dishes = DISHES;
  protected readonly reversed = [...DISHES].reverse();
  protected readonly summary = `${DISHES.slice(0, -1).join(', ')} and ${DISHES.at(-1)}.`;
}
