import { ChangeDetectionStrategy, Component, input, ViewEncapsulation } from '@angular/core';

/**
 * A labelled form field from the design system: label above, a 50px white control
 * with a hairline border that turns crimson with a soft ring on focus. Project the
 * native control; set `aria-invalid="true"` on it to mark it (it shakes once).
 *
 * ```html
 * <app-field label="Phone" for="o-phone">
 *   <input id="o-phone" type="tel" autocomplete="tel" />
 * </app-field>
 * ```
 * Works with `<input>`, `<select>` (gets the chevron) and `<textarea>`.
 */
@Component({
  selector: 'app-field',
  changeDetection: ChangeDetectionStrategy.OnPush,
  // Unscoped so the styles reach the projected native control.
  encapsulation: ViewEncapsulation.None,
  styleUrl: './field.scss',
  template: `
    <label class="field__label" [attr.for]="for()">{{ label() }}</label>
    <ng-content />
  `,
})
export class Field {
  readonly label = input.required<string>();
  /** Id of the projected control. */
  readonly for = input.required<string>();
}
