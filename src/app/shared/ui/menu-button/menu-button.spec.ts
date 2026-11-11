import { TestBed } from '@angular/core/testing';
import { MenuButton } from './menu-button';

describe('MenuButton', () => {
  it('reflects the expanded state in its ARIA attributes', async () => {
    const fixture = TestBed.createComponent(MenuButton);
    const host = fixture.nativeElement as HTMLElement;
    await fixture.whenStable();
    expect(host.getAttribute('aria-expanded')).toBe('false');
    expect(host.getAttribute('aria-label')).toBe('Open menu');

    fixture.componentRef.setInput('expanded', true);
    await fixture.whenStable();
    expect(host.getAttribute('aria-expanded')).toBe('true');
    expect(host.getAttribute('aria-label')).toBe('Close menu');
  });
});
