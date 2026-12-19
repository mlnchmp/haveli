import {
  afterRenderEffect,
  ChangeDetectionStrategy,
  Component,
  computed,
  DOCUMENT,
  ElementRef,
  inject,
  input,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { hasJoinedScript } from '../../../core/languages';
import { Icon } from '../icon/icon';

let nextId = 0;

/**
 * Round crimson seal with text running around it and a brass star in the middle.
 * The ring turns slowly; the star spins on hover. With `reveal`, it spins in
 * once it turns true. Decorative: hidden from assistive tech.
 */
@Component({
  selector: 'app-badge',
  imports: [Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './badge.scss',
  host: {
    'aria-hidden': 'true',
    '[attr.data-reveal]': 'reveal()',
  },
  template: `
    <svg class="ring" viewBox="0 0 200 200">
      <defs>
        <path
          [attr.id]="pathId"
          d="M100,100 m-72,0 a72,72 0 1,1 144,0 a72,72 0 1,1 -144,0"
        />
      </defs>
      <circle cx="100" cy="100" r="99" />
      <text [style.font-size.px]="joined() ? 17 * fit().scale : null">
        <textPath #path [attr.href]="'#' + pathId" [attr.textLength]="joined() ? null : RING">{{ ringText() }}</textPath>
      </text>
    </svg>
    <app-icon class="star" name="star" />
  `,
})
export class Badge {
  readonly text = input('Fresh from the tandoor ✦ Haveli Bucharest ✦');
  /** undefined: no entrance; false: waiting; true: spun in. */
  readonly reveal = input<boolean | undefined>(undefined);

  protected readonly pathId = `badge-path-${nextId++}`;
  /** The ring's length in the SVG's units (2π × 72, less a hair so the ends don't touch). */
  protected readonly RING = 448;

  /**
   * Latin text is stretched to fill the ring by widening the gaps between letters
   * (`textLength`). That would pull apart letters that join (Arabic, Urdu) or hang from
   * one top line (Hindi), so for those the text keeps its shape: it's repeated as many
   * times as fit and its size nudged so the copies close the circle.
   */
  protected readonly joined = computed(() => hasJoinedScript(this.text()));
  protected readonly fit = signal({ copies: 1, scale: 1 });
  protected readonly ringText = computed(() =>
    this.joined() ? Array(this.fit().copies).fill(this.text().trim()).join(' ') + ' ' : this.text(),
  );

  private readonly path = viewChild.required<ElementRef<SVGTextPathElement>>('path');

  constructor() {
    const doc = inject(DOCUMENT);
    afterRenderEffect(() => {
      if (!this.joined()) {
        return;
      }
      this.text();
      const { copies, scale } = untracked(this.fit);
      // Measure once the script's font is in: fallback glyphs have other widths.
      doc.fonts.ready.then(() => {
        const measured = this.path().nativeElement.getComputedTextLength();
        if (!measured) {
          return;
        }
        const one = measured / copies / scale;
        const next = Math.max(1, Math.round(this.RING / one));
        const nextScale = this.RING / (next * one);
        if (next !== copies || Math.abs(nextScale - scale) > 0.01) {
          this.fit.set({ copies: next, scale: nextScale });
        }
      });
    });
  }
}
