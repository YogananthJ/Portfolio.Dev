# STEP 08 — GitHub activity dashboard and reliable data

STEP 07.1 is accepted. Execute STEP 08 only in Yogananth J’s existing React, TypeScript and Vite portfolio. Read this entire specification, apply permanent instructions and Portfolio-Playbook.md where available, inspect the local code, implement, visually review, test, repair and retest. No need for past chat. Do not begin STEP 09. Do not install packages or agents, change external repositories, commit, push, publish or deploy.

## 1. What a visitor should learn

Make it easy to see what YogananthJ has been working on, which languages appear across public repositories and how recent the data is. Visitors should still find useful links when any provider is unavailable. Preserve the existing portfolio identity, responsive preferences, URL navigation, lazy loading and export functionality. No activity scores, fake contributions, sample production history, animated live indicator, fake zeroes or new account permissions.

## 2. Inspect and establish a baseline

Inspect src/components/GitHubActivitySection.tsx, its App.tsx wrapper, actual section anchor and navigation, server/proxy route if present, shared data consumers, src/utils/projectInsights.ts and print styles including #github-pdf-report-container. Find any other consumers of the dashboard cache, including project dialogs, before changing its format. Check the existing date ranges, heat map keyboard and touch controls, repository links, export dialog, JSON and print behavior. Preserve unrelated changes. Capture desktop and phone baselines.

Reference reviewed in YogananthJ/Portfolio.Dev at edf14ab1ffe18e9470221dca691948bc5c32f2c0, src/components/GitHubActivitySection.tsx. The local workspace may be newer and is authoritative. Reproduce before changing.

- The snapshot uses github_telemetry_cache_v4 with a 30-minute TTL. Repository pagination stops after three pages and can stop early on failure. A partial sum can appear under “Across all public repositories”.
- Around lines 437–460, a failed calendar lookup can turn eventsData.length into fetchedTotalContribs and use event-derived days as exactContributions. Around lines 469–476, an older series can acquire a new timestamp. Missing dates can look like zero. Audit the UI, dialogs, exports and old cached records for those paths.
- Around lines 531 onward, languages are derived by counting each repository’s primary language. Show what that measures. Do not imply code volume, expertise or time spent.
- Verify the local findings with controlled fixtures. No need to hit live limits. Use focused typed helpers for validation, aggregation, date handling and request state if helpful. Keep dashboard-only code out of eager app chunks. Avoid global CSS or unrelated routing changes.

## 3. Visual design — one readable dashboard

Use the existing section number, heading scale, cream and dark surfaces, hard borders, accent tokens, spacing densities and existing icon set. Replace dense telemetry jargon with short, descriptive labels. Preserve access to existing useful information and actions.

1. Header “GitHub activity” with @YogananthJ linking to https://github.com/YogananthJ. Show the last successful update with a readable absolute date/time and timezone available. Include Refresh and the existing export action. On small widths let actions wrap below the heading without clipping or shrinking the title.
2. Compact summary strip. Prioritize public repositories, stars on the repositories counted, most common primary language and contributions for a clearly stated period if known. Use restrained separators and aligned numbers. Prefer four columns when space permits, two on phones and one when labels no longer fit. A short caption must make each denominator or limitation clear.
3. Main visual “Contribution calendar”. Preserve the existing shorter and longer range controls, calendar interaction, legend and legitimate statistics. Place the selected range and its actual date span together. Emphasize a readable date and daily count when explored. Distinguish no activity, unknown and future dates. Preserve useful existing streaks only when supported by contiguous data. No fabricated calendar when coverage is absent.
4. Supporting content “Recent public activity” and “Languages by repository”. Use a balanced desktop pair and stack on narrow containers. Recent events should read like a concise list of actions with recognizable repository names, dates and genuine links. Render only validated event details. Retain existing repository discovery and expanded views where present. Show language counts alongside accessible horizontal bars and denominator text. If showing only the top five, account for remaining known languages in the denominator. Omit a language conclusion if none are reported.
5. One quiet status line for normal operation. Show a specific inline notice next to affected data during partial failure. Keep valid panels, profile link and usable export actions available. Avoid repeated warnings, loud banners for normal cached data or blocking the whole portfolio. Preserve existing layout during refresh and reserve enough loading space to avoid large jumps. Stop all loading placeholders after bounded completion or failure.

## 4. Data contract

