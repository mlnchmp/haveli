import { ChangeDetectionStrategy, Component, DestroyRef, DOCUMENT, inject } from '@angular/core';
import { ANPC_SAL_URL, COMPANY } from '../../core/company';
import { ConsentService } from '../../core/consent.service';
import { FINE_POINTER, matches, REDUCED_MOTION } from '../../core/media';
import { ScrollService } from '../../core/scroll.service';
import { NUTRITION_PDF } from '../../menu/nutrition';
import { Logo } from '../../shared/ui/logo/logo';
import { BOOK_ITEM, NAV_ITEMS } from '../navbar/nav-items';
import { I18n } from '../../core/i18n/i18n.service';

/** Haveli's page on Tripadvisor, where guests can read and leave reviews. */
export const TRIPADVISOR_URL =
  'https://www.tripadvisor.com/Restaurant_Review-g294458-d802184-Reviews-Haveli-Bucharest.html';

/** Largest tilt of the seal toward the pointer, in degrees. */
const TILT = 18;
/** Largest lean of the seal toward the pointer, in px. */
const LEAN = 10;
/** How much the seal lifts while hovered. */
const LIFT = 0.04;
/** How quickly the seal catches up with the pointer, per frame. */
const FOLLOW = 0.1;

/**
 * Site footer: the red seal, visit details, the page's sections and contact links,
 * and a legal line. Four columns on desktop, two on tablet, one on phone.
 * The seal turns to face the mouse while it hovers over it, eased frame by frame.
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
        <div class="seal" (pointermove)="tilt($event)" (pointerleave)="untilt()">
          <app-logo variant="red" alt="Haveli" />
        </div>

        <div class="col">
          <h2 class="head">{{ t().footer.visit }}</h2>
          <ul class="list">
            <li>{{ t().common.address }}</li>
            <li>{{ t().common.hours }}, {{ t().common.hoursTime }}</li>
            <li>
              <a [href]="nutrition" target="_blank" rel="noopener">{{ t().common.nutrition }}</a>
            </li>
          </ul>
        </div>

        <nav class="col" aria-labelledby="footer-page">
          <h2 class="head" id="footer-page">{{ t().footer.page }}</h2>
          <ul class="list">
            @for (item of items; track item.id) {
              <li>
                <a [href]="'#' + item.id" (click)="go($event, item.id)">{{ t().nav[item.id] }}</a>
              </li>
            }
          </ul>
        </nav>

        <div class="col">
          <h2 class="head">{{ t().footer.contact }}</h2>
          <ul class="list">
            <li>
              <a [href]="'#' + book.id" (click)="go($event, book.id)">{{ t().nav.book }}</a>
            </li>
            <li><a href="tel:+40212110390">021 211 03 90</a></li>
            <li><a href="tel:+40721721640">0721 721 640</a></li>
            <li>
              <a class="tripadvisor" [href]="tripadvisor" target="_blank" rel="noopener" [attr.aria-label]="t().footer.tripadvisor">
                <!-- Tripadvisor's owl eyes -->
                <svg class="tripadvisor__eyes" viewBox="0 0 24 16" aria-hidden="true" focusable="false">
                  <circle cx="6.5" cy="9" r="5.2" />
                  <circle cx="17.5" cy="9" r="5.2" />
                  <circle class="pupil" cx="6.5" cy="9" r="2.1" />
                  <circle class="pupil" cx="17.5" cy="9" r="2.1" />
                  <path d="M3 3.6C5.8 1.6 8.9.8 12 .8s6.2.8 9 2.8" />
                </svg>
                Tripadvisor
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div class="legal">
        <p class="company">
          {{ t().footer.rights(year) }} · {{ company.name }} · CUI {{ company.cui }}
          @if (company.registration) {
            · {{ company.registration }}
          }
          · {{ company.office }}
        </p>
        <nav class="legal__links" [attr.aria-label]="t().footer.legal">
          <a href="/privacy" target="_blank" rel="noopener">{{ t().footer.privacy }}</a>
          <a href="/terms" target="_blank" rel="noopener">{{ t().footer.terms }}</a>
          <button type="button" (click)="consent.reopen()">{{ t().consent.settings }}</button>
          <a class="anpc" [href]="anpc" target="_blank" rel="noopener" [attr.aria-label]="t().footer.anpc">
            <span class="anpc__mark">ANPC</span><span>SAL</span>
          </a>
        </nav>
      </div>
    </div>
  `,
})
export class Footer {
  protected readonly t = inject(I18n).t;
  protected readonly items = NAV_ITEMS;
  protected readonly book = BOOK_ITEM;
  protected readonly year = new Date().getFullYear();
  protected readonly nutrition = NUTRITION_PDF;
  protected readonly tripadvisor = TRIPADVISOR_URL;
  protected readonly company = COMPANY;
  protected readonly anpc = ANPC_SAL_URL;
  protected readonly consent = inject(ConsentService);

  private readonly scroll = inject(ScrollService);
  private readonly win = inject(DOCUMENT).defaultView;
  private readonly canTilt = matches(this.win, FINE_POINTER) && !matches(this.win, REDUCED_MOTION);

  /** Where the seal is heading (-1 … 1 from its centre, h = 1 while hovered). */
  private readonly target = { x: 0, y: 0, h: 0 };
  /** Where it is now; eased toward the target each frame. */
  private readonly current = { x: 0, y: 0, h: 0 };
  private frame = 0;
  private sealEl: HTMLElement | null = null;

  constructor() {
    inject(DestroyRef).onDestroy(() => this.win?.cancelAnimationFrame(this.frame));
  }

  /** Turn the seal toward the pointer. */
  protected tilt(event: PointerEvent): void {
    if (!this.canTilt || event.pointerType !== 'mouse') {
      return;
    }
    const seal = event.currentTarget as HTMLElement;
    const r = seal.getBoundingClientRect();
    this.sealEl = seal.querySelector<HTMLElement>('app-logo');
    this.target.x = Math.max(-1, Math.min(1, ((event.clientX - r.left) / r.width) * 2 - 1));
    this.target.y = Math.max(-1, Math.min(1, ((event.clientY - r.top) / r.height) * 2 - 1));
    this.target.h = 1;
    this.run();
  }

  /** Ease back to rest. */
  protected untilt(): void {
    this.target.x = 0;
    this.target.y = 0;
    this.target.h = 0;
    this.run();
  }

  private run(): void {
    if (!this.frame && this.win && this.sealEl) {
      this.frame = this.win.requestAnimationFrame(this.step);
    }
  }

  /** One frame: ease toward the target and write the transform straight to style. */
  private readonly step = (): void => {
    const c = this.current;
    const t = this.target;
    c.x += (t.x - c.x) * FOLLOW;
    c.y += (t.y - c.y) * FOLLOW;
    c.h += (t.h - c.h) * FOLLOW;
    const el = this.sealEl!;
    const settled = Math.abs(t.x - c.x) + Math.abs(t.y - c.y) + Math.abs(t.h - c.h) < 0.002;
    if (settled && t.h === 0) {
      c.x = c.y = c.h = 0;
      el.style.transform = '';
      this.frame = 0;
      return;
    }
    el.style.transform =
      `translate(${(c.x * LEAN).toFixed(2)}px, ${(c.y * LEAN).toFixed(2)}px) ` +
      `rotateX(${(-c.y * TILT).toFixed(2)}deg) rotateY(${(c.x * TILT).toFixed(2)}deg) ` +
      `scale(${(1 + c.h * LIFT).toFixed(4)})`;
    this.frame = settled ? 0 : this.win!.requestAnimationFrame(this.step);
  };

  /** Smooth-scroll to a section; falls back to the plain link if it doesn't exist. */
  protected go(event: Event, id: string): void {
    if (this.scroll.scrollTo(id)) {
      event.preventDefault();
    }
  }
}
