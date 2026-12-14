// Refund & payment policy — DRAFT for review.
//
// Grounded in how the money path actually works today:
//   - Offer → Stripe PaymentIntent with capture_method "manual" (an
//     authorization hold), ADR-0003. Window ≤6 days is a WORKING
//     ASSUMPTION, not yet Cope-confirmed.
//   - At binding ("seats lock"), placed offers are captured; unplaced
//     offers have the hold cancelled (fan pays $0).
//   - Card fails at capture → CARD_FAILURE_RECOVERY_WINDOW_MINUTES (default
//     240 = 4h) to add a new card, then the seat is released.
//   - Pay-as-bid, no service fees on top (landing FAQ).
//   - Offers can be raised, not lowered (dashboard copy).
//   - Resale (ADR-0014, capped at original price) is NOT built yet.
// If any of those change, this text must change with them.

import { COMPANY } from "./company";
import type { LegalDoc } from "./types";

export const REFUND_POLICY: LegalDoc = {
  title: "Payments & refunds",
  summary:
    "You're only charged if you get seats, and you pay exactly what you offered. Here's how holds, charges and refunds work.",
  sections: [
    {
      heading: "When you make an offer",
      paragraphs: [
        "When you submit an offer, we ask your card issuer to hold the full amount: your price per ticket times the number of tickets. A hold is not a charge. It reserves the money on your card so the offer is real, and it shows as \"pending\" in your banking app.",
        "You can raise your offer while offers are open. You can't lower it. If you raise it, we release the old hold and place a new one for the higher amount.",
      ],
      review:
        "ADR-0003's hold-based approach depends on offer windows of 6 days or less, which is still a working assumption awaiting Cope's confirmation. If windows get longer, this section changes (saved card, charged later, no hold).",
    },
    {
      heading: "When seats lock",
      paragraphs: [
        "Each show has one announced date when every seat is set at once. At that moment:",
      ],
      bullets: [
        "If you get seats, we charge the amount you offered. That's the whole price: there are no service or booking fees added on top.",
        "If you don't get seats, we cancel the hold and you pay nothing. Most banks drop the pending amount within a few days; a few take up to 10 business days.",
      ],
    },
    {
      heading: "If your card is declined",
      paragraphs: [
        "If the charge fails when seats lock, we'll email you right away. You'll have 4 hours to add a different card from the show page and keep your seats. After that, the seats are released to the next fans in line and nothing is charged.",
      ],
    },
    {
      heading: "After you're charged",
      paragraphs: [
        "Ticket sales are final once seats lock, except in the cases below.",
      ],
      bullets: [
        "The show is cancelled: you get a full refund to your original card.",
        "The show is moved to a new date: your seats carry over. If you can't make the new date, you can ask for a full refund within [N] days of the announcement.",
        "We charged you by mistake (a duplicate charge, or the wrong amount): we refund the difference as soon as we find it or you tell us.",
      ],
      review:
        "Cancellation and postponement terms are not decided anywhere in the docs. Proposed above: full refund on cancellation; seats carry over on a date change with a refund option for [N] days. Who bears card-processing costs on a refund (the artist payout, per the fee FAQ?) also needs a decision.",
    },
    {
      heading: "Reselling and passing on tickets",
      paragraphs: [
        "Tickets live in your AUCKETS account and can't be resold or transferred outside it. When resale opens inside AUCKETS, tickets will resell at no more than the price you paid, and you'll be refunded your original price when someone takes your seat.",
      ],
      review:
        "Resale (ADR-0014) isn't built. Confirm we want to promise the original-price cap publicly now, or drop the second sentence until it ships.",
    },
    {
      heading: "Getting help",
      paragraphs: [
        `Questions about a hold, a charge or a refund: write to ${COMPANY.supportEmail} with the show and the email on your account. We reply within [N] business days.`,
        "Please contact us before disputing a charge with your bank. Most problems are faster to fix directly.",
      ],
    },
  ],
};
