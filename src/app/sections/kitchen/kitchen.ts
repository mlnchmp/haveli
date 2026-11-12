import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  effect,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { matches, REDUCED_MOTION } from '../../core/media';
import { ScrollService } from '../../core/scroll.service';
import { Jaali } from '../../shared/ui/jaali/jaali';
import { SplitTitle } from '../../shared/ui/split-title/split-title';
import { StoryStep } from '../../shared/ui/story-step/story-step';
import { Tandoor } from '../../shared/ui/tandoor/tandoor';

interface Step {
  title: string;
  text: string;
}

const STEPS: readonly Step[] = [
  {
    title: 'Marinated in yoghurt and spice',
    text: 'Chicken, lamb and paneer rest in yoghurt, ginger, garlic and ground spice before they meet the fire.',
  },
  {
    title: 'Into the clay tandoor',
    text: 'Skewers drop into the heat, and naan is slapped onto the clay walls until it blisters.',
  },
  {
    title: 'Straight to your table',
    text: 'Brushed with butter, finished at the pass and carried out still sizzling.',
  },
];

const FACTS: readonly string[] = [
  'Pakistani-owned',
  'Three Indian chefs',
  'No alcohol served',
  'Delivery and take-away',
];

/**
 * The kitchen story. The section is three screens tall and its content sticks to
 * the viewport while you scroll through it. Scroll progress (0 to 1) is written
 * straight to `--p` on the sticky stage, which turns the burning tandoor, builds
 * the heat and fills the dial; the steps light up one third at a time.
 * Under reduced motion it is a plain section with every step shown.
 */
@Component({
  selector: 'section[app-kitchen]',
  imports: [Jaali, SplitTitle, StoryStep, Tandoor],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './kitchen.html',
  styleUrl: './kitchen.scss',
  host: {
    id: 'kitchen',
    'data-theme': 'dark',
    'aria-labelledby': 'kitchen-title',
  },
})
export class Kitchen {
  protected readonly steps = STEPS;
  protected readonly facts = FACTS;
  /** Index of the lit step, or null when every step is shown (reduced motion). */
  protected readonly active = signal<number | null>(null);

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly stage = viewChild.required<ElementRef<HTMLElement>>('stage');
  private readonly scroll = inject(ScrollService);
  private readonly win = inject(DOCUMENT).defaultView;
  private readonly motion = signal(false);

  constructor() {
    afterNextRender(() => {
      if (this.win && !matches(this.win, REDUCED_MOTION)) {
        this.active.set(0);
        this.motion.set(true);
      }
    });

    effect(() => {
      this.scroll.y();
      if (!this.motion() || !this.win) {
        return;
      }
      const r = this.host.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - this.win.innerHeight)));
      this.stage().nativeElement.style.setProperty('--p', p.toFixed(3));
      this.active.set(p < 0.34 ? 0 : p < 0.67 ? 1 : 2);
    });
  }

  protected isActive(i: number): boolean {
    const active = this.active();
    return active === null || active === i;
  }
}
