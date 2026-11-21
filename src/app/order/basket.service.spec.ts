import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ApplicationRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { CATEGORIES_CSV_URL, MENU_CSV_URL } from '../menu/menu.service';
import { BasketService, MAX_QTY, OrderError } from './basket.service';
import { DEFAULT_ORDER_CONFIG, ORDER_CONFIG } from './order.config';

const naan = { id: 'garlic-naan', name: 'Garlic naan', priceRon: 17 };
const tikka = { id: 'chicken-tikka', name: 'Chicken tikka', priceRon: 48 };
const details = {
  name: 'Ana',
  phone: '0721 000 000',
  email: 'ana@example.com',
  address: 'Strada X 1',
  when: '1h' as const,
  notes: '',
};
const check = { lang: 'en' as const, token: 'tok', website: '' };

function setup(endpoint = '/api/order') {
  TestBed.configureTestingModule({
    providers: [
      provideHttpClient(),
      provideHttpClientTesting(),
      { provide: ORDER_CONFIG, useValue: { ...DEFAULT_ORDER_CONFIG, endpoint } },
    ],
  });
  return {
    basket: TestBed.inject(BasketService),
    http: TestBed.inject(HttpTestingController),
  };
}

describe('BasketService', () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    // The visitor accepted remembering things on this device (see ConsentService).
    localStorage.setItem('haveli.consent', 'accepted');
  });

  it('adds, steps and removes dishes and keeps totals', () => {
    const { basket } = setup();
    basket.change(naan, 1);
    basket.change(naan, 1);
    basket.change(tikka, 1);
    expect(basket.qty('garlic-naan')).toBe(2);
    expect(basket.count()).toBe(3);
    expect(basket.total()).toBe(17 * 2 + 48);

    basket.setQty('garlic-naan', 0);
    expect(basket.lines().map((l) => l.id)).toEqual(['chicken-tikka']);
    basket.change(tikka, -1);
    expect(basket.isEmpty()).toBe(true);
  });

  it('caps a dish at the maximum', () => {
    const { basket } = setup();
    basket.setQty('garlic-naan', 99, naan);
    expect(basket.qty('garlic-naan')).toBe(MAX_QTY);
  });

  it('reports what is short of the delivery minimum, and nothing for collection', () => {
    const { basket } = setup();
    basket.change(naan, 1);
    expect(basket.shortfall()).toBe(DEFAULT_ORDER_CONFIG.minimum - 17);
    basket.setMode('collection');
    expect(basket.shortfall()).toBe(0);
  });

  it('remembers the basket across visits', () => {
    const first = setup().basket;
    first.change(tikka, 1);
    first.setMode('collection');
    TestBed.tick();

    TestBed.resetTestingModule();
    const again = setup().basket;
    expect(again.qty('chicken-tikka')).toBe(1);
    expect(again.mode()).toBe('collection');
  });

  it('keeps the basket only for this tab when the visitor refused or has not chosen', () => {
    localStorage.removeItem('haveli.consent');
    const { basket } = setup();
    basket.change(tikka, 1);
    TestBed.tick();
    expect(localStorage.getItem('haveli.basket')).toBeNull();
    expect(sessionStorage.getItem('haveli.basket')).toContain('chicken-tikka');
  });

  it('only records a flight for adds that come from an element', () => {
    const { basket } = setup();
    const button = document.createElement('button');
    basket.change(naan, 1);
    expect(basket.lastAdd()).toBeNull();
    basket.change(naan, 1, button);
    expect(basket.lastAdd()?.seq).toBe(1);
    basket.change(naan, -1, button);
    expect(basket.lastAdd()?.seq).toBe(1);
  });

  it('drops dishes that left the menu and suggests ones not yet in the tiffin', async () => {
    localStorage.setItem(
      'haveli.basket',
      JSON.stringify({ lines: [{ id: 'gone', name: 'Old dish', price: 10, qty: 1 }, { id: 'garlic-naan', name: 'Garlic naan', price: 15, qty: 1 }], mode: 'delivery' }),
    );
    const { basket, http } = setup();
    TestBed.tick();
    http.expectOne(MENU_CSV_URL).flush(`category,item,name,description,price_ron,pieces,weight_g,volume_ml,vegetarian,favourite,available
indian-bread,garlic-naan,Garlic naan,,17.00,,80,,yes,yes,yes
salad-and-yoghurt,raita,Raita,,12.00,,150,,yes,no,yes
desserts,mango-kulfi,Mango kulfi,,20.00,,100,,yes,no,no
`);
    http.expectOne(CATEGORIES_CSV_URL).flush('id,name,description,kind\n');
    await TestBed.inject(ApplicationRef).whenStable();

    expect(basket.lines()).toEqual([{ id: 'garlic-naan', name: 'Garlic naan', price: 17, qty: 1 }]);
    // garlic naan is already in; mango kulfi is unavailable
    expect(basket.suggestions().map((i) => i.id)).toEqual(['raita']);
  });

  it('posts only ids and quantities, and keeps the basket with a reason if it fails', async () => {
    const { basket, http } = setup();
    basket.change(tikka, 2);
    basket.setMode('collection');

    const failing = basket.send(details, check);
    const req = http.expectOne('/api/order');
    expect(req.request.body).toEqual({
      ...details,
      ...check,
      address: '',
      mode: 'collection',
      items: [{ id: 'chicken-tikka', qty: 2 }],
    });
    req.flush({ error: 'rate' }, { status: 429, statusText: 'Too Many Requests' });
    await expect(failing).rejects.toEqual(new OrderError('rate'));
    expect(basket.count()).toBe(2);
  });

  it('empties the tiffin once the worker has the order', async () => {
    const { basket, http } = setup();
    basket.change(tikka, 2);
    const ok = basket.send(details, check);
    const priced = { ref: 'HV-ABCDE', items: [{ id: 'chicken-tikka', name: 'Chicken tikka', price: 48, qty: 2 }], total: 96, emailed: true };
    http.expectOne('/api/order').flush(priced);
    expect(await ok).toEqual({ ...priced, phone: details.phone, email: details.email });
    expect(basket.isEmpty()).toBe(true);
  });

  it('reports an unknown failure as "send"', async () => {
    const { basket, http } = setup();
    basket.change(tikka, 1);
    const failing = basket.send(details, check);
    http.expectOne('/api/order').error(new ProgressEvent('offline'));
    await expect(failing).rejects.toEqual(new OrderError('send'));
  });
});
