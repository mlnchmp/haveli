import { TestBed } from '@angular/core/testing';
import type { MenuItem } from '../../../menu/menu.model';
import { DishRow, formatPrice, servingText } from './dish-row';

const item: MenuItem = {
  id: 'paneer-tikka',
  category: 'starters',
  name: 'Paneer tikka',
  description: 'Cottage cheese from the tandoor',
  priceRon: 45,
  pieces: null,
  weightG: 200,
  volumeMl: null,
  vegetarian: true,
  favourite: true,
  available: true,
};

describe('DishRow', () => {
  it('shows name, marks, price and description with the serving size', async () => {
    const fixture = TestBed.createComponent(DishRow);
    fixture.componentRef.setInput('item', item);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;

    expect(el.querySelector('.name')?.textContent).toContain('Paneer tikka');
    expect(el.querySelector('.price')?.textContent?.replace(/\s+/g, ' ').trim()).toBe('45 lei');
    expect(el.querySelector('.desc')?.textContent).toBe('Cottage cheese from the tandoor · 200 g');
    const marks = [...el.querySelectorAll('app-dish-mark')].map((m) => m.getAttribute('aria-label'));
    expect(marks).toEqual(['Vegetarian', 'House favourite']);
  });

  it('shows no marks for a plain, non-vegetarian dish', async () => {
    const fixture = TestBed.createComponent(DishRow);
    fixture.componentRef.setInput('item', { ...item, vegetarian: false, favourite: false });
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelectorAll('app-dish-mark')).toHaveLength(0);
  });
});

describe('formatting', () => {
  it('drops .00 from whole prices and keeps two decimals otherwise', () => {
    expect(formatPrice(28)).toBe('28');
    expect(formatPrice(12.5)).toBe('12.50');
  });

  it('describes the serving', () => {
    expect(servingText({ pieces: 2, weightG: null, volumeMl: null })).toBe('2 pieces');
    expect(servingText({ pieces: 1, weightG: 150, volumeMl: null })).toBe('1 piece · 150 g');
    expect(servingText({ pieces: null, weightG: null, volumeMl: 330 })).toBe('330 ml');
  });
});
