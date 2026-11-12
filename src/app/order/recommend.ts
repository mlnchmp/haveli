import type { MenuItem } from '../menu/menu.model';
import { DISH_PAIRINGS, profileOf, Slot, Trait, TRAIT_PAIRINGS } from './pairings';

/** How many quick adds the tiffin shows. */
export const SUGGESTION_COUNT = 3;
/** Below this, a dish only appears if it is the best of its slot. */
const MIN_FILL_SCORE = 1;

/**
 * Picks the "goes well with" dishes for what is in the tiffin.
 *
 * 1. Pairings: every dish in the basket votes for its partners (by trait and by
 *    dish, see `pairings.ts`), once per dish whatever the quantity.
 * 2. Gaps in the meal:
 *    - a curry with no bread or rice → bread and rice count for more;
 *    - something hot with nothing cooling → raita, lassi and kulfi count for more;
 *    - no main yet → the house favourite mains (more so after starters or bread);
 *    - a main but no dessert → a dessert, the favourite first;
 *    - food but nothing to drink → a lassi.
 * 3. Slots already filled count for less: a second dessert or drink, more bread
 *    than there are curries, rice beside rice or biryani, a fourth main.
 * 4. Diet: a tiffin with a main, whose mains and starters are all vegetarian, is
 *    only offered vegetarian dishes. Vegetarian starters alone just tip the
 *    favourite mains toward the vegetarian one. Bread, rice, sides, desserts and
 *    drinks say nothing about diet.
 * 5. The best scores win, at most one per slot so the three tiles differ
 *    (a bread, a side, a drink rather than three breads); ties go to house
 *    favourites, then menu order. Weak matches only fill in after that, and
 *    short of three, `fallback` tops it up.
 *
 * Pure: give it the basket's dish ids and the available menu.
 */
export function recommend(
  basketIds: readonly string[],
  menu: readonly MenuItem[],
  fallback: readonly string[] = [],
  count = SUGGESTION_COUNT,
): MenuItem[] {
  const byId = new Map(menu.map((item) => [item.id, item]));
  const order = new Map(menu.map((item, i) => [item.id, i]));
  const inBasket = new Set(basketIds);
  const basket = basketIds.map((id) => byId.get(id)).filter((item): item is MenuItem => !!item);
  if (!basket.length) {
    return fallbackPicks(fallback, byId, inBasket, () => true, count);
  }

  const profiles = basket.map(profileOf);
  const slots = countSlots(profiles.map((p) => p.slot));
  const hasTrait = (trait: Trait) => profiles.some((p) => p.traits.includes(trait));
  const mains = slots.main;
  const hasCarb = slots.bread + slots.rice > 0 || hasTrait('biryani');
  const dishes = basket.filter((_, i) => ['starter', 'main'].includes(profiles[i].slot));
  const allVeg = dishes.length > 0 && dishes.every((item) => item.vegetarian !== false);
  const vegOnly = allVeg && slots.main > 0;
  const hasFood = profiles.some((p) => p.slot !== 'drink');

  const scores = new Map<string, number>();
  const add = (id: string, weight: number) => scores.set(id, (scores.get(id) ?? 0) + weight);

  // 1. Pairings.
  for (const [i, item] of basket.entries()) {
    for (const trait of profiles[i].traits) {
      TRAIT_PAIRINGS[trait].forEach(([id, w]) => add(id, w));
    }
    DISH_PAIRINGS[item.id]?.forEach(([id, w]) => add(id, w));
  }

  // 2. Gaps.
  if (!mains) {
    const lead = slots.starter + slots.side + slots.bread + slots.rice > 0 ? 2 : 1;
    menu
      .filter((m) => m.favourite && profileOf(m).slot === 'main')
      .forEach((m) => add(m.id, lead + (allVeg === (m.vegetarian !== false) ? 0.2 : 0)));
  }
  if (mains && !hasCarb) {
    add('naan', 1);
    add('garlic-naan', 1);
    add('basmati-rice', 1);
  }
  if (hasFood && !slots.drink) {
    add('sweet-lassi', 1);
  }
  if (mains && !slots.dessert) {
    menu.filter((m) => profileOf(m).slot === 'dessert').forEach((m) => add(m.id, m.favourite ? 1 : 0.5));
  }

  // 2–3. Weigh every candidate against what the meal already has.
  const needsCooling = hasTrait('hot') && !hasTrait('cooling');
  const ranked: { item: MenuItem; slot: Slot; score: number }[] = [];
  for (const [id, raw] of scores) {
    const item = byId.get(id);
    if (!item || inBasket.has(id) || raw <= 0 || (vegOnly && item.vegetarian === false)) {
      continue;
    }
    const { slot, traits } = profileOf(item);
    let score = raw;
    if (mains && !hasCarb && (slot === 'bread' || slot === 'rice')) score *= 1.6;
    if (needsCooling && traits.includes('cooling')) score *= 1.5;
    if (slot === 'dessert' && slots.dessert) score *= 0.25;
    if (slot === 'drink' && slots.drink) score *= 0.5;
    if (slot === 'bread' && slots.bread >= Math.max(1, mains)) score *= 0.4;
    if (slot === 'rice' && (slots.rice || hasTrait('biryani'))) score *= 0.3;
    if (slot === 'main' && mains >= 3) score *= 0.5;
    ranked.push({ item, slot, score });
  }
  ranked.sort(
    (a, b) =>
      b.score - a.score ||
      Number(b.item.favourite) - Number(a.item.favourite) ||
      order.get(a.item.id)! - order.get(b.item.id)!,
  );

  // 5. One per slot first, then the next best, then the fallback list.
  const picks: MenuItem[] = [];
  const usedSlots = new Set<Slot>();
  for (const { item, slot } of ranked) {
    if (picks.length < count && !usedSlots.has(slot)) {
      picks.push(item);
      usedSlots.add(slot);
    }
  }
  for (const { item, score } of ranked) {
    if (picks.length < count && score >= MIN_FILL_SCORE && !picks.includes(item)) {
      picks.push(item);
    }
  }
  const taken = new Set([...inBasket, ...picks.map((p) => p.id)]);
  const allowed = (item: MenuItem) => !(vegOnly && item.vegetarian === false);
  return [...picks, ...fallbackPicks(fallback, byId, taken, allowed, count - picks.length)];
}

function countSlots(slots: Slot[]): Record<Slot, number> {
  const counts: Record<Slot, number> = { starter: 0, main: 0, rice: 0, bread: 0, side: 0, dessert: 0, drink: 0 };
  slots.forEach((slot) => counts[slot]++);
  return counts;
}

function fallbackPicks(
  fallback: readonly string[],
  byId: Map<string, MenuItem>,
  exclude: Set<string>,
  allowed: (item: MenuItem) => boolean,
  count: number,
): MenuItem[] {
  if (count <= 0) {
    return [];
  }
  return fallback
    .filter((id) => !exclude.has(id))
    .map((id) => byId.get(id))
    .filter((item): item is MenuItem => !!item && allowed(item))
    .slice(0, count);
}
