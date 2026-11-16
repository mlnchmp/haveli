import type { Env } from '../env';
import { LOGO_CID } from './layout';
import type { RenderedEmail } from './order-email';

/** The seal as a PNG (email clients don't show SVG), from the site's own assets. */
const LOGO_PATH = '/assets/email/haveli-seal.png';

let logo: Promise<string | null> | null = null;

/** Base64 of the logo, read once per worker instance. */
function logoBase64(env: Env, request: Request): Promise<string | null> {
  logo ??= env.ASSETS.fetch(new URL(LOGO_PATH, request.url))
    .then(async (res) => {
      if (!res.ok) {
        return null;
      }
      const bytes = new Uint8Array(await res.arrayBuffer());
      let binary = '';
      for (let i = 0; i < bytes.length; i += 0x8000) {
        binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
      }
      return btoa(binary);
    })
    .catch(() => null);
  return logo;
}

/**
 * Sends one email through Resend. The logo is attached inline (cid:) so it shows
 * without loading anything from the web. `key` makes retries safe: Resend sends an
 * email at most once per idempotency key.
 */
export async function sendEmail(
  env: Env,
  request: Request,
  mail: RenderedEmail & { to: string; replyTo?: string; key: string },
): Promise<void> {
  const content = await logoBase64(env, request);
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${env.RESEND_API_KEY}`,
      'Content-Type': 'application/json',
      'Idempotency-Key': mail.key,
    },
    body: JSON.stringify({
      from: env.ORDER_FROM,
      to: [mail.to],
      subject: mail.subject,
      html: mail.html,
      text: mail.text,
      ...(mail.replyTo ? { reply_to: mail.replyTo } : {}),
      ...(content
        ? {
            attachments: [
              { filename: 'haveli.png', content, content_type: 'image/png', content_id: LOGO_CID },
            ],
          }
        : {}),
    }),
  });
  if (!res.ok) {
    // Log the provider's reason (never the guest's details) for `wrangler tail`.
    throw new Error(`Resend ${res.status}: ${(await res.text()).slice(0, 300)}`);
  }
}
