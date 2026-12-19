import type { Env } from './env';
import { allowedOrigin } from './security';

/** Largest request body accepted, in bytes. A full tiffin is well under 4 KB. */
const MAX_BODY = 16 * 1024;

export const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  });

/** `{ error }` with a status: the site shows a message per code. */
export const fail = (error: string, status: number) => json({ error }, status);

/**
 * The checks every form post passes first: only the site itself, only JSON, only
 * small bodies. Gives the parsed body, or the response to send back.
 */
export async function readForm(
  request: Request,
  env: Env,
): Promise<{ body: unknown } | { response: Response }> {
  if (!allowedOrigin(request, env)) {
    return { response: fail('invalid', 403) };
  }
  if (!request.headers.get('Content-Type')?.startsWith('application/json')) {
    return { response: fail('invalid', 415) };
  }
  const raw = await request.text();
  if (raw.length > MAX_BODY) {
    return { response: fail('invalid', 413) };
  }
  try {
    return { body: JSON.parse(raw) };
  } catch {
    return { response: fail('invalid', 400) };
  }
}

/** "HV-7K3QX": short, readable over the phone, no 0/O or 1/I to mix up. */
export function makeRef(prefix: 'HV' | 'HR'): string {
  const alphabet = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  const bytes = crypto.getRandomValues(new Uint8Array(5));
  return `${prefix}-${Array.from(bytes, (b) => alphabet[b % alphabet.length]).join('')}`;
}
