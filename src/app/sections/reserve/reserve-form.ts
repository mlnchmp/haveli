import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  Injector,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { I18n } from '../../core/i18n/i18n.service';
import { LANGUAGES } from '../../core/languages';
import { ORDER_CONFIG } from '../../order/order.config';
import { EMAIL_PATTERN, isPhone } from '../../order/order.rules';
import {
  RESERVATION_ENDPOINT,
  ReservationDetails,
  ReservationErrorCode,
  ReservationRequest,
  ReservationResponse,
} from '../../reserve/reserve.model';
import {
  addDays,
  bucharestNow,
  isOpenDay,
  MAX_DAYS_AHEAD,
  MAX_GUESTS,
  parseDate,
  RESERVE_LIMITS,
  seatingsOn,
} from '../../reserve/reserve.rules';
import { Button } from '../../shared/ui/button/button';
import { Field } from '../../shared/ui/field/field';
import { Icon } from '../../shared/ui/icon/icon';
import { Logo } from '../../shared/ui/logo/logo';
import { Turnstile } from '../../shared/ui/turnstile/turnstile';

type Required = 'name' | 'phone' | 'email' | 'date' | 'time';

const ERROR_CODES: readonly ReservationErrorCode[] = ['invalid', 'verify', 'rate', 'slot', 'send'];
/** The time picked by default when the day has it. */
const PREFERRED_TIME = '19:30';

/** The first day from today that's open and still has a seating left. */
function firstBookableDay(now: Date): string {
  let date = bucharestNow(now).date;
  while (!isOpenDay(date) || seatingsOn(date, now).length === 0) {
    date = addDays(date, 1);
  }
  return date;
}

const defaultTime = (times: readonly string[]) =>
  times.includes(PREFERRED_TIME) ? PREFERRED_TIME : (times[0] ?? '');

/**
 * The table-request form: the second way to book, under the ialoc button. A cream
 * sheet that opens inside the reserve card. Date, time and party first, then who to
 * call; the worker (`/api/reservation`) emails the restaurant and the guest. Nothing
 * is booked until the restaurant calls back, and the copy says so.
 */
@Component({
  selector: 'app-reserve-form',
  imports: [Button, Field, Icon, Logo, Turnstile],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './reserve-form.html',
  styleUrl: './reserve-form.scss',
  host: {
    'data-theme': 'light',
    role: 'region',
    'aria-labelledby': 'book-title',
    '[attr.data-view]': 'sent() ? "done" : "form"',
  },
})
export class ReserveForm {
  readonly closed = output<void>();

  private readonly http = inject(HttpClient);
  private readonly i18n = inject(I18n);
  private readonly injector = inject(Injector);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  protected readonly t = this.i18n.t;
  protected readonly lang = this.i18n.lang;
  protected readonly limits = RESERVE_LIMITS;
  private readonly config = inject(ORDER_CONFIG);
  protected readonly phoneNumber = this.config.phone;
  protected readonly siteKey = this.config.turnstileSiteKey;
  protected readonly guestCounts = Array.from({ length: MAX_GUESTS }, (_, i) => i + 1);
  protected readonly maxGuests = MAX_GUESTS;

  /** Fixed when the form opens; good enough for the minutes someone spends on it. */
  private readonly now = new Date();
  protected readonly minDate = bucharestNow(this.now).date;
  protected readonly maxDate = addDays(this.minDate, MAX_DAYS_AHEAD);

  protected readonly details = signal<ReservationDetails>(this.blank());
  protected readonly invalid = signal<ReadonlySet<Required>>(new Set());
  protected readonly error = signal('');
  protected readonly sending = signal(false);
  protected readonly sent = signal<(ReservationResponse & ReservationDetails) | null>(null);

  /** Seatings for the chosen day: none on Mondays or bad dates, later ones today. */
  protected readonly times = computed(() => {
    const date = this.details().date;
    return parseDate(date) && isOpenDay(date) ? seatingsOn(date, this.now) : [];
  });
  /** A note under the date when the day can't be booked. */
  protected readonly dateNote = computed(() => {
    const date = this.details().date;
    const copy = this.t().reserve.form;
    if (!parseDate(date)) {
      return '';
    }
    if (!isOpenDay(date)) {
      return copy.closedDay;
    }
    return this.times().length ? '' : copy.noTimes;
  });
  protected readonly sentSummary = computed(() => {
    const sent = this.sent();
    if (!sent) {
      return '';
    }
    const copy = this.t().reserve.form;
    return copy.summary(this.longDate(sent.date), sent.time, copy.guestsOption(sent.guests));
  });

