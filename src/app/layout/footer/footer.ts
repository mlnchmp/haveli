import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ScrollService } from '../../core/scroll.service';
import { Logo } from '../../shared/ui/logo/logo';
import { BOOK_ITEM, NAV_ITEMS } from '../navbar/nav-items';

/**
 * Site footer: the red seal, visit details, the page's sections and contact links,
 * and a legal line. Four columns on desktop, two on tablet, one on phone.
 */
@Component({
  selector: 'footer[app-footer]',
  imports: [Logo],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './footer.scss',
  host: { 'data-theme': 'dark' },
  template: `
    <div class="wrap">
      <div class="cols">
        <div class="seal">
          <app-logo variant="red" alt="Haveli" />
        </div>

        <div class="col">
          <h2 class="head">Visit</h2>
          <ul class="list">
            <li>Strada Episcopul Radu 3, Bucharest</li>
            <li>Open daily, 12:00 to 23:00</li>
          </ul>
        </div>

        <nav class="col" aria-labelledby="footer-page">
          <h2 class="head" id="footer-page">On this page</h2>
          <ul class="list">
            @for (item of items; track item.id) {
              <li>
                <a [href]="'#' + item.id" (click)="go($event, item.id)">{{ item.label }}</a>
              </li>
            }
          </ul>
        </nav>

        <div class="col">
          <h2 class="head">Get in touch</h2>
          <ul class="list">
            <li>
              <a [href]="'#' + book.id" (click)="go($event, book.id)">{{ book.label }}</a>
            </li>
            <li><a href="tel:+40212110390">021 211 03 90</a></li>
            <li><a href="tel:+40721721640">0721 721 640</a></li>
          </ul>
        </div>
      </div>

      <div class="legal">
        <p>© {{ year }} Haveli Indian Restaurant</p>
        <p>Strada Episcopul Radu 3 · Bucharest</p>
      </div>
    </div>
  `,
})
export class Footer {
  protected readonly items = NAV_ITEMS;
  protected readonly book = BOOK_ITEM;
  protected readonly year = new Date().getFullYear();

  private readonly scroll = inject(ScrollService);

  /** Smooth-scroll to a section; falls back to the plain link if it doesn't exist. */
  protected go(event: Event, id: string): void {
    if (this.scroll.scrollTo(id)) {
      event.preventDefault();
    }
  }
}
