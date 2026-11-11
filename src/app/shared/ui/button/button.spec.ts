import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Button } from './button';

@Component({
  imports: [Button],
  template: `<a app-button href="#book" label="Book a table" variant="ghost"></a>`,
})
class Host {}

describe('Button', () => {
  it('keeps the native element, sets the variant and exposes the label once to screen readers', async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const a = fixture.nativeElement.querySelector('a') as HTMLAnchorElement;

    expect(a.getAttribute('href')).toBe('#book');
    expect(a.dataset['variant']).toBe('ghost');
    expect(a.querySelector('.sr-only')?.textContent).toBe('Book a table');
    expect(a.querySelector('.roll')?.getAttribute('aria-hidden')).toBe('true');
    // two rows of rolling letters, one span per character
    expect(a.querySelectorAll('.row')).toHaveLength(2);
    expect(a.querySelectorAll('.row:first-child span')).toHaveLength('Book a table'.length);
  });
});
