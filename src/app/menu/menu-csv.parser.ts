import { Lang, LANGS } from '../core/languages';
import { isAllergen, sortAllergens } from './allergens';
import { MenuCategory, MenuItem, Translation } from './menu.model';

/** The languages other than English, which has the plain `name` / `description` columns. */
const TRANSLATED = LANGS.filter((lang) => lang !== 'en');
type TranslationColumn = `name_${Lang}` | `description_${Lang}`;

const MENU_REQUIRED = ['category', 'item', 'price_ron'] as const;
const MENU_OPTIONAL = [
  'name',
  'description',
  'pieces',
  'weight_g',
  'volume_ml',
  'allergens',
  'vegetarian',
  'favourite',
  'available',
] as const;
type MenuColumn = (typeof MENU_REQUIRED)[number] | (typeof MENU_OPTIONAL)[number] | TranslationColumn;

const CATEGORY_REQUIRED = ['id', 'name'] as const;
type CategoryColumn =
  | (typeof CATEGORY_REQUIRED)[number]
  | 'description'
  | TranslationColumn
  | 'kind';

/**
 * The row's text in each language from the `name_<lang>` / `description_<lang>`
 * columns. A language the row has nothing for is left out (English is shown then).
 */
function translations(get: (column: TranslationColumn) => string): Partial<Record<Lang, Translation>> {
  const found: Partial<Record<Lang, Translation>> = {};
  for (const lang of TRANSLATED) {
    const name = get(`name_${lang}`);
    const description = get(`description_${lang}`);
    if (name || description) {
      found[lang] = { name, description };
    }
  }
  return found;
}

/** `chicken-tikka` → `Chicken tikka`. */
export function nameFromSlug(slug: string): string {
  const words = slug.replace(/-/g, ' ').trim();
  return words.charAt(0).toUpperCase() + words.slice(1);
}

/**
 * Parses menu.csv into typed items.
 * Columns are matched by header name, so their order doesn't matter. Only
 * `category`, `item` and `price_ron` are required; missing optional columns
 * fall back to sensible defaults (a name made from the slug, available, not a favourite).
 * Throws with the line number if a row holds an invalid value.
 */
export function parseMenuCsv(csv: string): MenuItem[] {
  return parseTable<MenuColumn, MenuItem>(csv, 'menu.csv', MENU_REQUIRED, (get, line) => {
    const id = get('item');
    const category = get('category');
    if (!id || !category) {
      throw new Error(`menu.csv line ${line}: "item" and "category" are required`);
    }
    const priceRon = toNumber(get('price_ron'), 'price_ron', 'menu.csv', line);
    if (priceRon === null) {
      throw new Error(`menu.csv line ${line}: "price_ron" is required`);
    }
    const vegetarian = get('vegetarian');
    const available = get('available');
    return {
      id,
      category,
      name: get('name') || nameFromSlug(id),
      description: get('description'),
      translations: translations(get),
      priceRon,
      pieces: toNumber(get('pieces'), 'pieces', 'menu.csv', line),
      weightG: toNumber(get('weight_g'), 'weight_g', 'menu.csv', line),
      volumeMl: toNumber(get('volume_ml'), 'volume_ml', 'menu.csv', line),
      allergens: toAllergens(get('allergens'), line),
      vegetarian: vegetarian === '' ? null : toBoolean(vegetarian),
      favourite: toBoolean(get('favourite')),
      available: available === '' ? true : toBoolean(available),
    };
  });
}

/** Parses categories.csv (`id,name,description,name_<lang>,description_<lang>,kind`). Kind defaults to food. */
export function parseCategoriesCsv(csv: string): MenuCategory[] {
  return parseTable<CategoryColumn, MenuCategory>(csv, 'categories.csv', CATEGORY_REQUIRED, (get, line) => {
    const id = get('id');
    if (!id) {
      throw new Error(`categories.csv line ${line}: "id" is required`);
    }
    return {
      id,
      name: get('name') || nameFromSlug(id),
      description: get('description'),
      translations: translations(get),
      kind: get('kind').toLowerCase() === 'drinks' ? 'drinks' : 'food',
    };
  });
}

function parseTable<C extends string, T>(
  csv: string,
  file: string,
  required: readonly C[],
  row: (get: (column: C) => string, line: number) => T,
): T[] {
  const [header, ...rows] = parseCsvRows(csv);
  if (!header) {
    return [];
  }
  const index = new Map(header.map((name, i) => [name.trim().toLowerCase(), i]));
  const missing = required.filter((column) => !index.has(column));
  if (missing.length > 0) {
    throw new Error(`${file} is missing column(s): ${missing.join(', ')}`);
  }
  return rows.map((cells, i) => {
    const get = (column: C) => {
      const at = index.get(column);
      return at === undefined ? '' : (cells[at] ?? '').trim();
    };
    return row(get, i + 2); // +1 for the header, +1 for 1-based numbering
  });
}

function toNumber(value: string, column: string, file: string, line: number): number | null {
  if (value === '') {
    return null;
  }
  const n = Number(value);
  if (!Number.isFinite(n)) {
    throw new Error(`${file} line ${line}: "${column}" is not a number: "${value}"`);
  }
  return n;
}

/** `gluten milk` → ['gluten', 'milk']. Throws with the line number on an unknown code. */
function toAllergens(value: string, line: number) {
  const codes = value.toLowerCase().split(/[\s,;]+/).filter(Boolean);
  const unknown = codes.filter((c) => !isAllergen(c));
  if (unknown.length) {
    throw new Error(`menu.csv line ${line}: unknown allergen "${unknown.join(', ')}"`);
  }
  return sortAllergens(codes.filter(isAllergen));
}

function toBoolean(value: string): boolean {
  return ['yes', 'y', 'true', '1'].includes(value.toLowerCase());
}

/**
 * Splits CSV text into rows of fields (RFC 4180): handles quoted fields with
 * commas, escaped quotes ("") and line breaks, CRLF line endings, and skips blank lines.
 */
function parseCsvRows(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQuotes = false;

  const endRow = () => {
    row.push(field);
    if (row.length > 1 || row[0] !== '') {
      rows.push(row);
    }
    row = [];
    field = '';
  };

  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (inQuotes) {
      if (char === '"' && text[i + 1] === '"') {
        field += '"';
        i++;
      } else if (char === '"') {
        inQuotes = false;
      } else {
        field += char;
      }
    } else if (char === '"') {
      inQuotes = true;
    } else if (char === ',') {
      row.push(field);
      field = '';
    } else if (char === '\n' || char === '\r') {
      if (char === '\r' && text[i + 1] === '\n') {
        i++;
      }
      endRow();
    } else {
      field += char;
    }
  }
  endRow();

  return rows;
}
