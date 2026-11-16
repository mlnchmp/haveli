import { ChangeDetectionStrategy, Component, inject, input, output } from '@angular/core';
import { NavItem } from '../navbar/nav-items';
import { I18n } from '../../core/i18n/i18n.service';

/**
 * Full-height section menu for tablet and phone. It wipes down from under the nav
 * on a drawer curve, and each row's label rises into place in turn.
 */
@Component({
  selector: 'app-nav-sheet',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './nav-sheet.scss',
  host: {
    'data-nav-chrome': '',
    '[attr.data-open]': 'open()',
    '[attr.inert]': 'open() ? null : ""',
  },
  template: `
    <nav [attr.aria-label]="t().navbar.sections">
      @for (item of items(); track item.id) {
        <a
          class="row"
          [class.row--accent]="item.id === accentId()"
          [href]="'#' + item.id"
          (click)="go($event, item.id)"
        >
          <span>{{ t().nav[item.id] }}</span>
        </a>
      }
    </nav>
    <div class="foot">
      <p>{{ t().common.address }}</p>
      <p>
        <a href="tel:+40212110390">021 211 03 90</a> ·
        <a href="tel:+40721721640">0721 721 640</a>
      </p>
    </div>
  `,
})
export class NavSheet {
  protected readonly t = inject(I18n).t;
  readonly open = input(false);
  readonly items = input.required<readonly NavItem[]>();
  /** Item shown in crimson (the booking row). */
  readonly accentId = input<string | null>(null);
  /** Emits the section id a row was picked for. */
  readonly navigate = output<string>();

  protected go(event: Event, id: string): void {
    event.preventDefault();
    this.navigate.emit(id);
  }
}
