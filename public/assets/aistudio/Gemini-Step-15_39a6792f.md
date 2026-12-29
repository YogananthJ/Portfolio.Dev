# STEP 15 — Final local release candidate and production-readiness review

Execute this step only in Yogananth J’s current React, TypeScript and Vite portfolio. Read the complete specification. Apply permanent instructions and Portfolio-Playbook.md where available. STEP 14.1’s targeted accessibility repairs are accepted. Inspect the current workspace, reproduce defects, implement the smallest justified corrections, build, inspect the actual release candidate, retest and report. Finish with an evidence-based readiness verdict. No deployment is authorized.

## 1. Scope and preservation

- Target public origin is https://iam-mjyogananth.pages.dev/ unless authoritative local deployment configuration establishes a change. Work locally. No commit, push, publication, DNS, hosting-account change, external form submissions, email launch, installation, dependency upgrades, remote scanning or external repository changes. Do not send production analytics or increment a real visitor counter during tests.
- Preserve all user work, every original asset, verification file and historical attachment in the source tree. Do not delete, rename, move, overwrite or archive original assets. Do not edit git history. Keep private evidence out of public/, dist/ and version control. Do not copy this task into the app. Do not expose private file contents, environment values or tokens in reports.
- Authorized changes include a repeatable local build safeguard excluding confirmed internal artifacts from generated release output, plus targeted fixes for reproduced release blockers and the two STEP 14.1 follow-ups below. No redesign or speculative refactor. Keep the existing app architecture, visual identity, content, local development workflow, loading and accessibility behavior.

## 2. Establish the actual shipping path

Inspect the working tree, package scripts and lockfiles, Vite config, index.html, entry points, App.tsx, public directory, server.ts, deployment files, build hooks and any Pages Functions or Workers. Identify actual build command, output path, runtime assumptions and any differences between development and static hosting. Preserve AI Studio HMR settings.

The GitHub reference YogananthJ/Portfolio.Dev at 02a4882238ffc181de280c48e6ad839575972eed used vite build, a local server.ts with /api/visitors and /api/github-contributions, and no obvious Pages Functions directory. That reference contained 21 Markdown/PDF files under public/. STEP 14.1 reported 57 public files locally including its task attachment. Earlier steps flagged 43 files with no direct source reference. These numbers describe different inventories. Recount locally. Do not assume any historical file is currently served by the live site.

Run a baseline production build to an isolated, disposable local output location. Record file counts and sizes. Record the presence of suspected internal artifacts by path and category only. Compare the built tree with the expected deployment output. Do not serve a potentially unsafe build on a public or shared address.

## 3. Release artifact hygiene — highest priority

Vite normally copies public/ to its build output. Inspect actual local behavior. Review path references in HTML, metadata, CSS, TS/JS, dynamic paths, fallbacks, downloads, social previews, verification files and host routing. Distinguish three classes:

1. Required public files, including avatars and high-resolution fallbacks, favicon and touch icon, social preview, project screenshots, fonts, verified public downloads, robots.txt, sitemap.xml, search-engine verification HTML and any necessary host control files.
2. Confirmed internal material such as Gemini step instructions, developer playbooks, pasted conversations, QA reports, scratch captures, test fixtures and local-only configuration. Classify using reliable path/provenance and usage evidence. Do not print contents or treat all PDFs as internal.
3. Ambiguous files, especially older images, externally linked resources or intentionally unlisted downloads. Lack of a source-code reference alone does not establish that an asset is disposable. Preserve these and document uncertainty. Do not silently break existing public URLs.

For confirmed internal material, implement a repeatable production-output safeguard without touching source originals. Prefer a narrowly scoped Vite build rule or equivalent that runs for the actual shipping command, including direct Vite builds when used. Keep public paths stable for every approved file. Avoid shell-specific destructive cleanup, blanket extension bans or disabling public copying without a complete replacement. A one-off cleanup of dist is insufficient. Reject or flag newly detected internal task attachments in future builds. Keep the dev server and production behavior distinct in the report. Build filtering does not remove files already in repository history or older deployments.

Verify from two fresh isolated builds that expected assets remain present and confirmed internal files are absent. Reconcile included, excluded and uncertain counts. Compare original source asset paths and sizes before/after to prove preservation. Check that output contains no local test logs, secrets or unintended source maps. Use local checks and redact all values. If a potentially sensitive file cannot be classified safely, preserve the original, flag the path privately and mark the release HOLD pending review. No destructive action is authorized.

## 4. Test static hosting separately from the development server

Serve the actual final output on loopback without the development server’s API handlers. Use the existing preview tooling or a temporary local static server. Test real assets, SPA navigation, and missing files. Verify response content type and expected body shape. A 200 response containing the SPA shell cannot prove an image, JavaScript chunk, JSON endpoint or attachment is available.

- Exercise the normal public home route and direct section, project and hash deep links. Check a missing asset, missing JS chunk and unknown route. Preserve the existing error-page behavior. Do not add a top-level 404.html or broad redirect without verifying the host’s SPA fallback implications.
- Determine whether any deployed runtime actually supplies /api/visitors and /api/github-contributions. Do not assume server.ts runs on a static host. Test the client locally against valid responses, missing endpoint, HTML 200, invalid JSON, timeout and offline behavior with isolated fixtures. Verify the page remains usable, no false visitor count, no retry loop and no fabricated activity. Preserve existing legitimate browser fallback and cache rules. Do not build a new backend, expose secrets, or silently replace live data with sample values. Distinguish an optional unavailable panel from a deployment dependency.
- Recheck the GitHub dashboard with seven events and 23 contributions, then no calendar. Verify honest labels, bounded refresh, no invented yearly total and recovery. For the narrow GitHub report boxes flagged in STEP 14.1, inspect “Unavailable” at 320, 390, 768 and desktop, including the printed report. Only adjust local spacing, wrapping or column count if text crowds or clips. Keep numerical content and exports intact.
- Test persistent failure of the newly split ProjectSimulator chunk on 390×844 and 667×375. Open a project, reach Reload Page by keyboard and by scrolling within the modal, verify visible focus and no toast overlap. Confirm the memory-only draft warning appears before reload. Restore the chunk response, deliberately activate Reload Page, verify one document reload and a working simulator. Repeat with a clean synthetic session if needed. Do not dismiss the failure merely because the action starts below the fold. No forced clicks or automatic reload. Confirm the modal remains closable before recovery.

