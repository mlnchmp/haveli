import type { Lang } from '../core/languages';
import type { Allergen } from './allergens';

/**
 * A name and description in one language, from the `name_<lang>` / `description_<lang>`
 * columns (`name_ro`, `name_ar`, …). Either may be empty, in which case the English one
 * is shown.
 */
export interface Translation {
  name: string;
  description: string;
}

/** A single dish or drink from `public/data/menu.csv`. */
export interface MenuItem {
  /** Slug from the `item` column, e.g. `chicken-tikka`. Unique within the menu. */
  id: string;
  /** Category slug from the `category` column, e.g. `starters`. */
  category: string;
  /** Display name. Falls back to a name made from the slug when the column is empty. */
  name: string;
  /** One-line description; empty when there is none. */
  description: string;
  /** Text in other languages, where the row has it. `MenuService` swaps it in for the current language. */
  translations: Partial<Record<Lang, Translation>>;
  /** Price in Romanian lei. */
  priceRon: number;
  /** Number of pieces per serving, if specified. */
  pieces: number | null;
  /** Serving weight in grams, if specified. */
  weightG: number | null;
  /** Serving volume in millilitres, if specified. */
  volumeMl: number | null;
  /** The EU's 14 declarable allergens this item contains, in Annex II order; empty when none. */
  allergens: Allergen[];
  /** true / false for food; null when it doesn't apply (drinks). */
  vegetarian: boolean | null;
  /** A house favourite, marked with a star. */
  favourite: boolean;
  available: boolean;
}

/** A menu section from `public/data/categories.csv`. */
export interface MenuCategory {
  /** Slug matching the `category` column of menu.csv. */
  id: string;
  name: string;
  /** One-line introduction shown under the heading; may be empty. */
  description: string;
  /** Text in other languages, where the row has it. */
  translations: Partial<Record<Lang, Translation>>;
  kind: 'food' | 'drinks';
}

/** A category together with its available items, in menu order. */
export interface MenuSection extends MenuCategory {
  items: MenuItem[];
}
