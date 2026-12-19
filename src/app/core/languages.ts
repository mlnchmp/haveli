/**
 * The site's languages, in the order the picker lists them. Plain TypeScript: the
 * worker (`worker/`) bundles this file too.
 *
 * To add a language: add it here, add `src/app/core/i18n/<code>.ts` (same shape as
 * `en.ts`) and register it in `i18n.service.ts`, then add `name_<code>` /
 * `description_<code>` columns to the menu CSVs.
 */
export const LANGS = ['en', 'ro', 'ur', 'hi', 'ar'] as const;

export type Lang = (typeof LANGS)[number];

export interface LanguageInfo {
  /** The language's name in itself, as the picker shows it. */
  name: string;
  /** Its name in English, for screen readers and the picker's second line. */
  english: string;
  /** Short label on the closed picker. */
  short: string;
  /** Writing direction: Urdu and Arabic read right to left. */
  dir: 'ltr' | 'rtl';
  /**
   * Locale for dates and numbers. Arabic asks for Western digits (`nu-latn`) so dates
   * match the prices, times and phone numbers written elsewhere on the page.
   */
  locale: string;
}

export const LANGUAGES: Record<Lang, LanguageInfo> = {
  en: { name: 'English', english: 'English', short: 'EN', dir: 'ltr', locale: 'en-GB' },
  ro: { name: 'Română', english: 'Romanian', short: 'RO', dir: 'ltr', locale: 'ro-RO' },
  ur: { name: 'اردو', english: 'Urdu', short: 'اردو', dir: 'rtl', locale: 'ur-PK-u-nu-latn' },
  hi: { name: 'हिन्दी', english: 'Hindi', short: 'हिं', dir: 'ltr', locale: 'hi-IN-u-nu-latn' },
  ar: { name: 'العربية', english: 'Arabic', short: 'ع', dir: 'rtl', locale: 'ar-u-nu-latn' },
};

export const isLang = (value: unknown): value is Lang => LANGS.includes(value as Lang);

/** Arabic script (Arabic, Urdu) and Devanagari (Hindi). */
const JOINED_SCRIPT = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF\u0900-\u097F\uA8E0-\uA8FF]/;

/**
 * Text whose letters join (Arabic, Urdu) or hang from a shared top line (Devanagari)
 * must never be split into single letters for an animation: each letter would lose
 * its joined shape. Split it into words instead.
 */
export const hasJoinedScript = (text: string) => JOINED_SCRIPT.test(text);
