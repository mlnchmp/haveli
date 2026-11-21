import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ConsentService } from './core/consent.service';
import { ConsentBanner } from './layout/consent-banner/consent-banner';

/** The router, plus the storage-consent banner on every page (see `app.routes.ts`). */
@Component({
  imports: [RouterOutlet, ConsentBanner],
  selector: 'app-root',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: `
    :host {
      display: block;
    }
  `,
  template: `
    <router-outlet />
    @if (consent.open()) {
      <app-consent-banner />
    }
  `,
})
export class App {
  protected readonly consent = inject(ConsentService);
}
