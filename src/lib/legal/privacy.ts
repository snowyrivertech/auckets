// Privacy policy — DRAFT for review.
//
// Grounded in the production system as documented in docs/ARCHITECTURE.md:
// Vercel (hosting), Supabase (Postgres), Clerk (accounts), Stripe (cards),
// Resend (email), Inngest (background jobs), Sentry (errors, sendDefaultPii
// false). No analytics or ad trackers in the codebase. Ticket geo-gate
// compares the fan's location ON THE DEVICE (TicketViewer + geo.ts); the
// door scanner records the scanning device's distance from the venue.
// SMS (Twilio, ADR-0016) is not built — add it here when it ships.

import { COMPANY } from "./company";
import type { LegalDoc } from "./types";

export const PRIVACY_POLICY: LegalDoc = {
  title: "Privacy policy",
  summary:
    "We collect what we need to seat you and get you through the door, we don't sell it, and we don't run ad trackers.",
  sections: [
    {
      heading: "Who we are",
      paragraphs: [
        `AUCKETS is run by ${COMPANY.legalName}. In this policy, "we" and "us" mean ${COMPANY.legalName}, and "you" means anyone who visits or uses AUCKETS.`,
      ],
    },
    {
      heading: "What we collect",
      paragraphs: [],
      bullets: [
        "Account details: your name, email address and, if you add one, your phone number.",
        "Offers: the shows you make offers on, your price, group size, seating preference, every change you make, and the seats you get.",
        "Payment details: your card is entered into a form run by our payment processor, Stripe, and goes straight to them. We never see or store your full card number. We keep a reference to the payment and its status.",
        "Tickets and entry: when your ticket is scanned at the door, we record the time, the scanning device and its distance from the venue.",
        "Messages: the emails we send you and whether they were delivered.",
        "Technical data: basic logs (such as IP address and browser type) and error reports, used to keep the site secure and working.",
      ],
    },
    {
      heading: "Your location",
      paragraphs: [
        "To show your ticket's entry code, AUCKETS may ask your browser for your location so it can check you're near the venue. That check happens on your phone: your location is compared with the venue's and is not sent to us or stored. You can say no; door staff can still check you in by name and ID.",
      ],
    },
    {
      heading: "How we use it",
      paragraphs: [],
      bullets: [
        "To run the seating: rank offers, set seats, and keep groups together.",
        "To place holds, take payment, and issue refunds.",
        "To issue your ticket and check you in at the door.",
        "To email you about your offers, your seats and the shows you've made offers on.",
        "To prevent fraud, scalping and abuse, and to keep a full record of every seating decision.",
        "To meet legal, tax and accounting obligations.",
      ],
      review:
        "Marketing email (e.g. new shows from an artist you follow) isn't built. If we add it, it needs opt-in or opt-out wording here and an unsubscribe link.",
    },
    {
      heading: "Who we share it with",
      paragraphs: [
        "We don't sell your personal information or share it for advertising. We share it only with:",
      ],
      bullets: [
        "The artist and their team for the show you're attending: your name, group size and seats, so they can run the night. They see offer amounts in aggregate.",
        "Venue door staff: what they need to check you in.",
        "Service providers who run parts of AUCKETS for us: Vercel (hosting), Supabase (database), Clerk (sign-in), Stripe (payments), Resend (email), Inngest (background jobs) and Sentry (error reports). They may only use your data to provide their service to us.",
        "Authorities, when the law requires it or to protect people's safety.",
      ],
      review:
        "Confirm exactly what artists can see about individual fans (names? emails? individual offer amounts?). The artist dashboard should match whatever this says.",
    },
    {
      heading: "Cookies",
      paragraphs: [
        "We use only the cookies AUCKETS needs to work: keeping you signed in (set by Clerk), remembering that you've passed the site's access page, and fraud prevention on the payment form (set by Stripe). We don't use advertising or analytics cookies.",
      ],
    },
    {
      heading: "How long we keep it",
      paragraphs: [
        "We keep your account for as long as you have it. Records of offers, seating decisions and payments are kept for [N] years, because we're required to keep financial records and because seating decisions are logged permanently so they can be audited. If you delete your account, we remove your profile and contact details and keep only what those records require.",
      ],
      review:
        "Retention period needed (7 years is common for financial records). Note that allocation logs are append-only by design, so 'delete' means removing contact details, not the log entries.",
    },
    {
      heading: "Your choices and rights",
      paragraphs: [
        `You can update your account details at any time from your account menu. To get a copy of your data, correct it, or delete your account, write to ${COMPANY.privacyEmail}. Depending on where you live, you may have further rights under local law, and we'll honour them.`,
      ],
      review:
        "Have counsel check state privacy laws (e.g. California's CCPA) for any required wording, such as a 'Do not sell or share' statement.",
    },
    {
      heading: "Children",
      paragraphs: [
        "AUCKETS is not for children under 13, and you must be 18 or older, or have a parent's permission and card, to make an offer.",
      ],
      review: "Confirm the minimum ages.",
    },
    {
      heading: "Security",
      paragraphs: [
        "Your data is encrypted in transit, card details are handled only by Stripe, and access to our database is limited to the application itself. No system is perfectly secure, but we take care to protect your information and will tell you promptly if a breach affects you.",
      ],
    },
    {
      heading: "Changes and contact",
      paragraphs: [
        "If we change this policy in a way that matters, we'll email you before the change takes effect.",
        `Questions: ${COMPANY.privacyEmail}, or ${COMPANY.legalName}, ${COMPANY.mailingAddress}.`,
      ],
    },
  ],
};
