/*
 * Where the contact and job application forms send their answers.
 *
 * Not connected yet: the old site posted to its own backend, which this build does not have. Until an
 * endpoint is set here (IGG's CRM, a form service, or a Next.js route handler that emails the team),
 * a submitted form says plainly that nothing was sent and offers the email address instead, so no
 * enquiry is silently lost.
 */
export const FORM_ENDPOINT = '';

export type FormKind = 'enquiry' | 'application';
export type FormStatus = 'idle' | 'sending' | 'sent' | 'not-connected' | 'failed';

export async function sendForm(kind: FormKind, data: FormData): Promise<Exclude<FormStatus, 'idle' | 'sending'>> {
  // bots fill the hidden field; drop those quietly
  if (data.get('website')) return 'sent';
  if (!FORM_ENDPOINT) return 'not-connected';
  data.set('form', kind);
  try {
    const res = await fetch(FORM_ENDPOINT, { method: 'POST', body: data });
    return res.ok ? 'sent' : 'failed';
  } catch {
    return 'failed';
  }
}
