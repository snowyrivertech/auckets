# Exposing AUCKETS as an API — Two Options

*Status: for discussion. No decision made yet.*

## The question

"How can we set this up to be an API that any other company can use?"

There are two very different products hiding inside that question, and they differ by
roughly two orders of magnitude in scope, risk, and time. This doc lays both out so we
can decide **what we're actually selling** before anyone writes code.

## The one fact that shapes everything

Our allocation engine (the GAE) is **pure**: `allocate(venue, offers, config)` takes
data in, returns a seating result, and touches nothing else — no database, no payments,
no email, deterministic. That purity is why one of the two paths below is cheap and the
other is a company-sized bet.

---

## Path A — Sell the engine (allocation-as-a-service)

**What it is:** Another company sends us a venue layout + a list of offers over HTTP; we
run the engine and send back the seating. We store nothing about their events. We're
licensing the *algorithm*, delivered as an API.

**Who buys it:** Companies that already have their own ticketing product and fan base and
just want smarter, fairer seating. They never touch our consumer app.

**Why it's a small lift for us:** The engine is already stateless and pure, so there's no
tenant data to isolate — every request is self-contained. We're wrapping existing logic
in a new, walled-off URL that doesn't touch our live app, our user accounts, or our
database security posture.

**What we'd build:**

- A single versioned endpoint (`POST /api/v1/allocate`).
- A public, versioned request/response contract (the one piece we must get right the
  first time — once a customer integrates, we can't casually change it).
- API-key authentication (we only have logged-in-user cookies today; there's no
  token/key path yet).
- Rate limiting and usage metering for billing.
- Public documentation.

**Rough size:** ~5 focused pull requests. Doesn't change anything in the live product.

**Risk:** Low. The blast radius is a new URL prefix. Nothing in production changes.

---

## Path B — Multi-tenant platform (other promoters run on AUCKETS)

**What it is:** Other promoters and venues sign up, create their own venues and shows,
take offers from *their* fans, run allocations, and charge cards — all through our
infrastructure. We become the platform other events are built on.

**Who buys it:** Promoters/venues that have *nothing* and want us to run the whole event
— think "Eventbrite, but with our fairness engine."

**Why it's a much bigger build:** Our entire system today assumes there is one AUCKETS.
All the data (users, artists, venues, shows) is global. Letting Company X and Company Y
coexist without ever seeing each other's data touches nearly every table and every query
we have — plus payments and security.

**What we'd build:**

- A tenant/organization boundary added to essentially every table and every query.
- A rework of our database security model to guarantee one company can never read or
  write another's data.
- Per-company accounts, users, and roles (an admin of Company X isn't an admin of
  Company Y).
- Stripe Connect so each company's ticket money flows to *them*, not to us.
- Self-serve signup, onboarding, and billing *to the tenant*.
- A dedicated test suite proving cross-company isolation.

**Rough size:** Months. Touches our three highest-risk areas at once — schema, money, and
security.

**Risk:** High. It rewrites shared code paths that the *live* product depends on.

---

## Side by side

| | **Path A — Sell the engine** | **Path B — Platform** |
|---|---|---|
| We're selling | The algorithm | The whole platform |
| Customer already has a ticketing product? | Yes | No |
| Stores customer data? | No | Yes (everything) |
| Touches the live app? | No | Yes, deeply |
| Payments per customer? | No | Yes (Stripe Connect) |
| Size | ~5 PRs | Months |
| Risk | Low | High |

## How to tell which one we mean

If the companies we imagine using this **already have their own ticketing UI and fans**
and just want better seating → **Path A.**

If they have **nothing** and want us to run the whole event → **Path B.**

## Recommendation

**Start with Path A regardless of the long-term goal.** It's a clean, standalone,
revenue-generating product that proves external demand for the engine without endangering
anything in production. If we later decide to become a platform, Path B becomes a separate
track — and Path A's revenue de-risks that bigger bet in the meantime.

"Both, engine first" is a perfectly good answer. "Path B without Path A" is the only
combination that commits us to the hard, risky build with nothing shipped to learn from.
