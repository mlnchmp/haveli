import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ApplicationRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { CATEGORIES_CSV_URL, MENU_CSV_URL } from '../menu/menu.service';
import { BasketService, MAX_QTY } from './basket.service';
import { DEFAULT_ORDER_CONFIG, ORDER_CONFIG } from './order.config';

const naan = { id: 'garlic-naan', name: 'Garlic naan', priceRon: 17 };
const tikka = { id: 'chicken-tikka', name: 'Chicken tikka', priceRon: 48 };
const details = { name: 'Ana', phone: '0721 000 000', address: 'Strada X 1', when: 'In 1 hour', notes: '' };

function setup(endpoint = '') {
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
  beforeEach(() => localStorage.clear());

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

  it('accepts an order without an endpoint and empties the tiffin', async () => {
    const { basket } = setup();
    basket.change(tikka, 2);
    const sent = await basket.send(details);
    expect(sent).toEqual({ phone: details.phone, items: [{ id: 'chicken-tikka', name: 'Chicken tikka', price: 48, qty: 2 }], total: 96 });
    expect(basket.isEmpty()).toBe(true);
  });

  it('posts the order to the endpoint and keeps the basket if it fails', async () => {
    const { basket, http } = setup('/api/orders');
    basket.change(tikka, 2);
    basket.setMode('collection');

    const failing = basket.send(details);
    const req = http.expectOne('/api/orders');
    expect(req.request.body).toMatchObject({ mode: 'collection', address: '', total: 96 });
    req.flush('no', { status: 500, statusText: 'Error' });
    await expect(failing).rejects.toBeTruthy();
    expect(basket.count()).toBe(2);

    const ok = basket.send(details);
    http.expectOne('/api/orders').flush({});
    await ok;
    expect(basket.isEmpty()).toBe(true);
  });
});
