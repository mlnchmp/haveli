import { TestBed } from '@angular/core/testing';
import { LanguageSwitch } from './language-switch';

describe('LanguageSwitch', () => {
  async function setup() {
    const fixture = TestBed.createComponent(LanguageSwitch);
    const emitted: string[] = [];
    fixture.componentInstance.valueChange.subscribe((lang) => emitted.push(lang));
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const trigger = el.querySelector<HTMLButtonElement>('.trigger')!;
    const options = () => [...el.querySelectorAll<HTMLButtonElement>('[role="menuitemradio"]')];
    return { fixture, el, trigger, options, emitted };
  }

  it('lists every language in its own script and marks the current one', async () => {
    const { options, trigger } = await setup();
    expect(options().map((o) => o.querySelector('.option__name')!.textContent!.trim())).toEqual([
      'English',
      'Română',
      'اردو',
      'हिन्दी',
      'العربية',
    ]);
    expect(options().map((o) => o.getAttribute('aria-checked'))).toEqual(['true', 'false', 'false', 'false', 'false']);
    // Each name is marked with its language (for screen readers and the right glyphs).
    expect(options()[4].querySelector('.option__name')!.getAttribute('lang')).toBe('ar');
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
  });

  it('opens, emits the picked language and closes; picking the current one emits nothing', async () => {
    const { fixture, el, trigger, options, emitted } = await setup();
    trigger.click();
    await fixture.whenStable();
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    expect(el.classList).toContain('is-open');

    options()[0].click(); // English: already current
    trigger.click();
    await fixture.whenStable();
    options()[4].click(); // Arabic
    await fixture.whenStable();

    expect(emitted).toEqual(['ar']);
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
  });

  it('closes on Escape and on a click outside', async () => {
    const { fixture, el, trigger } = await setup();
    trigger.click();
    await fixture.whenStable();
    el.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await fixture.whenStable();
    expect(trigger.getAttribute('aria-expanded')).toBe('false');

    trigger.click();
    await fixture.whenStable();
    document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
    await fixture.whenStable();
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
  });
});
