import { ChangeDetectionStrategy, Component, computed, DOCUMENT, effect, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { COMPANY } from '../../core/company';
import { I18n } from '../../core/i18n/i18n.service';
import { LanguageService } from '../../core/language.service';
import { Jaali } from '../../shared/ui/jaali/jaali';
import { LanguageSwitch } from '../../shared/ui/language-switch/language-switch';
import { Logo } from '../../shared/ui/logo/logo';
import { LEGAL, LegalDoc, legalLang } from './legal-content';

/**
 * The privacy policy (/privacy) or the order terms (/terms), in the visitor's language.
 * Dressed like the table menu: a night band with the jaali, then numbered sections on
 * cream with a sticky contents list on desktop, and the company's details at the end.
 */
@Component({
  selector: 'app-legal-page',
  imports: [RouterLink, Logo, LanguageSwitch, Jaali],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './legal-page.html',
  styleUrl: './legal-page.scss',
})
export class LegalPage {
  /** Set by the route: which document to show. */
  readonly doc = input.required<LegalDoc>();
  protected readonly language = inject(LanguageService);
  protected readonly t = inject(I18n).t;
  protected readonly company = COMPANY;
  /** 021 211 03 90 → tel:+40212110390 */
  protected readonly tel = `tel:+40${COMPANY.phone.replace(/\D/g, '').slice(1)}`;
  /** The language the document is shown in: the visitor's, or English if it doesn't exist in theirs. */
  protected readonly textLang = computed(() => legalLang(this.language.current()));
  /** Shown in English to a visitor reading another language: the text is marked up as English, left to right. */
  protected readonly inEnglishOnly = computed(() => this.textLang() !== this.language.current());
  protected readonly text = computed(() => LEGAL[this.doc()][this.textLang()]);
  /** The other document, linked at the end. */
  protected readonly other = computed(() => (this.doc() === 'privacy' ? '/terms' : '/privacy'));
  private readonly document = inject(DOCUMENT);

  constructor() {
    effect(() => {
      this.document.title = `${this.text().title} · Haveli`;
    });
  }

  protected number(i: number): string {
    return String(i + 1).padStart(2, '0');
  }

  /** Jump to a section without changing the URL (the page lives in its own tab). */
  protected go(event: Event, i: number): void {
    event.preventDefault();
    this.document.getElementById(`s-${i + 1}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}
