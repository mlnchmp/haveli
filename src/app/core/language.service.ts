import { DOCUMENT, effect, inject, Injectable, signal } from '@angular/core';
import { ConsentService } from './consent.service';

export type Lang = 'en' | 'ro';

const STORAGE_KEY = 'haveli.lang';

/**
 * The visitor's language: `?lang=` in the URL wins, then the remembered pick,
 * then English. Keeps `<html lang>` in sync. Translations themselves come later.
 */
@Injectable({ providedIn: 'root' })
export class LanguageService {
  private readonly doc = inject(DOCUMENT);
  private readonly consent = inject(ConsentService);

  readonly current = signal<Lang>(this.initial());

  constructor() {
    effect(() => {
      const lang = this.current();
      this.doc.documentElement.lang = lang;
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
      if (lang !== 'en' && lang !== 'ro') {
        lang = this.consent.storage()?.getItem(STORAGE_KEY) ?? null;
      }
    } catch {}
    return lang === 'ro' ? 'ro' : 'en';
  }
}
