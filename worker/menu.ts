import { parseMenuCsv } from '../src/app/menu/menu-csv.parser';
import type { MenuItem } from '../src/app/menu/menu.model';
import type { BasketLine } from '../src/app/order/order.model';
import type { Lang } from '../src/app/core/languages';
import type { Env } from './env';

/** The live menu, read from the site's own menu.csv (the same file the site shows). */
async function loadMenu(env: Env, request: Request): Promise<Map<string, MenuItem>> {
  const res = await env.ASSETS.fetch(new URL('/data/menu.csv', request.url));
  if (!res.ok) {
    throw new Error(`menu.csv: ${res.status}`);
  }
  return new Map(parseMenuCsv(await res.text()).map((item) => [item.id, item]));
}

export type Priced = { ok: true; lines: BasketLine[]; total: number } | { ok: false };

/**
 * Prices the order from the menu: the browser only says which dishes and how many.
 * Any dish that isn't on the menu or isn't available turns the whole order down.
 */
export async function price(
  env: Env,
  request: Request,
  items: readonly { id: string; qty: number }[],
  lang: Lang,
): Promise<Priced> {
  const menu = await loadMenu(env, request);
  const lines: BasketLine[] = [];
  for (const { id, qty } of items) {
    const item = menu.get(id);
    if (!item || !item.available) {
      return { ok: false };
    }
    const name = item.translations[lang]?.name || item.name;
    lines.push({ id, name, price: item.priceRon, qty });
  }
  const total = Math.round(lines.reduce((sum, l) => sum + l.price * l.qty, 0) * 100) / 100;
  return { ok: true, lines, total };
}
