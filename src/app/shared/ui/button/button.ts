import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DOCUMENT,
  ElementRef,
  inject,
  input,
} from '@angular/core';
import { hasJoinedScript } from '../../../core/languages';
import { FINE_POINTER, matches, REDUCED_MOTION } from '../../../core/media';
import { Icon, IconName } from '../icon/icon';
import { Tiffin } from '../tiffin/tiffin';

/**
 * - crimson: the main action (one per view)
 * - ghost: beside crimson on dark grounds
 * - cream: on crimson or dark cards
 * - line: on cream
 */
export type ButtonVariant = 'crimson' | 'ghost' | 'cream' | 'line';

/**
 * The Haveli button: notched corners, an inset brass frame and a rolling label.
 * On hover (mouse only) a curved fill rises, the letters roll one by one into the
 * second colour, the frame tightens and the arrow swaps. Press scales to .97.
 *
 * Use it on a real `<a>` or `<button>` so semantics stay native:
 * `<a app-button href="#book" label="Book a table"></a>`
 */
@Component({
  selector: 'a[app-button], button[app-button]',
  imports: [Icon, Tiffin],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './button.scss',
  host: {
    '[attr.data-variant]': 'variant()',
    '[attr.data-size]': 'size()',
    '[class.is-magnetic]': 'magnetic()',
    '(pointermove)': 'attract($event)',
    '(pointerleave)': 'release()',
  },
  template: `
    <span class="fill" aria-hidden="true"></span>
    <span class="in">
      <span class="roll" aria-hidden="true">
        @for (row of rows; track row) {
          <span class="row" [attr.dir]="joined() ? null : 'ltr'">
            @for (ch of chars(); track $index) {
              <span [style.--i]="$index">{{ ch }}</span>
            }
          </span>
        }
      </span>
      <span class="sr-only">{{ label() }}</span>
      @if (icon(); as name) {
        <span class="ico" aria-hidden="true">
          @if (name === 'basket') {
            <app-tiffin [tiers]="4" />
            <app-tiffin [tiers]="4" />
          } @else {
            <app-icon [name]="name" />
            <app-icon [name]="name" />
          }
        </span>
      }
    </span>
  `,
})
export class Button {
  readonly label = input.required<string>();
  readonly variant = input<ButtonVariant>('crimson');
  /** "compact" is the 50px nav size; default is 58px. */
  readonly size = input<'default' | 'compact'>('default');
  /** Trailing icon in the brass ring: any design-system icon, the basket tiffin, or null for none. */
  readonly icon = input<IconName | 'basket' | null>('arrow');
  /** Leans toward the pointer (mouse only, off under reduced motion). */
  readonly magnetic = input(false);

  protected readonly rows = [0, 1];
  /**
   * The label in pieces that roll one after another: letters, or whole words for
   * Arabic, Urdu and Hindi, whose letters lose their joined shapes when split.
   * Single letters are laid out as boxes in a row, which would run right to left on an
   * Arabic or Urdu page and spell a Latin label backwards; the row is pinned to LTR then.
   */
  protected readonly joined = computed(() => hasJoinedScript(this.label()));
  protected readonly chars = computed(() => {
    const label = this.label();
    const pieces = this.joined() ? label.split(/(\s+)/).filter(Boolean) : [...label];
    return pieces.map((piece) => (/^\s+$/.test(piece) ? '\u00a0' : piece));
  });

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly win = inject(DOCUMENT).defaultView;
  private readonly canAttract = matches(this.win, FINE_POINTER) && !matches(this.win, REDUCED_MOTION);

  protected attract(event: Event): void {
    const { clientX, clientY } = event as PointerEvent;
    if (!this.magnetic() || !this.canAttract) {
      return;
    }
    const r = this.host.getBoundingClientRect();
    const dx = clientX - (r.left + r.width / 2);
    const dy = clientY - (r.top + r.height / 2);
    // Written straight to style: this runs every pointer move.
    this.host.style.translate = `${dx * 0.14}px ${dy * 0.26}px`;
    this.inner()?.style.setProperty('translate', `${dx * 0.1}px ${dy * 0.12}px`);
  }

  protected release(): void {
    if (!this.magnetic()) {
      return;
    }
    this.host.style.translate = '';
    this.inner()?.style.removeProperty('translate');
  }

  private inner(): HTMLElement | null {
    return this.host.querySelector<HTMLElement>('.in');
  }
}
