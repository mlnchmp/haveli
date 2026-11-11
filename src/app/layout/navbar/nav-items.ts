/** A page section the navigation can jump to. */
export interface NavItem {
  /** The section element's id. */
  id: string;
  label: string;
}

/** Main sections, in page order. */
export const NAV_ITEMS: readonly NavItem[] = [
  { id: 'menu', label: 'Menu' },
  { id: 'kitchen', label: 'Kitchen' },
  { id: 'gallery', label: 'Gallery' },
  { id: 'find-us', label: 'Find us' },
  { id: 'delivery', label: 'Delivery' },
];

/** The booking section, reached from the nav's call to action. */
export const BOOK_ITEM: NavItem = { id: 'book', label: 'Book a table' };
