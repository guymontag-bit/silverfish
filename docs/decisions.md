# Decision log

Short records of the choices behind Silverfish, what each one costs, and when to revisit it.

Format: **Decision**, **Why**, **Tradeoff**, **Revisit when**.

---

## 1. Stack: Next.js, Supabase, Vercel, Python scrapers
- **Decision:** Build with Next.js (App Router, TypeScript, Tailwind), a Supabase Postgres database, Vercel hosting, and Python scrapers on GitHub Actions.
- **Why:** The project is a learning showcase, so I chose the stack that covers the most ground, including server rendering, database security, and scheduled jobs. Free tiers keep the MVP at near-zero cost.
- **Tradeoff:** The steepest path. WordPress or Django would have given me an admin panel and approval queue sooner.
- **Revisit when:** Any free tier limit is reached, or the project earns money (see entry 12).

## 2. Every event requires admin approval
- **Decision:** Nothing is published without review, including scraped events.
- **Why:** Protects quality and keeps spam off the site while the volume is small.
- **Tradeoff:** Admin work grows with volume.
- **Revisit when:** Review time becomes a burden. Trusted organizers could then auto-publish.

## 3. Images are linked, not uploaded
- **Decision:** Event images come from venue or organizer URLs. Cards show a gray placeholder if an image is missing or fails, and I use a plain `<img>` instead of Next.js `Image`.
- **Why:** No file storage to build or pay for, and `Image` would need every possible image host listed in the config.
- **Tradeoff:** Images can disappear or be blocked by the other site, and I do not optimize or resize them.
- **Revisit when:** Broken images become common, or organizers need to upload their own.

## 4. Private submitter data lives in its own table
- **Decision:** Submitter name, email, and admin notes are stored in `event_private`, with no public access.
- **Why:** Row Level Security controls which rows someone can read, not which columns. Keeping private fields in a separate table means one rule protects them all.
- **Tradeoff:** One more table, and joins when an admin needs both.
- **Revisit when:** Admin screens need both tables often enough to justify a view.

## 5. Times stored in UTC, shown in New York time
- **Decision:** Event times are `timestamptz` in the database and formatted in America/New_York on the site. "Upcoming" means "starts today or later" in New York time.
- **Why:** Avoids daylight saving bugs, and keeps all-day events visible for the whole day.
- **Tradeoff:** Events that already ended earlier today still show in listings.
- **Revisit when:** The site expands beyond one time zone, or finished events should hide.

## 6. Database rules do the access control
- **Decision:** The public can read only published events in active categories. Venues and organizers are visible only when a visible event uses them. Grants and Row Level Security policies are separate layers, and both are required.
- **Why:** The database enforces the rule even if a page has a bug. Testing a hidden category exposed a crash, which led to migration 008, so deactivating a category now hides its events too.
- **Tradeoff:** Policies that reference other tables need careful testing.
- **Revisit when:** Admin and organizer access is added in the next phase.

## 7. Cache Components and use cache
- **Decision:** Next.js 16.4 enables Cache Components for new projects, so I kept it. Data functions use `use cache` with `cacheLife('minutes')` and tags.
- **Why:** It's the direction Next.js is heading, and it gives fast pages with data that refreshes within minutes.
- **Tradeoff:** More concepts than the older `revalidate` model, and edits in Supabase can take a minute to appear.
- **Revisit when:** Approvals should appear instantly. I plan to refresh by cache tag when an admin approves an event.

## 8. Dynamic pages are allowed to block (`instant = false`)
- **Decision:** The event and category pages export `instant = false` instead of streaming behind Suspense.
- **Why:** Simpler code. The data is cached and most pages are prebuilt, so navigation should still feel quick.
- **Tradeoff:** Click-through is not guaranteed to be instant.
- **Revisit when:** Polishing. Suspense with skeleton placeholders is the more modern approach.

## 9. First request to an unknown URL returns 200 with noindex
- **Decision:** I accepted the framework's behavior: the first request for an unknown or hidden URL returns a 200 status with a "not found" page and `noindex`, and later requests return a real 404.
- **Why:** I tested a fresh build, removed `instant = false`, and repeated requests, and the pattern held. Hidden event content is never exposed.
- **Tradeoff:** The status code is not a true 404 on the first hit, which is a small search-engine cost.
- **Revisit when:** Search indexing is affected. Options are an existence check in `proxy.ts`, or rebuilding when events are approved.

