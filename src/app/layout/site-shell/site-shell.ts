import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { PageReveal } from '../../core/page-reveal.service';
import { Intro, shouldPlayIntro } from '../../intro/intro';
import { BasketService } from '../../order/basket.service';
import { Home } from '../../pages/home/home';
import { ActionBar } from '../action-bar/action-bar';
import { BasketDrawer } from '../basket-drawer/basket-drawer';
import { BasketFab } from '../basket-fab/basket-fab';
import { CursorFollower } from '../cursor-follower/cursor-follower';
import { FlyLayer } from '../fly-layer/fly-layer';
import { Footer } from '../footer/footer';
import { Navbar } from '../navbar/navbar';
import { ScrollProgress } from '../scroll-progress/scroll-progress';

/**
 * The full website: gate intro, nav, the one-page home, footer, and the ordering
 * chrome (basket, drawer, action bar). Lazy-loaded, so pages without it (the QR
 * table menu at /menu) don't download any of this.
 */
@Component({
  selector: 'app-site-shell',
  imports: [
    Intro,
    Navbar,
    ScrollProgress,
    CursorFollower,
    BasketFab,
    ActionBar,
    BasketDrawer,
    FlyLayer,
    Footer,
    Home,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: `
    :host {
      display: block;
    }
  `,
  templateUrl: './site-shell.html',
})
export class SiteShell {
  protected readonly pageReveal = inject(PageReveal);
  protected readonly basket = inject(BasketService);
  protected readonly showIntro = signal(shouldPlayIntro());

  constructor() {
    if (!this.showIntro()) {
      this.pageReveal.start();
    }
  }
}
