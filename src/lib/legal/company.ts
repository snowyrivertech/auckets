// Company details used by the footer and the legal pages.
//
// DRAFT: every value in brackets is a placeholder that a person must fill in
// before these pages go live. LegalPage renders bracketed text highlighted,
// so a missed placeholder is obvious on screen rather than silently shipped.
//
// LEGAL_PAGES_APPROVED stays false until Julia (and counsel, if used) sign
// off on the text in src/lib/legal/*.ts. While false, every legal page shows
// a "Draft — not yet in effect" banner.

export const LEGAL_PAGES_APPROVED = false;

export const COMPANY = {
  /** Registered legal name of the business that runs AUCKETS. */
  legalName: "[LEGAL ENTITY NAME]",
  /** Where fans write for help with offers, charges and tickets. */
  supportEmail: "[SUPPORT EMAIL]",
  /** Where privacy requests (access, deletion) go. May equal supportEmail. */
  privacyEmail: "[PRIVACY EMAIL]",
  /** Postal address for legal notices. */
  mailingAddress: "[MAILING ADDRESS]",
  /** State whose law governs the Terms. */
  governingLaw: "[STATE]",
  /** Date the current text takes effect (set when approved). */
  effectiveDate: "[EFFECTIVE DATE]",
} as const;
