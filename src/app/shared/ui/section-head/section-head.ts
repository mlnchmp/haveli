import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { Reveal } from '../reveal/reveal.directive';
import { Tone } from '../tone';

/**
 * Section heading on the 12-column grid: the title on the left (its words rise
 * from a mask one by one as it scrolls into view) and a short intro on the right.
 *
 * `<app-section-head headingId="menu-title" title="The menu, with prices" intro="…" tone="light" />`
 */
@Component({
  selector: 'app-section-head',
  hostDirectives: [Reveal],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './section-head.scss',
  host: { '[attr.data-tone]': 'tone()' },
  template: `
    <h2 [id]="headingId()" [attr.aria-label]="title()">
      @for (word of words(); track $index) {
        <span class="w" aria-hidden="true"
          ><span class="wi" [style.--i]="$index">{{ word }}</span></span
        >{{ ' ' }}
      }
    </h2>
    @if (intro()) {
      <p>{{ intro() }}</p>
    }
  `,
})
export class SectionHead {
  readonly title = input.required<string>();
  readonly intro = input('');
  /** Id for the heading, so the section can point `aria-labelledby` at it. */
  readonly headingId = input.required<string>();
  readonly tone = input<Tone>('dark');

  protected readonly words = computed(() => this.title().trim().split(/\s+/));
}
