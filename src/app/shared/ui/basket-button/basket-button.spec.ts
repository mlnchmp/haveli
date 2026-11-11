import { TestBed } from '@angular/core/testing';
import { BasketButton } from './basket-button';

describe('BasketButton', () => {
  it('labels the count and shows the badge only when there are items', async () => {
    const fixture = TestBed.createComponent(BasketButton);
    const host = fixture.nativeElement as HTMLElement;
    await fixture.whenStable();
    expect(host.getAttribute('aria-label')).toBe('Your order, 0 items');
    expect(host.dataset['has']).toBe('false');

    fixture.componentRef.setInput('count', 1);
    await fixture.whenStable();
    expect(host.getAttribute('aria-label')).toBe('Your order, 1 item');
    expect(host.dataset['has']).toBe('true');
  });
});
