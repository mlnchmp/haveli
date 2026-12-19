import type { MenuItem } from '../menu/menu.model';
import { profileOf } from './pairings';
import { recommend } from './recommend';

const dish = (id: string, category: string, vegetarian: boolean | null = true, favourite = false): MenuItem => ({
  id,
  category,
  name: id,
  description: '',
  priceRon: 20,
  pieces: null,
  weightG: null,
  volumeMl: null,
  allergens: [],
  vegetarian,
  favourite,
  available: true,
  translations: {},
});

// A slice of the real menu, in menu order.
const MENU: MenuItem[] = [
  dish('vegetable-samosa', 'starters'),
  dish('papadoms', 'starters'),
  dish('chicken-tikka', 'starters', false),
  dish('fresh-mixed-salad', 'salad-and-yoghurt'),
  dish('raita', 'salad-and-yoghurt'),
  dish('indian-dips', 'salad-and-yoghurt'),
  dish('daal-tarka', 'vegetarian-dishes'),
  dish('paneer-makhani', 'vegetarian-dishes', true, true),
  dish('butter-chicken', 'chicken-dishes', false, true),
  dish('chicken-vindaloo', 'chicken-dishes', false),
  dish('chicken-korma', 'chicken-dishes', false),
  dish('pulao-rice', 'rice'),
  dish('jeera-rice', 'rice'),
  dish('basmati-rice', 'rice'),
  dish('chicken-biryani', 'rice', false, true),
  dish('naan', 'indian-bread'),
  dish('garlic-naan', 'indian-bread', true, true),
  dish('butter-naan', 'indian-bread'),
  dish('peshawari-naan', 'indian-bread'),
  dish('tandoori-roti', 'indian-bread'),
  dish('keema-naan', 'indian-bread', false),
  dish('gulab-jamun', 'desserts'),
  dish('mango-kulfi', 'desserts'),
  dish('gajar-ka-halwa', 'desserts', true, true),
  dish('sweet-lassi', 'indian-drinks', null),
  dish('masala-chai-indian-tea', 'coffee-and-tea', null),
];
const FALLBACK = ['garlic-naan', 'raita', 'mango-kulfi'];

const ids = (basket: string[]) => recommend(basket, MENU, FALLBACK).map((item) => item.id);

describe('profileOf', () => {
  it('places dishes in the meal and tags them', () => {
    const of = (id: string) => profileOf(MENU.find((m) => m.id === id)!);
    expect(of('vegetable-samosa')).toEqual({ slot: 'starter', traits: ['fried'] });
    expect(of('chicken-vindaloo')).toEqual({ slot: 'main', traits: ['hot', 'curry'] });
    expect(of('chicken-biryani')).toEqual({ slot: 'main', traits: ['biryani'] });
    expect(of('raita')).toEqual({ slot: 'side', traits: ['cooling'] });
    expect(of('sweet-lassi')).toEqual({ slot: 'drink', traits: ['cooling'] });
  });
});

describe('recommend', () => {
  it('offers chutneys and chai with a samosa, not raita', () => {
    const picks = ids(['vegetable-samosa']);
    expect(picks.slice(0, 2)).toEqual(['indian-dips', 'masala-chai-indian-tea']);
    expect(picks).not.toContain('raita');
  });

  it('puts raita first with biryani, and no more rice', () => {
    const picks = ids(['chicken-biryani']);
    expect(picks[0]).toBe('raita');
    expect(picks).not.toEqual(expect.arrayContaining(['basmati-rice']));
  });

  it('offers a bread and a rice with a curry that has neither', () => {
    const picks = ids(['daal-tarka']);
    const slots = picks.map((id) => profileOf(MENU.find((m) => m.id === id)!).slot);
    expect(slots).toContain('bread');
    expect(slots).toContain('rice');
  });

  it('cools a hot curry down', () => {
    expect(ids(['chicken-vindaloo', 'garlic-naan', 'basmati-rice'])).toEqual(
      expect.arrayContaining(['raita', 'sweet-lassi']),
    );
  });

  it('pairs rich gravies with plain or peshawari naan, not garlic naan', () => {
    expect(ids(['butter-chicken'])).toContain('naan');
    expect(ids(['butter-chicken'])).not.toContain('garlic-naan');
    expect(ids(['chicken-korma'])[0]).toBe('peshawari-naan');
  });

  it('suggests a main to go with starters or bread', () => {
    expect(ids(['chicken-tikka'])).toEqual(expect.arrayContaining(['raita', 'butter-chicken']));
    expect(ids(['garlic-naan'])[0]).toBe('butter-chicken');
  });

  it('keeps a vegetarian meal vegetarian, and leans that way after a vegetarian starter', () => {
    const veg = recommend(['paneer-makhani', 'vegetable-samosa'], MENU, FALLBACK);
    expect(veg.every((item) => item.vegetarian !== false)).toBe(true);
    expect(ids(['vegetable-samosa'])).toContain('paneer-makhani');
  });

  it('covers different slots and never repeats the basket', () => {
    const basket = ['butter-chicken', 'garlic-naan'];
    const picks = recommend(basket, MENU, FALLBACK);
    expect(picks).toHaveLength(3);
    expect(picks.some((p) => basket.includes(p.id))).toBe(false);
    const slots = picks.map((p) => profileOf(p).slot);
    expect(new Set(slots).size).toBe(3);
  });

  it('steers away from a second dessert', () => {
    expect(ids(['butter-chicken', 'naan', 'gulab-jamun'])).not.toEqual(
      expect.arrayContaining(['gajar-ka-halwa']),
    );
  });

  it('falls back to the configured list for an empty basket', () => {
    expect(ids([])).toEqual(FALLBACK);
  });

  it('ignores dishes no longer on the menu', () => {
    expect(ids(['retired-dish'])).toEqual(FALLBACK);
  });
});