## 10. Dependency audit: declined a forced fix
- **Decision:** I did not run `npm audit fix --force`. The remaining 14 high findings trace to one unpatched picomatch advisory (GHSA-fc5q-39xc-vjpf) inside ESLint development tools.
- **Why:** `npm audit --omit=dev` reports 0, so nothing shipped to visitors is affected. The forced fix would downgrade `eslint-config-next`.
- **Tradeoff:** The audit stays noisy until the dependency is patched.
- **Revisit when:** A patched picomatch is released, or at the start of each phase.

## 11. Admin role stored in app_metadata
- **Decision:** Admins are identified by `role: "admin"` in `app_metadata`. It can be set only through privileged channels: SQL run by the project owner in the Supabase dashboard, or the Admin API with the secret key. Users cannot set it themselves.
- **Why:** Users can edit their own `user_metadata`, so a role stored there could be self-granted. The database can enforce `app_metadata`, and the role is read from a token verified with `getClaims()`, never from an unchecked cookie.
- **Tradeoff:** Role changes, including removing an admin, apply only after the login token refreshes, so access can linger briefly after a change.
- **Revisit when:** Adding more admins, or before real users exist. A server-side promotion tool or two-factor login may be worth adding.
- **Amended (Part A):** Wording corrected. The first admin was promoted with SQL in the dashboard, not from app code. See entry 13.

## 12. Hosting on Vercel's free plan
- **Decision:** Start on the Hobby plan.
- **Why:** Free, and the smoothest path for Next.js.
- **Tradeoff:** Hobby is for non-commercial use only.
- **Revisit when:** Ads, sponsorships, or any revenue are added. Then upgrade or move hosts.

## 13. Public sign-ups disabled
- **Decision:** Disable public sign ups at this stage
- **Why:** Simplified rollout and no need at launch stage. Plus, Supabase has hard limits on email confirmation volume
- **Tradeoff:** No self-service accounts until an invite or organizer flow exists
- **Revisit when:** Revisit when launching (current plan phase 5)

## 14. Two Supabase clients
- **Decision:** An anonymous client (`lib/supabase/public.ts`) handles cached public reads. A cookie-aware client (`lib/supabase/server.ts`) handles admin pages and Server Actions. The cookie-aware client is never used inside a `use cache` function.
- **Why:** Cached results are shared between visitors, so a session must never be part of them. Separating the clients also lets database rules do the work: anonymous queries see public data, and admin queries see more.
- **Tradeoff:** Two clients to keep straight, with some duplicated query code. Public pages can never preview unpublished content, because they always run as an anonymous visitor. Using the wrong client fails safe or is rejected by Next.js (to be confirmed with a test), but it's still one more thing to remember.
- **Revisit when:** Admin preview of unpublished events is needed, or the query duplication starts to hurt.

## 15. Proxy runs only on /admin and /login
- **Decision:** Restricting the proxy to run on only admin and login pages
- **Why:** Public pages stay static and cachable, and no public response carries session cookies.
- **Tradeoff:** Any future page that needs the signed in user has to be added to the matcher
- **Revisit when:** Revisit this once a user-specific page view is needed

## 16. Generic sign-in error message
- **Decision:** Every failed sign-in shows the same message, "Incorrect email or password." The real error code is written to the server log only (never the email or password).
- **Why:** The visitor can't tell whether an email has an account, which makes probing for valid accounts harder. The log still tells me what actually went wrong.
- **Tradeoff:** A mistyped email looks the same as a wrong password, and cases like an unconfirmed account are hidden from the user. Debugging means reading server logs.
- **Revisit when:** Organizer accounts are added in Phase 5 and users need clearer guidance, such as an unconfirmed email or a reset link.

## 17. Always redirect to /admin after sign-in
- **Decision:** After a successful sign-in, the visitor always goes to `/admin`. There is no `?next=` parameter.
- **Why:** A return-to address in the URL can be abused as an open redirect, where a crafted login link sends a signed-in visitor to another site. Ignoring it removes that risk and keeps the code simple.
- **Tradeoff:** Nobody returns to the page they originally requested. A deep link to an admin page ends at the admin home after signing in.
- **Revisit when:** The admin area has enough pages that losing your place is annoying. Then add a `next` value that is validated to be a relative path under `/admin`.