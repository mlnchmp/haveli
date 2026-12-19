import {
  afterRenderEffect,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  DOCUMENT,
  ElementRef,
  inject,
  signal,
  viewChild,
  viewChildren,
} from '@angular/core';
import { matches, REDUCED_MOTION } from '../../core/media';
import { railOffset } from '../../shared/ui/rail-offset';
import { MenuItem, MenuSection } from '../../menu/menu.model';
import { MenuService } from '../../menu/menu.service';
import { NUTRITION_PDF } from '../../menu/nutrition';
import { CategoryItem } from '../../shared/ui/category-item/category-item';
import { DishMark } from '../../shared/ui/dish-mark/dish-mark';
import { DishRow } from '../../shared/ui/dish-row/dish-row';
import { Reveal } from '../../shared/ui/reveal/reveal.directive';
import { SectionHead } from '../../shared/ui/section-head/section-head';
import { SpinButton } from '../../shared/ui/spin-button/spin-button';
import { Toggle } from '../../shared/ui/toggle/toggle';
import { I18n } from '../../core/i18n/i18n.service';

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * The menu, read from the CSV files: a sticky category list (a pill rail on
 * tablet and phone) beside one category's dishes at a time.
 * - "Vegetarian only" dims everything that isn't vegetarian (drinks are left alone)
 *   and updates the counts.
 * - "Pick a dish for me" cycles through the categories like a slot machine,
 *   lands on a random dish that matches the filter, and bursts stars over it.
 * Spice is not a property of a dish here: every dish is seasoned to order.
 */
@Component({
  selector: 'section[app-menu]',
  imports: [SectionHead, Reveal, Toggle, SpinButton, CategoryItem, DishRow, DishMark],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './menu.html',
  styleUrl: './menu.scss',
  host: {
    id: 'menu',
    'data-theme': 'light',
    'aria-labelledby': 'menu-title',
    '(window:resize)': 'relayout()',
  },
})
export class Menu {
  protected readonly menu = inject(MenuService);
  protected readonly t = inject(I18n).t;
  protected readonly nutrition = NUTRITION_PDF;
  private readonly doc = inject(DOCUMENT);

  protected readonly sections = this.menu.sections;
  protected readonly vegOnly = signal(false);
  protected readonly flashId = signal<string | null>(null);
  protected readonly pickedId = signal<string | null>(null);
  protected readonly spinning = signal(false);

  private readonly chosenId = signal<string | null>(null);
  /** The open category: the one chosen, or the first. */
  protected readonly activeId = computed(() => {
    const chosen = this.chosenId();
    const all = this.sections();
    return all.some((s) => s.id === chosen) ? chosen : (all[0]?.id ?? null);
  });
  /** Where the drinks start, to label the group in the category list. */
  protected readonly firstDrinksId = computed(
    () => this.sections().find((s) => s.kind === 'drinks')?.id ?? null,
  );
  protected readonly active = computed(() => this.sections().find((s) => s.id === this.activeId()));

  /** Matching items per category, for the counts. */
  protected readonly counts = computed(() => {
    const counts = new Map<string, number>();
    for (const section of this.sections()) {
      counts.set(section.id, section.items.filter((item) => this.matches(item)).length);
    }
    return counts;
  });

  protected readonly intro = computed(() => {
    const dishes = this.sections()
      .filter((s) => s.kind === 'food')
      .reduce((n, s) => n + s.items.length, 0);
    return this.t().menu.intro(dishes);
  });

