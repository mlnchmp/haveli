import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ApplicationRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { CATEGORIES_CSV_URL, MENU_CSV_URL, MenuService } from './menu.service';

const MENU = `category,item,name,description,price_ron,pieces,weight_g,volume_ml,vegetarian,favourite,available
starters,vegetable-samosa,Vegetable samosa,,28.00,2,,,yes,no,yes
starters,onion-bhaji,Onion bhaji,,28.00,,150,,yes,no,no
desserts,gulab-jamun,Gulab jamun,,20.00,2,,,yes,yes,yes
specials,chef-special,,,60,,,,no,no,yes
`;
const CATEGORIES = `id,name,description,kind
desserts,Dessert,Three classics.,food
starters,Starters,To start.,food
empty,Nothing here,,food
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

  async function respond(menu: string | null, categories: string | null = CATEGORIES, status = 200) {
    TestBed.tick();
    const menuReq = http.expectOne(MENU_CSV_URL);
    if (status === 200) {
      menuReq.flush(menu);
    } else {
      menuReq.flush(menu, { status, statusText: 'Error' });
    }
    http.expectOne(CATEGORIES_CSV_URL).flush(categories);
    await TestBed.inject(ApplicationRef).whenStable();
  }

  it('is empty and loading before the CSV arrives', async () => {
    TestBed.tick();
    expect(service.isLoading()).toBe(true);
    expect(service.items()).toEqual([]);
    expect(service.sections()).toEqual([]);
    http.expectOne(MENU_CSV_URL).flush(MENU);
    http.expectOne(CATEGORIES_CSV_URL).flush(CATEGORIES);
  });

  it('exposes items, categories and lookups once loaded', async () => {
    await respond(MENU);

    expect(service.isLoading()).toBe(false);
    expect(service.items().map((i) => i.id)).toEqual([
      'vegetable-samosa',
      'onion-bhaji',
      'gulab-jamun',
      'chef-special',
    ]);
    expect(service.availableItems().map((i) => i.id)).not.toContain('onion-bhaji');
    expect(service.categories()).toEqual(['starters', 'desserts', 'specials']);
    expect(service.item('gulab-jamun')()?.favourite).toBe(true);
    expect(service.item('nope')()).toBeUndefined();
  });

  it('builds sections in categories.csv order, with available items only', async () => {
    await respond(MENU);

    const sections = service.sections();
    // empty categories are dropped; categories missing from categories.csv come last
    expect(sections.map((s) => s.id)).toEqual(['desserts', 'starters', 'specials']);
    expect(sections[0]).toMatchObject({ name: 'Dessert', description: 'Three classics.' });
    expect(sections[1].items.map((i) => i.id)).toEqual(['vegetable-samosa']);
    expect(sections[2]).toMatchObject({ name: 'Specials', kind: 'food' });
    expect(sections[2].items[0].name).toBe('Chef special');
  });

  it('reports an error and stays empty if the menu fails to load', async () => {
    await respond(null, CATEGORIES, 404);

    expect(service.error()).toBeTruthy();
    expect(service.items()).toEqual([]);
    expect(service.sections()).toEqual([]);
  });
});
