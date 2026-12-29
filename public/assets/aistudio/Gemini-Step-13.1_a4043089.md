# STEP 13.1 — Validate performance tradeoffs and simulator recovery

Execute this focused follow-up only in Yogananth J’s current React, TypeScript and Vite portfolio. Read this file completely. Apply existing permanent instructions and Portfolio-Playbook.md where available. Preserve STEP 13 changes unless evidence justifies a targeted correction. Stop before STEP 14. Do not install packages, change external repositories, delete or relocate owner assets, commit, push, deploy, publish, send messages or launch an email client.

## 1. Establish what can be compared

STEP 13 reported local mobile median LCP 620 → 400 ms across three cold runs, desktop long-task total 157 → 195 ms, and one desktop warm reload 176 → 224 ms. Reported startup requests stayed at nine and first-party bytes rose by 1,549. The icon changes reduced linked file sizes. The headless run did not request icons. Do not count icon bytes as startup transfer savings. Do not infer a field result or dismiss the warm difference as noise from one sample.

Inspect the working tree, index.html, DigitalVisitingCard.tsx, ProjectModal.tsx, all ProjectSimulator import sites, runtime error boundaries, githubActivity.ts, GitHubActivitySection.tsx and the actual section URL resolver. Work from current local code. The GitHub snapshot may predate this implementation. Preserve user changes and use a fresh local production preview. Use existing tooling only.

The original baseline build was reportedly removed. If a trustworthy pre-STEP-13 source snapshot is available, build it in a temporary isolated directory without disturbing current files. Otherwise use the current build as the reference and create an isolated test variant removing only the portrait preload and restoring the confirmed prior portrait scheduling where known. A preload-only comparison is sufficient if the earlier image attributes are unknown. Label this precisely as an isolated comparison. Do not present it as the deleted baseline. Do not reset, stash, checkout over, or overwrite owner work. Keep all test artifacts outside public/.

## 2. Repeat desktop and mobile measurements fairly

- Compare identical local production serving conditions at 1440×900 and 390×844, using the same browser, resources, settings and measurement windows. Alternate the order between variants. Collect at least five independent cold navigations and five corresponding warm reloads per variant at desktop, and at least three pairs per variant on mobile. A new context starts each cold navigation. Reload the very same page and context for its paired warm run. No interactions during the measurement interval.
- Confirm that the warm test actually permits HTTP caching. Check if browser request interception disables caching in the installed runner. Avoid page/context routing in the warm benchmark. Use an isolated local server or network environment for external traffic control, with equivalent font conditions in both variants. Keep failure mocks in a separate suite. Record response cache headers, actual cache hits, 304s or transfer evidence for representative scripts and the WebP. If no cache reuse occurs, label these repeat navigations and explain why. Do not report them as proven cache hits.
- Record median and min–max for FCP, observed LCP and element, CLS, total long-task duration, request count and first-party body bytes, separated by cold and warm. Distinguish transfer bytes from decoded sizes and compressed estimates. Identify font success or fallback. Inspect the avatar request path, duplicate WebP/PNG downloads and unused preload warnings on home and a direct project entry. No invented metrics. Keep observations comparable between variants.
- If current desktop performance is repeatedly worse, investigate with a trace before changing code. Check whether a desktop preload competes with the heading or fonts. Scope an optimization to mobile only if supported by evidence. Do not change production code just to meet a timing target. Report small or inconsistent differences as inconclusive. Retain immediate hero visibility, layout stability and export quality.

## 3. Test the newly separated simulator chunk

STEP 13 introduced React.lazy and Suspense for ProjectSimulator. Verify the actual emitted chunk and request chain. A loading placeholder only demonstrates the pending state. Test recovery from rejection independently of the earlier Skills chunk check.

1. In a clean context open Restaurant, Loan Approval, Food Recognition, Event Management and Supply Chain. Verify the simulator chunk is never downloaded by these five dialogs. Confirm each correct case study and a working close action.
2. Open PDF RAG from the gallery and separately via /?project=pdf-rag in fresh contexts. Record time to usable modal heading and time to an enabled, working simulator control as separate milestones. Exercise a sample query. Confirm no duplicate simulator fetch during subsequent switches among the five simulator projects. Verify the other four demos actually respond to one meaningful action each.
3. Delay only the actual production simulator request by about 1 second. Check that the project information, close button and keyboard navigation remain usable. Close before completion and open a different project. Release the delayed request and confirm no stale content, stolen focus, duplicate dialog or locked page. Repeat allowing the original dialog to finish loading.
4. In another clean context deliberately fail the simulator chunk. Verify the rest of the portfolio and the open project remain usable, the placeholder settles into a clear local failure message, and the visitor can close the dialog and recover when traffic returns. Test the offered recovery action. No blank app, uncaught unhandled failure, infinite spinner, unattended reload or request storm. Do not offer a retry action that only remounts the same rejected lazy promise. Prefer existing proven recovery patterns. If a reload is the only reliable recovery, disclose it clearly and require a deliberate click. Never trigger a reload automatically or discard an unsent Contact draft silently.
5. Fix a reproduced failure with the smallest isolated change. Keep the error boundary near the simulator if needed. Do not restore the eager import merely to hide failure. Repeat the test on the final build. Describe controlled errors separately from unexpected errors.

## 4. Resolve the GitHub empty-repository cache observation

Use isolated local fixtures with the actual v5 cache reader and ordinary reloads. Do not hit the live API to trigger rate limits. Count calls by endpoint and separate browser HTTP caching from application data caching.

- Confirmed zero — Profile reports public_repos=0. An empty successful list or a documented zero-count shortcut should yield an honest known zero without unnecessary repeat requests while fresh. No fabricated language leader. Check the first load, immediate reload and a subsequent explicit refresh.
- Incomplete coverage — Profile reports four public repositories but the first page is empty or fails. Show incomplete or unavailable data as appropriate. Do not store this as a complete zero or discard valid earlier data. Confirm bounded recovery.
- Valid nonempty — Four unique repos with stars 3, 0, 2, 1, seven public events and 23 contributions. Verify six stars and separation of events from contributions. Fresh reload should reuse valid resources. Preserve per-repo 403 session behavior.
- Change code only if a reproducible defect is present. Do not treat all empty arrays as cache misses or universally valid results.

## 5. Focused regressions and final evidence

- Confirm the canonical /?section=skills URL using viewport heading geometry. The previous report mentioned #section-skills. Verify the actual supported route without inventing a new hash alias. Recheck /#credentials, /#education, /#contact and delayed Experience alignment. Use viewport coordinates before any automated action scrolls the target.
- Test Skills → CrewAI → project → Back/Forward, PDF RAG A/B/A, nested Resume Parser JSON Escape, mobile Projects search drift under 1 px at 390 and 392, split-screen exit and live reduced-motion preference changes. Check the avatar and actual visiting-card PNG/PDF exports plus two-page A4 resume. Inspect representative mobile and desktop screenshots.
- Preserve the 43 previously flagged public files. No cleanup of owner material. Report any confirmed public build inclusion separately from files actually requested. Carry asset decisions forward to STEP 15 without exposing document contents.
- Run build, TypeScript, image alt and structured-data checks. Confirm server health. If production edits were needed, rerun affected comparisons and checks against the final build. Remove only your temporary test artifacts.

Return a concise report with the precise comparison used, paired measurement table, cache evidence, simulator-ready versus modal-ready times, failure and recovery outcomes, three repository-cache cases, regressions, files changed or zero edits and limitations. Mark PASS, FAIL, BLOCKED or NOT TESTED honestly. No duplicate STEP 13 report. Stop before STEP 14.
