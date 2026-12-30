# Nature Heaven Treks & Expedition: project memory

Full hand-over (stack, rules, history, plan, tools): **`PROJECT-HANDBOOK.md`**. Read this first in every new chat. Update **Progress** at the end of every work session.

@AGENTS.md

## The project
- Website: https://natureheaventreks.com (Nepal private trekking agency; clients from UK, USA, Australia, Europe).
- Old site natureheaventrek.com (WordPress) is retired: 371 old URLs 301 to the new site via `.htaccess` on the old
  Hostinger hosting. Keep the old domain registered (auto-renew), keep the old GSC property, keep old hosting while
  redirects live there.
- Stack: Next.js 16 (webpack build; `next dev` uses Turbopack and breaks admin styling, so trust the live admin) +
  Payload CMS 3.90 on Postgres (Supabase). Images on Cloudinary (`lib/cloudinary-loader.ts`, `f_auto,q_auto`).
- Hosting: Hostinger, auto-deploys from `main`. Deploy = `git push origin dev && git push origin dev:main`.
  Keep `dev` and `main` identical.
- Admin: `/admin`. Blog author used on posts: Krishna Ghimire (teamMembers id 38).
- Only company phone/WhatsApp: **+977-9851218358**.

## Working rules (from Aryan; do not break)
1. **No change on the live site without Aryan's OK.** Local testing is fine. Do only what was asked; no frontend
   changes when he asked for backend, etc. Blog posts go to the CMS as drafts; publish after his approval.
