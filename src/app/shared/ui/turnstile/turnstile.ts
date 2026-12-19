import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  DOCUMENT,
  ElementRef,
  inject,
  input,
  signal,
} from '@angular/core';
import type { Lang } from '../../../core/languages';

interface TurnstileApi {
  render(el: HTMLElement, options: Record<string, unknown>): string;
  reset(id: string): void;
  remove(id: string): void;
}

/** Our languages that the Turnstile widget itself speaks. */
const TURNSTILE_LANGS = new Set<Lang>(['en', 'ro', 'ar']);

const SCRIPT = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
/** How long to wait for a token before telling the guest to try again. */
const WAIT_MS = 10_000;

let loading: Promise<TurnstileApi> | null = null;

/** Loads Cloudflare's Turnstile script once, the first time a widget needs it. */
function loadTurnstile(doc: Document): Promise<TurnstileApi> {
  const win = doc.defaultView as (Window & { turnstile?: TurnstileApi }) | null;
  if (win?.turnstile) {
    return Promise.resolve(win.turnstile);
  }
  loading ??= new Promise<TurnstileApi>((resolve, reject) => {
    const script = doc.createElement('script');
    script.src = SCRIPT;
    script.async = true;
    script.onload = () => (win?.turnstile ? resolve(win.turnstile) : reject(new Error('turnstile')));
    script.onerror = () => {
      loading = null;
      reject(new Error('turnstile'));
    };
    doc.head.appendChild(script);
  });
  return loading;
}

/**
 * Cloudflare Turnstile: proves a person is sending the form, without a puzzle in
 * almost every case (the widget only appears if Cloudflare needs an interaction).
 * The order worker checks the token; each token works once, so call `reset()` after
 * every attempt.
 */
@Component({
  selector: 'app-turnstile',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: `
    :host {
      display: block;
    }
  `,
  template: '',
})
export class Turnstile {
  readonly siteKey = input.required<string>();
  readonly lang = input<Lang>('en');
  /** Which form the token is for; the worker accepts it only for that form. */
  readonly action = input<'order' | 'reservation'>('order');

  /** The current token, or '' while there is none. */
  readonly token = signal('');

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly doc = inject(DOCUMENT);
  private api: TurnstileApi | null = null;
  private widget: string | null = null;
  private waiting: ((token: string) => void)[] = [];

  constructor() {
    afterNextRender(() => {
      loadTurnstile(this.doc)
        .then((api) => {
          this.api = api;
          this.widget = api.render(this.host, {
            sitekey: this.siteKey(),
            action: this.action(),
            // Cloudflare's own list of widget languages; for the rest it follows the browser.
            language: TURNSTILE_LANGS.has(this.lang()) ? this.lang() : 'auto',
            theme: 'light',
            size: 'flexible',
            appearance: 'interaction-only',
            callback: (token: string) => this.set(token),
            'expired-callback': () => this.set(''),
            'error-callback': () => this.set(''),
          });
        })
        .catch(() => this.set(''));
    });
    inject(DestroyRef).onDestroy(() => {
      if (this.api && this.widget) {
        this.api.remove(this.widget);
      }
    });
  }

  /** The token, waiting briefly if the check is still running. '' if none came. */
  getToken(): Promise<string> {
    const token = this.token();
    if (token) {
      return Promise.resolve(token);
    }
    return new Promise((resolve) => {
      const timer = setTimeout(() => {
        this.waiting = this.waiting.filter((w) => w !== done);
        resolve('');
      }, WAIT_MS);
      const done = (value: string) => {
        clearTimeout(timer);
        resolve(value);
      };
      this.waiting.push(done);
    });
  }

  /** A token is good for one order: get a fresh one. */
  reset(): void {
    this.token.set('');
    if (this.api && this.widget) {
      this.api.reset(this.widget);
    }
  }

  private set(token: string): void {
    this.token.set(token);
    if (token) {
      const waiting = this.waiting;
      this.waiting = [];
      waiting.forEach((resolve) => resolve(token));
    }
  }
}
