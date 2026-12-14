// Shape of a legal document as data, so the three pages share one renderer
// (LegalPage) and reviewers can read and edit the text in one place.
//
// `review` notes are questions for the reviewer, shown on the page in a
// highlighted box while LEGAL_PAGES_APPROVED is false and hidden after.

export type LegalSection = {
  heading: string;
  paragraphs: readonly string[];
  bullets?: readonly string[];
  review?: string;
};

export type LegalDoc = {
  title: string;
  summary: string;
  sections: readonly LegalSection[];
};
