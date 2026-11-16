/**
 * Order rules shared by the site and the order worker (`worker/`), so both enforce
 * the same limits. Plain TypeScript: no Angular imports, the worker bundles this file.
 */

/** Minimum order for delivery, in lei. 0 for no minimum. */
export const DELIVERY_MINIMUM = 70;

/** Most of one dish a single order can hold. */
export const MAX_QTY = 30;

/** Most different dishes in one order. */
export const MAX_LINES = 40;

/** "When" choices; labels are `basket.whenOptions` in the copy. */
export const WHEN_KEYS = ['asap', '1h', '2h', '19', '20'] as const;
export type WhenKey = (typeof WHEN_KEYS)[number];

/** Field length limits, checked in the form and again on the server. */
export const LIMITS = {
  name: 80,
  phone: 24,
  email: 254,
  address: 200,
  notes: 500,
} as const;

/** A loose but safe email check: one @, a dot in the domain, no spaces or angle brackets. */
export const EMAIL_PATTERN = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[^\s@<>()[\]\\,;:"]{2,}$/;

/** 7 to 15 digits, optionally with +, spaces, dots, dashes and brackets. */
export function isPhone(value: string): boolean {
  const digits = value.replace(/\D/g, '');
  return /^[+\d\s().-]+$/.test(value) && digits.length >= 7 && digits.length <= 15;
}
