import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { ScrollService } from '../../core/scroll.service';
import { ORDER_CONFIG } from '../../order/order.config';
import { AreaChip } from '../../shared/ui/area-chip/area-chip';
import { Button } from '../../shared/ui/button/button';
import { Icon } from '../../shared/ui/icon/icon';
import { Link } from '../../shared/ui/link/link';
import { LngLat } from '../../shared/ui/maplibre/load-maplibre';
import { Reveal } from '../../shared/ui/reveal/reveal.directive';
import { SplitTitle } from '../../shared/ui/split-title/split-title';
import { ZoneArea, ZoneMap } from '../../shared/ui/zone-map/zone-map';
import { I18n } from '../../core/i18n/i18n.service';

/** The kitchen: Strada Episcopul Radu 3 (OpenStreetMap node 2994961690). */
const HAVELI: LngLat = [26.1177603, 44.4450201];

/** Neighbourhoods we name, placed from OpenStreetMap; labels point into the zone. */
const AREAS: readonly ZoneArea[] = [
  { id: 'victoriei', name: 'Victoriei', at: [26.0867, 44.4521], label: 'right' },
  { id: 'stefan', name: 'Ștefan cel Mare', at: [26.1126, 44.4525], label: 'top' },
  { id: 'colentina', name: 'Colentina', at: [26.1423, 44.4677], label: 'left' },
  { id: 'obor', name: 'Obor', at: [26.1243, 44.449], label: 'right' },
  // Along Calea Moșilor, clear of the seal (the restaurant itself is in Moșilor).
  { id: 'mosilor', name: 'Moșilor', at: [26.1105, 44.4395], label: 'left' },
  { id: 'iancului', name: 'Iancului', at: [26.1418, 44.4418], label: 'left' },
  { id: 'muncii', name: 'Piața Muncii', at: [26.1387, 44.4318], label: 'left' },
  { id: 'albaiulia', name: 'Piața Alba Iulia', at: [26.1295, 44.4256], label: 'right' },
  { id: 'bravu', name: 'Mihai Bravu', at: [26.1259, 44.4113], label: 'right' },
  { id: 'unirii', name: 'Unirii', at: [26.1025, 44.428], label: 'right' },
];

/** The free delivery zone: a rounded outline about 850 m around the named areas. */
const ZONE: readonly LngLat[] = [
  [26.076, 44.4521],
  [26.0767, 44.4495],
  [26.0932, 44.4242],
  [26.0956, 44.4221],
  [26.119, 44.4054],
  [26.1222, 44.4041],
  [26.1259, 44.4036],
  [26.1296, 44.4041],
  [26.1328, 44.4054],
  [26.1352, 44.4075],
  [26.1487, 44.4292],
  [26.1523, 44.4405],
  [26.153, 44.4677],
  [26.1523, 44.4703],
  [26.1505, 44.4726],
  [26.1476, 44.4744],
  [26.1442, 44.4753],
  [26.1404, 44.4753],
  [26.083, 44.4593],
  [26.0798, 44.458],
  [26.0774, 44.4559],
  [26.0762, 44.4534],
];

const AREA_URL = 'https://www.openstreetmap.org/#map=14/44.4400/26.1150';

/**
 * Haveli's own pages on the delivery apps, for guests who'd rather order there. Each
 * badge is drawn in the app's colours with its name as text (no logo files: both
 * brands restrict using their logos). With official partner badges, swap them in here.
 */
export const DELIVERY_APPS = [
  { id: 'glovo', name: 'Glovo', url: 'https://glovoapp.com/ro/ro/bucharest/stores/haveli' },
  { id: 'bolt', name: 'Bolt Food', url: 'https://food.bolt.eu/en/325-bucharest/p/137720-haveli/' },
] as const;

/**
 * Delivery: what it costs, when, and where, beside a night map of the free zone.
 * The area chips and the map's dots light each other; pointing at either draws the
 * courier route from the kitchen. Under the actions, Haveli on Glovo and Bolt Food.
 */
@Component({
  selector: 'section[app-delivery]',
  imports: [SplitTitle, Reveal, AreaChip, Button, Link, Icon, ZoneMap],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './delivery.html',
  styleUrl: './delivery.scss',
  host: {
    id: 'delivery',
    'data-theme': 'dark',
    'aria-labelledby': 'delivery-title',
  },
})
export class Delivery {
  protected readonly t = inject(I18n).t;
  protected readonly minimum = inject(ORDER_CONFIG).minimum;
  protected readonly home = HAVELI;
  protected readonly areas = AREAS;
  protected readonly zone = ZONE;
  protected readonly areaUrl = AREA_URL;
  protected readonly apps = DELIVERY_APPS;
  protected readonly hot = signal<string | null>(null);

  private readonly scroll = inject(ScrollService);

  /** Mouse only: touch fires these on tap and they would fight the click. */
  protected enter(event: PointerEvent, id: string): void {
    if (event.pointerType === 'mouse') {
      this.hot.set(id);
    }
  }

  protected leave(event: PointerEvent): void {
    if (event.pointerType === 'mouse') {
      this.hot.set(null);
    }
  }

  protected toMenu(event: Event): void {
    if (this.scroll.scrollTo('menu')) {
      event.preventDefault();
    }
  }
}
