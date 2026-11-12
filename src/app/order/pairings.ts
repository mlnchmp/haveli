import type { MenuItem } from '../menu/menu.model';

/**
 * What goes with what, for the "Goes well with" tiles in the tiffin.
 *
 * Every dish gets a place in the meal (its slot) and a few traits. Each trait,
 * and some individual dishes, carry a list of partners with a weight. The
 * pairings follow the usual way these dishes are served:
 * - fried snacks (samosa, bhaji, papadoms) come with chutneys, and chai;
 * - tandoor grills come with raita, an onion salad, mint chutney and naan;
 * - rich, creamy gravies (korma, makhani, butter chicken) want plain or butter
 *   naan and fragrant rice, not more garlic;
 * - hot curries (vindaloo, madras, jalfrezi) want something cooling: raita,
 *   lassi, plain basmati and kulfi;
 * - dal goes with jeera rice and roti; dry home-style vegetables with roti or
 *   paratha and raita;
 * - biryani comes with raita above all, then salad and papadoms;
 * - syrupy or warm desserts end with chai.
 */

/** The dish's place in a meal. Suggestions try to cover different slots. */
export type Slot = 'starter' | 'main' | 'rice' | 'bread' | 'side' | 'dessert' | 'drink';

export type Trait =
  | 'fried' // deep-fried snack
  | 'grill' // from the tandoor, served dry
  | 'curry' // anything in a gravy
  | 'rich' // creamy, mild gravy
  | 'hot' // a hot curry
  | 'dal' // lentils and chickpeas
  | 'dry' // dry, home-style vegetables
  | 'biryani' // a meal in itself: rice and main together
  | 'cooling'; // yoghurt, kulfi, lassi: puts out the fire

export interface DishProfile {
  slot: Slot;
  traits: readonly Trait[];
}

/** A partner dish id and how strongly it pairs. Negative weights steer away. */
export type Pairing = readonly [id: string, weight: number];

const CATEGORY_SLOT: Record<string, Slot> = {
  starters: 'starter',
  'salad-and-yoghurt': 'side',
  vegetables: 'main',
  'vegetarian-dishes': 'main',
  'chicken-dishes': 'main',
  'lamb-dishes': 'main',
  'fish-and-prawns': 'main',
  rice: 'rice',
  'indian-bread': 'bread',
  desserts: 'dessert',
};

const MAIN_CATEGORIES = new Set([
  'vegetables',
  'vegetarian-dishes',
  'chicken-dishes',
  'lamb-dishes',
  'fish-and-prawns',
]);

const ids = (...list: string[]) => new Set(list);

const TRAITS: [Trait, Set<string>][] = [
  ['fried', ids('vegetable-samosa', 'onion-bhaji', 'papadoms')],
  [
    'grill',
    ids(
      'paneer-tikka',
      'chicken-tikka',
      'garlic-tikka',
      'tandoori-chicken',
      'malai-tikka',
      'tandoori-mix-grill',
      'seekh-kebab',
      'tandoori-aloo',
    ),
  ],
  [
    'rich',
    ids(
      'butter-chicken',
      'chicken-tikka-masala',
      'chicken-lababdar',
      'chicken-korma',
      'kashmiri-chicken',
      'lamb-korma',
      'malai-kofta',
      'paneer-makhani',
      'daal-makhani',
      'fish-lababdar',
    ),
  ],
  [
    'hot',
    ids(
      'chicken-vindaloo',
      'lamb-vindaloo',
      'prawn-vindaloo',
      'chicken-madras',
      'lamb-madras',
      'fish-madras',
      'chicken-jalfrezi',
      'prawn-jalfrezi',
      'vegetable-jalfrezi',
      'chilli-paneer',
      'chilli-prawns',
      'spicy-mango-chicken',
    ),
  ],
  ['dal', ids('daal-tarka', 'daal-makhani', 'chana-masala', 'chana-gosht')],
  ['dry', ids('jeera-aloo', 'aloo-gobi', 'baingan-bharta', 'aloo-mutter', 'dum-aloo', 'palak-mutter')],
  ['biryani', ids('vegetable-biryani', 'chicken-biryani', 'lamb-biryani', 'prawn-biryani')],
  ['cooling', ids('raita', 'mango-kulfi', 'sweet-lassi', 'salted-lassi', 'mango-shake')],
];

