import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ConsentService } from '../../core/consent.service';
import { I18n } from '../../core/i18n/i18n.service';

/**
 * Asks whether the site may remember the tiffin and the language on this device
 * between visits. Both buttons carry equal weight, nothing is pre-chosen, and the
 * site works fully either way (see ConsentService). Reopened from the footer.
 */
@Component({
  selector: 'app-consent-banner',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    role: 'region',
    '[attr.aria-label]': 't().consent.title',
  },
  styles: `
    :host {
      position: fixed;
      left: 50%;
      bottom: calc(var(--bar, 0px) + var(--space-16));
      z-index: 45;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--space-12) var(--space-24);
      width: min(760px, calc(100vw - 2 * var(--space-16)));
      padding: var(--space-20) var(--space-24);
      translate: -50% 0;
      border: 1px solid var(--gold-line);
      background: var(--room);
      color: var(--on-dark-2);
      box-shadow: 0 18px 40px rgb(0 0 0 / 0.45);
      font: 400 15px / 1.5 var(--text);
    }
    p {
      flex: 1 1 320px;
      margin: 0;
    }
    strong {
      display: block;
      color: var(--on-dark);
      font-weight: 500;
    }
    a {
      color: var(--gold-hi);
    }
    .actions {
      display: flex;
      gap: var(--space-12);
    }
    button {
      min-width: 110px;
      padding: 12px var(--space-20);
      border: 1px solid var(--gold-line);
      border-radius: var(--radius-xs);
      background: transparent;
      color: var(--on-dark);
      font: 500 15px / 1 var(--text);
      cursor: pointer;
      transition: background-color var(--t-out) var(--ease-ui), border-color var(--t-out) var(--ease-ui);
    }
    button:hover {
      border-color: var(--gold);
      background: rgb(190 156 99 / 0.12);
    }
    button:focus-visible,
    a:focus-visible {
      outline: 2px solid var(--gold);
      outline-offset: 2px;
    }
    @media (max-width: 639px) {
      .actions {
        flex: 1 1 100%;
      }
      button {
        flex: 1;
      }
    }
  `,
  template: `
    <p>
      <strong>{{ t().consent.title }}</strong>
      {{ t().consent.text }}
      <a href="/privacy" target="_blank" rel="noopener">{{ t().consent.more }}</a>
    </p>
    <div class="actions">
      <button type="button" (click)="consent.refuse()">{{ t().consent.refuse }}</button>
      <button type="button" (click)="consent.accept()">{{ t().consent.accept }}</button>
    </div>
  `,
})
export class ConsentBanner {
  protected readonly consent = inject(ConsentService);
  protected readonly t = inject(I18n).t;
}