Treat profile, repository list, public events and contribution calendar as distinct resources. Each needs an identifiable source, successful fetch time, availability and coverage where relevant. Keep the simplest representation that supports this. Preserve proper zero values. Unknown values should display “Unavailable” or an em dash with accessible context.

- Use the public profile count for public repositories. Never confuse it with 10 portfolio projects or 9 dedicated project repositories. Validate arrays, numeric fields, date shapes, account identity and required link fields. Keep external links safe and avoid injecting provider strings as HTML.
- Count unique repositories by stable ID. Sum stars only from known counts and state the exact scope. If a page fails, the cap is reached before coverage is complete, or count and coverage disagree, disclose loaded versus expected records when known. For example “Stars across 100 loaded repositories · 125 public repositories reported”. With no usable repository records and no confirmed zero, do not show zero stars. Preserve the request cap. Do not silently infer that a short or missing page proves completeness.
- For languages, one known primary language per unique repository. Exclude unassigned languages from the percentage denominator and disclose how many reported one. Use deterministic tie handling. State whether forks are included according to the existing policy. Do not present percentages as proficiency.
- Public event records are a bounded feed. Group by validated event date only for explicitly labeled event summaries. Never convert events into contributions, commits, annual totals, contribution streaks or missing calendar cells. A repository event on a date does not establish which repository earned a particular contribution. No inference of inactivity from missing results.
- Accept calendar data only from validated contribution responses. Preserve the existing same-origin proxy and permitted public fallback where available. A static preview may return HTML with HTTP 200. Check content type, payload and dates before accepting. Do not make a second request to the same throttled upstream via another route to bypass a limit.
- Normalize calendar dates as calendar days, deduplicate, sort and avoid timezone shifts. Distinguish an explicit count of 0 from an absent date. Ignore future padding. Compute the selected-period total only from matching dates, label incomplete coverage clearly and do not extrapolate. If an annual total is separately shown, its label and source period must remain explicit. If no reliable calendar is available, use a helpful message and link to the public profile. Keep the events list independent.
- Preserve honest distinctions in every surface including tooltips, accessible descriptions, cached reload, JSON, print preview and PDF. Remove unsupported “verified”, “live” and “calculated live” claims. Do not include mock values in shipping code.

## 5. Caching, failures and recovery

- Reuse the existing cache lifetime unless a local change requires otherwise. Use a validated, versioned, account-specific cache. Legacy v4 data may mix contributions and events. Never trust an ambiguous series. Migrate only independently valid fields or invalidate the unsafe parts. Preserve existing unrelated settings and project-modal cache compatibility. Handle corrupt JSON, wrong account, blocked storage and quota exceptions without breaking the UI.
- Fresh cache should avoid duplicate requests. Use last successful data per source if a refresh fails, retaining the true timestamp and an explicit saved-data label. Do not stamp old data with a new success time. Expose mixed freshness where applicable. A failed refresh must not erase a usable prior snapshot or turn unavailable data into zero.
- Deduplicate concurrent calls and rapid refreshes. Preserve bounded timeouts, handle navigation/unmount and prevent late responses from overwriting newer state. Do not create retry loops or periodic polling. Retain a deliberate, accessible manual retry for eligible sources. Prevent Retry and Refresh from bypassing the same cooldown. No user tokens, secrets, new backend requirements or client-side authentication.
- Follow GitHub’s REST rate-limit handling guidance at https://docs.github.com/en/rest/using-the-rest-api/rate-limits-for-the-rest-api#exceeding-the-rate-limit . Respect Retry-After when supplied and x-ratelimit-reset when remaining is zero. Use the later applicable valid deadline. When a secondary limit is indicated with no usable deadline, wait at least one minute before allowing a retry. A generic 403 alone does not establish quota exhaustion. Handle 429, forbidden access, 5xx, offline, timeout and invalid responses distinctly where useful. Do not claim an exact reset time without evidence. Respect provider-specific limits. Suppress subsequent requests to a known blocked provider during its cooldown. Re-enable eligible manual actions on expiry without requiring a page reload.
- Keep the existing separate per-repository session behavior in ProjectModal. A prior test observed one request across three opens for a mocked repo 403. Retain it. Do not expand this step into a site-wide API rewrite.

## 6. Accessibility and exports

