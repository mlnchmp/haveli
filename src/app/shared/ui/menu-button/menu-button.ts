import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { Tone } from '../tone';

/**
 * Two-line menu toggle for tablet and phone; the lines cross into an X when open.
 *
 * `<button app-menu-button [expanded]="open" aria-controls="nav-sheet" (click)="toggle()"></button>`
 */
@Component({
  selector: 'button[app-menu-button]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './menu-button.scss',
  host: {
    type: 'button',
    '[attr.aria-expanded]': 'expanded()',
    '[attr.aria-label]': 'expanded() ? "Close menu" : "Open menu"',
    '[attr.data-tone]': 'tone()',
  },
  template: `<span></span><span></span>`,
})
export class MenuButton {
  readonly expanded = input(false);
  readonly tone = input<Tone>('dark');
}
