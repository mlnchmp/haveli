import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { Tone } from '../tone';
import { I18n } from '../../../core/i18n/i18n.service';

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
    '[attr.aria-label]': 'expanded() ? t().navbar.closeMenu : t().navbar.openMenu',
    '[attr.data-tone]': 'tone()',
  },
  template: `<span></span><span></span>`,
})
export class MenuButton {
  protected readonly t = inject(I18n).t;
  readonly expanded = input(false);
  readonly tone = input<Tone>('dark');
}
