import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { Reveal } from '../reveal/reveal.directive';

/**
 * A heading whose words rise one by one out of their own masks the first time it
 * scrolls into view (950 ms, 55 ms stagger). Screen readers get the plain text.
 *
 * `<h2 app-split-title id="kitchen-title" text="From the clay tandoor to your table"></h2>`
 */
@Component({
  selector: '[app-split-title]',
  hostDirectives: [Reveal],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './split-title.scss',
  host: { '[attr.aria-label]': 'text()' },
  template: `
    @for (word of words(); track $index) {
      <span class="w" aria-hidden="true"
        ><span class="wi" [style.--i]="$index">{{ word }}</span></span
      >{{ ' ' }}
    }
  `,
})
export class SplitTitle {
  readonly text = input.required<string>();

  protected readonly words = computed(() => this.text().trim().split(/\s+/));
}
