import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/**
 * One numbered step of a scroll story: a brass ring with the number, a title and
 * the projected text. Inactive steps are dimmed; the active one lights its ring
 * crimson. On tablet and phone the text of inactive steps folds away.
 *
 * `<li app-story-step [number]="1" title="Marinated in yoghurt and spice" [active]="true">…</li>`
 */
@Component({
  selector: 'li[app-story-step]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './story-step.scss',
  host: { '[attr.data-active]': 'active()' },
  template: `
    <span class="no" aria-hidden="true">{{ number() }}</span>
    <div>
      <h3>{{ title() }}</h3>
      <div class="more">
        <div class="inner"><p><ng-content /></p></div>
      </div>
    </div>
  `,
})
export class StoryStep {
  readonly number = input.required<number>();
  readonly title = input.required<string>();
  readonly active = input(false);
}