Use semantic headings, button names, visible keyboard focus and a short polite status for user actions. No focus theft on asynchronous updates. Support keyboard, pointer and touch access to day information without requiring hundreds of Tab stops. Provide a readable text alternative for the calendar. If using a keyboard grid, use one tab stop and meaningful arrow navigation, with accessible date, count and missing status. Avoid color-only information. On phones keep the document within the viewport. If necessary allow only the calendar itself to scroll horizontally with a clear cue, keyboard access and the latest dates initially visible. No tiny illegible full-year grid.

Respect reduced motion for counters, transitions and scrolling. Check all four accents in both themes for text and focus contrast. Preserve the existing export dialog, Escape handling, focus restoration, print isolation and JSON download. Print a readable light report without controls or clipped charts. Include the account, actual source dates, coverage and missing-data labels. Preserve compatible JSON fields where accurate, represent missing values explicitly and explain schema changes. Disable an empty export with a readable reason if nothing is available. Never export stale or partial data as a current complete report.

## 7. Mandatory controlled tests

Use existing installed tools and isolated browser contexts against a fresh production build. Override responses only in the test harness. Record request counts by endpoint and check actual visible values. Avoid burning live GitHub quota. Include a single unmocked smoke check if available. Clearly separate mocked tests from live reachability.

| Case | Expected behavior |
|---|---|
| Complete known fixture | Four unique repos with stars 3, 0, 2, 1 and languages Python, Python, TypeScript, null produce 6 stars and Python 2 of 3, about 66.7%. Seven recent events and a fully covered calendar totaling 23 must remain separate. |
| Calendar unavailable | With seven events and no trusted calendar cache, no annual 7, no event-derived contribution grid, no invented streak. Test proxy HTML 200 plus failed fallback. Check UI, JSON and print. |
| Mixed refresh | A saved calendar of 23 at time T1 survives a failed calendar refresh at T2 while profile succeeds. Preserve T1 for calendar, distinguish source ages and verify reload. |
| Pagination | Profile reports 125, page one supplies 100, page two fails. Disclose 100 of 125. Also test duplicates and the existing three-page cap. |
| Dates and zero | Known zero repo count, empty feed, explicit zero day, missing day, unsorted and duplicate dates, timezone boundary and future padding. Test both range choices. |
| Failure and recovery | Profile 403 with remaining zero and reset, ordinary 403 without quota evidence, 429 with Retry-After, 5xx, offline, timeout and malformed payload. No indefinite loading, retry storms or lost working panels. Advance a test clock and prove a permitted retry recovers. |
| Cache and concurrency | Fresh load, expired cache, ambiguous v4, corrupt storage, denied writes, fast repeat clicks, delayed response and leave/return. Record actual attempts. |
| Exports | Download and parse JSON. Render and inspect actual printed PDF pages for complete and partial states. Compare output to source values and captions. Confirm closing export restores focus. |

## 8. Visual and regression acceptance

- Inspect final desktop and mobile captures in loaded, saved, partial and unavailable states. Test 320×568, 390×844, 667×375, 768×1024, 1024×768, 1440×900 and 1920×1080. Exercise Compact, Comfortable and Spacious, all accents, both themes, reduced motion, keyboard and emulated touch. Measure document overflow and calendar containment. Check long repo names, month labels, footer controls and state changes.
- Verify dashboard navigation and lazy recovery, Skills search and project launch, real Back/Forward with no stale modal, 390/392 px Projects search stability, 10 projects, 9 dedicated repos, 5 simulators, split-screen return, terminal and resume print isolation. Recheck the mocked project-modal 403 cache. Keep the existing dashboard anchor and avoid extra fetches from unrelated browsing.
- One STEP 07.1 carry-forward check only. Download the actual visiting-card PDF via the UI and render it with an installed PDF viewer, pdftoppm or Ghostscript. Inspect the page for full Yogananth J and clipping. A valid file signature alone is insufficient. Do not alter the card unless a real export defect is reproduced. If no renderer is available, report the specific limitation and continue.
- Run existing production build, TypeScript, image alt and structured data validation. Check configured dev server health. Separate expected mock errors, external service failures and application errors. Fix reproducible in-scope defects and rerun relevant tests on the final build.

## 9. Delivery

Provide a concise fresh report with changed files, baseline evidence, corrected metric definitions, actual fixture results, request counts, cache ages, layout measurements, verified exports and remaining limitations. Label PASS, FAIL, BLOCKED and NOT TESTED accurately. Attach final screenshots if supported. Otherwise give the exact local preview route and steps for inspecting the available states. Never expose private previews or put test fixtures, exports or screenshots into public assets. Stop after STEP 08.
