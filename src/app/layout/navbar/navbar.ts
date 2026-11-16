import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DOCUMENT,
  effect,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { LanguageService } from '../../core/language.service';
import { ScrollService } from '../../core/scroll.service';
import { BasketButton } from '../../shared/ui/basket-button/basket-button';
import { Button } from '../../shared/ui/button/button';
import { LanguageSwitch } from '../../shared/ui/language-switch/language-switch';
import { Logo } from '../../shared/ui/logo/logo';
import { MenuButton } from '../../shared/ui/menu-button/menu-button';
import { NavLink } from '../../shared/ui/nav-link/nav-link';
import { NavSheet } from '../nav-sheet/nav-sheet';
import { BOOK_ITEM, NAV_ITEMS } from './nav-items';
import { I18n } from '../../core/i18n/i18n.service';

/** Above this width the inline links show and the phone sheet is not used. */
const DESKTOP_MIN = 1024;

/**
 * The site navigation. Transparent at the top of the page; once scrolled it becomes
 * a blurred glass bar tinted to the section underneath (dark or cream), and the logo
 * crossfades between the yogurt and charcoal marks. It hides while scrolling down
 * and returns on the way up. Tablet and phone get a menu button and a full sheet.
 */
@Component({
  selector: 'app-navbar',
  imports: [Logo, NavLink, LanguageSwitch, BasketButton, Button, MenuButton, NavSheet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './navbar.html',
  styleUrl: './navbar.scss',
  host: {
    '(document:keydown.escape)': 'closeSheet()',
    '(window:resize)': 'onResize()',
  },
})
export class Navbar {
  protected readonly t = inject(I18n).t;
  /** Items in the basket, shown on the basket button. */
  readonly basketCount = input(0);
  /** The basket button was pressed. */
  readonly basketOpen = output<void>();

  protected readonly scroll = inject(ScrollService);
  protected readonly language = inject(LanguageService);
  private readonly doc = inject(DOCUMENT);

  protected readonly items = NAV_ITEMS;
  protected readonly book = BOOK_ITEM;
  protected readonly sheetItems = [...NAV_ITEMS, BOOK_ITEM];

  protected readonly sheetOpen = signal(false);
  protected readonly tone = this.scroll.tone;
  protected readonly hidden = computed(() => this.scroll.hidden() && !this.sheetOpen());
  /** Over the open sheet the bar is always on night. */
  protected readonly barTone = computed(() => (this.sheetOpen() ? 'dark' : this.tone()));

  constructor() {
    this.scroll.watchSections(this.sheetItems.map((item) => item.id));

    // Lock page scroll while the sheet is open.
    effect(() => {
      const open = this.sheetOpen();
      this.doc.documentElement.style.overflow = open ? 'hidden' : '';
      if (open) {
        this.scroll.reveal();
      }
    });
  }

  protected toggleSheet(): void {
    this.sheetOpen.update((open) => !open);
  }

  protected closeSheet(): void {
    this.sheetOpen.set(false);
  }

  /** Smooth-scroll to a section; falls back to the plain link if it doesn't exist yet. */
  protected go(event: Event, id: string): void {
    if (this.scroll.scrollTo(id)) {
      event.preventDefault();
    }
    this.closeSheet();
  }

  protected goFromSheet(id: string): void {
    this.closeSheet();
    this.scroll.scrollTo(id);
  }

  protected onResize(): void {
    if (this.sheetOpen() && (this.doc.defaultView?.innerWidth ?? 0) >= DESKTOP_MIN) {
      this.closeSheet();
    }
  }
}
