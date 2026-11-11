import { MenuItem } from './menu.model';

const REQUIRED_COLUMNS = [
  'category',
  'item',
  'price_ron',
  'pieces',
  'weight_g',
  'volume_ml',
  'available',
] as const;

type Column = (typeof REQUIRED_COLUMNS)[number];

/**
 * Parses the menu CSV into typed items.
 * Columns are matched by header name, so their order in the file doesn't matter.
 * Throws if a required column is missing or a row holds an invalid value.
 */
export function parseMenuCsv(csv: string): MenuItem[] {
  const [header, ...rows] = parseCsvRows(csv);
  if (!header) {
    return [];
  }

  const index = new Map(header.map((name, i) => [name.trim().toLowerCase(), i]));
  const missing = REQUIRED_COLUMNS.filter((column) => !index.has(column));
  if (missing.length > 0) {
    throw new Error(`menu.csv is missing column(s): ${missing.join(', ')}`);
  }

  return rows.map((row, i) => {
    const line = i + 2; // +1 for the header, +1 for 1-based numbering
    const get = (column: Column) => (row[index.get(column)!] ?? '').trim();

    const id = get('item');
    const category = get('category');
    if (!id || !category) {
      throw new Error(`menu.csv line ${line}: "item" and "category" are required`);
    }

    const priceRon = toNumber(get('price_ron'), 'price_ron', line);
    if (priceRon === null) {
      throw new Error(`menu.csv line ${line}: "price_ron" is required`);
    }

    return {
      id,
      category,
      priceRon,
      pieces: toNumber(get('pieces'), 'pieces', line),
      weightG: toNumber(get('weight_g'), 'weight_g', line),
      volumeMl: toNumber(get('volume_ml'), 'volume_ml', line),
      available: toBoolean(get('available')),
    };
  });
}

function toNumber(value: string, column: string, line: number): number | null {
  if (value === '') {
    return null;
  }
  const n = Number(value);
  if (!Number.isFinite(n)) {
    throw new Error(`menu.csv line ${line}: "${column}" is not a number: "${value}"`);
  }
  return n;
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
