import { TestBed } from '@angular/core/testing';
import { Qty, QtyStep } from './qty';

describe('Qty', () => {
  async function render(qty: number) {
    const fixture = TestBed.createComponent(Qty);
    fixture.componentRef.setInput('name', 'Garlic naan');
    fixture.componentRef.setInput('qty', qty);
    const steps: QtyStep[] = [];
    fixture.componentInstance.step.subscribe((s) => steps.push(s));
    await fixture.whenStable();
    return { fixture, host: fixture.nativeElement as HTMLElement, steps };
  }

  it('is a + button at zero, with the stepper out of reach', async () => {
    const { host, steps } = await render(0);
    const add = host.querySelector<HTMLButtonElement>('.add')!;
    expect(add.getAttribute('aria-label')).toBe('Add Garlic naan');
    expect(host.querySelector('.step')?.hasAttribute('inert')).toBe(true);

    add.click();
    expect(steps.map((s) => s.delta)).toEqual([1]);
    expect(steps[0].source).toBe(add);
  });

  it('becomes a stepper showing the count', async () => {
    const { host, steps } = await render(2);
    expect(host.dataset['qty']).toBe('2');
    expect(host.querySelector('.add')?.getAttribute('tabindex')).toBe('-1');
    expect(host.querySelector('output')?.textContent?.trim()).toBe('2');

    const [less, more] = host.querySelectorAll<HTMLButtonElement>('.step button');
    expect(less.getAttribute('aria-label')).toBe('One less Garlic naan');
    less.click();
    more.click();
    expect(steps.map((s) => s.delta)).toEqual([-1, 1]);
  });
});
