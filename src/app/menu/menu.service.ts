import { httpResource } from '@angular/common/http';
import { computed, inject, Injectable, Signal } from '@angular/core';
import { Lang, LanguageService } from '../core/language.service';
import { nameFromSlug, parseCategoriesCsv, parseMenuCsv } from './menu-csv.parser';
import { MenuCategory, MenuItem, MenuSection } from './menu.model';

/** Name and description in the given language; English when a translation is missing. */
function localize<T extends MenuItem | MenuCategory>(entry: T, lang: Lang): T {
  const local = entry.translations[lang];
  if (!local) {
    return entry;
  }
  return {
    ...entry,
    name: local.name || entry.name,
    description: local.description || entry.description,
  };
}

/** Served from `public/data/`. */
export const MENU_CSV_URL = 'data/menu.csv';
export const CATEGORIES_CSV_URL = 'data/categories.csv';

/**
 * Loads the restaurant menu from the CSV files once per app and exposes it as signals.
 * Names and descriptions follow the visitor's language (`name_<lang>` / `description_<lang>`).
 *
 * ```ts
 * private readonly menu = inject(MenuService);
 * protected readonly sections = this.menu.sections;
 * ```
 */
@Injectable({ providedIn: 'root' })
export class MenuService {
  private readonly lang = inject(LanguageService).current;
  private readonly menuResource = httpResource.text(() => MENU_CSV_URL, {
    parse: parseMenuCsv,
    defaultValue: [],
  });
  private readonly categoryResource = httpResource.text(() => CATEGORIES_CSV_URL, {
    parse: parseCategoriesCsv,
    defaultValue: [],
  });

  readonly isLoading = computed(
    () => this.menuResource.isLoading() || this.categoryResource.isLoading(),
  );
  /** The menu failed to load. (A missing categories file only loses headings and order.) */
  readonly error = this.menuResource.error;

  /** Every item, in file order. Empty while loading or if loading failed. */
  readonly items: Signal<MenuItem[]> = computed(() => {
    const lang = this.lang();
    return this.menuResource.hasValue()
      ? this.menuResource.value().map((item) => localize(item, lang))
      : [];
  });

  /** Items with `available = yes`. */
  readonly availableItems = computed(() => this.items().filter((item) => item.available));

  /** Category slugs, in the order they first appear in menu.csv. */
  readonly categories = computed(() => [...new Set(this.items().map((item) => item.category))]);

  /** Items grouped by category, in file order. */
  readonly itemsByCategory = computed(() => {
    const groups = new Map<string, MenuItem[]>();
    for (const item of this.items()) {
      const group = groups.get(item.category);
      if (group) {
        group.push(item);
      } else {
        groups.set(item.category, [item]);
      }
    }
    return groups;
  });

  /**
   * The menu as it is shown: categories in categories.csv order, each with its
   * available items. Categories that appear only in menu.csv come last, named from
   * their slug. Empty categories are left out.
   */
  readonly sections: Signal<MenuSection[]> = computed(() => {
    const lang = this.lang();
    const known: MenuCategory[] = this.categoryResource.hasValue()
      ? this.categoryResource.value().map((category) => localize(category, lang))
      : [];
    const byId = new Map(known.map((c) => [c.id, c]));
    const extra = this.categories()
      .filter((id) => !byId.has(id))
      .map((id): MenuCategory => ({ id, name: nameFromSlug(id), description: '', translations: {}, kind: 'food' }));
    return [...known, ...extra]
      .map((category) => ({
        ...category,
        items: (this.itemsByCategory().get(category.id) ?? []).filter((item) => item.available),
      }))
      .filter((section) => section.items.length > 0);
  });

  /** Items in one category; empty if the category doesn't exist. */
  itemsInCategory(category: string): Signal<MenuItem[]> {
    return computed(() => this.itemsByCategory().get(category) ?? []);
  }

  /** One item by its slug, or `undefined` if not found (or not loaded yet). */
  item(id: string): Signal<MenuItem | undefined> {
    return computed(() => this.items().find((item) => item.id === id));
  }

  /** Re-fetches both CSV files. */
  reload(): void {
    this.menuResource.reload();
    this.categoryResource.reload();
  }
}
