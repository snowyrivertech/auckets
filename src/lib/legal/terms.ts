// Terms of service — DRAFT for review. Plain-language first; counsel should
// check the liability, dispute and governing-law sections in particular.
//
// Product rules referenced here come from: one offer per fan per show
// (landing "How it works"), raise-not-lower (dashboard), group cap 10
// (ADR-0011), rotating geo-gated QR tickets (ADR-0015), resale capped at
// original price (ADR-0014, not built), artists request pause/end-early and
// AUCKETS staff execute (ADR-0013).

import { COMPANY } from "./company";
import type { LegalDoc } from "./types";

export const TERMS: LegalDoc = {
  title: "Terms of service",
  summary:
    "The rules for using AUCKETS: how offers work, what you're agreeing to when you make one, and what we promise in return.",
  sections: [
    {
      heading: "About these terms",
      paragraphs: [
        `These terms are an agreement between you and ${COMPANY.legalName} ("AUCKETS", "we", "us"). By creating an account or making an offer, you agree to them, to our Privacy policy and to our Payments & refunds policy.`,
      ],
    },
    {
      heading: "Your account",
      paragraphs: [
        "You need an account to make an offer. Keep your sign-in details to yourself and tell us if you think someone else has used your account. One person, one account: creating extra accounts to make more than one offer on a show isn't allowed.",
      ],
    },
    {
      heading: "How offers work",
      paragraphs: [
        "AUCKETS is not an auction. Instead of racing for tickets, you make one offer per show: how many tickets you want (up to the show's group limit) and what you'd pay for each. You can raise your offer while offers are open, but not lower it or withdraw it.",
        "On a date announced in advance, every seat in the room is set at once. Offers are ranked by price per ticket, the best offers get the best seats, and every group is seated together. Before that date, the seats we show you are a preview based on the offers in the room at that moment; they can change as other fans make offers.",
        "When you make an offer, you're agreeing to buy those tickets at that price if you get seats, and you authorise us to place a hold on your card and charge it when seats lock. How holds, charges and refunds work is set out in our Payments & refunds policy.",
      ],
      review:
        "Confirm offers can't be withdrawn once made (the dashboard says raise-only; withdrawal isn't mentioned anywhere). Also confirm the tie-break rule we're comfortable describing publicly, if any.",
    },
    {
      heading: "Prices and fees",
      paragraphs: [
        "You pay exactly what you offer, per ticket. We don't add service or booking fees. Artists set a minimum starting offer for each part of the room; offers below it can't be placed there.",
      ],
    },
    {
      heading: "Your tickets",
      paragraphs: [
        "Tickets are shown in your AUCKETS account as an entry code that changes every minute, and may only display when you're near the venue. Screenshots and printouts won't work at the door. If your phone dies or you can't share your location, door staff can check you in with your name and photo ID.",
        "Tickets are for you and your group. They can't be resold or transferred outside AUCKETS. When resale opens inside AUCKETS, tickets will resell for no more than their original price.",
      ],
    },
    {
      heading: "Fair play",
      paragraphs: ["To keep the room fair, you agree not to:"],
      bullets: [
        "use bots, scripts or multiple accounts to make or manage offers;",
        "buy tickets to resell them for profit, or advertise them for resale elsewhere;",
        "interfere with AUCKETS, probe it for weaknesses without permission, or access other people's accounts or data;",
        "make offers you don't intend to pay for.",
      ],
      review:
        "We may want a clause allowing us to cancel offers or tickets that break these rules, with a refund. Proposed wording is in the next section; confirm.",
    },
    {
      heading: "If something goes wrong",
      paragraphs: [
        "We may cancel an offer or ticket, with a full refund of anything charged, if it was placed in breach of these terms or if a technical error placed it wrongly. We may suspend accounts used to break these rules.",
        "Artists and venues run their shows. If a show is cancelled, moved or changed, our Payments & refunds policy explains what happens. Artists may ask us to pause or end offers early, and if we do, we'll tell everyone who made an offer.",
      ],
    },
    {
      heading: "Our responsibility",
      paragraphs: [
        "We work hard to keep AUCKETS accurate and available, but we provide it \"as is\" and can't promise it will always be uninterrupted or error-free. To the extent the law allows, we're not responsible for indirect losses, such as travel or accommodation costs, and our total responsibility to you for any show is limited to the amount you paid us for it.",
        "Nothing in these terms limits rights you have under consumer law that can't be limited by agreement.",
      ],
      review: "Counsel to review this section and add dispute resolution (courts vs. arbitration) as appropriate.",
    },
    {
      heading: "Changes, law and contact",
      paragraphs: [
        "We may update these terms. If a change matters, we'll email you before it takes effect; changes never apply to offers you've already made.",
        `These terms are governed by the laws of ${COMPANY.governingLaw}, United States.`,
        `Questions: ${COMPANY.supportEmail}, or ${COMPANY.legalName}, ${COMPANY.mailingAddress}.`,
      ],
    },
  ],
};
