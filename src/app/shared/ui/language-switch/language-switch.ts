import { ChangeDetectionStrategy, Component, inject, input, output } from '@angular/core';
import type { Lang } from '../../../core/language.service';
import { Tone } from '../tone';
import { I18n } from '../../../core/i18n/i18n.service';

/**
 * RO / EN pill switch. A brass (dark ground) or crimson (cream ground) pill slides
 * under the active language.
 */
@Component({
  selector: 'app-language-switch',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './language-switch.scss',
  host: {
    role: 'group',
    '[attr.aria-label]': 't().navbar.language',
    '[attr.data-tone]': 'tone()',
    '[attr.data-value]': 'value()',
  },
  template: `
    <span class="pill" aria-hidden="true"></span>
    @for (option of options; track option.lang) {
      <button
        type="button"
        [attr.lang]="option.lang"
        [attr.aria-label]="option.name"
        [attr.aria-pressed]="value() === option.lang"
        (click)="choose(option.lang)"
      >
        {{ option.short }}
      </button>
    }
  `,
})
export class LanguageSwitch {
  protected readonly t = inject(I18n).t;
  readonly value = input<Lang>('en');
  readonly tone = input<Tone>('dark');
  readonly valueChange = output<Lang>();

  protected readonly options = [
    { lang: 'ro' as const, short: 'RO', name: 'Română' },
    { lang: 'en' as const, short: 'EN', name: 'English' },
  ];

  protected choose(lang: Lang): void {
    if (lang !== this.value()) {
      this.valueChange.emit(lang);
    }
  }
}
