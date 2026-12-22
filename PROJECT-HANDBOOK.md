# Nature Heaven Treks: Project Handbook

**Read this first.** It is the complete hand-over for any person or AI tool (Claude, Codex, Antigravity, Cursor...)
opening this repository. It explains what the project is, how it is built, the rules, everything done so far,
the plan, and how to work safely. Last full update: **22 Dec 2026**.

The running day-by-day log lives in **`CLAUDE.md` → "Progress"**. This handbook is the organised overview; when
the two differ, the newest dated entry in `CLAUDE.md` wins. Update both at the end of every work session.

---

## 1. What this project is

| | |
|---|---|
| Business | **Nature Heaven Treks & Expedition**, a licensed private trekking agency in Thamel, Kathmandu, Nepal (TAAN member, Reg. 609542259) |
| Website | https://natureheaventreks.com (new site, live since autumn 2026) |
| Old website | natureheaventrek.com (WordPress, retired). 371 old URLs 301 to the new site through `.htaccess` on the old Hostinger hosting |
| Customers | Foreign trekkers from the **USA, UK, Canada, Australia and Europe** (plus some Nepal/India traffic) |
| Goal | Real enquiries and bookings. Every page, link and post must earn **revenue, ranking or traffic**. Nothing else goes on the site |
| Company phone/WhatsApp | **+977-9851218358** (the only number; 9823636377 and 9841937489 are retired) |
| Company contact in content | Krishna Ghimire (CMS team member id 38, role "CEO/Expedition and Trekking Guide"); author of the blog posts |
| Developer / SEO owner | **Aryan** (works for the client; the client gave him full SEO responsibility on 28 Oct 2026) |
| Repository | GitHub `DRKAFLE123/Trekking_Site`. Branches `dev` and `main` (kept identical) |

### Contracts with the client (scope)
1. **Redesign & Cleanup proposal** (15 Sep 2026, NPR 85,000, 3 phases), file `redesign-proposal/Nature-Heaven-Redesign-Cleanup-Proposal.pdf`.
   Promises: existing URLs never change; PayPal and bank transfer keep working; old domain stays registered; old GSC property kept.
   Status: Phases 1–2 delivered (see §8). Homepage design is final (client approved, no redesign).
2. **SEO proposal** (5 Sep 2026), file `seo-proposal/Nature-Heaven-SEO-Proposal-CLIENT.pdf`. Active since 28 Oct 2026:
   6–10 posts per month, real organic traffic from abroad, enquiries. Plan: `seo-plan/SEO-MASTER-PLAN.md`.

---

## 2. Working rules (from Aryan, never break)

