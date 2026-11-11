import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  input,
  signal,
} from '@angular/core';
import { Tone } from '../tone';

/** Opening hours, every day, in Bucharest time (minutes after midnight). */
const OPENS = 12 * 60;
const CLOSES = 23 * 60;

type State = 'open' | 'before' | 'after';

/** Minutes after midnight right now in Bucharest, regardless of the visitor's time zone. */
function bucharestMinutes(now = new Date()): number {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Europe/Bucharest',
      hour: 'numeric',
      minute: 'numeric',
      hourCycle: 'h23',
    })
      .formatToParts(now)
      .map((p) => [p.type, p.value]),
  );
  return Number(parts['hour']) * 60 + Number(parts['minute']);
}

/**
 * Live opening status: a green dot that pings while open (crimson when closed)
 * and a short message. Checks the time once a minute.
 */
@Component({
  selector: 'app-open-status',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './open-status.scss',
  host: {
    '[attr.data-state]': 'state() === "open" ? "open" : "closed"',
    '[attr.data-tone]': 'tone()',
  },
  template: `<span class="dot" aria-hidden="true"></span><span>{{ message() }}</span>`,
})
export class OpenStatus {
  readonly tone = input<Tone>('dark');

  private readonly minutes = signal(this.read());

  protected readonly state = computed<State>(() => {
    const m = this.minutes();
    return m >= OPENS && m < CLOSES ? 'open' : m < OPENS ? 'before' : 'after';
  });

  protected readonly message = computed(() => {
    switch (this.state()) {
      case 'open':
        return 'Open now, until 23:00';
      case 'before':
        return 'Opens today at 12:00';
      default:
        return 'Closed now, opens tomorrow at 12:00';
    }
  });

  constructor() {
    const timer = setInterval(() => this.minutes.set(this.read()), 60_000);
    inject(DestroyRef).onDestroy(() => clearInterval(timer));
  }

  private read(): number {
    try {
      return bucharestMinutes();
    } catch {
      return OPENS; // no Intl time zone support: show the friendly default
    }
  }
}
