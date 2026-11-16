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
import { I18n } from '../../../core/i18n/i18n.service';

/** Opening hours in Bucharest time (minutes after midnight), Tuesday to Sunday. */
const OPENS = 12 * 60;
const CLOSES = 23 * 60;
/** Day of the week we're closed (0 = Sunday … 6 = Saturday). */
const CLOSED_DAY = 1; // Monday

type State = 'open' | 'before' | 'after' | 'closed-today';

interface Now {
  /** 0 = Sunday … 6 = Saturday, in Bucharest. */
  day: number;
  /** Minutes after midnight, in Bucharest. */
  minutes: number;
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/** The day and time right now in Bucharest, regardless of the visitor's time zone. */
function bucharestNow(now = new Date()): Now {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Europe/Bucharest',
      weekday: 'short',
      hour: 'numeric',
      minute: 'numeric',
      hourCycle: 'h23',
    })
      .formatToParts(now)
      .map((p) => [p.type, p.value]),
  );
  return {
    day: WEEKDAYS.indexOf(parts['weekday']),
    minutes: Number(parts['hour']) * 60 + Number(parts['minute']),
  };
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
  private readonly t = inject(I18n).t;
  readonly tone = input<Tone>('dark');

  private readonly now = signal(this.read());

  protected readonly state = computed<State>(() => {
    const { day, minutes } = this.now();
    if (day === CLOSED_DAY) {
      return 'closed-today';
    }
    return minutes >= OPENS && minutes < CLOSES ? 'open' : minutes < OPENS ? 'before' : 'after';
  });

  protected readonly message = computed(() => {
    switch (this.state()) {
      case 'open':
        return this.t().status.open;
      case 'before':
        return this.t().status.later;
      case 'closed-today':
        return this.t().status.monday;
      default:
        // After closing; the day after Sunday is our day off.
        return (this.now().day + 1) % 7 === CLOSED_DAY
          ? this.t().status.tuesday
          : this.t().status.tomorrow;
    }
  });

  constructor() {
    const timer = setInterval(() => this.now.set(this.read()), 60_000);
    inject(DestroyRef).onDestroy(() => clearInterval(timer));
  }

  private read(): Now {
    try {
      return bucharestNow();
    } catch {
      return { day: 2, minutes: OPENS }; // no Intl time zone support: show the friendly default
    }
  }
}
