import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Bands } from '../../sections/bands/bands';
import { Delivery } from '../../sections/delivery/delivery';
import { FindUs } from '../../sections/find-us/find-us';
import { Gallery } from '../../sections/gallery/gallery';
import { Hero } from '../../sections/hero/hero';
import { Kitchen } from '../../sections/kitchen/kitchen';
import { Menu } from '../../sections/menu/menu';
import { Reserve } from '../../sections/reserve/reserve';

/** The one-page site, section by section. */
@Component({
  selector: 'app-home',
  imports: [Hero, Bands, Menu, Kitchen, Gallery, FindUs, Delivery, Reserve],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: `
    :host {
      display: block;
    }
  `,
  template: `
    <section app-hero></section>
    <section app-bands></section>
    <section app-menu></section>
    <section app-kitchen></section>
    <section app-gallery></section>
    <section app-find-us></section>
    <section app-delivery></section>
    <section app-reserve></section>
  `,
})
export class Home {}
