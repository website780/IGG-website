'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { CONTACT_FORM, INTERESTS, TOPICS } from '@/content/contact';
import { CONTACT } from '@/content/site';
import { sendForm, type FormStatus } from '@/lib/forms';

/*
 * The enquiry form. Other pages can open it with an area already chosen (?interest=cybersecurity) and a
 * message started (?topic=certificates). Until the form is connected (src/lib/forms.ts) a submit says
 * plainly that nothing was sent and hands the visitor an email with their message already in it.
 */
export default function ContactForm() {
  const formRef = useRef<HTMLFormElement>(null);
  const [status, setStatus] = useState<FormStatus>('idle');
  const [mailto, setMailto] = useState(`mailto:${CONTACT.email}`);
  const [name, setName] = useState('');

  // prefill from the link that brought the visitor here
  useEffect(() => {
    const form = formRef.current;
    if (!form) return;
    const q = new URLSearchParams(window.location.search);
    const interest = q.get('interest')?.toLowerCase();
    if (interest) {
      const match = INTERESTS.find((i) => i.slug === interest || i.label.toLowerCase() === interest);
      const input = match && form.querySelector<HTMLInputElement>(`input[name="interest"][value="${match.label}"]`);
      if (input) input.checked = true;
    }
    const topic = q.get('topic');
    const message = form.elements.namedItem('message') as HTMLTextAreaElement | null;
    if (topic && TOPICS[topic] && message && !message.value) message.value = TOPICS[topic];
  }, []);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    setStatus('sending');
    setName(String(data.get('name') || '').split(' ')[0]);
    const result = await sendForm('enquiry', data);
    if (result !== 'sent') {
      // the same answers, ready to send from the visitor's own mail app
      const lines = [
        String(data.get('message') || ''),
        '',
        `${data.get('name') || ''}${data.get('title') ? `, ${data.get('title')}` : ''}`,
        String(data.get('company') || ''),
        String(data.get('phone') || ''),
        data.get('interest') ? `Area of interest: ${data.get('interest')}` : '',
      ].filter((l, i) => i < 2 || l);
      const subject = `Enquiry${data.get('company') ? ` from ${data.get('company')}` : ''}`;
      setMailto(`mailto:${CONTACT.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join('\n'))}`);
    } else {
      form.reset();
    }
    setStatus(result);
  }

  if (status === 'sent') {
    return (
      <div className="cform__done" role="status">
        <h2>Thank you{name ? `, ${name}` : ''}.</h2>
        <p>Your request is with our leadership team. We respond within one business day.</p>
        <button type="button" className="btn btn--outline" onClick={() => setStatus('idle')}>Send another request</button>
      </div>
    );
  }

  return (
    <form ref={formRef} className="form cform" onSubmit={onSubmit} aria-labelledby="cform-title">
      <h2 className="cform__title field--full" id="cform-title">{CONTACT_FORM.title}</h2>

      <div className="field">
        <label htmlFor="cf-name">Full name</label>
        <input className="input" id="cf-name" name="name" autoComplete="name" required />
      </div>
      <div className="field">
        <label htmlFor="cf-email">Work email</label>
        <input className="input" id="cf-email" name="email" type="email" autoComplete="email" required />
      </div>
      <div className="field">
        <label htmlFor="cf-company">Company <span className="field__opt">(optional)</span></label>
        <input className="input" id="cf-company" name="company" autoComplete="organization" />
      </div>
      <div className="field">
        <label htmlFor="cf-phone">Phone <span className="field__opt">(optional)</span></label>
        <input className="input" id="cf-phone" name="phone" type="tel" autoComplete="tel" />
      </div>
      <div className="field field--full">
        <label htmlFor="cf-title">Job title <span className="field__opt">(optional)</span></label>
        <input className="input" id="cf-title" name="title" autoComplete="organization-title" />
      </div>

      <fieldset className="field field--full">
        <legend>Area of interest</legend>
        <div className="choices">
          {INTERESTS.map((i) => (
            <label key={i.slug} className="choice">
              <input type="radio" name="interest" value={i.label} />
              <span>{i.label}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="field field--full">
        <label htmlFor="cf-message">How can we help?</label>
        <textarea className="input" id="cf-message" name="message" rows={5} required placeholder="What you run today, what is getting in the way, and what the business needs next." />
      </div>

      {/* hidden from people; bots fill it in */}
      <div className="hp" aria-hidden="true">
        <label htmlFor="cf-website">Website</label>
        <input id="cf-website" name="website" tabIndex={-1} autoComplete="off" />
      </div>

      {(status === 'not-connected' || status === 'failed') && (
        <p className="form__status form__status--warn" role="alert">
          {status === 'not-connected'
            ? 'This form is not connected yet, so nothing was sent. '
            : 'Something went wrong and your request was not sent. '}
          Please <a href={mailto}>email it to {CONTACT.email}</a> instead: your message is already filled in.
        </p>
      )}

      <div className="form__foot">
        <button className="btn btn--gold btn--lg" type="submit" disabled={status === 'sending'}>
          {status === 'sending' ? 'Sending' : CONTACT_FORM.button}
          <svg className="btn__arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
        </button>
        <p className="form__note">
          {CONTACT_FORM.note} See our <Link href="/privacy-policy">privacy policy</Link>.
        </p>
      </div>
    </form>
  );
}