Hosting references if needed: https://vite.dev/config/build-options.html#build-copypublicdir and https://developers.cloudflare.com/pages/configuration/serving-pages/ and https://developers.cloudflare.com/pages/functions/ . Verify the local configuration rather than assuming production parity.

## 5. Search metadata, links and content

Inspect the actual emitted HTML before JavaScript and the hydrated page. Confirm one descriptive title, description, canonical URL, document language, mobile viewport without zoom restrictions, indexability, one main heading, matching Open Graph and social metadata and valid JSON-LD. Verify image URL, MIME type, real dimensions, alt text and legible crop of og-image.png. Verify both derived icons. Preserve working metadata and the site ownership verification artifact.

Check robots.txt, sitemap.xml and canonical consistency. Inspect any existing validate:sitemap script before use to distinguish local validation from live checks. Validate local XML and URLs even if an online validator is unavailable. Do not invent dates, update lastmod to the build date without evidence or add duplicate fragment, filter or modal URLs. Confirm valid project dates remain while the credentials have no unsupported date, ID or verification claims.

Inventory internal links and anchors using the fully loaded app. Validate same-origin targets against the local candidate. Check external URL structure and meaningful link labels. Use only limited read-only checks of intended public destinations where available. Separate blocked, redirected, login-required or untested links from confirmed broken links. Do not click mailto links or initiate contact. Check that tracking preserves source line anchors and does not alter mailto, blob or data payloads. Keep visitor draft text out of URLs, telemetry, storage and exports.

## 6. Final user journeys on the release candidate

Use real mouse, keyboard and touch emulation. No forced clicks, programmatic focus shortcuts or fake application states. Use the final production build after all edits. Reuse prior verified behaviors as expected outcomes, not as test results.

- Home and navigation — visible skip link, accessible named controls, no nested interactive back-face controls, SHOW PHOTO, F preference on/off and suppression in inputs, dialogs and export menu. Verify desktop and mobile navigation, theme and density persistence, reduced-motion changes without lost state, Back to Top and no blocked controls.
- Deep links — /?section=projects&search=rag, /?section=skills, /#experience, /#education, /#credentials, /#contact and /?project=pdf-rag. Check the heading against the actual header bottom and viewport bottom after lazy settlement and one second later. Verify the intended modal on a project route. No test scrolling before measurement. Verify Back/Forward, manual scrolling and a delayed Experience chunk.
- Projects — ten titles, nine dedicated repository records, ten isolated case studies and five interactive demos. Desktop Grid [3,3,2,2], Bento [2,2,3,3], List 10. Check RAG A/B/A by row ID, Resume Parser nested Escape, featured selection retention and 390/392 px search viewport movement under 1 px. Verify all three workbench ratios and actual exit. Check terminal project launch and focus return.
- Skills and Experience — 39 skills across seven categories unless data has legitimately changed, CrewAI → project → Back/Forward, four dated milestones, three education records, two Anthropic course completions and owner-reported MongoDB certification. Verify terminal timeline and credential labels remain consistent.
- Contact — preserve edited drafts on template cancellation, copy denial, QR and vCard access, resume close and correct mailto serialization with external navigation blocked. No delivery claims. Inspect both rendered A4 resume pages, compare ATS text to clipboard, inspect visiting-card PNG/PDF and verify GitHub report print isolation.
- Check clean cold home for lazy chunk isolation, one portrait request, no unexpected API activity and no new loading failures. No full repeated performance benchmark. Do not claim formal WCAG compliance, real-device performance, live search indexing or successful production deployment.

Inspect final captures at 320×568, 390×844, 667×375, 768×1024, 1440×900 and 1920×1080. Cover both themes, alternate accents, all densities across representative flows, visible focus, contrast, overflow and readable failure states. Separate unexpected app errors from intentional failure fixtures and external limitations.

## 7. Final report and stopping point

Run the actual production build and existing lint, type, alt, structured-data and applicable local sitemap checks. Confirm dev server health separately. Recheck the final artifact inventory after the last build. Clean only your own temporary test files. Preserve source files, the repeatable safeguard and the expected final build. No owner-asset deletion.

Deliver a short evidence-based report with:

1. Verdict — READY FOR OWNER REVIEW if the local candidate passes without known blockers, or HOLD with precise unresolved risks. State LOCAL ONLY and NOT DEPLOYED.
2. Changed files and rationale, reproducible build command and output directory, host/runtime assumptions, unresolved external dependencies and any owner decisions.
3. Baseline versus final output counts, excluded categories, ambiguous files needing review, confirmed retained public assets and evidence from two builds. Keep private material out of the report.
4. Results for the two STEP 14.1 follow-ups, metadata, links, accessibility, representative visual checks, all critical journeys, API failure handling and build checks. Label PASS, FAIL, BLOCKED and NOT TESTED honestly.
5. Brief pre-deployment and rollback checklist for later use. Do not run deployment commands or make remote changes. If private screenshots are unsupported, give local preview routes and state the evidence limitation once.

Stop after the local review. The owner will decide separately whether to deploy.