  private readonly body = viewChild<ElementRef<HTMLElement>>('body');
  private readonly rail = viewChild<ElementRef<HTMLElement>>('rail');
  private readonly bar = viewChild<ElementRef<HTMLElement>>('bar');
  private readonly categoryEls = viewChildren(CategoryItem, { read: ElementRef });
  private readonly rows = viewChildren(DishRow);
  private readonly layout = signal(0);
  private readonly reduce = matches(this.doc.defaultView, REDUCED_MOTION);
  private pickTimer: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    // Slide the crimson bar to the current category, and keep its pill in view on the rail.
    afterRenderEffect(() => {
      this.layout();
      const index = this.sections().findIndex((s) => s.id === this.activeId());
      const item = this.categoryEls()[index]?.nativeElement as HTMLElement | undefined;
      const bar = this.bar()?.nativeElement;
      if (!item || !bar) {
        return;
      }
      bar.style.height = `${item.offsetHeight}px`;
      bar.style.transform = `translateY(${item.offsetTop}px)`;
      // Keep the current item in view when the list scrolls: sideways as a rail
      // (tablet and phone), up and down when it is taller than the screen (desktop).
      const rail = this.rail()?.nativeElement;
      const behavior = this.reduce ? 'auto' : 'smooth';
      if (!rail) {
        return;
      }
      const isRail = getComputedStyle(rail).flexDirection === 'row';
      if (isRail && rail.scrollWidth > rail.clientWidth) {
        rail.scrollBy({ left: railOffset(rail, item), behavior });
      } else if (!isRail && rail.scrollHeight > rail.clientHeight) {
        const top = item.offsetTop - rail.scrollTop;
        if (top < 0 || top + item.offsetHeight > rail.clientHeight) {
          rail.scrollTo({ top: item.offsetTop - rail.clientHeight / 2 + item.offsetHeight / 2, behavior });
        }
      }
    });

    this.doc.fonts?.ready.then(() => this.relayout());
    inject(DestroyRef).onDestroy(() => clearTimeout(this.pickTimer));
  }

  protected matches(item: MenuItem): boolean {
    return !this.vegOnly() || item.vegetarian !== false;
  }

  protected count(section: MenuSection): number {
    return this.counts().get(section.id) ?? 0;
  }

  protected choose(event: Event, id: string): void {
    event.preventDefault();
    this.open(id, true);
  }

  protected clearFilters(): void {
    this.vegOnly.set(false);
  }

  protected relayout(): void {
    this.layout.update((n) => n + 1);
  }

  /** "Pick a dish for me". */
  protected async pick(): Promise<void> {
    if (this.spinning()) {
      return;
    }
    const food = this.sections().filter((s) => s.kind === 'food');
    const pool = food.flatMap((s) => s.items.filter((item) => this.matches(item)));
    if (!pool.length) {
      return;
    }
    const choice = pool[Math.floor(Math.random() * pool.length)];
    this.spinning.set(true);

    // Slot machine: light the categories in turn, slowing down.
    if (!this.reduce) {
      const order = food.filter((s) => this.count(s) > 0);
      let k = Math.max(0, order.findIndex((s) => s.id === this.activeId()));
      const steps = 9 + Math.floor(Math.random() * 4);
      for (let i = 0; i < steps; i++) {
        k = (k + 1) % order.length;
        this.flashId.set(order[k].id);
        await wait(55 + i * i * 2.6);
      }
      this.flashId.set(null);
    }

    this.open(choice.category, false);
    await wait(this.reduce ? 0 : 260);

    const row = this.rows().find((r) => r.item().id === choice.id);
    await row?.bringIntoView();
    this.pickedId.set(null);
    requestAnimationFrame(() => {
      this.pickedId.set(choice.id);
      row?.celebrate();
    });
    clearTimeout(this.pickTimer);
    this.pickTimer = setTimeout(() => this.pickedId.set(null), 2700);
    this.spinning.set(false);
  }

  private open(id: string, scrollToTop: boolean): void {
    this.chosenId.set(id);
    const body = this.body()?.nativeElement;
    const win = this.doc.defaultView;
    if (!scrollToTop || !body || !win) {
      return;
    }
    // If the list starts above the viewport, bring its top back into view, below
    // the nav (which reappears as the page scrolls up).
    const top = body.getBoundingClientRect().top;
    if (top < 0) {
      const nav = parseFloat(getComputedStyle(this.doc.documentElement).getPropertyValue('--nav')) || 76;
      const offset = nav + (win.innerWidth <= 1023 ? 8 : 32);
      win.scrollTo({ top: win.scrollY + top - offset, behavior: this.reduce ? 'auto' : 'smooth' });
    }
  }
}