  private readonly turnstile = viewChild(Turnstile);
  private readonly doneEl = viewChild<ElementRef<HTMLElement>>('done');

  constructor() {
    afterNextRender(() => {
      this.host.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      this.host.querySelector<HTMLInputElement>('#r-date')?.focus({ preventScroll: true });
    });
  }

  protected update(key: keyof ReservationDetails, event: Event): void {
    const raw = (event.target as HTMLInputElement).value;
    this.details.update((d) => {
      const next = { ...d, [key]: key === 'guests' ? Number(raw) : raw };
      // A new day keeps the time if that day has it, otherwise the evening default.
      if (key === 'date') {
        const times = parseDate(raw) && isOpenDay(raw) ? seatingsOn(raw, this.now) : [];
        next.time = times.includes(d.time) ? d.time : defaultTime(times);
      }
      return next;
    });
    const fixed = (Object.keys(this.details()) as (keyof ReservationDetails)[]).filter(
      (k) => this.invalid().has(k as Required) && this.fieldOk(k as Required),
    );
    if (fixed.length) {
      this.invalid.update((set) => new Set([...set].filter((k) => !fixed.includes(k))));
    }
  }

  protected async submit(event: Event): Promise<void> {
    event.preventDefault();
    if (this.sending()) {
      return;
    }
    const copy = this.t().reserve.form;
    const order: Required[] = ['date', 'time', 'name', 'phone', 'email'];
    const bad = order.filter((key) => !this.fieldOk(key));
    // Clear first so a field that is still wrong shakes again.
    this.invalid.set(new Set());
    if (bad.length) {
      requestAnimationFrame(() => this.invalid.set(new Set(bad)));
      this.error.set(copy.missing);
      this.host.querySelector<HTMLElement>(`#r-${bad[0]}`)?.focus();
      return;
    }

    this.error.set('');
    this.sending.set(true);
    const turnstile = this.turnstile();
    const details = { ...this.details(), email: this.details().email.trim() };
    try {
      const token = (await turnstile?.getToken()) ?? '';
      if (!token) {
        throw 'verify';
      }
      const form = event.target as HTMLFormElement;
      const website = (form.elements.namedItem('website') as HTMLInputElement | null)?.value ?? '';
      const request: ReservationRequest = { ...details, lang: this.lang(), token, website };
      const response = await firstValueFrom(
        this.http.post<ReservationResponse>(RESERVATION_ENDPOINT, request),
      );
      this.sent.set({ ...details, ...response });
    } catch (error) {
      const code = this.errorCode(error);
      const errors = copy.errors;
      this.error.set(code === 'send' ? errors.send(this.phoneNumber) : errors[code]);
      if (code === 'slot') {
        this.invalid.set(new Set(['time']));
      }
      return;
    } finally {
      // Each bot-check token works once.
      turnstile?.reset();
      this.sending.set(false);
    }
    afterNextRender(() => this.doneEl()?.nativeElement.focus(), { injector: this.injector });
  }

  /** Back to a blank form for another table. */
  protected another(): void {
    this.sent.set(null);
    this.details.set(this.blank());
    afterNextRender(
      () => this.host.querySelector<HTMLInputElement>('#r-date')?.focus(),
      { injector: this.injector },
    );
  }

  protected close(): void {
    this.closed.emit();
  }

  private fieldOk(key: Required): boolean {
    const d = this.details();
    switch (key) {
      case 'email':
        return EMAIL_PATTERN.test(d.email.trim());
      case 'phone':
        return isPhone(d.phone.trim());
      case 'date':
        return (
          !!parseDate(d.date) &&
          d.date >= this.minDate &&
          d.date <= this.maxDate &&
          this.times().length > 0
        );
      case 'time':
        return this.times().includes(d.time);
      default:
        return d.name.trim().length >= 2;
    }
  }

  private errorCode(error: unknown): ReservationErrorCode {
    const code =
      typeof error === 'string'
        ? error
        : error instanceof HttpErrorResponse
          ? error.error?.error
          : undefined;
    return ERROR_CODES.includes(code) ? code : 'send';
  }

  private longDate(date: string): string {
    return new Intl.DateTimeFormat(LANGUAGES[this.lang()].locale, {
      timeZone: 'UTC',
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    }).format(parseDate(date)!);
  }

  private blank(): ReservationDetails {
    const date = firstBookableDay(this.now);
    return {
      name: '',
      phone: '',
      email: '',
      date,
      time: defaultTime(seatingsOn(date, this.now)),
      guests: 2,
      notes: '',
    };
  }
}
