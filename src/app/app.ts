import { Component, inject, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { PageReveal } from './core/page-reveal.service';
import { Intro, shouldPlayIntro } from './intro/intro';
import { ActionBar } from './layout/action-bar/action-bar';
import { BasketDrawer } from './layout/basket-drawer/basket-drawer';
import { BasketFab } from './layout/basket-fab/basket-fab';
import { CursorFollower } from './layout/cursor-follower/cursor-follower';
import { FlyLayer } from './layout/fly-layer/fly-layer';
import { Footer } from './layout/footer/footer';
import { Navbar } from './layout/navbar/navbar';
import { ScrollProgress } from './layout/scroll-progress/scroll-progress';
import { BasketService } from './order/basket.service';

@Component({
  imports: [
    RouterOutlet,
    Intro,
    Navbar,
    ScrollProgress,
    CursorFollower,
    BasketFab,
    ActionBar,
    BasketDrawer,
    FlyLayer,
    Footer,
  ],
  selector: 'app-root',
  styleUrl: './app.scss',
  templateUrl: './app.html',
})
export class App {
  protected readonly pageReveal = inject(PageReveal);
  protected readonly basket = inject(BasketService);
  protected readonly showIntro = signal(shouldPlayIntro());

  constructor() {
    if (!this.showIntro()) {
      this.pageReveal.start();
    }
  }
}
