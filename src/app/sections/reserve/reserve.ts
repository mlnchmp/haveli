import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { BOOK_ITEM } from '../../layout/navbar/nav-items';
import { Button } from '../../shared/ui/button/button';
import { Link } from '../../shared/ui/link/link';
import { Logo } from '../../shared/ui/logo/logo';
import { Reveal } from '../../shared/ui/reveal/reveal.directive';
import { SplitTitle } from '../../shared/ui/split-title/split-title';
import { I18n } from '../../core/i18n/i18n.service';

/** Haveli's booking page on ialoc. */
const IALOC_URL = 'https://www.ialoc.ro/';

/**
 * The booking invitation: a crimson card with a brass inset line, a warm jaali and a
 * saffron glow on the right, and the yogurt seal that stamps in with a thud (640ms)
 * and a gold dust ring the first time the card scrolls into view.
 * Desktop: copy beside the seal. Tablet and phone: the seal on top.
 */
@Component({
  selector: 'section[app-reserve]',
  imports: [Button, Link, Logo, Reveal, SplitTitle],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './reserve.html',
  styleUrl: './reserve.scss',
  host: {
    '[id]': 'id',
    'data-theme': 'dark',
    'aria-labelledby': 'reserve-title',
  },
})
export class Reserve {
  protected readonly t = inject(I18n).t;
  protected readonly id = BOOK_ITEM.id;
  protected readonly ialocUrl = IALOC_URL;
}