/** Partners by trait. */
export const TRAIT_PAIRINGS: Record<Trait, readonly Pairing[]> = {
  fried: [
    ['indian-dips', 4],
    ['masala-chai-indian-tea', 2],
    ['papadoms', 1],
    ['sweet-lassi', 1],
  ],
  grill: [
    ['raita', 3],
    ['fresh-mixed-salad', 2.5],
    ['indian-dips', 2],
    ['garlic-naan', 2],
    ['salted-lassi', 1],
  ],
  curry: [
    ['garlic-naan', 3],
    ['naan', 2],
    ['basmati-rice', 2],
    ['pulao-rice', 2],
  ],
  rich: [
    ['naan', 2],
    ['butter-naan', 2],
    ['jeera-rice', 2],
    ['peshawari-naan', 1],
    ['garlic-naan', -2],
  ],
  hot: [
    ['raita', 4],
    ['sweet-lassi', 3],
    ['basmati-rice', 2],
    ['mango-kulfi', 2],
  ],
  dal: [
    ['jeera-rice', 3],
    ['tandoori-roti', 3],
    ['garlic-naan', 1],
    ['papadoms', 1],
  ],
  dry: [
    ['tandoori-roti', 3],
    ['mint-parantha', 2],
    ['raita', 2],
    ['daal-tarka', 2],
  ],
  biryani: [
    ['raita', 5],
    ['fresh-mixed-salad', 2],
    ['papadoms', 2],
    ['salted-lassi', 1],
    ['gulab-jamun', 1],
  ],
  cooling: [],
};

/** Extra partners for particular dishes, on top of their traits. */
export const DISH_PAIRINGS: Record<string, readonly Pairing[]> = {
  'vegetable-samosa': [
    ['indian-dips', 1], // tamarind and mint chutney: the classic pair
    ['masala-chai-indian-tea', 1],
  ],
  papadoms: [['indian-dips', 3]],
  'chicken-korma': [['peshawari-naan', 5]],
  'lamb-korma': [['peshawari-naan', 5]],
  'palak-paneer': [['garlic-naan', 2]],
  'palak-chicken': [['garlic-naan', 2]],
  'lamb-saag': [['garlic-naan', 2]],
  'keema-mutter': [['naan', 2], ['tandoori-roti', 1]],
  'keema-aloo': [['naan', 2], ['tandoori-roti', 1]],
  'chana-masala': [['mint-parantha', 1]],
  'tandoori-mix-grill': [['naan', 1]],
  'seekh-kebab': [['indian-dips', 1]],
  'fish-curry': [['basmati-rice', 1]],
  'fish-madras': [['basmati-rice', 1]],
  'gulab-jamun': [['masala-chai-indian-tea', 3]],
  'gajar-ka-halwa': [['masala-chai-indian-tea', 3]],
};

/** Where a dish sits in the meal, and its traits. */
export function profileOf(item: Pick<MenuItem, 'id' | 'category' | 'vegetarian'>): DishProfile {
  const traits = TRAITS.filter(([, members]) => members.has(item.id)).map(([trait]) => trait);
  if (MAIN_CATEGORIES.has(item.category)) {
    traits.push('curry');
  }
  // Drinks have no vegetarian flag; anything unknown with one is food, so a main.
  const slot = traits.includes('biryani')
    ? 'main'
    : (CATEGORY_SLOT[item.category] ?? (item.vegetarian === null ? 'drink' : 'main'));
  return { slot, traits };
}
