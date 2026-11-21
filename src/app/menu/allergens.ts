/**
 * The 14 allergens that EU law (Regulation 1169/2011, Annex II) requires a food business
 * to declare, in the Annex's order. `menu.csv` lists a dish's allergens in its
 * `allergens` column by these codes, separated by spaces (e.g. `gluten milk nuts`).
 */
export const ALLERGENS = [
  'gluten',
  'crustaceans',
  'eggs',
  'fish',
  'peanuts',
  'soy',
  'milk',
  'nuts',
  'celery',
  'mustard',
  'sesame',
  'sulphites',
  'lupin',
  'molluscs',
] as const;

export type Allergen = (typeof ALLERGENS)[number];

export const isAllergen = (code: string): code is Allergen => (ALLERGENS as readonly string[]).includes(code);

/** Allergens in the Annex II order, without repeats. */
export function sortAllergens(codes: Iterable<Allergen>): Allergen[] {
  const set = new Set(codes);
  return ALLERGENS.filter((a) => set.has(a));
}

/** "gluten, milk, nuts", in the visitor's language. */
export function allergenList(codes: readonly Allergen[], names: Record<Allergen, string>): string {
  return codes.map((c) => names[c]).join(', ');
}
