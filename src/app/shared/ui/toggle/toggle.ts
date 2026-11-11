import { ChangeDetectionStrategy, Component, model } from '@angular/core';

/**
 * A press-to-toggle filter with a checkbox. The tick draws itself in pista when on.
 *
 * `<button app-toggle [(pressed)]="vegOnly">Vegetarian only</button>`
 */
@Component({
  selector: 'button[app-toggle]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './toggle.scss',
  host: {
    type: 'button',
    '[attr.aria-pressed]': 'pressed()',
    '(click)': 'pressed.set(!pressed())',
  },
  template: `
    <span class="box" aria-hidden="true">
      <svg viewBox="0 0 12 12" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M2 6.5l2.5 2.5L10 3.5" />
      </svg>
    </span>
    <ng-content />
  `,
})
export class Toggle {
  readonly pressed = model(false);
}
