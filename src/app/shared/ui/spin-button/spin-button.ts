import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { Icon } from '../icon/icon';

/**
 * Crimson line button with the thali icon. On hover it fills crimson and the
 * thali turns; while `spinning`, the thali whirls.
 *
 * `<button app-spin-button [spinning]="busy" (click)="pick()">Pick a dish for me</button>`
 */
@Component({
  selector: 'button[app-spin-button]',
  imports: [Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './spin-button.scss',
  host: {
    type: 'button',
    '[class.is-spinning]': 'spinning()',
  },
  template: `<app-icon name="thali" /><span><ng-content /></span>`,
})
export class SpinButton {
  readonly spinning = input(false);
}
