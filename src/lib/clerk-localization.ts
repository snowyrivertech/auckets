// Clerk copy overrides — the words on the sign-in / sign-up surfaces.
//
// Clerk's defaults read "Sign in to {{applicationName}}", and the
// application name comes from the Clerk dashboard; on the dev instance it is
// still "My Application", which is what fans saw. Overriding the strings here
// fixes the headline in code for every instance, so it can never drift back.
// (Renaming the application in the Clerk dashboard is still worth doing: the
// name also appears in Clerk's own emails, which this doesn't reach.)
//
// Voice per design/README.md: plain, warm, no hype, no "bid".

import type { ClerkProvider } from "@clerk/nextjs";
import type { ComponentProps } from "react";

type ClerkLocalization = NonNullable<
  ComponentProps<typeof ClerkProvider>["localization"]
>;

export const clerkLocalization: ClerkLocalization = {
  signIn: {
    start: {
      title: "Sign in to AUCKETS",
      titleCombined: "Sign in to AUCKETS",
      subtitle: "Welcome back. Your offers and seats are right where you left them.",
      subtitleCombined: "Welcome back. Your offers and seats are right where you left them.",
    },
  },
  signUp: {
    start: {
      title: "Create your AUCKETS account",
      subtitle: "One account for every show. Name your price, sit with your people.",
    },
  },
};
