import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ApplicationRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MENU_CSV_URL, MenuService } from './menu.service';

const CSV = `category,item,price_ron,pieces,weight_g,volume_ml,available
starters,vegetable-samosa,28.00,2,,,yes
starters,onion-bhaji,28.00,,150,,no
desserts,gulab-jamun,20.00,2,,,yes
`;

describe('MenuService', () => {
  let service: MenuService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(MenuService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  async function respond(body: string | null, status = 200) {
    TestBed.tick();
    const req = http.expectOne(MENU_CSV_URL);
    if (status === 200) {
      req.flush(body);
    } else {
      req.flush(body, { status, statusText: 'Error' });
    }
    await TestBed.inject(ApplicationRef).whenStable();
  }

  it('is empty and loading before the CSV arrives', () => {
    TestBed.tick();
    expect(service.isLoading()).toBe(true);
    expect(service.items()).toEqual([]);
    http.expectOne(MENU_CSV_URL).flush(CSV);
  });

  it('exposes items, categories and lookups once loaded', async () => {
    await respond(CSV);

    expect(service.isLoading()).toBe(false);
    expect(service.items().map((i) => i.id)).toEqual([
      'vegetable-samosa',
      'onion-bhaji',
      'gulab-jamun',
    ]);
    expect(service.availableItems().map((i) => i.id)).toEqual(['vegetable-samosa', 'gulab-jamun']);
    expect(service.categories()).toEqual(['starters', 'desserts']);
    expect(service.itemsInCategory('desserts')().map((i) => i.id)).toEqual(['gulab-jamun']);
    expect(service.itemsInCategory('nope')()).toEqual([]);
    expect(service.item('onion-bhaji')()?.weightG).toBe(150);
    expect(service.item('nope')()).toBeUndefined();
  });

  it('reports an error and stays empty if the request fails', async () => {
    await respond(null, 404);

    expect(service.error()).toBeTruthy();
    expect(service.items()).toEqual([]);
  });
});
