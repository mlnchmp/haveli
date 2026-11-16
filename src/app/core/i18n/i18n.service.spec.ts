import { DOCUMENT } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { LanguageService } from '../language.service';
import { en } from './en';
import { I18n } from './i18n.service';
import { ro } from './ro';

describe('I18n', () => {
  it('follows the language picker and keeps the page title in step', () => {
    const i18n = TestBed.inject(I18n);
    const language = TestBed.inject(LanguageService);
    const doc = TestBed.inject(DOCUMENT);

    language.set('en');
    TestBed.tick();
    expect(i18n.t().menu.title).toBe(en.menu.title);
    expect(doc.title).toBe(en.meta.title);

    language.set('ro');
    TestBed.tick();
    expect(i18n.t().menu.title).toBe(ro.menu.title);
    expect(doc.title).toBe(ro.meta.title);
    expect(doc.documentElement.lang).toBe('ro');
  });

  it('counts in Romanian, with "de" from twenty up', () => {
    expect(ro.basket.items(1)).toBe('produs');
    expect(ro.basket.items(3)).toBe('produse');
    expect(ro.basket.items(21)).toBe('de produse');
    expect(ro.dish.pieces(2)).toBe('2 bucăți');
    expect(ro.menu.intro(80)).toMatch(/^80 de feluri/);
  });
});
