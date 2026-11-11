import { parseMenuCsv } from './menu-csv.parser';

const HEADER = 'category,item,price_ron,pieces,weight_g,volume_ml,available';

describe('parseMenuCsv', () => {
  it('parses rows into typed items, with empty cells as null', () => {
    const csv = `${HEADER}\nstarters,vegetable-samosa,28.00,2,,,yes\ndrinks,lassi,15.50,,,300,no\n`;

    expect(parseMenuCsv(csv)).toEqual([
      {
        id: 'vegetable-samosa',
        category: 'starters',
        priceRon: 28,
        pieces: 2,
        weightG: null,
        volumeMl: null,
        available: true,
      },
      {
        id: 'lassi',
        category: 'drinks',
        priceRon: 15.5,
        pieces: null,
        weightG: null,
        volumeMl: 300,
        available: false,
      },
    ]);
  });

  it('matches columns by header name, not position', () => {
    const csv = 'available,price_ron,item,category,volume_ml,weight_g,pieces\nyes,10,tea,drinks,,,';
    expect(parseMenuCsv(csv)[0]).toMatchObject({ id: 'tea', category: 'drinks', priceRon: 10 });
  });

  it('handles CRLF line endings, blank lines and quoted fields', () => {
    const csv = `${HEADER}\r\n\r\n"mains","chicken, ""special""",40,,,,yes\r\n`;
    const items = parseMenuCsv(csv);
    expect(items).toHaveLength(1);
    expect(items[0].id).toBe('chicken, "special"');
  });

  it('returns an empty list for an empty file', () => {
    expect(parseMenuCsv('')).toEqual([]);
  });

  it('throws when a column is missing', () => {
    expect(() => parseMenuCsv('category,item\nstarters,samosa')).toThrow(/missing column/);
  });

  it('throws with the line number on an invalid price', () => {
    expect(() => parseMenuCsv(`${HEADER}\nstarters,samosa,abc,,,,yes`)).toThrow(/line 2.*price_ron/);
  });
});