2. Everything must earn revenue, ranking or traffic. No garbage pages/links/content. Old URLs are migrated or 301'd.
3. One step at a time. Show lists (titles, rewrites, merges) for approval before applying them in bulk.
4. Never enter passwords or tokens; never upload the backup anywhere (it lives on Aryan's external disk).
5. Don't merge Hostinger's automatic vulnerability PRs. URLs never change. PayPal and bank transfer must keep working.
6. Commit messages end with the Co-Authored-By line given by the harness.
7. **All content goes through the CMS** (titles, meta descriptions, page text, posts): update the Payload CMS, and
   the site renders from it. Never hardcode content or SEO text in .ts/.tsx/.html/.js. If a page has no CMS field
   for it, propose adding the field first.
8. Validate facts on the web before publishing (prices, altitudes, rules, dates), and make every meta description
   promise only what the article actually covers.

## Gotchas (learned the hard way)
- **Hostinger deploys do NOT run database migrations.** Any code that adds/changes CMS fields needs
  `npx payload migrate` run against the live DB **before** the push, or every query on that collection fails
  (28 Oct 2026: A0 broke all trek pages and the treks/regions/siteSettings APIs until the code was reverted).
  `npx payload migrate` itself fails on Node 24 here (ERR_REQUIRE_ASYNC_MODULE), so apply migrations with a small
  pg script that runs the SQL and inserts into `payload_migrations` (example: `scripts/apply-page-seo-migration.mjs`,
  batch 19). Order: write migration → run the apply script → verify columns exist → push code → re-check every
  sitemap URL (a broken build prerenders trek pages as 404 and they cache for 24 h).
- Git converts .tsv files to CRLF; strip `
` before using them as data (`sed -i 's/
$//' file`).
- `payload.update` on a **blog post that has a newer unsaved draft** flips the post to draft = it disappears from
  the live site. Check versions first (`payload.findVersions`), or restore the last published version after.
  Treks and pages have no drafts, so they're safe.
- **Guide rule wording:** the 2023 licensed-guide requirement is disputed for the Annapurna region (some sources say
  strictly enforced, others excluded or unenforced; no current official notice found as of Nov 2026). Never write
  "legally required" or "not legally" for Annapurna treks; say it is reported as inconsistently applied, check on booking.
  Restricted areas (Manaslu, Upper Mustang etc.) are different. Do not state company practice (e.g. "our guides carry...")
  unless the trek page or Aryan confirms it.
- Trek page data errors seen 3 Nov, not yet fixed: Poon Hill (id 15) says 7 days but lists 9, and Day 3 "via Ulleri" is
  backwards; Everest View (38) repeats day 4; ABC short (37) says 9 days but lists 10; Langtang (6) says "easy" with a
  4,773m high point. /travel-info/guides-mandatory-for-trekkers states the guide rule flatly.
- **Before every push compare the full head on all page types** (`scripts/.out/head-diff.mjs`). A0 passed a title-only check while removing og:/twitter: from 19 pages. In Next metadata, a key set to undefined wipes inherited values.
- Test production locally with `npx next build --webpack` then `next start` on a fresh port (an old server may still hold the port and answer with the old build).
- Refreshing a draft with `md-to-draft` (UPDATE=id) + `post-extras` **clears its "Publish on" date**: re-run `SET="id=..." sched.mjs` after and check.
- Blog post 8 had no author and couldn't be saved; any post without an author fails validation.
- Blog post fields for every new post: `tags` (array of {tag}), `relatedTreks` (trek IDs; cards under the article),
  and the in-article **Trek Card** which is a `trekCardBlock` block inside the body (not a field). Scripts:
  `scripts/.out/tags-90.ts`, `trekcard-90.ts` (change the id). Trek IDs: Mardi 11, Poon Hill 15, ABC 3,
  ABC short 37, Mardi+ABC 40, Khopra+Mardi 43.
- **Look at library photos before using them** (download at `c_limit,w_700` and Read them). File names and gallery
  names lie: "Mardi Himal with ABC" photos were ABC sunrise shots; a "Khopra Danda" photo was cooking pots. Real Mardi
  ridge photos are media #313/#314/#315 (dups #604/#606). Never write alt text for a photo you have not seen.
- Scripts against the CMS: write TS in `scripts/.out/`, bundle with
  `npx esbuild <f>.ts --bundle --platform=node --format=esm --packages=external --banner:js="import {createRequire as __cr} from 'module';const require=__cr(import.meta.url);" --outfile=<f>.mjs`,
  run with `node --env-file=.env <f>.mjs` (DB env var is `DATABASE_URI`). Revalidation warnings in scripts are
  harmless; a deploy rebuilds pages.
- Local Lighthouse is blocked by Hostinger (403); use `scripts/.out/lcp.mjs` (`--desktop`), `axe.mjs`, `seo-audit.mjs`.
- Page titles: there is **no** brand title template. Each page writes its own; keep ≤ 60 chars, keyword first.
- Trek page H2s use the trek name with the duration stripped (`components/TrekDetailClient.tsx`, `trekName`).
- Trek highlights are edited as one textarea (`highlightsText`, virtual) and stored in the `highlights` array.

## History (what's done)
- Sep–Oct 2026, Redesign & Cleanup proposal (NPR 85k, 3 phases): backup; old URLs 301 (371/371 verified);
  29 old articles moved into the CMS; GSC Change of Address accepted 10 Oct; one-page booking; speed (mobile 86 /
  desktop 93 accepted); CSP enforced; accessibility; B2B partners page; homepage design final (no redesign);
  client progress report `reports/Nature-Heaven-Progress-Report-2026-10-11.pdf`.
- 15 Oct: admin blog preview + public URL box + sharp editor images; trek highlights one-per-line box;
  brand removed from auto titles (was doubled on 53 pages); 66 titles rewritten ≤ 60 chars; trek-name headings;
  SEO audit fixes (robots no longer blocks `/_next/`, canonicals, breadcrumb + Article schema, region H1s,
  `/contact-us/contact-us` 301). Audit after: 0 issues on titles, meta, canonical, H1, alt, broken links.
- 25 Oct: GSC review. Impressions 7x since 14 Oct (avg position 27 → 13). Pre-October clicks were the client's own
  devices (confirmed 28 Oct), so the real baseline is ~1–3 clicks/day.
- 28 Oct: client gave Aryan full SEO responsibility (6–10 posts/month). Master plan written.

## Current focus: SEO growth
Plan: **`seo-plan/SEO-MASTER-PLAN.md`** (baseline, strategy, post rules, 6-month roadmap, files).
Targets: 100–300 real Google clicks/month by end of Nov 2026, 1,000–2,000 by Apr 2027.

### Progress (tick as done; newest notes at the bottom)
- [x] Master plan, keyword clusters, blog inventory (28 Oct)
- [x] A1 CTR rewrites: 7 posts updated in the CMS 28 Oct (Kathmandu post kept: CTR already 7.5%).
      Final list + checks in `seo-plan/a1-final.tsv`. Re-check their CTR in GSC around 11 Nov.
- [x] A0 live 28 Oct (68462d2, migration 20261028_120000_page_seo applied directly). Outage ~1 h on 28 Oct:
      trek pages 404 until the DB was migrated and the site rebuilt. Verified: 187/187 URLs 200, 41/41 titles unchanged
      (`node scripts/.out/a0-verify.mjs`). Old notes:
      company pages' seoTitle/seoDescription filled 28 Oct. **After deploy:** run
      `PHASE=post node --env-file=.env scripts/.out/a0-fill.mjs` (fills Site Settings → Page SEO + region SEO fields
      from `seo-plan/a0-current-seo.tsv`), then check no live title changed.
      Where to edit now: treks/blogs/travel-info pages → their SEO fields; company pages → seoTitle/seoDescription;
      regions → Google title/description; everything else → Site Settings → Page SEO (by path).
- [x] A2 28 Oct: fixed 15 broken/redirecting/malformed links in posts (were invisible to the audit: absolute URLs),
      added 26 trek/region links where a post names the trek. Posts with no trek link 17 → 7.
      Skipped post 57 (pending draft; still has 2 bad links). Scripts: scripts/.out/a2-links.mjs (check),
      a2-apply.ts (fix). Pending drafts on published posts: 57, 51, 42, 37 (ask before touching).
- [x] 28 Oct: posts 54 (travel insurance) and 46 (Everest without oxygen) improved (facts checked, answer-first block,
      FAQs, links, fresher stats) and republished; essential-packing-list 301 → /packing-list.
      Open: post 54 links twice to himalayanguardian.com bookings with a referral code (sponsored? ask Aryan).
- [~] 30 Oct: the 5 admin "drafts" prepared as reviewed draft versions (89 new; 57/51/42/37 are LIVE posts with a
      draft on top: publishing replaces the live article). Details + URLs: `seo-plan/posts/2026-10-30-five-drafts-review.md`.
      Script: `scripts/.out/fix5.ts`. Publish order suggested 37 → 51 → 42 → 89 → 57, one every 1–2 days.
      Removed from 57's draft: media #792 (competitor "Hop Nepal" watermark; do not use anywhere) and #794 (AI image).
- [x] 30 Oct: Mardi Himal difficulty (id 90) PUBLISHED by Aryan. 3 Nov: 11 published posts now link to it
      (`scripts/.out/link-to-90.ts`). Site 187/187 OK on 3 Nov.
- [~] 3 Nov: next 5 topics researched + publishing calendar (every 2 days from 4 Nov, alternating the 5 ready drafts
      with 5 new posts): `seo-plan/posts/2026-11-03-next-5-topics-and-schedule.md`. New posts in order:
      Mardi cost → EBC in December → Poon Hill beginners → ABC in winter → Best treks in December (hub).
- [~] 3 Nov: all 5 new posts drafted in the CMS, each with its own research note in `seo-plan/posts/2026-11-03-*.md`:
      91 Mardi cost, 92 EBC December, 93 Poon Hill beginners, 94 ABC winter, 95 Best treks December (hub, publish last:
      it links to the others). Ready drafts: 37, 51, 42, 89, 57. Post 90 is LIVE with a corrected DRAFT on top (publish it).
      Waiting for Aryan's review, then he says "run the scheduler". After publishing post N, add 2-3 links to it from
      related posts. Script for a final check: `scripts/.out/verify-drafts.ts`.
- [~] 3 Nov: published by Aryan: 91, 89, 57, 51, 42, 37. Draft 90 = live + corrected draft on top (Publish it). 92-95 on hold:
      foreign competitor review says what to change first: `seo-plan/posts/2026-11-03-foreign-competitor-review.md`.
      Local fixes NOT yet deployed: b47eb3a (19 pages lost OG tags since A0; favicon; site-name signals), e9b071e (author
      photo on /blogs). After deploy: `node scripts/.out/head-diff.mjs https://natureheaventreks.com file:seo-plan/.a1/head-before-b47.json`.
- [x] 3 Nov: deployed OG fix, author photo, sharp icons (all 29 page types verified); security patch Next 16.4.4 + dompurify,
      undici, happy-dom overrides (npm audit: 0 critical/high). Scheduler live: blog field "Publish on" + hourly GitHub Action
      `.github/workflows/publish-scheduled.yml` calling `/api/cron/publish-scheduled`. Scheduled (09:00 Nepal): 92 on 6 Nov,
      93 on 9 Nov, 94 on 12 Nov, 95 on 15 Nov. Before those dates apply the changes in the competitor review, especially 93
      (keyword wrong) and 95 (Langtang status). The real publish path first runs on 6 Nov: check it that morning.
- [x] 13 Nov status check: scheduler worked (92 on 6 Nov, 93 on 9 Nov, 94 on 12 Nov published; 95 due 15 Nov). 195/195 sitemap
      URLs 200, head unchanged on 29 page types, Google now has our favicon, npm audit 0 critical/high. Not done: 93 and 94
      went live WITHOUT the competitor-review changes; 95 still has outdated Langtang text; post 90 correction unpublished.
      GitHub cron runs only 3-4 times/day (not hourly), so posts go live within ~8 h of their date.
      **Hostinger returns 504/307 when crawled fast** (~1 req/s, 53 of 195 failed); a slow crawl (0.7 s gap) was clean.
- [~] 13 Nov GSC review (28 days) + plan: `seo-plan/2026-11-13-gsc-review-and-plan.md`. Self-clicking still going on.
- [~] 13 Nov steps done: 95 draft gets dated Dec 2026 trail status (still scheduled 15 Nov). Step 3 LIVE in CMS: titles for
      Bhutan tour (trek 54), helicopter post 21 (+ facts, price, old contact block removed), safety post 44 (+ Nov status table).
      Step 4 (Everest enquiry links/cards on 21, 27, 61) PUBLISHED 13 Nov with Aryan's OK, plus post 90 correction and post 95
      (published early, schedule cleared). Deployed 363c588: /blogs sorted by updatedAt + "Updated" date on cards and articles.
      Verified: head 29/29 unchanged, 196/196 sitemap URLs 200. Script to publish drafts now: `scripts/.out/publish-now.ts`.
      Next: links to 95 from 92/94; step 5 (rework 93, 94); step 6 (merge insurance pages, Manaslu cost); then 5-10 new posts.
      Trek 54 still has Everest text in accommodation/meals: waiting for Bhutan hotel/meal facts from client.
- [x] 13 Nov (Aryan gave full approval, then went out): published 93 (Poon Hill rebuilt as itinerary guide), 94 (ABC December
      title), 85 (Manaslu cost rewrite: permits, Indian/Nepali rates, flood status). Clean-up: old-domain text in 72/79/86,
      post 21 QR WhatsApp link -> wa.me/9779851218358, post 21 headings, post 61 junk outbound links removed.
      Insurance merge LIVE (cbafe23): /travel-insurance and /travel-info/travel-insurance 301 -> post 54 (lib/merged-pages.ts,
      footer/menu/FAQ/packing/visa links point to post 54). Verified 194/194 sitemap URLs 200.
- [x] 13 Nov: 5 new posts written (research notes in seo-plan/posts/2026-11-1x/2x-*.md) and SCHEDULED 09:00 Nepal:
      96 trekking-in-nepal-without-a-guide (16 Nov), 97 everest-base-camp-trek-cost (19), 98 best-treks-in-nepal-for-beginners (22),
      99 everest-helicopter-tour-cost (25), 100 poon-hill-vs-mardi-himal (28). Later posts link to earlier ones (order matters).
- [x] A3 13 Nov: post 40 (best-time season-by-season) 301 -> post 48; post 48 cleaned (duplicate H1, empty heading) and retitled.
- [x] A4 13 Nov: post 8 (107 words) 301 -> /travel-info/know-festival-in-nepal. Posts 40 and 8 unpublished after the 301s went live.
- [~] A5 13 Nov: article schema author now has jobTitle, url (/our-team), worksFor, sameAs from the CMS team member. "Updated" date shown.
      Open: Krishna's role in CMS is "CEO/Expedition and Trekking Guide" but post bylines say "Senior Himalayan Specialist".
- Open for Aryan/client (13 Nov): trek 49 "EBC with Heli Tour" (US$1,200) duplicates trek 24 heli tour (US$1,300): merge?
      Trek page fixes still needed: Poon Hill 7 vs 9 days, EBC inclusions say Tengboche 2 nights, Langtang "easy"/4,998m,
      Khopra 3,700 vs 3,660, Bhutan tour Everest text. Late Nov: GSC re-check of A1 posts and Tilicho/geography/Tibetan titles.
- [x] 22 Nov: scheduler published 96 (16 Nov), 97 (19), 98 (22) on time. A3/A4 deployed (f7b0fa5), posts 40 and 8 unpublished.
      GSC 404 report (192 URLs, old WordPress addresses on this domain): 138 already redirected, 54 new 301s added to
      legacy-redirects.json (ddd4a91); live re-test 192/192 -> 200. Kailash trip page is "crawled, not indexed" (thin: upgrade).
      Reviews: CMS Google card 4.9 / 15 reviews + Maps link, "Certificate of Excellence" badge removed (retired programme),
      TAAN footer badge -> taan.org.np/members/2152 (Reg 609542259). TravelAgency schema sameAs from CMS (d85d8b0).
      Waiting for Aryan: TripAdvisor rating/count (site blocks bots), Facebook card numbers (5.0 unverified), GBP share link,
      homepage "Why" defaults (hard-coded "Award Winner/TripAdvisor Choice Award", "Oxygen Supported", "Eco") are unverified
      claims shown because the CMS list is empty. Next.js 16.4.4 flagged by build as having a known vulnerability (upgrade).
- [x] 22 Nov: Next.js 16.4.6 security upgrade (dca6d55; tested in a worktree, live verified 195/195, head unchanged).
      December calendar SCHEDULED (09:00 Nepal), all researched with sources in seo-plan/posts/2026-12-*.md:
      101 trekking-in-nepal-in-january (1 Dec), 102 everest-base-camp-trek-in-january-and-february (4), 103 annapurna-circuit-trek-cost (7),
      104 annapurna-circuit-trek-itinerary (10), 105 is-it-safe-to-trek-to-everest-base-camp (13), 106 langtang-valley-trek-itinerary (16),
      107 how-much-to-tip-trekking-guides-and-porters-in-nepal (19), 108 gokyo-lakes-trek-itinerary-and-cost (22),
      109 upper-mustang-trek-cost-and-permits (25), 110 cheapest-and-shortest-treks-in-nepal (28), 111 best-treks-in-nepal-in-spring (31).
      Helper: `bash scripts/.out/new-post.sh <md> "<tags>" "<trek ids>" <card> <ISO>` (check blocks/tags after; re-run post-extras if 0).
      Facts found that need client action: Upper Mustang permit is US$50/day since 18 Nov 2025 (trek 29 page still says US$500);
      Langtang 9-day Day 3 title empty, 13-day still starts at Syabrubesi; Poon Hill inclusions "8 nights"; Dole 4,038 vs 4,200m;
      Kala Patthar 5,545 vs 5,555m; ABC short US$666 vs Poon Hill US$1,066; AC Tilicho 16d cheaper than AC 14d;
      media #891 and #923 are AI images with wrong facts (do not use); blog categories messy (Travel info/trek/Blog).
- [x] 26 Nov trip page upgrades LIVE (CMS only, no code): EBC 1, ABC 3, Mardi 11, Manaslu 2, Gokyo 12, Everest View 38,
      Langtang 6, Upper Mustang 29, EBC heli 24, Kailash 16. Each: new meta description, overview with internal links,
      "Cost and what's included" panel (with the "room in the price" line), best time/altitude panel, 15-20 FAQs
      (booking facts + private/group), generic Arrival/Kathmandu/Currency/Visa panels removed. Langtang transport
      inclusion -> Thulo Syabru. Kailash has a dated route-status panel (Rasuwagadhi-Kerung closed since 26 Aug 2026).
      Tool: `SPEC=scripts/.out/trip-specs/<slug>.json [DRY=1] node --env-file=.env scripts/.out/trek-upgrade.mjs`
      (copies of specs in seo-plan/trip-upgrades/specs/; old fields in seo-plan/trip-upgrades/backup/).
      Verified: 10/10 pages show new content, head 29/29 unchanged, 196/196 sitemap URLs 200. Skipped Poon Hill 15
      (itinerary unconfirmed). Not done: image alts (look at photos first), FAQPage schema on trek pages (none exists),
      links to December posts once live, update the Kailash status when the border reopens.
- [x] 5 Dec: deployed a64d234: FAQPage JSON-LD on every trip page (server-side in trips/[slug]/page.tsx, from the FAQs
      the page shows; UI unchanged) + 301 /trips/everest-base-camp-with-heli-tour -> trek 24 (trek 49 was the same 1-day
      heli tour; full backup in seo-plan/trip-upgrades/backup/full-49-*.json; nothing in the CMS references it).
      Trek 49 deleted in the CMS 5 Dec (backup kept).
      55 old "FAQs"-collection entries detached from treks 1 and 2 (they doubled those pages' FAQs; still on /faqs;
      old links in backup/faq-collection-links.json). 54 alt texts written after viewing every photo (list + old alts:
      seo-plan/trip-upgrades/media.tsv). Kailash hero #374 looks AI-made (sparkle watermark); #371 Potala and #366 are
      not on the Kailash route; Gokyo gallery has #258 twice and an airport photo (#14). Links to posts 101/102 added on
      EBC, Gokyo, Langtang, Mardi. Verified: head 29/29 unchanged, 198/199 sitemap URLs 200 (the 1 is trek 49's 308).
      Poon Hill: Aryan says 7 days; itinerary lists 9 (needs his pick of which days to merge).
- [x] 5 Dec (later): Poon Hill 15 = 9 days (Aryan: keep the client's 9 days), upgraded like the other 10 (spec poon-hill-trek.json);
      posts 98 and 50 say 9 days. Kailash hero -> #368, #371/#366/#374 out of its gallery; Gokyo dup #258 and airport #14 out.
      Deployed 7ba821b: links inside trip FAQ answers are clickable (same <p> layout). CTR titles/descriptions LIVE (CMS):
      trek 54, posts 27, 21, 65, 52, 28 and the homepage ("Private Trekking Agency in Nepal | Nature Heaven Treks");
      list + old values: seo-plan/ctr-2026-12-05(.done).json, tool scripts/.out/seo-set.mjs (FILE=..., skips posts with drafts).
      Verified: head 29/29 (only / and Poon Hill changed, intended), 198/198 sitemap URLs 200.
      Re-check CTR of these in GSC around 19 Dec. Tibetan culture, Tilicho, how-cold, religion: rank 12-50, so a title won't fix them;
      they need content work. EBC cost post 97 already has Nepali/SAARC permit prices.
- [x] 5 Dec: 4 weak posts rewritten (plan seo-plan/2026-12-05-content-plan-4-pages.md, Aryan approved incl. neutral Tibet
      history wording) and saved as DRAFTS ON TOP of the live posts, SCHEDULED 09:00 Nepal: 63 Tibetan culture (8 Dec),
      50 Tilicho (11 Dec), 61 How cold Everest (14 Dec), 57 Religion in Nepal (17 Dec). Files: seo-plan/posts/2026-12-08/11/14/17-*.md
      (each with sources + "Notes for Aryan"). Until each publishes, do NOT run payload.update scripts on these 4 posts.
      Loaded with: md-to-draft UPDATE=id ON_TOP=1 -> post-extras -> sched. Converter hangs on body lines starting with "#"
      that aren't ##/### (e.g. "#807") and needs a clean Slug cell (no "(unchanged)").
      Client fixes found: Tilicho trip 34 gallery has wrong photos (#594 Mustang, #595 ABC, #598 Dhaulagiri; #529/#564/#592 dup
      of #563), its altitudes differ (Khangsar, Thorong Phedi, Muktinath), one FAQ has its answer in the question, price
      16d < 14d AC; Upper Mustang trek 29 permit still US$500 (now US$50/day); check Tibet tour 56 is still sold (Kerung closed).
      Media #820-824 (old Tibet images: collage, thumbnails, AI) and #790 (AI banner) dropped from posts; #306 has a photographer
      watermark; #450 camera stamp. After each goes live: request indexing in GSC; re-check positions ~4 weeks later.
- [x] 9 Dec: GSC review 1 Nov-8 Dec: 165 clicks, 95 from Nepal (mostly self-clicks), ~2 real foreign clicks/day; position ~15 -> ~28
      during Google's core update (10-24 Nov). Trip pages rank 50-85. Backlink plan: seo-plan/2026-12-09-backlink-plan.md.
- [x] 16 Dec: rewrites 63, 50, 61 and posts 103-106 are live (106 by running the scheduler by hand: `gh workflow run publish-scheduled.yml`;
      the 15 Dec 21:51 UTC run could not connect to the site for 10 min, cause unknown). 57 due 17 Dec, 107-111 still scheduled.
      Security ce81019: dompurify 3.5.1, ws 8.23.2, cross-spawn 7.1.2 (0 critical/high; 5 moderate in drizzle-kit, no fix).
      Verified: head 29/29 unchanged, 202/202 URLs 200. node_modules had vanished locally (cause unknown): `npm ci` restores it.
      Backlink targets checked: seo-plan/backlinks/guest-targets.md (15) and pr-and-listing-targets.md (17). Nobody contacted yet.
      TAAN page moved to https://www.taan.org.np/members/2019-2094 (already links to us). TAAN footer badge fixed 16 Dec (Aryan's OK): visitors had been
      getting the dead CMS link /members/2152. Footer badges come from the CMS (footerSettings > affiliations) after load;
      the list in components/Footer.tsx is only the server-HTML fallback, so change BOTH.
      Ask client: TAAN key person is Bed Prasad Ghimire, site presents Krishna Ghimire; Krishna's years, licence, headshot;
      who has walked the new Langtang route.
- [x] 20 Dec: scheduler failure emails (15, 17, 18, 20 Dec): Hostinger refuses some GitHub machines (timeouts; a 403 seen in the
      20 Dec test), and all retries came from one machine. publish-scheduled.yml now retries on up to 3 separate machines and only
      fails (emails) if all 3 fail. No post was missed: 57 live 17 Dec, 107 live 19 Dec; 108-111 still scheduled (22, 25, 28, 31 Dec).
- [x] 30 Dec: GSC review 1-28 Dec in `seo-plan/2026-12-30-gsc-review.md`: 37 clicks, only 6 from outside Nepal. Site healthy (206/206 URLs 200,
      head 29/29 unchanged, posts 108-110 live, 111 due 31 Dec). Waiting for Aryan's OK: post 64 old Everest permit fee (US$11,000 -> 15,000)
      and the other steps in that file. mysql2 advisory (high, unused by our code) for the next security round.
- [x] 30 Dec: Bhutan tour (trek 54) updated in the CMS from the client's answers: 8 of 25 new photos (media 940-947), alts on 686-691, 7 new
      panels (cost, hotels, meals, flights, visa/SDF, festivals, guides), 55 vague FAQs -> 20, hotel + meals per day, inclusions/exclusions, meta
      ("9 days in Bhutan" was wrong: 7). Spec seo-plan/trip-upgrades/specs/nepal-bhutan-tour.json, backup full-54-2026-12-30.json.
      Trip pages cache 24 h (`revalidate = 86400`): script edits show after that, after a Save in the admin, or after a deploy.
      Tools: trek-upgrade now takes dayFields + exclusionsReplace; new scripts/.out/upload-media.ts (LIST=, OUT=).
      Ask client: solo price 4,166 (site) or 4,666 (their note); 14+ price; Chitwan hotel; photo permission (one unused photo shows a
      "HimaQuest Tours" sign). Bhutan Spirit Sanctuary left out: 5-star. Paro Tshechu 2027 published as 18-22 March (client said 19-22).
- [x] 30 Dec: removed the hard-coded "5.0 (420 Reviews)" / "Certificate of Excellence" from all trip pages and the made-up defaults in
      ReviewPlatforms (ratings now only from the CMS). Post 64: permit US$15,000 + new description (backup blog-64-2026-12-30.json).
- [~] 30 Dec **Recovery plan: `seo-plan/2026-12-30-recovery-plan.md` (current priority).** Site-wide drop in two steps (~23 Nov, ~21 Dec) in line with the
      Nov and Dec core updates. Stop new posts after 111; fix GBP (wrong category, slogan in name), reviews (15 vs median ~214), merge overlapping
      posts, first-hand money pages, real links. Waiting: GSC access or Crawl stats/Links export, client material, OK on the merge list.
- [~] 30 Dec: post list `seo-plan/2026-12-30-post-list.md` (15 merge, 17 improve, 16 watch, 35 keep). PROPOSAL, waiting for Aryan's OK.
      Posts 34, 66, 75 still say Langtang starts at Syabrubesi (wrong since the Aug 2026 flood): fix first once approved.
- [x] 30 Dec: 15 overlapping posts merged (Aryan's OK): useful parts moved into the target posts/trips in the CMS, 301s in `next.config.mjs`, old posts
      (36, 39, 29, 82, 110, 43, 34, 78, 60, 80, 86, 88, 26, 31, 22) unpublished (still in the CMS). Backups of all edited docs: seo-plan/trip-upgrades/backup/merge-2026-12-30/ (local).
      Langtang start fixed in posts 66 and 75. Post 22 -> /travel-info/facts-about-mt-everest (page 290, facts moved; its false Pemba Dorje speed record left out).
      Page 290 still says the Death Zone has "8%" of sea-level oxygen (it is about a third): not approved to edit.
      Still wrong, not approved to edit: trips 47, 48 and 28 start at Syabrubesi. Competitor analysis: `seo-plan/2026-12-30-breeze-adventure-analysis.md`.
- [ ] A6 Client stops self-clicking
- [~] B Month 1 posts. Post 1 "Mardi Himal Trek Difficulty" is CMS draft **id 90** (30 Oct), waiting for Aryan to
      review/publish in the admin. Converter: `scripts/.out/md-to-draft.ts` (FILE=<md> DRY=1 → then without DRY). Source file:
      `seo-plan/posts/2026-10-30-mardi-himal-trek-difficulty.md` (keyword research at top, CMS fields, body, sources).
      Workflow agreed 30 Oct: research → full post as a file → Aryan reviews → he says what to publish/delete → then CMS.
      Cadence promised to client: one new post every 3–4 days. Next candidates: Mardi Himal cost; Gosaikunda itinerary;
      Khopra Danda; Poon Hill for beginners; EBC/ABC/Langtang in December.
      Note: trek page /trips/mardi-himal-trek says difficulty "easy"; post says moderate → fix the trek field.
- [ ] C Trek page upgrades (cost table, permits, best time, FAQ)
- [ ] D Off-site authority (GBP, TripAdvisor, directories, partners)
- [ ] E Weekly GSC check / monthly client report

### Open questions for the client
- Footer "Registration No. 4893"; public natureadventure603@gmail.com in footer; partner 24h reply promise;
  analytics before/after cookie consent; a real test booking + partner enquiry.
- Remaining open SEO items: 2 treks without cover image (Kathmandu Valley Heritage Tour, EBC with Heli Tour);
  some Cloudinary images still served as JPEG; /regions, /countries, /video-gallery not linked from any page.
