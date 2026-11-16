import {
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { Photo } from '../photo';
import { I18n } from '../../../core/i18n/i18n.service';

/** full: the column's width; in-l / in-r: 74% wide, set to the left or right. */
export type WindowSize = 'full' | 'in-l' | 'in-r';

/**
 * A square "window" onto a photo, with a brass outline offset behind it.
 * When `armed`, it stays shut until `reveal()` is called, then the photo opens
 * from the bottom and settles from a zoom while the outline slides out.
 * On hover (mouse) the photo eases in, the outline locks onto it and its
 * number shows. Pressing it emits `opened`.
 *
 * Unarmed (no JS observer, or reduced motion) it is simply shown.
 */
@Component({
  selector: 'app-gallery-window',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './gallery-window.scss',
  host: {
    '[attr.data-size]': 'size()',
    '[class.is-armed]': 'armed()',
    '[class.is-in]': 'shown()',
    '[style.--d.ms]': 'delay()',
  },
  template: `
    <span class="line" aria-hidden="true"></span>
    <button
      #button
      type="button"
      class="win"
      data-cursor="hide"
      data-open-cursor
      [attr.aria-label]="label()"
      (click)="opened.emit()"
    >
      <img
        [src]="photo().src"
        alt=""
        [attr.width]="photo().width"
        [attr.height]="photo().height"
        loading="lazy"
        decoding="async"
      />
      <span class="no" aria-hidden="true">{{ numberText() }}</span>
    </button>
  `,
})
export class GalleryWindow {
  private readonly t = inject(I18n).t;
  readonly photo = input.required<Photo>();
  /** 1-based position in the gallery. */
  readonly number = input.required<number>();
  readonly size = input<WindowSize>('full');
  readonly armed = input(false);
  readonly opened = output<void>();

  /** The host element, for observing. */
  readonly el = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  /** The pressable photo, used as the lightbox's origin. */
  readonly button = viewChild.required<ElementRef<HTMLButtonElement>>('button');

  protected readonly shown = signal(false);
  protected readonly delay = signal(0);
  protected readonly numberText = computed(() => String(this.number()).padStart(2, '0'));
  protected readonly label = computed(() =>
    this.t().gallery.openPhoto(this.number(), this.photo().alt),
  );

  /** Open the window after `delayMs`. */
  reveal(delayMs = 0): void {
    this.delay.set(delayMs);
    this.shown.set(true);
  }
}
