import {
  afterRenderEffect,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  DOCUMENT,
  effect,
  ElementRef,
  inject,
  signal,
  viewChild,
  viewChildren,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { railOffset } from '../../shared/ui/rail-offset';
import { I18n } from '../../core/i18n/i18n.service';
import { LanguageService } from '../../core/language.service';
import { matches, REDUCED_MOTION } from '../../core/media';
import { allergenList } from '../../menu/allergens';
import { MenuItem, MenuSection } from '../../menu/menu.model';
import { MenuService } from '../../menu/menu.service';
import { NUTRITION_PDF } from '../../menu/nutrition';
import { CategoryItem } from '../../shared/ui/category-item/category-item';
import { formatPrice, servingText } from '../../shared/ui/dish-row/dish-row';
import { Icon } from '../../shared/ui/icon/icon';
import { Jaali } from '../../shared/ui/jaali/jaali';
import { LanguageSwitch } from '../../shared/ui/language-switch/language-switch';
import { Logo } from '../../shared/ui/logo/logo';

/** Lowercase, without accents: "Pâine" and "paine" match. */
function fold(text: string): string {
  return text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
}

/** A course as shown: its number in the full menu, and the dishes that match the search. */
interface Course {
  section: MenuSection;
  number: string;
  items: MenuItem[];
}

/**
 * The table menu the QR codes open: the whole menu on one page, printed-menu style,
 * in the site's language and with live prices from menu.csv. No ordering, no intro
 * and next to no motion. A sticky index (a pill strip on tablet and phone) follows
 * the scroll, and the search filters dishes in either language.
 */
@Component({
  selector: 'app-qr-menu',
  imports: [RouterLink, Logo, LanguageSwitch, Jaali, Icon, CategoryItem],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './qr-menu.html',
  styleUrl: './qr-menu.scss',
  host: {
    '(window:scroll)': 'onScroll()',
    '(window:resize)': 'relayout()',
  },
})
export class QrMenu {
  protected readonly menu = inject(MenuService);
  protected readonly language = inject(LanguageService);
  protected readonly t = inject(I18n).t;
  protected readonly nutrition = NUTRITION_PDF;
  private readonly doc = inject(DOCUMENT);
  private readonly reduce = matches(this.doc.defaultView, REDUCED_MOTION);

  protected readonly query = signal('');
  private readonly folded = computed(() => fold(this.query().trim()));

  /** Every course with its matching dishes. Numbers stay put while searching. */
  protected readonly courses = computed<Course[]>(() => {
    const q = this.folded();
    return this.menu.sections().map((section, i) => ({
      section,
      number: String(i + 1).padStart(2, '0'),
      items: q ? section.items.filter((item) => this.searchText(item).includes(q)) : section.items,
    }));
  });
  /** The courses with something to show; while searching, only those with matches. */
  protected readonly shown = computed(() => this.courses().filter((c) => c.items.length > 0));
  /** Where the drinks start, for the divider in the index. */
  protected readonly firstDrinksId = computed(
    () => this.shown().find((c) => c.section.kind === 'drinks')?.section.id ?? null,
  );

  private readonly scrolledId = signal<string | null>(null);
  /** The course being read: the one scrolled to, or the first one shown. */
  protected readonly activeId = computed(() => {
    const id = this.scrolledId();
    const shown = this.shown();
    return shown.some((c) => c.section.id === id) ? id : (shown[0]?.section.id ?? null);
  });

  private readonly rail = viewChild<ElementRef<HTMLElement>>('rail');
  private readonly bar = viewChild<ElementRef<HTMLElement>>('bar');
  private readonly railItems = viewChildren(CategoryItem, { read: ElementRef });
  private readonly courseEls = viewChildren<ElementRef<HTMLElement>>('course');
  private readonly layout = signal(0);
  private frame = 0;

  constructor() {
    // The tab title, in the visitor's language. (I18n sets the site's title first.)
    effect(() => {
      this.doc.title = this.t().qrMenu.pageTitle;
    });

    // Slide the crimson bar to the current course; keep its pill in view on the strip.
    afterRenderEffect(() => {
      this.layout();
      const id = this.activeId();
      const index = this.shown().findIndex((c) => c.section.id === id);
      const item = this.railItems()[index]?.nativeElement as HTMLElement | undefined;
      const bar = this.bar()?.nativeElement;
      const rail = this.rail()?.nativeElement;
      if (!item || !bar || !rail) {
        return;
      }
      bar.style.height = `${item.offsetHeight}px`;
      bar.style.transform = `translateY(${item.offsetTop}px)`;
      if (rail.scrollWidth > rail.clientWidth) {
        rail.scrollBy({ left: railOffset(rail, item), behavior: this.reduce ? 'auto' : 'smooth' });
      }
    });

    this.doc.fonts?.ready.then(() => this.relayout());
    inject(DestroyRef).onDestroy(() => cancelAnimationFrame(this.frame));
  }

  protected count(course: Course): string {
    return this.t().qrMenu.count(course.items.length, course.section.kind === 'drinks');
  }

  protected price(item: MenuItem): string {
    return formatPrice(item.priceRon);
  }

  /** "Contains gluten, milk". */
  protected allergens(item: MenuItem): string {
    return this.t().allergens.contains(allergenList(item.allergens, this.t().allergens.names));
  }

  /** "150 g", "2 pieces", "330 ml". */
  protected serving(item: MenuItem): string {
    return servingText(item, this.t().dish.pieces);
  }

  protected search(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
    // Back to the top of the menu so the first match is in view.
    const first = this.courseEls()[0]?.nativeElement;
    if (first && first.getBoundingClientRect().top < 0) {
      this.doc.defaultView?.scrollTo({ top: this.offsetTop(first) });
    }
  }

  protected clear(input: HTMLInputElement): void {
    this.query.set('');
    input.value = '';
    input.focus();
  }

  protected go(event: Event, id: string): void {
    event.preventDefault();
    const el = this.doc.getElementById(`c-${id}`);
    if (!el) {
      return;
    }
    this.scrolledId.set(id);
    this.doc.defaultView?.scrollTo({ top: this.offsetTop(el), behavior: this.reduce ? 'auto' : 'smooth' });
  }

  protected onScroll(): void {
    if (this.frame) {
      return;
    }
    this.frame = requestAnimationFrame(() => {
      this.frame = 0;
      // The current course is the last one whose top has reached the index.
      const line = this.stickyHeight() + 48;
      let current: string | null = null;
      for (const ref of this.courseEls()) {
        if (ref.nativeElement.getBoundingClientRect().top <= line) {
          current = ref.nativeElement.dataset['id'] ?? null;
        }
      }
      this.scrolledId.set(current);
    });
  }

  protected relayout(): void {
    this.layout.update((n) => n + 1);
  }

  private searchText(item: MenuItem): string {
    return fold(
      [
        item.name,
        item.description,
        item.id.replace(/-/g, ' '),
        ...Object.values(item.translations).flatMap((t) => [t.name, t.description]),
      ].join(' '),
    );
  }

  /** How much the sticky pill strip covers at the top (none on desktop). */
  private stickyHeight(): number {
    const rail = this.rail()?.nativeElement;
    return rail && getComputedStyle(rail).flexDirection === 'row' ? rail.offsetHeight : 0;
  }

  /** The scroll position that puts an element just below the sticky strip. */
  private offsetTop(el: HTMLElement): number {
    const win = this.doc.defaultView!;
    const gap = this.stickyHeight() ? 24 : 40;
    return Math.max(0, win.scrollY + el.getBoundingClientRect().top - this.stickyHeight() - gap);
  }
}
