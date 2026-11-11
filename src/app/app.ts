import { Component, inject, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { PageReveal } from './core/page-reveal.service';
import { Intro, shouldPlayIntro } from './intro/intro';
import { CursorFollower } from './layout/cursor-follower/cursor-follower';
import { Navbar } from './layout/navbar/navbar';
import { ScrollProgress } from './layout/scroll-progress/scroll-progress';

@Component({
  imports: [RouterOutlet, Intro, Navbar, ScrollProgress, CursorFollower],
  selector: 'app-root',
  styleUrl: './app.scss',
  templateUrl: './app.html',
})
export class App {
  protected readonly pageReveal = inject(PageReveal);
  protected readonly showIntro = signal(shouldPlayIntro());

  constructor() {
    if (!this.showIntro()) {
      this.pageReveal.start();
    }
  }
}
