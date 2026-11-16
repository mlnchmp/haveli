import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Button } from '../../shared/ui/button/button';
import { Link } from '../../shared/ui/link/link';
import { LngLat, LocationMap } from '../../shared/ui/location-map/location-map';
import { OpenStatus } from '../../shared/ui/open-status/open-status';
import { Reveal } from '../../shared/ui/reveal/reveal.directive';
import { SplitTitle } from '../../shared/ui/split-title/split-title';
import { I18n } from '../../core/i18n/i18n.service';

/** Haveli on OpenStreetMap (node 2994961690): Strada Episcopul Radu 3, Sector 2. */
const HAVELI: LngLat = [26.1177603, 44.4450201];

/**
 * Haveli's stretch of Strada Episcopul Radu (from OSM way 23647885): from the
 * corner with Strada Mihai Eminescu to just past the restaurant. Drawn in crimson.
 */
const EPISCOPUL_RADU: readonly LngLat[] = [
  [26.117643, 44.444761],
  [26.117702, 44.44481],
  [26.118253, 44.445274],
  [26.118484, 44.445462],
];

const [LNG, LAT] = HAVELI;
const OSM_URL = `https://www.openstreetmap.org/node/2994961690#map=18/${LAT}/${LNG}`;
/** Haveli's place listing on Google Maps (opens the maps app on phones). */
const GOOGLE_MAPS_URL = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
  'Haveli, Strada Episcopul Radu 3, București',
)}`;
/** Opens the visitor's maps app on phones, Google Maps in the browser elsewhere. */
const DIRECTIONS_URL = `https://www.google.com/maps/dir/?api=1&destination=${LAT},${LNG}`;

/**
 * Where we are: the address set large in crimson, the area, hours with the live
 * open status, phone numbers and directions, beside the live street map.
 */
@Component({
  selector: 'section[app-find-us]',
  imports: [SplitTitle, Reveal, OpenStatus, Link, Button, LocationMap],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './find-us.html',
  styleUrl: './find-us.scss',
  host: {
    id: 'find-us',
    'data-theme': 'light',
    'aria-labelledby': 'find-title',
  },
})
export class FindUs {
  protected readonly t = inject(I18n).t;
  protected readonly at = HAVELI;
  protected readonly street = EPISCOPUL_RADU;
  protected readonly osmUrl = OSM_URL;
  protected readonly googleMapsUrl = GOOGLE_MAPS_URL;
  protected readonly directionsUrl = DIRECTIONS_URL;
}
