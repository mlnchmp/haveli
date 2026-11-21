import { DOCUMENT, inject, Injectable, signal } from '@angular/core';

export type Consent = 'accepted' | 'refused';

const CONSENT_KEY = 'haveli.consent';
/** What the site keeps on the device, besides the consent choice itself. */
const REMEMBERED = ['haveli.basket', 'haveli.lang'];

/**
 * The visitor's choice about remembering things on this device (the banner).
 *
 * The site uses no cookies, analytics or ads. The only things it keeps are the
 * tiffin (dishes and quantities, and delivery or collection) and the language.
 * - Accepted: kept in localStorage, so they're still there next visit.
 * - Refused, or not chosen yet: kept in sessionStorage only, gone when the tab closes.
 * Ordering works the same either way. The choice itself is stored so the banner
 * doesn't ask again; the footer's "Cookie settings" reopens it.
 *
 * Personal details typed at checkout (name, phone, email, address) are never stored on
 * the device at all: they're sent with the order and that's it.
 */
@Injectable({ providedIn: 'root' })
export class ConsentService {
  private readonly win = inject(DOCUMENT).defaultView;

  readonly choice = signal<Consent | null>(this.read());
  /** Whether the banner is showing. */
  readonly open = signal(this.choice() === null);

  /** Where remembered things go under the current choice. */
  storage(): Storage | null {
    try {
      return (this.choice() === 'accepted' ? this.win?.localStorage : this.win?.sessionStorage) ?? null;
    } catch {
      return null;
    }
  }

  accept(): void {
    this.decide('accepted');
  }

  refuse(): void {
    this.decide('refused');
  }

  reopen(): void {
    this.open.set(true);
  }

  private decide(choice: Consent): void {
    const before = this.storage();
    this.choice.set(choice);
    const after = this.storage();
    try {
      this.win?.localStorage.setItem(CONSENT_KEY, choice);
      // Move what's already remembered to where it now belongs.
      for (const key of REMEMBERED) {
        const value = before?.getItem(key) ?? after?.getItem(key) ?? null;
        this.win?.localStorage.removeItem(key);
        this.win?.sessionStorage.removeItem(key);
        if (value !== null) {
          after?.setItem(key, value);
        }
      }
    } catch {}
    this.open.set(false);
  }

  private read(): Consent | null {
    try {
      const value = this.win?.localStorage.getItem(CONSENT_KEY);
      return value === 'accepted' || value === 'refused' ? value : null;
    } catch {
      return null;
    }
  }
}
