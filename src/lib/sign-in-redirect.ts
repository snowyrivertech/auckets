// Sign-in URL that brings the visitor back to where they were.
//
// Pages used to `redirect("/sign-in")`, which dropped the destination: a fan
// who opened a ticket or result link from an email signed in and landed on
// the dashboard instead. Clerk's <SignIn /> honours a `redirect_url` query
// param, so we pass the page's own path through.
//
// Deliberately not Clerk's auth().redirectToSignIn(): without the
// NEXT_PUBLIC_CLERK_SIGN_IN_URL env var it sends visitors to Clerk's hosted
// Account Portal (*.accounts.dev), off our domain and off-brand.
//
// Only same-site paths are accepted ("/..." but not "//..."), so a crafted
// value can't turn the sign-in page into an open redirect.
export function signInUrl(returnTo: string): string {
  const safe = returnTo.startsWith("/") && !returnTo.startsWith("//") ? returnTo : "/dashboard";
  return `/sign-in?redirect_url=${encodeURIComponent(safe)}`;
}