1. **No change on the live site without Aryan's OK.** Local testing is fine. Do only what was asked (asked for backend → don't touch frontend). New blog posts go into the CMS as drafts and are published after his approval (or on a schedule he approved).
2. **Revenue, ranking, traffic only.** No thin pages, junk links, unused features. Old URLs are either migrated or 301'd to the closest useful page.
3. **One step at a time.** Show lists (titles, rewrites, merges, deletions) for approval before applying them in bulk.
4. **Never enter passwords, tokens or keys** anywhere, and never upload the site backup (it lives on Aryan's external disk). Never commit `.env`.
5. Don't merge Hostinger's automatic "vulnerability" PRs (branches like `fix/patch-vulnerabilities-*`). URLs never change. PayPal and bank transfer must keep working.
6. Commit messages end with the co-author line the tool gives (Claude: `Co-Authored-By: Claude ... <noreply@anthropic.com>`).
7. **All content goes through the CMS** (titles, meta descriptions, page text, posts). Never hard-code content or SEO text in `.ts/.tsx/.js/.html`. If a page has no CMS field for something, propose adding the field first.
8. **Validate facts on the web** before publishing (prices, permit fees, altitudes, rules, dates, trail status). A meta description promises only what the page actually covers.
9. **Verify everything, never regress.** Before and after every push, compare the full `<head>` of all page types and crawl the sitemap (see §6). Report results honestly, including failures.
10. Write for foreign readers (US/UK/AU/EU searchers). Judge keywords and competitors from those markets, not from Nepal-personalised results.
11. Aryan writes in English or Nepali; reply in the language he used.
12. Don't send messages, create accounts or post anything on behalf of Aryan or the client. Outreach (backlinks, PR) is prepared by the AI and sent by Aryan/Krishna.

### Content wording rules
- **Annapurna guide rule:** the 2023 licensed-guide requirement is disputed for Annapurna. Never write "legally required" or "not legally required"; say it is *reported as inconsistently applied, check when you book*. Restricted areas (Manaslu, Upper Mustang, Tsum, Nar Phu...) are different: a licensed guide and special permit are required there.
- Don't state company practice ("our guides carry oxygen...") unless the trip page or Aryan confirms it.
- **Look at a photo before using it or writing its alt text** (download at `c_limit,w_700`). File and gallery names are often wrong. Never use: media #792 (competitor "Hop Nepal" watermark), #794, #790, #820–824, #891, #923 (AI images or wrong facts). #374 looks AI-made. #306 has a photographer watermark, #450 a camera stamp.
- Kailash/Tibet: the Rasuwagadhi–Kerung border has been closed since 26 Aug 2026 (dated status panel on trek 16). Check before writing about Tibet routes.
- Upper Mustang permit: US$50/day since 18 Nov 2025 (not US$500 for 10 days).

---

## 3. Technology

| Layer | What | Notes |
|---|---|---|
| Framework | **Next.js 16.4.6** (App Router), React 19, TypeScript, Tailwind 3 | This Next version differs from older docs: read `node_modules/next/dist/docs/` before writing Next code (see `AGENTS.md`). Middleware is called `proxy.ts` in Next 16 |
| Build | `npm run build` = `next build --webpack` | Webpack, not Turbopack. `next dev` (Turbopack) breaks admin styling; trust the live admin. `next.config.mjs` is plain JS on purpose (host's glibc is too old for native SWC) |
| CMS | **Payload CMS 3.90** (admin at `/admin`), Lexical rich-text editor | Config `payload/payload.config.ts`, collections in `payload/collections/` |
| Database | **Postgres on Supabase** (one DB for dev and production) | Env `DATABASE_URI`. Pool max 4 per process (`DB_POOL_MAX`). Drizzle "push" disabled; schema changes only through migrations in `src/migrations/` |
| Images | **Cloudinary** | Custom loader `lib/cloudinary-loader.ts` (`f_auto,q_auto`) |
| Email | **Resend** | `lib/email.ts`, `lib/payload-email.ts` (admin password reset) |
| Spam protection | Google reCAPTCHA | `lib/recaptcha.ts`, on all public forms |
| Analytics | GA4 / Google Ads tag / Microsoft Clarity, configured in the CMS (Site Settings → tracking) | Any new third-party script origin must be added to the CSP in `next.config.mjs` |
| Hosting | **Hostinger** Node.js hosting, auto-deploys from the `main` branch | Deploys do **not** run DB migrations (see §7). Hostinger rate-limits fast crawlers (504/307/403) |
| Scheduler | GitHub Actions `.github/workflows/publish-scheduled.yml` | Calls `/api/cron/publish-scheduled` several times a day; retries on up to 3 separate GitHub machines |
| Search | Google Search Console (new + old domain properties), Bing | GSC Change of Address old → new accepted 10 Oct 2026 |

### Environment variables (names only; values are in `.env` on Aryan's PC and in Hostinger's panel. Never commit them)
`DATABASE_URI` (also read as `DATABASE_URL`), `PAYLOAD_SECRET`, `PAYLOAD_CONFIG_PATH`, `NEXT_PUBLIC_SITE_URL`,
`NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`,
`NEXT_PUBLIC_RECAPTCHA_SITE_KEY`, `RECAPTCHA_SECRET_KEY`, `RESEND_API_KEY`, `SENDER_EMAIL`, `CONTACT_EMAIL`, `DB_POOL_MAX` (optional).
A new machine needs a copy of `.env` from Aryan (in person, never through a chat/AI tool).

### Local setup
```bash
npm ci                                   # node_modules (it vanished once locally; npm ci restores it)
npx next build --webpack                 # production build
npx next start -p 3123                   # use a FRESH port: an old server may still answer on the old one
node --env-file=.env <script>.mjs        # run CMS scripts (Node 24 is installed)
```
`npx payload migrate` fails on Node 24 (ERR_REQUIRE_ASYNC_MODULE); see §7 for how migrations are applied.

---

## 4. Code map

```
app/
  (website)/          public pages: page.tsx (home), trips/[slug], blogs/[slug], regions/[slug], countries/[slug],
                      travel-info/[slug], about-us, why-us, our-team, csr, legal-documents, faqs, gallery,
                      video-gallery, plan-a-trip, private-treks, b2b-partners, booking, contact-us, packing-list,
                      visa-info, upcoming-departures, privacy-policy, terms-and-condition, [...notfound]
  (payload)/          Payload admin (/admin) and Payload REST API (/api/<collection>)
  api/                custom routes: booking, booking-passport, contact, plan-trip, partner, newsletter,
                      brochure/[slug] (PDF), cron/publish-scheduled, site-settings, public/*, trips, blogs, team, health
  sitemap.xml, robots.ts, manifest.ts, opengraph-image.tsx, icons
components/           site UI (Footer, header/, TrekDetailClient, BlogDetailClient, BookingStepper, forms, galleries...)
components/payload/   admin customisations (logo, dashboard, avatar, preview button)
payload/
  payload.config.ts   CMS config (collections, Postgres adapter, Resend, CSRF list)
  collections/        Treks, BlogPosts, Regions, Pages, CompanyPages, SiteSettings, FooterSettings, NavbarSettings,
                      HomepageSettings, RegionsPageSettings, CountriesPageSettings, BlogSettings, ContactPages,
                      TeamMembers, Testimonials, Gallery, Faqs, Departures, Bookings, Inquiries, Payments, Media,
                      Users, Roles
  hooks/revalidate.ts on-demand revalidation of pages after CMS edits
  payload-types.ts    generated types
lib/
  cms-seo.ts          Google title/description from the CMS (page doc → Site Settings "Page SEO" by path → code fallback)
  merged-pages.ts     CMS pages merged into a better page (old URL 301s; menus link to the new home)
  lexical-renderer.tsx, lexical-text.ts   render Payload rich text
  cloudinary-loader.ts, email.ts, recaptcha.ts, api-error.ts, payload-select.ts
proxy.ts              request gate: blocks old bootstrap routes, rate-limits form endpoints per IP
next.config.mjs       CSP + security headers, image domains, inlineCss (keep on: proven faster), 301 redirects
legacy-redirects.json old WordPress addresses on THIS domain → closest live page (used by next.config.mjs)
src/migrations/       all schema migrations (applied by hand, see §7)
scripts/              older one-off scripts (seeding, migrations, old-blog import)
scripts/.out/         working tools for the CMS, checks and audits (git-ignored; key tools are force-added, see §6)
seo-plan/             SEO plan, keyword data, research notes, every post's source file, backups (see §9)
seo-proposal/, redesign-proposal/, reports/   client proposals and client reports (PDF/HTML)
.github/workflows/publish-scheduled.yml       blog scheduler
```

### Data and content model (what to edit where)
- **Trips** (`treks` collection, 59 entries): overview, itinerary days, inclusions/exclusions, cost panel, FAQs,
  gallery, SEO fields. Highlights are edited as one textarea (`highlightsText`, one per line). Trip page H2s use the
  trip name with the duration removed (`components/TrekDetailClient.tsx`, `trekName`). Trips have no drafts.
  Every trip page emits **FAQPage JSON-LD** server-side from the FAQs it shows (`app/(website)/trips/[slug]/page.tsx`).
- **Blog posts** (`blogPosts`, 81 live + drafts): drafts/versions enabled; fields `tags` (array of `{tag}`),
  `relatedTreks` (cards under the article), author (required: Krishna, id 38), `scheduledPublishAt` ("Publish on"),
  the in-article **Trek Card** is a `trekCardBlock` block inside the body. Article schema includes author jobTitle,
  url (/our-team), worksFor and sameAs from the team member. `/blogs` is sorted by last update and shows "Updated".
- **Company pages** (about, why-us, csr...): `companyPages`, SEO in `seoTitle`/`seoDescription`.
- **Travel-info pages**: `pages` collection.
- **Regions** (18): Google title/description fields on the region.
- **Every other page's Google title/description**: Site Settings → **Page SEO** (by path).
- **Footer**: `footerSettings` (bio, offices, social links, **affiliations** badges). The badge list in
  `components/Footer.tsx` is only the server-HTML fallback: change both.
- **Site Settings**: site name, contact, socials, review cards (Google 4.9/15), tracking IDs, `allowIndexing`
  (must stay **true**).
- Page titles: **no brand template**. Each page writes its own; ≤ 60 characters, keyword first.

Trip IDs used often: EBC 1, Manaslu 2, ABC 3, Langtang 6, Mardi 11, Gokyo 12, Annapurna Circuit 13, Poon Hill 15 (9 days),
Kailash 16, EBC heli tour 24, Upper Mustang 29, AC + Tilicho 34, ABC short 37, Everest View 38, Mardi + ABC 40,
Khopra + Mardi 43, Bhutan tour 54, Tibet EBC tour 56. (Trek 49 deleted 5 Dec; its URL 301s to trek 24.)

### Booking and payments
One-page booking on the trip page (`components/BookingStepper.tsx`, `app/api/booking/route.ts`), with an enquiry flow
when no traveller details are given. Payment options shown: **SWIFT bank transfer** (always on). PayPal and card are
**hidden in code** pending the client's PayPal account answers (comments in `BookingStepper.tsx` explain how to
re-enable: restore the `enablePaypal` branch and add `"paypal"` to `GATEWAY_VERIFIED_METHODS` in the booking route).
Deposit options: full, advance %, pay later. Emails go out through Resend; all forms use reCAPTCHA and rate limits.

---

## 5. How to deploy (exact routine)

1. Work on `dev`. Build locally: `npx next build --webpack` (must pass).
2. **Before** pushing: save the live head of all 29 page types:
   `node scripts/.out/head-diff.mjs --save seo-plan/.a1/head-before-<name>.json https://natureheaventreks.com`
3. Get Aryan's OK for anything that changes the live site.
4. Deploy: `git push origin dev && git push origin dev:main` (Hostinger builds `main`, takes ~3 min).
   Confirm the new build is live (e.g. a `/_next/static/...` file's Last-Modified changes).
5. **After**: `node scripts/.out/head-diff.mjs https://natureheaventreks.com file:seo-plan/.a1/head-before-<name>.json`
   (expect `LOST 0 | gained 0 | changed 0` unless a change was intended) and crawl every sitemap URL **slowly**
   (0.7 s gap; faster crawls get 504/307/403 from Hostinger). Expect all 200.
6. Keep `dev` and `main` identical. Update `CLAUDE.md` Progress (and this file if something structural changed).

CMS-only changes (content, titles) need no deploy: they show after revalidation; still check the page and its head.

---

## 6. Tools (scripts/.out)

`scripts/.out/` is in `.gitignore` (it also holds large temporary files). The reusable tools below are force-added
to git (`git add -f`); the bundled `.mjs` outputs are not, rebuild them from the `.ts` source:
```bash
npx esbuild scripts/.out/<f>.ts --bundle --platform=node --format=esm --packages=external \
  --banner:js="import {createRequire as __cr} from 'module';const require=__cr(import.meta.url);" \
  --outfile=scripts/.out/<f>.mjs
node --env-file=.env scripts/.out/<f>.mjs
```
Revalidation warnings printed by CMS scripts are harmless.

| Tool | Use |
|---|---|
| `head-diff.mjs` | Save/compare the full head (title, description, canonical, og:, twitter:, JSON-LD, icons) of 29 page types |
| `seo-audit.mjs` | On-page audit of every sitemap URL (titles, meta, canonical, H1, alt, broken links) |
| `a2-links.mjs` | Check every internal link inside published posts |
| `lcp.mjs` (`--desktop`), `axe.mjs` | Speed (FCP/LCP with throttling) and accessibility; local Lighthouse is blocked by Hostinger (403) |
| `md-to-draft.ts` | Turn a reviewed post `.md` (from `seo-plan/posts/`) into a CMS draft. `FILE=<md> DRY=1` first; `UPDATE=<id> ON_TOP=1` puts a draft on top of a live post. Hangs on body lines starting with `#` that aren't `##`/`###`; needs a clean Slug cell |
| `post-extras.ts` | Set tags, related treks and Trek Card: `ID= TAGS="a,b" TREKS="1 12" CARD=1` |
| `sched.ts` / `sched-show.ts` | Set/show "Publish on": `SET="<id>=<ISO UTC>"`. Refreshing a draft clears its date: re-run `sched` after |
| `new-post.sh` | All three in one: `bash scripts/.out/new-post.sh <md> "<tags>" "<trek ids>" <card id> <ISO>` |
| `publish-now.ts`, `unpublish.ts`, `verify-drafts.ts` | Publish a draft now / unpublish / final check of drafts |
| `seo-set.ts` | Set titles/descriptions from a JSON list (`FILE=...`); skips posts that have a draft on top |
| `trek-upgrade.ts` + `trip-specs/*.json` | Trip page upgrades: `SPEC=scripts/.out/trip-specs/<slug>.json [DRY=1]` (backups in `seo-plan/trip-upgrades/backup/`) |
| `media-search.ts`, `media-url.ts`, `set-alt.ts` | Find media, get a viewable URL, set alt text (after looking at the photo) |
| `status.ts`, `schema-check.ts`, `trek-*.ts` | Status dumps, schema check, trip data reads/fixes |

Manual scheduler run: `gh workflow run publish-scheduled.yml --ref main`.

---

## 7. Gotchas (learned the hard way)

- **Hostinger deploys do NOT run database migrations.** Code that adds/changes CMS fields needs its migration applied to
  the live DB **before** the push, or every query on that collection fails (28 Oct 2026: all trip pages 404 for ~1 h).
  Apply with a small pg script that runs the SQL and inserts into `payload_migrations` (examples:
  `scripts/apply-page-seo-migration.mjs`, `scripts/apply-blog-schedule-migration.mjs`). Order: write migration →
  apply → verify columns exist → push code → re-check every sitemap URL (a broken build prerenders trip pages as 404
  and they cache for 24 h).
- **`payload.update` on a blog post with a newer unsaved draft flips the post to draft** (it disappears from the site).
  Check versions first (`payload.findVersions`). Trips and pages have no drafts.
- **In Next metadata, a key set to `undefined` wipes inherited values** (A0 removed og:/twitter: from 19 pages while a
  title-only check passed). Always compare the full head.
- Hostinger returns 504/307/403 to fast or some automated clients. Crawl with a 0.7 s gap. It also refuses some GitHub
  Actions machines, which is why the scheduler retries on separate machines (fixed 20 Dec).
- Git converts `.tsv` to CRLF; strip `\r` before using them as data.
- A post without an author fails validation (post 8 had none).
- Footer badges come from the CMS after page load; `components/Footer.tsx` holds only the fallback. Change both.
- `next dev` rewrites the managed block in `AGENTS.md`; text outside its markers is kept.
- There is no local `main` branch; use `origin/main`.

---

## 8. History: everything done so far

### Sep – Oct 2026: build, migration, redesign (proposal phases 1–2)
- New Next.js + Payload site built (first commit 23 May 2026) on Supabase Postgres, Cloudinary, Hostinger.
- Site backup taken (kept on Aryan's external disk only).
- **Old site retirement:** 371 old URLs (incl. GSC-only ones) 301 to the new site via `.htaccess` on the old hosting,
  verified 371/371. 29 best old articles moved into the CMS. GSC Change of Address accepted 10 Oct.
  Old domain stays registered and its hosting stays while the redirects live there.
- One-page booking on the trip page; B2B partners page and form (inquiry type `b2b_partner`).
- Speed: mobile PageSpeed 86 / desktop 93 (accepted); `inlineCss` on (A/B: mobile FCP 1.42 s vs 3.37 s).
- Security: CSP enforced, security headers, rate limits, old bootstrap routes blocked.
- Accessibility: contrast fixes (brand gold #8f6618), WCAG AA work.
- Homepage design final (client approved). Client report `reports/Nature-Heaven-Progress-Report-2026-10-11.pdf`.
- 15 Oct: admin blog preview + public URL box + sharp editor images; trip highlights one-per-line box; brand removed
  from auto titles (was doubled on 53 pages); 66 titles rewritten ≤ 60 chars; trip-name headings; SEO audit fixes
  (robots no longer blocks `/_next/`, canonicals, breadcrumb + Article schema, region H1s). Audit after: 0 issues.
- 25 Oct GSC review: impressions 7× since 14 Oct, average position 27 → 13. Earlier clicks were the client's own devices.

### 28 Oct: SEO responsibility handed to Aryan
- Master plan `seo-plan/SEO-MASTER-PLAN.md`, keyword clusters, blog inventory.
- **A0** Google titles/descriptions editable in the CMS for every page (migration `20261028_120000_page_seo`).
  ~1 h outage because the deploy ran before the migration; fixed, verified 187/187 URLs.
- **A1** 7 posts got CTR titles/descriptions. **A2** 15 broken/malformed links in posts fixed, 26 trip links added.
- Posts 54 (travel insurance) and 46 (Everest without oxygen) improved; essential-packing-list 301 → /packing-list.

### Nov 2026: content engine
- 30 Oct–3 Nov: first new post (90, Mardi Himal difficulty), 5 old admin drafts reviewed and published (37, 51, 42, 89, 57),
  posts 91–95 written (Mardi cost, EBC December, Poon Hill, ABC winter, best treks December).
- 3 Nov: Open Graph tags restored on 19 pages, sharp favicon, site-name signals, author photo on /blogs.
  **Blog scheduler** built ("Publish on" field + GitHub Action). Security: Next 16.4.4 + patched deps.
- 13 Nov: GSC review and plan; titles for Bhutan tour, helicopter post, safety post; Everest enquiry links;
  post 93 rebuilt as an itinerary guide; 85 Manaslu cost rewrite; insurance pages merged into post 54 (301);
  posts 96–100 scheduled; A3 duplicate best-time post 40 → 301 to 48; A4 thin post 8 → 301 to festivals page.
- 22 Nov: 54 more old WordPress 404 addresses 301'd (`legacy-redirects.json`); TravelAgency schema `sameAs` from the CMS;
  "Certificate of Excellence" badge removed; Next.js 16.4.6 security upgrade; December calendar (101–111) researched and
  scheduled; factual trip fixes (Mustang permit text, Langtang day 3/grade, Kala Patthar, Bhutan text).
- 26 Nov: **10 trip pages upgraded** (EBC, ABC, Mardi, Manaslu, Gokyo, Everest View, Langtang, Upper Mustang, EBC heli,
  Kailash): new meta descriptions, overviews with internal links, "Cost and what's included" panel, best time/altitude
  panel, 15–20 FAQs each, generic panels removed. Backups in `seo-plan/trip-upgrades/backup/`.

### Dec 2026
- 5 Dec: FAQPage JSON-LD on all trip pages; duplicate heli trip 49 merged into 24 (301, then deleted, backup kept);
  55 duplicated FAQ entries detached from treks 1 and 2; 54 photo alt texts written after viewing each photo;
  wrong photos removed from Kailash and Gokyo galleries; Poon Hill upgraded (9 days, client's itinerary);
  clickable links inside trip FAQ answers; CTR titles for trek 54, posts 27/21/65/52/28 and the homepage.
- 5 Dec: 4 weak posts rewritten as drafts on top of the live posts and scheduled (63 Tibetan culture, 50 Tilicho,
  61 How cold is Everest, 57 Religion in Nepal) – all live by 17 Dec.
- 9 Dec: GSC review 1 Nov–8 Dec: 165 clicks, 95 from Nepal (mostly self-clicks), ~2 real foreign clicks/day; average
  position ~15 → ~28 during Google's core update (10–24 Nov). Trip pages rank 50–85. Backlink plan written.
- 16 Dec: posts 103–106 live; security updates (dompurify 3.5.1, ws, cross-spawn...; 0 critical/high); backlink targets
  researched (`seo-plan/backlinks/`); **TAAN footer badge** now links to our member page
  https://www.taan.org.np/members/2019-2094 (visitors had been getting a dead link).
- 20 Dec: scheduler failure emails explained and fixed (Hostinger refuses some GitHub machines; retries now use 3 separate
  machines). No post was missed.
- 22 Dec: post 108 (Gokyo) published on schedule. This handbook written.

### Content published (by schedule)
Nov: 92 EBC in December, 93 Poon Hill itinerary, 94 ABC in December, 95 best treks in December, 96 Nepal without a guide,
97 EBC cost, 98 best treks for beginners, 99 Everest helicopter tour cost, 100 Poon Hill vs Mardi Himal.
Dec: 101 Nepal in January, 102 EBC in Jan/Feb, 103 Annapurna Circuit cost, 104 Annapurna Circuit itinerary,
105 Is EBC safe, 106 Langtang itinerary, 107 tipping guides and porters, 108 Gokyo Lakes itinerary and cost.
**Still scheduled (09:00 Nepal / 03:15 UTC):** 109 Upper Mustang cost and permits (25 Dec), 110 cheapest and shortest
treks (28 Dec), 111 best treks in spring (31 Dec). Each post's source, keyword research and sources are in
`seo-plan/posts/<date>-<slug>.md`.

---

## 9. The plan (what happens next)

Targets (master plan): 400–700 real Google clicks/month by end of Jan 2027, **1,000–2,000 by Apr 2027**.
Phases: A quick wins on existing pages (done) · **B** new content, 6–10 posts/month, one every 3–4 days ·
**C** trip (money) page upgrades (11 done; more to do) · **D** off-site authority · **E** measurement and client reports.

### Post workflow (agreed with Aryan)
Keyword + competitor research (foreign markets) → full post as a `.md` file in `seo-plan/posts/` with CMS fields,
body, FAQs, sources and "Notes for Aryan" → Aryan reviews → CMS draft (`new-post.sh`) → scheduled or published with
his OK → add 2–3 links to the new post from related posts and trip pages → request indexing in GSC → re-check position
~4 weeks later. Rules for every post: answer first, real facts with dates, FAQs, internal links to the matching trip,
Trek Card, tags, related trips, real photos (viewed), title ≤ 60 chars.

### Backlinks (phase D, nothing sent yet)
Plan `seo-plan/2026-12-09-backlink-plan.md`; targets `seo-plan/backlinks/guest-targets.md` (15) and
`pr-and-listing-targets.md` (17). Suggested order: Google Business Profile check (new domain), SourceBottle and
Source of Sources sign-ups, We Are Global Travellers, Trails Worth Hiking podcast (Langtang pitch), The "Good Tourism"
Blog, UKHillwalking. Several sites ban AI-written text, so **Krishna writes guest articles himself**; the AI supplies
topic, outline and fact-checks. Rejected: Nepali Traveller, travelmag.co.uk (paid link placement), KEEP (paid, nofollow).

### Regular checks
- GSC: re-check CTR of the 5 Dec titles; GSC compare export early January; weekly GSC check; monthly client report.
- After each post goes live: links from related posts/trip pages, GSC indexing request.
- `npm audit` (5 moderate in drizzle-kit have no fix; 0 critical/high is the bar). Don't merge Hostinger's auto PRs.

---

## 10. Open items and questions for the client

- **Trip data to fix (client must confirm):** Tilicho trip 34 (wrong gallery photos #594/#595/#598, duplicates, altitudes,
  one FAQ with the answer in the question, 16-day price lower than 14-day AC); Upper Mustang trek 29 page permit text;
  Everest View 38 repeats day 4; ABC short 37 says 9 days but lists 10; Langtang 13-day starts at Syabrubesi; Dole 4,038 vs 4,200 m;
  Khopra 3,700 vs 3,660 m; Bhutan tour 54 still has Everest accommodation/meal text; is Tibet tour 56 still sold (Kerung closed)?;
  Mardi Himal trip says "easy" (post says moderate); `/travel-info/guides-mandatory-for-trekkers` states the guide rule flatly.
- **People/trust:** TAAN lists Bed Prasad Ghimire as key person while the site presents Krishna Ghimire; Krishna's role
  ("CEO" in CMS vs "Senior Himalayan Specialist" in bylines), guiding years, licence, headshot; who has walked the new
  Langtang route since the flood.
- **Reviews:** TripAdvisor rating/count, Facebook rating (5.0 unverified), GBP share link. Homepage "Why" defaults
  ("Award Winner/TripAdvisor Choice Award", "Oxygen Supported", "Eco") are unverified and show because the CMS list is empty.
- **Footer/business:** "Registration No. 4893"; public natureadventure603@gmail.com in the footer; partner 24 h reply promise;
  analytics before/after cookie consent; a real test booking + partner enquiry; PayPal account details (PayPal hidden until then).
- Post 54 links twice to himalayanguardian.com with a referral code (sponsored? ask Aryan).
- SEO leftovers: 2 tours without cover image; some Cloudinary images still JPEG; /regions, /countries, /video-gallery
  not linked from any page; blog categories messy; A6 the client should stop clicking the site from Google (distorts GSC).

---

## 11. Where to find things

| Need | File |
|---|---|
| Day-by-day progress log, gotchas | `CLAUDE.md` |
| SEO strategy, targets, roadmap | `seo-plan/SEO-MASTER-PLAN.md` |
| GSC reviews and plans | `seo-plan/2026-11-13-gsc-review-and-plan.md`, `seo-plan/2026-11-22-audit-money-pages-december.md` |
| Every post (research + body + sources) | `seo-plan/posts/` |
| Trip upgrades (specs, plan, backups, media alts) | `seo-plan/trip-upgrades/` |
| Keyword data | `seo-plan/keyword-clusters.tsv`, `autosuggest.tsv`, `blog-inventory.tsv` |
| Title/description change lists | `seo-plan/a1-final.tsv`, `ctr-2026-12-05(.done).json`, `seo-proposal/title-rewrites.tsv` |
| Backlinks | `seo-plan/2026-12-09-backlink-plan.md`, `seo-plan/backlinks/` |
| Head snapshots before each deploy | `seo-plan/.a1/head-before-*.json` (local) |
| Old-site redirects | `seo-proposal/redirect-map.csv`, `old-site-htaccess-FULL.txt`; on-domain: `legacy-redirects.json` |
| Client documents and reports | `redesign-proposal/`, `seo-proposal/`, `reports/` |

## 12. Starting a new session (checklist for any AI tool)

1. Read this file, then the newest entries of `CLAUDE.md` → Progress, then `AGENTS.md` (Next.js docs rule).
2. `git fetch && git status && git log --oneline -10`; make sure `dev` = `origin/main`.
3. Quick health check: homepage 200; `gh run list --workflow publish-scheduled.yml --limit 5`; scheduled posts went live.
4. Ask Aryan what to do; follow §2. One step at a time, show lists before bulk changes, verify (§5), log in `CLAUDE.md`.
