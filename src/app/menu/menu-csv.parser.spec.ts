import { nameFromSlug, parseCategoriesCsv, parseMenuCsv } from './menu-csv.parser';

const HEADER =
  'category,item,name,description,price_ron,pieces,weight_g,volume_ml,vegetarian,favourite,available';

describe('parseMenuCsv', () => {
  it('parses rows into typed items, with empty numbers as null', () => {
    const csv =
      `${HEADER}\n` +
      `starters,vegetable-samosa,Vegetable samosa,Flaky pastry,28.00,2,,,yes,no,yes\n` +
      `indian-drinks,sweet-lassi,Sweet lassi,,15.50,,,300,,yes,no\n`;

    expect(parseMenuCsv(csv)).toEqual([
      {
        id: 'vegetable-samosa',
        category: 'starters',
        name: 'Vegetable samosa',
        description: 'Flaky pastry',
        priceRon: 28,
        pieces: 2,
        weightG: null,
        volumeMl: null,
        allergens: [],
        vegetarian: true,
        favourite: false,
        available: true,
        translations: {},
      },
      {
        id: 'sweet-lassi',
        category: 'indian-drinks',
        name: 'Sweet lassi',
        description: '',
        priceRon: 15.5,
        pieces: null,
        weightG: null,
        volumeMl: 300,
        allergens: [],
        vegetarian: null,
        favourite: true,
        available: false,
        translations: {},
      },
    ]);
  });

  it('reads allergens in EU order and rejects unknown codes', () => {
    const [item] = parseMenuCsv('category,item,price_ron,allergens\nbreads,naan,15,"milk gluten, eggs"');
    expect(item.allergens).toEqual(['gluten', 'eggs', 'milk']);
    expect(() => parseMenuCsv('category,item,price_ron,allergens\nbreads,naan,15,dairy')).toThrow(
      'menu.csv line 2: unknown allergen "dairy"',
    );
  });

  it('only needs category, item and price; the rest falls back to defaults', () => {
    const [item] = parseMenuCsv('price_ron,item,category\n10,masala-chai,coffee-and-tea');
    expect(item).toMatchObject({
      id: 'masala-chai',
      name: 'Masala chai',
      description: '',
      vegetarian: null,
      favourite: false,
      available: true,
    });
  });

  it('handles CRLF line endings, blank lines and quoted fields', () => {
    const csv = `${HEADER}\r\n\r\nmains,special,"Chicken, ""special""","Rich, slow",40,,,,no,no,yes\r\n`;
    const items = parseMenuCsv(csv);
    expect(items).toHaveLength(1);
    expect(items[0].name).toBe('Chicken, "special"');
    expect(items[0].description).toBe('Rich, slow');
  });

  it('returns an empty list for an empty file', () => {
    expect(parseMenuCsv('')).toEqual([]);
  });

  it('throws when a required column is missing', () => {
    expect(() => parseMenuCsv('category,item\nstarters,samosa')).toThrow(/missing column.*price_ron/);
  });

  it('throws with the line number on an invalid price', () => {
    expect(() => parseMenuCsv('category,item,price_ron\nstarters,samosa,abc')).toThrow(
      /line 2.*price_ron/,
    );
  });
});

describe('parseCategoriesCsv', () => {
  it('reads categories in file order, defaulting kind to food', () => {
    const csv =
      'id,name,description,kind\nstarters,Starters,"To start, the table.",\nfruit-juices,Fruit juices,,drinks\n';
    expect(parseCategoriesCsv(csv)).toEqual([
      { id: 'starters', name: 'Starters', description: 'To start, the table.', translations: {}, kind: 'food' },
      { id: 'fruit-juices', name: 'Fruit juices', description: '', translations: {}, kind: 'drinks' },
    ]);
  });
});

describe('nameFromSlug', () => {
  it('turns a slug into a sentence-case name', () => {
    expect(nameFromSlug('fresh-lime-soda')).toBe('Fresh lime soda');
  });
});
