import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Bands } from '../../sections/bands/bands';
import { Hero } from '../../sections/hero/hero';
import { Menu } from '../../sections/menu/menu';

/** The one-page site, section by section. */
@Component({
  selector: 'app-home',
  imports: [Hero, Bands, Menu],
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
  `,
})
export class Home {}
