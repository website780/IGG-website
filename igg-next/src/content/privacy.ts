// IGG's privacy policy, word for word from the old site (read 4 Dec 2026). Only a stray comma was removed
// in section 5. Sections 2, 3 and 6 describe a newsletter and a cookie banner with "Cookie settings" in the
// footer, which this site does not have: IGG's legal team should update the policy or the site to match.

import { heroPrivacy } from './photos';

export type PolicyItem = { lead?: string; text: string };
export type PolicySection = { id: string; title: string; body: (string | { list: PolicyItem[] })[] };

export const PRIVACY = {
  /* hero photo by Vitaly Gariev, free under the Unsplash licence: https://unsplash.com/photos/AgndPU_229s */
  hero: { src: heroPrivacy, alt: 'People talking in a quiet office lobby with tall windows' },
  title: 'Privacy policy',
  lede: 'How IGG Technology collects, uses, shares and protects personal data when you visit our website or work with us.',
  updated: '2026-09-16',
  intro: 'IGG Technology L.L.C ("IGG", "we", "us") is committed to protecting your personal data. This policy explains what we collect, why, how long we keep it and the choices you have. It applies to iggtechnology.com and to the services we deliver to clients.',
  sections: [
    {
      id: 'who-we-are', title: 'Who we are',
      body: ['IGG Technology L.L.C is a technology company focused on serving the clients from infrastructure, data and AI. For privacy questions contact legal@iggtechnology.com.'],
    },
    {
      id: 'what-we-collect', title: 'What we collect',
      body: [
        {
          list: [
            { lead: 'Contact and enquiry data:', text: 'name, work email, phone, company and the message you send through our contact form or by email.' },
            { lead: 'Newsletter data:', text: 'your email address when you subscribe to IGG Insights.' },
            { lead: 'Usage data:', text: 'pages visited, approximate location, device and browser type, collected through cookies and similar technologies only with your consent (see section 6).' },
            { lead: 'Business data:', text: 'information you share with us in the course of a project, proposal or support engagement.' },
          ],
        },
        'We do not knowingly collect data from children under 16.',
      ],
    },
    {
      id: 'why-we-use-it', title: 'Why we use it',
      body: [
        {
          list: [
            { text: 'To respond to enquiries and provide proposals, services and support (performance of a contract or steps before entering one).' },
            { text: 'To send you insights and updates you have asked for (consent; you can unsubscribe at any time).' },
            { text: 'To operate, secure and improve our website (legitimate interests, and consent for analytics cookies).' },
            { text: 'To meet legal, regulatory and audit obligations.' },
          ],
        },
      ],
    },
    {
      id: 'sharing', title: 'Sharing',
      body: ['We share personal data only with: group companies that help deliver our services; trusted processors such as hosting, email and analytics providers acting on our instructions; professional advisers; and authorities where the law requires it. We never sell personal data.'],
    },
    {
      id: 'international-transfers', title: 'International transfers',
      body: ['We operate in the UAE. Where data moves between the regions we rely on appropriate safeguards such as standard contractual clauses and equivalent protections required by the GDPR, UK GDPR and the UAE PDPL.'],
    },
    {
      id: 'cookies', title: 'Cookies and analytics',
      body: ['Essential cookies keep the site secure and remember your consent choices. Analytics and marketing cookies are used only after you accept them in the cookie banner. You can change your choice at any time via Cookie settings in the footer. Refusing non-essential cookies does not affect your use of the site.'],
    },
    {
      id: 'retention', title: 'Retention',
      body: ['Enquiries are kept for up to 24 months after our last contact; newsletter data until you unsubscribe; contract and financial records for the periods required by law; analytics data in aggregated form. We delete or anonymise data when it is no longer needed.'],
    },
    {
      id: 'security', title: 'Security',
      body: ['We apply ISO-aligned controls: encryption in transit and at rest, access on a need-to-know basis, logging and monitoring, and regular reviews. No system is completely secure, so please contact us immediately if you suspect a problem.'],
    },
    {
      id: 'your-rights', title: 'Your rights',
      body: ['Depending on where you live you may have the right to access, correct, delete or export your data, to restrict or object to processing, to withdraw consent, and to complain to a supervisory authority. To exercise any right email legal@iggtechnology.com. We respond within 30 days.'],
    },
    {
      id: 'changes', title: 'Changes',
      body: ['We may update this policy from time to time. The date at the top shows the latest version; material changes will be highlighted on this page.'],
    },
  ] as PolicySection[],
  contact: { id: 'contact', title: 'Contact', lines: ['IGG Technology L.L.C', 'consult@iggtechnology.com', 'Dubai'] },
};
