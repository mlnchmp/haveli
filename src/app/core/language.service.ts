import { computed, DOCUMENT, effect, inject, Injectable, signal } from '@angular/core';
import { ConsentService } from './consent.service';
import { isLang, Lang, LANGUAGES } from './languages';

export type { Lang } from './languages';

const STORAGE_KEY = 'haveli.lang';

/**
 * The visitor's language: `?lang=` in the URL wins, then the remembered pick,
 * then English. Keeps `<html lang>` and `<html dir>` in sync: Urdu and Arabic turn
 * the whole page right to left (the styles use logical properties for that).
 */
@Injectable({ providedIn: 'root' })
export class LanguageService {
  private readonly doc = inject(DOCUMENT);
  private readonly consent = inject(ConsentService);

  readonly current = signal<Lang>(this.initial());
  readonly dir = computed(() => LANGUAGES[this.current()].dir);

  constructor() {
    effect(() => {
      const lang = this.current();
      this.doc.documentElement.lang = lang;
      this.doc.documentElement.dir = LANGUAGES[lang].dir;
      try {
        this.consent.storage()?.setItem(STORAGE_KEY, lang);
      } catch {}
    });
  }

  set(lang: Lang): void {
    this.current.set(lang);
  }

  private initial(): Lang {
    const win = this.doc.defaultView;
    let lang: string | null = null;
    try {
      lang = new URLSearchParams(win?.location.search).get('lang');
      if (!isLang(lang)) {
        lang = this.consent.storage()?.getItem(STORAGE_KEY) ?? null;
      }
    } catch {}
    return isLang(lang) ? lang : 'en';
  }
}
