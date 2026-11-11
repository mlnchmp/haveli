/** A single dish or drink from `public/data/menu.csv`. */
export interface MenuItem {
  /** Slug from the `item` column, e.g. `chicken-tikka`. Unique within the menu. */
  id: string;
  /** Slug from the `category` column, e.g. `starters`. */
  category: string;
  /** Price in Romanian lei. */
  priceRon: number;
  /** Number of pieces per serving, if specified. */
  pieces: number | null;
  /** Serving weight in grams, if specified. */
  weightG: number | null;
  /** Serving volume in millilitres, if specified. */
  volumeMl: number | null;
  available: boolean;
}
