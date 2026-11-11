import { httpResource } from '@angular/common/http';
import { computed, Injectable, Signal } from '@angular/core';
import { parseMenuCsv } from './menu-csv.parser';
import { MenuItem } from './menu.model';

/** Served from `public/data/menu.csv`. */
export const MENU_CSV_URL = 'data/menu.csv';

/**
 * Loads the restaurant menu from the CSV once per app and exposes it as signals.
 *
 * ```ts
 * private readonly menu = inject(MenuService);
 * protected readonly starters = this.menu.itemsInCategory('starters');
 * ```
 */
@Injectable({ providedIn: 'root' })
export class MenuService {
  private readonly resource = httpResource.text(() => MENU_CSV_URL, {
    parse: parseMenuCsv,
    defaultValue: [],
  });

  readonly isLoading = this.resource.isLoading;
  readonly error = this.resource.error;

  /** Every item, in file order. Empty while loading or if loading failed. */
  readonly items: Signal<MenuItem[]> = computed(() =>
    this.resource.hasValue() ? this.resource.value() : [],
  );

  /** Items with `available = yes`. */
  readonly availableItems = computed(() => this.items().filter((item) => item.available));

  /** Category slugs, in the order they first appear in the file. */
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

  /** Items in one category; empty if the category doesn't exist. */
  itemsInCategory(category: string): Signal<MenuItem[]> {
    return computed(() => this.itemsByCategory().get(category) ?? []);
  }

  /** One item by its slug, or `undefined` if not found (or not loaded yet). */
  item(id: string): Signal<MenuItem | undefined> {
    return computed(() => this.items().find((item) => item.id === id));
  }

  /** Re-fetches the CSV. */
  reload(): void {
    this.resource.reload();
  }
}
