import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Intro, shouldPlayIntro } from './intro/intro';
import { Navbar } from './layout/navbar/navbar';
import { ScrollProgress } from './layout/scroll-progress/scroll-progress';

@Component({
  imports: [RouterOutlet, Intro, Navbar, ScrollProgress],
  selector: 'app-root',
  styleUrl: './app.scss',
  templateUrl: './app.html',
})
export class App {
  protected readonly showIntro = signal(shouldPlayIntro());
}
