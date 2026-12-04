'use client';

import Link from 'next/link';
import { useState } from 'react';
import { APPLY, CV_ON_FILE } from '@/content/careers';
import { sendForm, type FormStatus } from '@/lib/forms';

const MAX_CV = 10 * 1024 * 1024;

/*
 * The job application form. Only name and email are required, as the role page says; the screening
 * questions help but are optional (the old form starred them while saying they were not required).
 * Until the form is connected (src/lib/forms.ts), a submit says plainly that nothing was sent and gives the
 * address to email the application to instead: a CV cannot travel in a mailto link.
 */
export default function ApplyForm({ role, questions }: { role: string; questions: string[] }) {
  const [status, setStatus] = useState<FormStatus>('idle');
  const [cvError, setCvError] = useState('');

  function checkCv(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.currentTarget.files?.[0];
    const msg = f && f.size > MAX_CV ? 'That file is over 10 MB. Please attach a smaller PDF, DOC or DOCX.' : '';
    e.currentTarget.setCustomValidity(msg);
    setCvError(msg);
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    data.set('role', role);
    setStatus('sending');
    const result = await sendForm('application', data);
    if (result === 'sent') form.reset();
    setStatus(result);
  }

  if (status === 'sent') {
    return (
      <div className="cform__done" role="status">
        <h3>Thank you for applying.</h3>
        <p>Your application for {role} is with our team. We will be in touch about next steps.</p>
      </div>
    );
  }

  const mailto = `mailto:${CV_ON_FILE.email}?subject=${encodeURIComponent(`Application: ${role}`)}`;

  return (
    <form className="form aform" onSubmit={onSubmit} aria-label={`Application for ${role}`}>
      <div className="field">
        <label htmlFor="ap-name">Full name</label>
        <input className="input" id="ap-name" name="name" autoComplete="name" required />
      </div>
      <div className="field">
        <label htmlFor="ap-email">Email</label>
        <input className="input" id="ap-email" name="email" type="email" autoComplete="email" required />
      </div>
      <div className="field">
        <label htmlFor="ap-phone">Phone <span className="field__opt">(optional)</span></label>
        <input className="input" id="ap-phone" name="phone" type="tel" autoComplete="tel" />
      </div>
      <div className="field">
        <label htmlFor="ap-location">Current location <span className="field__opt">(optional)</span></label>
        <input className="input" id="ap-location" name="location" autoComplete="address-level2" />
      </div>
      <div className="field">
        <label htmlFor="ap-linkedin">LinkedIn <span className="field__opt">(optional)</span></label>
        <input className="input" id="ap-linkedin" name="linkedin" type="url" inputMode="url" placeholder="https://" />
      </div>
      <div className="field">
        <label htmlFor="ap-portfolio">Portfolio or GitHub <span className="field__opt">(optional)</span></label>
        <input className="input" id="ap-portfolio" name="portfolio" type="url" inputMode="url" placeholder="https://" />
      </div>
      <div className="field field--full">
        <label htmlFor="ap-cv">Resume or CV <span className="field__opt">(optional)</span></label>
        <input
          className="input" id="ap-cv" name="cv" type="file" onChange={checkCv} aria-describedby="ap-cv-hint"
          accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        />
        <span className="field__hint" id="ap-cv-hint">{cvError || 'PDF, DOC or DOCX, up to 10 MB'}</span>
      </div>
      <div className="field field--full">
        <label htmlFor="ap-cover">Cover letter <span className="field__opt">(optional)</span></label>
        <textarea className="input" id="ap-cover" name="cover" rows={5} />
      </div>
      {questions.map((q, i) => (
        <div key={q} className="field field--full">
          <label htmlFor={`ap-q${i}`}>{q} <span className="field__opt">(optional)</span></label>
          <textarea className="input" id={`ap-q${i}`} name={`question_${i + 1}`} rows={3} />
        </div>
      ))}

      <div className="hp" aria-hidden="true">
        <label htmlFor="ap-website">Website</label>
        <input id="ap-website" name="website" tabIndex={-1} autoComplete="off" />
      </div>

      {(status === 'not-connected' || status === 'failed') && (
        <p className="form__status form__status--warn" role="alert">
          {status === 'not-connected'
            ? 'Applications are not connected yet, so nothing was sent. '
            : 'Something went wrong and your application was not sent. '}
          Please <a href={mailto}>email your CV and answers to {CV_ON_FILE.email}</a> with the role in the subject line.
        </p>
      )}

      <div className="form__foot">
        <button className="btn btn--gold btn--lg" type="submit" disabled={status === 'sending'}>
          {status === 'sending' ? 'Sending' : 'Submit application'}
          <svg className="btn__arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
        </button>
        <p className="form__note">
          {APPLY.consent} See our <Link href="/privacy-policy">privacy policy</Link>.
        </p>
      </div>
      <p className="aform__eeo">{APPLY.eeo}</p>
    </form>
  );
}
