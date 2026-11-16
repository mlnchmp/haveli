import type { Messages } from '../../core/i18n/en';

/** A section the navigation can jump to; its label is `t().nav[id]`. */
export type NavId = keyof Messages['nav'];

/** A page section the navigation can jump to. */
export interface NavItem {
  /** The section element's id. */
  id: NavId;
}

/** Main sections, in page order. */
export const NAV_ITEMS: readonly NavItem[] = [
  { id: 'menu' },
  { id: 'kitchen' },
  { id: 'gallery' },
  { id: 'find-us' },
  { id: 'delivery' },
];

/** The booking section, reached from the nav's call to action. */
export const BOOK_ITEM: NavItem = { id: 'book' };
