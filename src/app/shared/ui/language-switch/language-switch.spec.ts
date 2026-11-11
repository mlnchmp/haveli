import { TestBed } from '@angular/core/testing';
import { LanguageSwitch } from './language-switch';

describe('LanguageSwitch', () => {
  it('marks the current language and emits only when the other one is picked', async () => {
    const fixture = TestBed.createComponent(LanguageSwitch);
    const emitted: string[] = [];
    fixture.componentInstance.valueChange.subscribe((lang) => emitted.push(lang));
    await fixture.whenStable();

    const [ro, en] = fixture.nativeElement.querySelectorAll('button') as NodeListOf<HTMLButtonElement>;
    expect(en.getAttribute('aria-pressed')).toBe('true');
    expect(ro.getAttribute('aria-pressed')).toBe('false');

    en.click();
    ro.click();
    expect(emitted).toEqual(['ro']);
  });
});
