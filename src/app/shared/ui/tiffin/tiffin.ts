import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  inject,
  input,
  signal,
  untracked,
} from '@angular/core';

/**
 * The stacked brass tiffin carrier used as the basket icon. Its tiers fill as
 * items are added (1 to 4); when a tier is added the lid hops and the new tier drops in.
 * Takes the colour of the text around it.
 */
@Component({
  selector: 'app-tiffin',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { 'aria-hidden': 'true', '[class.is-hop]': 'hop()' },
  styleUrl: './tiffin.scss',
  template: `
    <svg viewBox="0 0 40 44" focusable="false">
      <g class="handle">
        <path d="M13 9 V5 Q13 2 16 2 H24 Q27 2 27 5 V9" fill="none" stroke="currentColor" stroke-width="2" />
      </g>
      <g class="lid"><rect x="7" y="8" width="26" height="4" rx="2" fill="currentColor" /></g>
      @for (tier of tierRows; track tier.n) {
        <rect
          class="tier"
          [class.is-full]="filled() >= tier.n"
          [class.is-new]="newest() === tier.n"
          x="6"
          [attr.y]="tier.y"
          width="28"
          height="6.5"
          rx="1.6"
          fill="currentColor"
        />
      }
      <path d="M4 16 V39 M36 16 V39" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
    </svg>
  `,
})
export class Tiffin {
  /** Number of filled tiers, 0 to 4 (higher values clamp to 4). */
  readonly tiers = input(0);

  protected readonly tierRows = [
    { n: 4, y: 13 },
    { n: 3, y: 20.5 },
    { n: 2, y: 28 },
    { n: 1, y: 35.5 },
  ];
  protected readonly filled = computed(() => Math.max(0, Math.min(4, Math.round(this.tiers()))));
  protected readonly hop = signal(false);
  protected readonly newest = signal(0);

  constructor() {
    let previous = this.filled();
    let timer: ReturnType<typeof setTimeout> | undefined;
    effect(() => {
      const now = this.filled();
      if (now > previous) {
        untracked(() => {
          this.newest.set(now);
          this.hop.set(false);
          clearTimeout(timer);
          // restart the animation on the next frame
          requestAnimationFrame(() => this.hop.set(true));
          timer = setTimeout(() => this.hop.set(false), 600);
        });
      }
      previous = now;
    });
    inject(DestroyRef).onDestroy(() => clearTimeout(timer));
  }
}
