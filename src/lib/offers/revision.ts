// The "revise upward only" rule for offers (Q12 / the Terms of service:
// "You can raise your offer while offers are open, but not lower it or
// withdraw it"). Pure, so the route and its tests share one definition.
//
// A revision may raise the price per ticket, add people to the group, or
// change anything else (tier preference, auto-bid settings), but may not
// lower the price per ticket or shrink the group. Equal is allowed: an
// idempotent retry of the same offer, or a change to other fields only.
//
// Group size counts too because seating is by group: shrinking a group
// after the preview would free seats the fan's offer was holding, which
// is a withdrawal by another name. If product later wants "a friend
// dropped out" handled, that's a separate decision (see OPEN_QUESTIONS,
// offer withdrawal).

import { formatCents } from "@/lib/money";

export type OfferTerms = { pricePerTicketCents: number; groupSize: number };

export type RevisionCheck =
  | { ok: true }
  | { ok: false; code: "price_lowered" | "group_shrunk"; message: string };

export function checkOfferRevision(existing: OfferTerms, next: OfferTerms): RevisionCheck {
  if (next.pricePerTicketCents < existing.pricePerTicketCents) {
    return {
      ok: false,
      code: "price_lowered",
      message: `Offers can only go up. Your current offer is ${formatCents(existing.pricePerTicketCents)} per ticket.`,
    };
  }
  if (next.groupSize < existing.groupSize) {
    return {
      ok: false,
      code: "group_shrunk",
      message: `Offers can only go up. Your current offer is for ${existing.groupSize} tickets.`,
    };
  }
  return { ok: true };
}
