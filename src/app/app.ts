import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Intro, shouldPlayIntro } from './intro/intro';

@Component({
  imports: [RouterOutlet, Intro],
  selector: 'app-root',
  styleUrl: './app.scss',
  templateUrl: './app.html',
})
export class App {
  protected readonly showIntro = signal(shouldPlayIntro());
}
