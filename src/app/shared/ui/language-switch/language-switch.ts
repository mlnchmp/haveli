import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DOCUMENT,
  ElementRef,
  inject,
  input,
  output,
  signal,
  viewChild,
  viewChildren,
} from '@angular/core';
import { I18n } from '../../../core/i18n/i18n.service';
import { Lang, LANGS, LANGUAGES } from '../../../core/languages';
import { Tone } from '../tone';

let nextId = 0;

/**
 * The language picker: a pill with a globe and the current language that opens a
 * cream card of every language, each written in itself (and in English beneath, for
 * anyone who can't read it). The card unfolds from the pill and its rows follow one
 * after another; the chevron turns. On a right-to-left page it opens from the other
 * side.
 *
 * A menu button: Enter, Space or ↓ opens it on the current language; ↑ ↓ Home End
 * move; Enter picks; Esc or Tab close. A click outside closes it too.
 */
@Component({
  selector: 'app-language-switch',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './language-switch.scss',
  host: {
    '[attr.data-tone]': 'tone()',
    '[class.is-open]': 'open()',
    '(document:pointerdown)': 'onOutside($event)',
    '(keydown)': 'onKey($event)',
    '(focusout)': 'onFocusOut($event)',
  },
  template: `
    <button
      #trigger
      class="trigger"
      type="button"
      aria-haspopup="menu"
      [attr.aria-expanded]="open()"
      [attr.aria-controls]="menuId"
      [attr.aria-label]="label()"
      (click)="toggle()"
    >
      <svg class="globe" viewBox="0 0 16 16" aria-hidden="true">
        <circle cx="8" cy="8" r="6.25" />
        <path d="M1.75 8h12.5M8 1.75c-1.9 1.75-2.75 3.8-2.75 6.25S6.1 12.5 8 14.25M8 1.75c1.9 1.75 2.75 3.8 2.75 6.25S9.9 12.5 8 14.25" />
      </svg>
      <span class="current" [attr.lang]="value()">{{ info().short }}</span>
      <svg class="chevron" viewBox="0 0 12 8" aria-hidden="true"><path d="M1 1.5l5 5 5-5" /></svg>
    </button>

    <div class="menu" role="menu" [id]="menuId" [attr.aria-label]="t().navbar.language" [attr.inert]="open() ? null : ''">
      @for (lang of langs; track lang; let i = $index) {
        <button
          #item
          class="option"
          type="button"
          role="menuitemradio"
          tabindex="-1"
          [attr.aria-checked]="lang === value()"
          [style.--i]="i"
          (click)="choose(lang)"
        >
          <span class="option__name" [attr.lang]="lang">{{ languages[lang].name }}</span>
          @if (lang !== 'en') {
            <span class="option__english" lang="en">{{ languages[lang].english }}</span>
          }
          <svg class="option__check" viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8.5l3 3 6-7" /></svg>
        </button>
      }
    </div>
  `,
})
export class LanguageSwitch {
  protected readonly t = inject(I18n).t;
  readonly value = input<Lang>('en');
  readonly tone = input<Tone>('dark');
  readonly valueChange = output<Lang>();

  protected readonly langs = LANGS;
  protected readonly languages = LANGUAGES;
  protected readonly menuId = `lang-menu-${nextId++}`;
  protected readonly open = signal(false);
  protected readonly info = computed(() => LANGUAGES[this.value()]);
  /** "Language: English", read on the closed pill. */
  protected readonly label = computed(() => `${this.t().navbar.language}: ${this.info().name}`);

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly doc = inject(DOCUMENT);
  private readonly trigger = viewChild.required<ElementRef<HTMLButtonElement>>('trigger');
  private readonly items = viewChildren<ElementRef<HTMLButtonElement>>('item');

  protected toggle(): void {
    if (this.open()) {
      this.close();
    } else {
      this.show(this.langs.indexOf(this.value()));
    }
  }

  protected choose(lang: Lang): void {
    this.close();
    if (lang !== this.value()) {
      this.valueChange.emit(lang);
    }
  }

  protected onKey(event: KeyboardEvent): void {
    const items = this.items().map((ref) => ref.nativeElement);
    const at = items.indexOf(this.doc.activeElement as HTMLButtonElement);

    if (!this.open()) {
      if (event.target === this.trigger().nativeElement && ['ArrowDown', 'ArrowUp'].includes(event.key)) {
        event.preventDefault();
        this.show(event.key === 'ArrowUp' ? items.length - 1 : this.langs.indexOf(this.value()));
      }
      return;
    }
    const move: Record<string, number> = {
      ArrowDown: (at + 1) % items.length,
      ArrowUp: (at - 1 + items.length) % items.length,
      Home: 0,
      End: items.length - 1,
    };
    if (event.key in move) {
      event.preventDefault();
      items[move[event.key]]?.focus();
    } else if (event.key === 'Escape') {
      event.preventDefault();
      this.close();
    } else if (event.key === 'Tab') {
      this.close(false);
    }
  }

  /** Focus left the picker (e.g. a tap elsewhere on a phone): fold it away. */
  protected onFocusOut(event: FocusEvent): void {
    const next = event.relatedTarget as Node | null;
    if (this.open() && next && !this.host.contains(next)) {
      this.close(false);
    }
  }

  protected onOutside(event: PointerEvent): void {
    if (this.open() && !this.host.contains(event.target as Node)) {
      this.close(false);
    }
  }

  private show(focusAt: number): void {
    this.open.set(true);
    // The menu stops being inert on the next render; focus the row after that.
    requestAnimationFrame(() => this.items()[Math.max(0, focusAt)]?.nativeElement.focus({ preventScroll: true }));
  }

  private close(refocus = true): void {
    this.open.set(false);
    if (refocus) {
      this.trigger().nativeElement.focus({ preventScroll: true });
    }
  }
}
