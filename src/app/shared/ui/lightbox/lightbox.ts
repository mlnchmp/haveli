import {
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  ElementRef,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { matches, REDUCED_MOTION } from '../../../core/media';
import { Icon } from '../icon/icon';
import { Photo } from '../photo';
import { I18n } from '../../../core/i18n/i18n.service';

const EASE_DRAWER = 'cubic-bezier(.32,.72,0,1)';
const EASE_OUT = 'cubic-bezier(.23,1,.32,1)';
/** Never blow a photo up past this multiple of its own size. */
const MAX_UPSCALE = 2;
/** Horizontal drag, in px, that counts as a swipe. */
const SWIPE = 50;

/**
 * Full-screen photo viewer. `open(i)` grows the photo out of where it sits on the
 * page (FLIP, 620 ms on the drawer curve) and closing shrinks it back, or fades it
 * if that spot has scrolled away. Previous and next slide the photo across;
 * arrow keys and horizontal swipes do the same. Escape or a click outside closes it.
 *
 * `origin` maps a photo's index to the element it opens from.
 */
@Component({
  selector: 'dialog[app-lightbox]',
  imports: [Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './lightbox.scss',
  host: {
    '[attr.aria-label]': 't().gallery.viewer',
    '[class.is-open]': 'shown()',
    '(cancel)': 'onCancel($event)',
    '(click)': 'onClick($event)',
    '(keydown)': 'onKey($event)',
    '(pointerdown)': 'swipeFrom = $event.clientX; swiped = false',
    '(pointerup)': 'onPointerUp($event)',
  },
  template: `
    <div class="frame" #frame><img class="img" #img alt="" /></div>
    <p class="count" aria-live="polite">{{ index() + 1 }} / {{ photos().length }}</p>
    <button type="button" class="btn close" [attr.aria-label]="t().common.close" (click)="close()">
      <app-icon name="close" />
    </button>
    <button type="button" class="btn prev" [attr.aria-label]="t().gallery.previous" (click)="step(-1)">
      <app-icon name="arrow" class="flip" />
    </button>
    <button type="button" class="btn next" [attr.aria-label]="t().gallery.next" (click)="step(1)">
      <app-icon name="arrow" />
    </button>
  `,
})
export class Lightbox {
  protected readonly t = inject(I18n).t;
  readonly photos = input.required<readonly Photo[]>();
  readonly origin = input<(index: number) => HTMLElement | null>(() => null);

  protected readonly index = signal(0);
  protected readonly shown = signal(false);
  protected swipeFrom: number | null = null;
  protected swiped = false;

  private readonly doc = inject(DOCUMENT);
  private readonly dialog = inject<ElementRef<HTMLDialogElement>>(ElementRef).nativeElement;
  private readonly frameRef = viewChild.required<ElementRef<HTMLElement>>('frame');
  private readonly imgRef = viewChild.required<ElementRef<HTMLImageElement>>('img');
  private readonly reduce = matches(this.doc.defaultView, REDUCED_MOTION);
  private busy = false;

  open(i: number): void {
    if (this.busy || this.dialog.open) {
      return;
    }
    const from = this.origin()(i);
    this.setFrame(i, from);
    this.dialog.showModal?.();
    this.doc.documentElement.style.overflow = 'hidden';
    requestAnimationFrame(() => this.shown.set(true));
    if (this.reduce || !from) {
      return;
    }
    // Start the photo where it sat on the page before the first paint.
    this.busy = true;
    const anim = this.flip(from.getBoundingClientRect(), this.frame.getBoundingClientRect(), 620);
    anim.onfinish = () => (this.busy = false);
  }

  close(): void {
    if (this.busy || !this.dialog.open) {
      return;
    }
    this.shown.set(false);
    const done = () => {
      this.dialog.close();
      this.doc.documentElement.style.overflow = '';
      this.img.getAnimations().forEach((a) => a.cancel());
      this.busy = false;
    };
    if (this.reduce) {
      done();
      return;
    }
    this.busy = true;
    const to = this.origin()(this.index())?.getBoundingClientRect();
    const visible = !!to && to.width > 0 && to.bottom > 0 && to.top < innerHeight;
    const anim = visible
      ? this.flip(to, this.frame.getBoundingClientRect(), 480, true)
      : this.img.animate([{ opacity: 1 }, { opacity: 0, transform: 'scale(.94)' }], {
          duration: 240,
          fill: 'forwards',
        });
    anim.onfinish = done;
  }

  async step(dir: 1 | -1): Promise<void> {
    if (this.busy) {
      return;
    }
    this.busy = true;
    const img = this.img;
    // Which way "next" moves on screen: right-to-left in English, the reverse in Arabic and Urdu.
    const side = getComputedStyle(img).direction === 'rtl' ? -dir : dir;
    if (!this.reduce) {
      await img.animate(
        [
          { opacity: 1, transform: 'none' },
          { opacity: 0, transform: `translateX(${-side * 40}px)` },
        ],
        { duration: 180, easing: 'ease-in', fill: 'forwards' },
      ).finished;
    }
    const count = this.photos().length;
    const next = (this.index() + dir + count) % count;
    this.setFrame(next, this.origin()(next));
    img.getAnimations().forEach((a) => a.cancel());
    if (!this.reduce) {
      await img.animate(
        [
          { opacity: 0, transform: `translateX(${side * 40}px)` },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 320, easing: EASE_OUT },
      ).finished;
    }
    this.busy = false;
  }

  protected onCancel(event: Event): void {
    event.preventDefault();
    this.close();
  }

  protected onClick(event: MouseEvent): void {
    // The dialog box itself is transparent: a click that lands on it is outside the photo.
    if (event.target === this.dialog && !this.swiped) {
      this.close();
    }
  }

  protected onKey(event: KeyboardEvent): void {
    if (event.key === 'ArrowRight') {
      this.step(1);
    } else if (event.key === 'ArrowLeft') {
      this.step(-1);
    }
  }

  protected onPointerUp(event: PointerEvent): void {
    const from = this.swipeFrom;
    this.swipeFrom = null;
    if (from !== null && Math.abs(event.clientX - from) > SWIPE) {
      this.swiped = true;
      this.step(event.clientX < from ? 1 : -1);
    }
  }

  private get frame(): HTMLElement {
    return this.frameRef().nativeElement;
  }

  private get img(): HTMLImageElement {
    return this.imgRef().nativeElement;
  }

  /** Size the frame for photo `i` (matching its window's shape) and load it. */
  private setFrame(i: number, from: HTMLElement | null): void {
    const photo = this.photos()[i];
    const ratio =
      from && from.offsetHeight ? from.offsetWidth / from.offsetHeight : photo.width / photo.height;
    const phone = innerWidth < 640;
    const maxW = Math.min(innerWidth * (phone ? 0.92 : 0.8), 1100, photo.width * MAX_UPSCALE);
    const maxH = Math.min(innerHeight * (phone ? 0.7 : 0.84), photo.height * MAX_UPSCALE);
    let w = maxW;
    let h = w / ratio;
    if (h > maxH) {
      h = maxH;
      w = h * ratio;
    }
    this.frame.style.width = `${w}px`;
    this.frame.style.height = `${h}px`;
    this.img.src = photo.src;
    this.img.alt = photo.alt;
    this.index.set(i);
  }

  private flip(from: DOMRect, to: DOMRect, duration: number, reverse = false): Animation {
    const moved = {
      transform: `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${from.width / to.width}, ${from.height / to.height})`,
    };
    const still = { transform: 'none' };
    return this.img.animate(reverse ? [still, moved] : [moved, still], {
      duration,
      easing: EASE_DRAWER,
      fill: 'forwards',
    });
  }
}
