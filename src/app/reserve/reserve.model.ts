import type { Lang } from '../core/languages';

/** What the guest fills in on the table-request form. */
export interface ReservationDetails {
  name: string;
  phone: string;
  /** Where the confirmation goes. */
  email: string;
  /** "YYYY-MM-DD", Bucharest. */
  date: string;
  /** "19:30", one of `SEATINGS`. */
  time: string;
  guests: number;
  /** Occasion, allergies, high chair… */
  notes: string;
}

/** The JSON posted to the worker's `/api/reservation`. */
export interface ReservationRequest extends ReservationDetails {
  lang: Lang;
  /** Cloudflare Turnstile token proving a person filled in the form. */
  token: string;
  /** Honeypot field, hidden from people: anything in it marks the request as a bot. */
  website: string;
}

/** What the worker answers once the restaurant has the request. */
export interface ReservationResponse {
  /** Short reference, e.g. "HR-7K3QX". */
  ref: string;
  /** False if the restaurant got the request but the guest's confirmation email failed. */
  emailed: boolean;
}

/**
 * Why the worker turned a request down (`{ error }` in the response body). `slot`: the
 * date or time can't be booked (past, closed day, too soon).
 */
export type ReservationErrorCode = 'invalid' | 'verify' | 'rate' | 'slot' | 'send';

export const RESERVATION_ENDPOINT = '/api/reservation';
