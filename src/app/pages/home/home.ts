import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Bands } from '../../sections/bands/bands';
import { FindUs } from '../../sections/find-us/find-us';
import { Gallery } from '../../sections/gallery/gallery';
import { Hero } from '../../sections/hero/hero';
import { Kitchen } from '../../sections/kitchen/kitchen';
import { Menu } from '../../sections/menu/menu';

/** The one-page site, section by section. */
@Component({
  selector: 'app-home',
  imports: [Hero, Bands, Menu, Kitchen, Gallery, FindUs],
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
  `,
})
export class Home {}
