import { computed, DOCUMENT, effect, inject, Injectable } from '@angular/core';
import { Lang, LanguageService } from '../language.service';
import { ar } from './ar';
import { en, Messages } from './en';
import { hi } from './hi';
import { ro } from './ro';
import { ur } from './ur';

const MESSAGES: Record<Lang, Messages> = { en, ro, ur, hi, ar };

/**
 * The site's copy in the visitor's language, as a signal. Switching language in the
 * picker swaps the dictionary and every template that reads it updates in place.
 *
 * ```ts
 * protected readonly t = inject(I18n).t;
 * ```
 * ```html
 * <h2>{{ t().menu.title }}</h2>
 * ```
 * Also keeps the page title and meta description in the current language.
 */
@Injectable({ providedIn: 'root' })
export class I18n {
  private readonly language = inject(LanguageService);

  readonly lang = this.language.current;
  readonly t = computed(() => MESSAGES[this.lang()]);

  constructor() {
    const doc = inject(DOCUMENT);
    effect(() => {
      const { title, description } = this.t().meta;
      doc.title = title;
      doc.querySelector('meta[name="description"]')?.setAttribute('content', description);
    });
  }
}
